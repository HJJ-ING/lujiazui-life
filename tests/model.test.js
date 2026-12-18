import test from 'node:test'
import assert from 'node:assert/strict'
import {fairValue,EPS,book,markets,roadshows,company} from '../src/model/company.js'
import {priceIPO,place} from '../src/model/pricing.js'
import {score,coverage,accuracy,dayScore,balance,caps} from '../src/model/scoring.js'
import {compare} from '../src/model/scenarios.js'
import {fresh,complete,talk,objective} from '../src/interaction/npc.js'
import {canStand} from '../src/controls/player.js'
import {route} from '../src/controls/path.js'
const base={market:'neutral',price:30,ratio:.75,road:'high'}
const run=change=>priceIPO({...base,...change})
const eq=(a,b,d=1e-7)=>assert.ok(Math.abs(a-b)<=d,a+' vs '+b)
test('摊薄每股收益与估值锚点',()=>{assert.equal(EPS,1.6);assert.equal(fairValue,31.68)})
test('中性、密集路演、30 元基准方案',()=>{
  const x=run()
  assert.equal(x.inst,3200);eq(x.multiple,2.55867265)
  assert.equal(x.net,742000000);eq(x.first,.0091527247)
  assert.equal(score(x).grade,'退回重拟');assert.equal(score(x).eligible,false);eq(score(x).total,49.23)
})
for(const market of Object.keys(markets))test(market+' 市场各档路演的机构需求单调不增，输入相同结果相同',()=>{
  for(const road of Object.keys(roadshows)){
    let old=Infinity
    for(let i=1000;i<=5000;i+=5){
      const params={price:i/100,market,road},x=run(params)
      assert.ok(x.inst<=old);old=x.inst;assert.deepEqual(x,run(params))
    }
  }
})
test('包含机构限价，超过一分钱退出',()=>{
  book.forEach(({limit},i)=>{
    assert.ok(run({price:limit}).orders[i].demand>0)
    assert.equal(run({price:limit+.01}).orders[i].demand,0)
  })
})
test('扩展路演触达，已超限价的订单仍为零',()=>{
  assert.deepEqual(['low','mid','high'].map(road=>run({price:22,road}).inst),[3200,6800,9740])
  assert.equal(run({price:30,road:'mid'}).inst,run({price:30,road:'high'}).inst)
})
test('机构不足且散户超额时不调剂',()=>{
  const x=run({price:32.01});assert.ok(x.multiple>1);assert.equal(x.take,1875)
  assert.equal(x.funding,600187500);assert.equal(x.net,792250000)
  assert.equal(run({price:32.01,ratio:0}).take,0)
})
test('散户不足',()=>assert.equal(place(3000,100,.6).take,900))
test('两类同时不足',()=>assert.equal(place(1200,200,.7).take,1100))
test('无实际获配时机构比与分数均有限',()=>{
  const x=run({price:48,ratio:1});assert.equal(x.actual,0);assert.equal(x.placed,0)
  assert.equal(x.take,2500);assert.equal(score(x).values[3],0);assert.ok(Number.isFinite(score(x).total))
})
test('10% 包销边界标志与连续扣分，结构得分不能通过减少散户获配提高',()=>{
  const at=r=>score(run({market:'cautious',price:32,ratio:r}))
  assert.equal(at(.74).rules[1],false);assert.equal(at(.75).rules[1],true)
  assert.ok(at(.74).total<at(.64).total)
})
test('程序边界、内部区间、商业底线分别执行',()=>{
  for(const price of [10,21.99,22,23.99,24,36,36.01,50]){
    const x=run({price}),s=score(x)
    assert.equal(s.rules[0],price<22||price>36)
    assert.equal(s.rules[2],price<24)
  }
})
test('拒绝越界、空值、非数字和非法枚举',()=>{
  for(const price of [0,9.99,50.01,NaN,Infinity,-1,null,'30',''])assert.ok(run({price}).error)
  for(const ratio of [-1,.0-1e-6,1.01,null,'',NaN,Infinity])assert.ok(run({ratio}).error)
  for(const road of ['invalid','constructor'])assert.ok(run({road}).error)
  assert.ok(run({market:'toString'}).error)
})
test('认购分节点及两侧连续',()=>{
  for(const [m,v] of [[1,0],[1.5,20],[3,20],[5,20],[10,12],[20,0]]){
    eq(coverage(m),v)
    for(const k of [-.0001,.0001])eq(coverage(m+k),v,.010001)
  }
})
test('定价、占比、首日得分的分段衔接',()=>{
  for(const [fn,limits] of [[accuracy,[.05,.15,.3]],[balance,[.70,.85]],[dayScore,[-.20,-.05,0,.05,.20]]]){
    for(const point of limits)eq(fn(point-1e-9),fn(point+1e-9),1e-6)
  }
})
test('全市场离散压力检查，金额、股数与评分边界守恒',()=>{
  for(const market of Object.keys(markets))for(const road of Object.keys(roadshows))
    for(let i=1000;i<=5000;i+=25)for(let j=0;j<=100;j+=5){
      const x=run({price:i/100,market,road,ratio:j/100}),s=score(x)
      assert.ok(s.total>=0&&s.total<=100)
      assert.ok(s.values.every((v,k)=>v>=-1e-9&&v<=caps[k]+1e-9))
      assert.equal(x.gross,x.price*company.newShares)
      eq(x.investor+x.funding,x.gross,.001);eq(x.gross-x.cost,x.net)
      eq(x.take+x.I+x.R,2500);assert.ok(x.take>=0&&x.R<=x.rq&&x.I<=x.iq)
    }
})
test('同一情景复盘，极端价格注明区间截断',()=>{
  assert.deepEqual(compare(base).map(x=>x.result.price),[30,28,32])
  for(const [price,v] of [[10,22],[50,36]]){
    const [x,a,b]=compare({...base,price})
    assert.equal(x.result.price,price);assert.ok(a.clipped&&b.clipped)
    assert.deepEqual(a.result,run({price:v}));assert.deepEqual(a.points,b.points)
  }
})
test('五阶段任务拦截越级、重复交流、允许交换尽调顺序',()=>{
  for(const seq of [['fund','risk'],['risk','fund']]){
    const g=fresh('neutral')
    for(const id of ['desk','fund','boss','book'])complete(g,id)
    assert.equal(g.stage,1);assert.equal(g.done,false)
    complete(g,'cfo');complete(g,seq[0]);complete(g,seq[0])
    assert.equal(objective(g,true),seq[1])
    complete(g,seq[1]);assert.equal(g.stage,3)
    complete(g,'desk');complete(g,'desk');assert.equal(g.stage,4)
    g.price=32;complete(g,'book');complete(g,'boss');assert.equal(g.done,true)
  }
})
test('第二轮交谈按照最新价格变化',()=>{
  for(const price of [35,30,36.01,23]){
    const g={...base,stage:4,price},x=priceIPO(g)
    assert.equal(talk('fund',g,x)[1].includes('退出'),price>30)
    assert.equal(talk('risk',g,x)[1].includes('超出'),price>36)
    assert.equal(talk('cfo',g,x)[1].includes('低于'),price<24)
  }
})
test('碰撞与自动带路绕墙',()=>{
  const z={bounds:[-5,5,-5,5],solids:[[-3,3,-.1,.1]]}
  assert.equal(canStand(0,0,z),false)
  const line=route({x:0,z:4},[0,-4],z)
  assert.ok(line.some(p=>Math.abs(p.x)>3));assert.ok(line.every(p=>canStand(p.x,p.z,z)))
})

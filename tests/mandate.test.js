import test from 'node:test'
import assert from 'node:assert/strict'
import {priceIPO} from '../src/model/pricing.js'
import {gate} from '../src/model/mandate.js'
import {score} from '../src/model/scoring.js'
import {fresh,complete} from '../src/interaction/npc.js'
import {compare} from '../src/model/scenarios.js'
import {createLife,pay,award} from '../src/model/career.js'
import {train,record} from '../src/model/practice.js'
const base={price:32,market:'neutral',road:'high',ratio:.75}
const run=extra=>priceIPO({...base,...extra})
test('一分钱越过最高限价，退回的试算不能结算',()=>{
 const g={...fresh('neutral'),...base,stage:4,price:32.01}
 complete(g,'book');complete(g,'boss')
 assert.equal(g.stage,4);assert.equal(g.done,false)
 const x=priceIPO(g)
 assert.equal(x.funding,600187500);assert.equal(x.paid,625)
 assert.equal(score(x).status,'模拟中止')
 g.price=32;complete(g,'book');complete(g,'boss');assert.ok(g.done)
})
test('缴款门槛按发行量计算，刚好 70% 允许报送',()=>{
 assert.equal(gate(run({payRate:69})).status,'模拟中止')
 assert.equal(gate(run({payRate:70})).eligible,true)
 assert.equal(gate(run({price:32.01,ratio:.25,payRate:90})).status,'模拟中止')
 assert.equal(gate(run({price:32.01,ratio:.30})).eligible,true)
})
test('资金授权与模拟中止是独立的条件',()=>{
 const x=run({price:36,ratio:.30})
 assert.equal(x.paid,1750);assert.equal(x.funding,270000000)
 assert.deepEqual(gate(x).reasons,['超出包销授权'])
 assert.ok(gate({...x,funding:250000000}).eligible)
 assert.ok(!gate({...x,funding:250000000.01}).eligible)
})
test('配售前空额和缴款后弃购各算一次',()=>{
 const x=run({price:32.01,ratio:.2,payRate:90})
 assert.equal(x.unplaced,500);assert.equal(x.abandoned,200)
 assert.equal(x.take,700);assert.equal(x.paid,1800)
 assert.equal(x.funding,224070000)
 assert.equal(x.investor+x.funding,x.gross)
 assert.ok(compare(x).every(t=>t.result.payRate===90))
})
test('不允许非整数和越界缴款率',()=>{
 for(const payRate of [-1,.5,101,NaN,null,'70'])assert.ok(run({payRate}).error)
 assert.equal(run({payRate:0}).take,2500)
})
test('三级市场都有满足客户且达到晋升线的报价',()=>{
 for(const [market,ratio] of [['neutral',.75],['cautious',.64],['optimistic',.75]]){
   const x=run({market,ratio}),s=score(x)
   assert.ok(s.eligible&&s.total>=80&&x.gross>=8e8&&x.funding===0)
 }
})
test('默认市场下 28 元和 30 元不再能借折价取得达标资格',()=>{
 for(const price of [28,30,31.99]){
  const s=score(run({price}))
  assert.ok(!s.eligible&&s.total<=50)
  assert.ok(s.reasons.includes('募资不足'))
 }
})
test('固定报价后，机构全退情景风险分随拟包销比例严格递减',()=>{
 let last=11
 for(let i=0;i<=100;i++){
  const s=score(run({price:32.01,ratio:i/100}))
  assert.ok(s.values[5]<last)
  last=s.values[5]
 }
})
test('主管复核也拒绝从旧档直接跳过报送检查',()=>{
 const g={...base,price:28,stage:5,done:false}
 complete(g,'boss');assert.equal(g.stage,4);assert.equal(g.done,false)
})
test('32 元满足目标后，报酬只发一次且能晋升',()=>{
 const l=createLife(),s=score(run({})),amount=pay(1800,s.total)
 assert.equal(s.total,99.85);assert.equal(amount,1795)
 train(l,'ipo',s.total);assert.equal(record(l).rank,1)
 assert.equal(award(l,'ipo','IPO',amount,s.total,''),true)
 assert.equal(award(l,'ipo','IPO',amount,s.total,''),false)
 assert.equal(l.cash,120+amount)
})

test('首日模拟涨跌同幅同分，偏离越大越扣分',()=>{
 const calc=first=>score({...run({}),first}).values[4]
 for(const a of [0,.05,.1,.15,.2,.6])assert.equal(calc(a),calc(-a))
 assert.ok(calc(.05)>calc(.10)&&calc(.1)>calc(.2))
 assert.equal(calc(.2),0)
})

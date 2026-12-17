import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createLife,project,evaluate,award,buy,items,venues,use,catalog,advance,bed,pay} from '../src/model/career.js'
import {districts,nextStop} from '../src/model/places.js'
import {route} from '../src/controls/path.js'
const firstCases=[
 ['ma',5075,'核对净债务'],['bond',2.55,'核对订单'],['abs',8.5,'复核利差'],
 ['equity',1520,'核对净额'],['audit',2481,'保留常规奖金'],['credit',2388,'核对回款时间']
]
for(const [id,answer,advice] of firstCases)test(id+' 第一份客户材料、计分和后续变体',()=>{
 const first=project(id)
 assert.equal(first.answer,answer)
 assert.ok(first.options[first.correct].startsWith(advice))
 assert.equal(evaluate(first,NaN,0),null)
 assert.equal(evaluate(first,answer,-1),null)
 assert.equal(evaluate(first,first.max+first.step,1),null)
 assert.equal(evaluate(first,first.min+first.step/3,1),null)
 for(let n=0;n<102;n++){
  const q=project(id,n),s=evaluate(q,q.answer,q.correct)
  assert.equal(s.points,100)
  assert.equal(s.pay,q.base)
  const pattern=project(id,n%2)
  assert.equal(q.options[q.correct],pattern.options[pattern.correct])
  if(n%2)assert.notEqual(q.options[q.correct],first.options[first.correct])
  assert.equal(evaluate(q,q.answer,(q.correct+1)%3).points,75)
  assert.notEqual(q.client,project(id,n+1).client)
  assert.notDeepEqual(q.docs,project(id,n+1).docs)
 }
})
test('第二单条件变动后，重新算价并复核判断',()=>{
 const pairs=[['ma',3242,'按银行函证'],['bond',3.15,'从簿中移除乙'],['abs',10,'当日保护'],['equity',873,'按毛额'],['audit',921,'剔除处置收益'],['credit',3316,'剔除晚到货款']]
 for(const [id,value,prefix] of pairs){
  const q=project(id,1)
  assert.equal(q.answer,value)
  assert.ok(q.options[q.correct].startsWith(prefix))
  assert.equal(evaluate(q,value,q.correct).points,100)
 }
})
test('硬约束有额外扣分',()=>{
 for(const id of ['abs','bond','credit','equity']){
   const q=project(id),x=q.answer+(id==='credit'?1:-1)*q.step
   const s=evaluate(q,x,q.correct)
   assert.ok(s.breach&&s.calc<=55)
 }
})
test('同一笔委托和同一轮 IPO 各发一次',()=>{
 const l=createLife()
 l.current={id:'ma',n:0}
 assert.equal(award(l,'ma','A',880,100,'测算'),true)
 assert.equal(award(l,'ma','A',880,100,'测算'),false)
 l.current={id:'ma',n:0}
 assert.equal(award(l,'ma','A',880,100,'测算'),false)
 l.current={id:'ma',n:1}
 assert.equal(award(l,'ma','B',880,100,'测算'),true)
 assert.equal(award(l,'ipo','IPO',1359,84.96,'结算'),true)
 assert.equal(award(l,'ipo','IPO',1359,84.96,'结算'),false)
 assert.equal(l.cash,120+1760+1359)
 assert.deepEqual(l.counts,{ma:2,ipo:1})
})
test('购物需要到对的地点且余额充足，购买后才可消耗',()=>{
 const l=createLife()
 assert.ok(!buy(l,'food','coffee'));assert.ok(!use(l,'coffee'))
 assert.ok(!buy(l,'suits','cream'))
 assert.ok(buy(l,'cafe','coffee'));assert.equal(l.cash,88)
 assert.ok(use(l,'coffee'));assert.equal(l.energy,100)
 assert.ok(!use(l,'coffee'));assert.equal(l.cash,88)
 l.current={id:'ma',n:0};award(l,'ma','A',880,100,'')
 assert.ok(buy(l,'suits','cream'));assert.equal(l.suit,'cream')
 assert.ok(!buy(l,'suits','cream'));assert.ok(!use(l,'cream'))
 assert.equal(l.cash,168)
})
test('店外摊车和售货机可独立购买，不能跨柜台拿货或透支',()=>{
 const l=createLife()
 assert.equal(buy(l,'fruit','iced'),false)
 assert.ok(buy(l,'fruit','citrus'));assert.equal(l.cash,113)
 assert.ok(buy(l,'vend','iced'));assert.equal(l.cash,108)
 assert.ok(use(l,'iced'));assert.equal(l.bag.iced,0)
 assert.equal(l.ledger.length,2)
 l.cash=4;assert.equal(buy(l,'vend','iced'),false);assert.equal(l.cash,4)
})
test('全部商品的状态效果封顶且金额不为负',()=>{
 for(const [site,[,goods]] of Object.entries(venues))for(const key of goods){
   const l=createLife();l.cash=5000
   if(key==='navy')continue
   assert.ok(buy(l,site,key));assert.equal(l.cash,5000-items[key][1])
   if(!items[key][5])assert.ok(use(l,key))
   assert.ok([l.mood,l.energy,l.hunger].every(v=>v>=0&&v<=100))
 }
})
test('跨日与免费恢复',()=>{
 const l=createLife();advance(l,1000)
 assert.equal(l.day,2);bed(l);assert.equal(l.time,480);assert.equal(l.day,2)
 bed(l);assert.equal(l.day,3);assert.equal(l.energy,100);assert.equal(l.cash,120)
})
test('不同得分的报酬有序且有上限',()=>{
 for(const base of [1800,...catalog.map(c=>c.base)]){
   let prev=0
   for(let i=0;i<=100;i++){
     const p=pay(base,i);assert.ok(p>=prev&&p<=base);prev=p
   }
   assert.equal(prev,base)
 }
 assert.equal(pay(1800,84.96),1359)
})
test('每个可选目标从任意房间都能通过有限次换区到达',()=>{
 const through={exit:'street',down:'office',lift:'hub',entry:'office',leave:'street',home:'home'}
 for(const start in districts)for(const goal of [...Object.keys(districts.street),...Object.keys(districts.home).filter(k=>k!=='leave'),...Object.keys(districts.hub).filter(k=>k!=='down'),...Object.keys(districts.office).filter(k=>k!=='exit')]){
   let room=start
   for(let t=0;t<6&&!districts[room][goal];t++){
     const step=nextStop(room,goal)
     assert.ok(districts[room][step],room+' to '+goal)
     room=through[step]
   }
   assert.ok(districts[room][goal])
 }
})
test('长路线不会切穿街区建筑',()=>{
 const zone={street:true,bounds:[-85,85,-48,55.4],solids:[[-10,10,-16,2]]}
 const pts=route({x:-80,z:-3},[74,-3],zone)
 assert.ok(pts.length>300);assert.ok(!pts.some(q=>q.x>=-10&&q.x<=10&&q.z>=-16&&q.z<=2))
})

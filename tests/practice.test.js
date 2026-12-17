import test from 'node:test'
import assert from 'node:assert/strict'
import {act,discover,lesson,draft,train,record,water,nextDesk} from '../src/model/practice.js'
import {catalog,createLife,project,bed} from '../src/model/career.js'
import {districts,levelsHQ,nextStop,officeFor} from '../src/model/places.js'
const take=(l,id)=>{
 l.current={id,n:l.counts[id]||0}
 return project(id,l.current.n)
}
for(const {id,name} of catalog)test(name+' 两种条款都必须取证、复核、归档才能到账',()=>{
 const l=createLife()
 for(let i=0;i<2;i++){
   const j=take(l,id),b=l.cash,start=l.time
   assert.equal(nextDesk(l),'interview')
   assert.equal(act(l,'committee'),null)
   assert.ok(act(l,'interview').ok)
   assert.ok(act(l,'archive',{choice:lesson(j).right}).ok)
   assert.equal(act(l,id,{x:NaN,choice:0}),null)
   assert.ok(act(l,id,{x:j.answer,choice:j.correct}).ok)
   assert.ok(act(l,'quality',{choice:lesson(j,true).right}).ok)
   assert.equal(l.cash,b)
   assert.equal(act(l,'committee').amount,j.base)
   assert.equal(l.time-start,95)
   assert.equal(l.log[0].file.docs.length,3)
   assert.equal(l.log[0].file.versions[0].choice,j.options[j.correct])
   assert.equal(act(l,'committee'),null)
   assert.equal(l.cash,b+j.base)
 }
 assert.equal(record(l).passed.length,1)
 assert.equal(Object.keys(record(l).cards).length,2)
})
test('误选后改正，退回有痕，换项目和读档后仍可补正',()=>{
 let l=createLife()
 const j=take(l,'ma')
 act(l,'interview')
 assert.equal(act(l,'archive',{choice:1}).ok,false)
 act(l,'archive',{choice:0});act(l,'ma',{x:5100,choice:1})
 assert.ok(act(l,'quality',{choice:1}).back)
 assert.equal(nextDesk(l),'ma')
 take(l,'bond');act(l,'interview');l=JSON.parse(JSON.stringify(l))
 take(l,'ma');assert.equal(draft(l).x,5100)
 act(l,'ma',{x:j.answer,choice:1});act(l,'quality',{choice:1})
 const r=act(l,'committee')
 assert.equal(r.amount,719);assert.equal(r.points,89)
 assert.equal(l.log[0].file.versions.length,2)
 assert.ok(l.log[0].file.versions[0].feedback)
 assert.equal(record(l).rank,1)
 take(l,'bond');assert.equal(nextDesk(l),'archive')
})
test('收入不代替业务达标，同类不可重复计数，晋升物品只发一次',()=>{
 const l=createLife()
 record(l);l.earned=90000
 for(let i=0;i<15;i++)train(l,'ma',100)
 assert.equal(record(l).rank,1)
 train(l,'abs',79);assert.equal(record(l).rank,1)
 for(const id of ['abs','equity','ipo','credit'])train(l,id,80)
 assert.equal(record(l).rank,4)
 assert.equal(l.owned.filter(i=>i==='wine').length,1)
})
test('兼容旧职级，街区衣服和花园按不同游戏日解锁',()=>{
 const l=createLife();l.earned=5600
 assert.equal(record(l).rank,3)
 for(const k of ['snack','cafe','suits','food','shop']){
   assert.ok(discover(l,k));assert.equal(discover(l,k),false)
 }
 assert.equal(l.owned.filter(i=>i==='river').length,1)
 for(let n=0;n<3;n++){assert.ok(water(l));assert.equal(water(l),false);bed(l)}
 assert.equal(water(l),false);assert.equal(record(l).garden.days,3)
})
test('所有楼层之间带路选择正确的电梯目标，进出总部不绕圈',()=>{
 for(const start of Object.keys(districts))for(const to of Object.keys(levelsHQ))for(const goal of Object.keys(districts[to])){
   if(goal==='down'||goal==='exit')continue
   let here=start
   for(let i=0;i<5&&here!==to;i++){
     const n=nextStop(here,goal)
     assert.ok(districts[here][n])
     here=n==='leave'?'street':n==='entry'?'office':officeFor(goal)
   }
   assert.equal(here,to)
 }
})

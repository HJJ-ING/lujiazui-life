import test from 'node:test'
import assert from 'node:assert/strict'
import {T} from '../src/scene/kit.js'
import {actorRig} from '../src/scene/character.js'
import {seats,activity,actionFor} from '../src/controls/routine.js'
import {sources,extraProjects} from '../src/model/transactions.js'
import {catalog,project,evaluate} from '../src/model/career.js'
import {districts} from '../src/model/places.js'
import {lesson} from '../src/model/practice.js'

const ink=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ink})}
const expected={swap:[1488,1364],greenshoe:[870,625],placement:[57200,56600],convert:[790,840],cashdeal:[95680,88480],repurchase:[20100,11340]}
test('公告案例有原文、独立工位及可核对的两组手算答案',()=>{
 assert.equal(catalog.length,12)
 assert.equal(extraProjects.length,6)
 for(const {id} of extraProjects){
  assert.ok(districts.hub[id])
  assert.match(sources[id][2],/^https:\/\//)
  assert.notEqual(lesson(project(id,0)).topic,lesson(project(id,1)).topic)
  for(let n=0;n<2;n++)assert.equal(project(id,n).answer,expected[id][n])
 }
})
for(const {id} of extraProjects)test(id+' 变体与初稿评分',()=>{
 for(let n=0;n<76;n++){
   const j=project(id,n)
   assert.ok(Number.isInteger(j.answer)&&j.answer>0&&j.answer<=j.max)
   assert.equal(j.docs.length,3)
   assert.equal(evaluate(j,j.answer,j.correct).pay,j.base)
   assert.equal(evaluate(j,j.answer,(j.correct+1)%3).points,75)
   assert.equal(evaluate(j,j.answer+.5,j.correct),null)
   assert.notDeepEqual(j.docs,project(id,n+1).docs)
   assert.ok(!j.live(j.answer).includes('NaN'))
 }
})
test('17 个座位的落座、起身及返回路线不会改变原始存档点',()=>{
 assert.equal(Object.keys(seats).length,17)
 const p=new T.Vector3(),camera=new T.PerspectiveCamera()
 for(const [key,[x,z,angle,h]] of Object.entries(seats)){
   p.set(x+Math.sin(angle)*1.35,0,z+Math.cos(angle)*1.35)
   const start=p.clone(),a=activity(p,0,'read','book',key,{walls:[]})
   let full=false,turn=0
   for(let i=0;i<400;i++){
    if(!a.tick(.05,{one(){turn++}}))break
    camera.position.set(p.x,2,p.z+4);camera.lookAt(p);a.frame(camera)
    assert.ok(camera.position.toArray().every(Number.isFinite))
    if(a.pose.sit===1){full=true;assert.equal(a.pose.height,h);assert.ok(Math.hypot(x-p.x,z-p.z)<.0001)}
   }
   assert.ok(full);assert.equal(turn,1);assert.ok(start.equals(a.origin));assert.ok(p.distanceTo(start)<.0001)
 }
})
test('男女人体的步态与坐姿均使用可变形蒙皮，手、足和头跟随骨骼',()=>{
 for(const style of [0,2]){
   const actor=actorRig(new T.Group(),0x315164,0x8b6945,style,style?'guest':false)
   assert.equal(actor.rig.bones.length,38)
   assert.ok(actor.pieces.suit.isSkinnedMesh)
   for(let t=0;t<48;t++){
     actor.animate(.05*t,true,t>24,.31*t)
     actor.root.updateMatrixWorld(true)
     for(const b of actor.rig.bones)assert.ok(b.matrixWorld.elements.every(Number.isFinite))
   }
   for(const kind of ['drink','bite','take','read','meal','sit','water']){
     for(let j=0;j<=10;j++){
       actor.animate(3+.08*j,false,false,0,false,true,{u:j/10,kind,sit:1,id:'coffee',height:.61})
       actor.root.updateMatrixWorld(true)
       for(const b of actor.rig.bones)assert.ok(b.matrixWorld.elements.every(Number.isFinite))
     }
   }
 }
})
test('饮料、主食与点心选用不同动作',()=>{
 assert.equal(actionFor('iced'),'drink')
 assert.equal(actionFor('noodle'),'meal')
 assert.equal(actionFor('bun'),'bite')
 assert.equal(actionFor('salad'),'bite')
})

import {strict as assert} from 'node:assert'
import test from 'node:test'
import {looks,conditions,nearestPoles} from '../src/scene/daylight.js'
import {shopDepth} from '../src/scene/lanes.js'
import {districts} from '../src/model/places.js'
import {actorRig} from '../src/scene/character.js'
import {T} from '../src/scene/kit.js'
const ink=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ink})}
test('室外五种光线保持有效，深夜和落日可独立预览',()=>{
 for(let i=0;i<looks.length;i++)for(let t=0;t<1440;t+=5){
  const all=Object.values(conditions(i,t))
  assert.ok(all.every(x=>Number.isFinite(x)&&x>=0&&x<=1))
 }
 assert.equal(conditions(3,600).night,1)
 assert.equal(conditions(0,1200).night,1)
 assert.equal(conditions(0,800).night,0)
 assert.equal(conditions(2,720).gold,1)
 assert.ok(conditions(1,720).rain>conditions(4,720).rain)
})
test('经过路灯，最近光源切换，投影方向跟随相对位置',()=>{
 const pts=[[-9,1],[0,1],[9,1]]
 let prev=nearestPoles(pts,{x:-2,z:1})[0]
 assert.deepEqual(prev,[0,1,2])
 assert.deepEqual(nearestPoles(pts,{x:1,z:1})[0],[0,1,1])
 assert.equal(nearestPoles(pts,{x:6,z:1})[0][0],9)
})
test('路南店铺后檐、侧窗和装饰都留在车道外',()=>{
 for(const shop of ['suits','snack']){
  const z=districts.street[shop][1]
  assert.ok(z-1.7-shopDepth(shop)-.42>18)
 }
})
test('主角细分网格维持归一化蒙皮，头与手在转身、握袋时均有运动',()=>{
 const lead=actorRig(new T.Group()),npc=actorRig(new T.Group(),0x334455,0x222222,1,true)
 for(const part of ['body','suit']){
  const g=lead.pieces[part].geometry
  assert.equal(g.index.count,npc.pieces[part].geometry.index.count*4)
  const weights=g.attributes.skinWeight
  for(let i=0;i<weights.count;i++)assert.ok(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<.0001)
 }
 for(let j=1;j<=40;j++){
  lead.root.rotation.y=j*.16
  lead.animate(j*.05,true,false,j*.392)
 }
 assert.ok(lead.pose.neck.rotation.y>.1)
 lead.animate(2.1,false,false,0,false,false,{kind:'take',u:.51})
 assert.ok(lead.pose['finger3.R'].rotation.z>1.12)
})


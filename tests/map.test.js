import test from 'node:test'
import assert from 'node:assert/strict'
import {T} from '../src/scene/kit.js'
import {neighborhood} from '../src/scene/town.js'
import {building} from '../src/scene/building.js'
import {floor,localRoom} from '../src/scene/interiors.js'
import {districts} from '../src/model/places.js'
import {canStand,move} from '../src/controls/player.js'
import {route} from '../src/controls/path.js'
// Only surface drawing is stubbed. Build the real Three.js scene and collision geometry.
const ink=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ink})}
test('公交和出租车会沿路停靠、再出发，行人按时段更换目的地',()=>{
 const sim=neighborhood(new T.Group()).init()
 const p=new T.Vector3(0,0,3)
 assert.equal(sim.lines.length,30)
 assert.equal(sim.pedestrians.length,18)
 const stopped=new Set(),departed=new Set(),first=[]
 for(let step=0;step<1100;step++){
   sim.tick(.08,p,step<400?530:1160)
   if(step===150)first.push(...sim.pedestrians.map(x=>x.dest))
   for(const v of sim.lines){
    if(v.wait>0){assert.ok(v.targets.includes(v.x));stopped.add(v.type)}
    else if(stopped.has(v.type)&&!v.targets.includes(v.x))departed.add(v.type)
    assert.ok(v.x>=-100&&v.x<=100)
   }
 }
 assert.ok(stopped.has(0)&&stopped.has(5))
 assert.ok(departed.has(0)&&departed.has(5))
 assert.ok(sim.pedestrians.some((x,i)=>x.dest&&x.dest!==first[i]))
})
for(const room of Object.keys(districts))test('逐点步行验证 '+room,()=>{
 const parent=new T.Group()
 const z=room==='street'?neighborhood(parent):room==='office'?building(parent):room==='hub'?floor(parent):localRoom(parent,room)
 if(room==='office')for(const id of ['cfo','fund','risk','boss']){
   const [x,y]=districts.office[id]
   z.solids.push([x-.21,x+.21,y-.21,y+.21])
 }
 parent.updateMatrixWorld(true)
 parent.traverse(o=>{
   assert.ok(o.matrixWorld.elements.every(Number.isFinite),room+' transform')
   if(!o.geometry)return
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),room+' mesh')
   if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),room+' batch')
 })
 const p={x:z.spawn[0],z:z.spawn[1]}
 assert.ok(canStand(p.x,p.z,z))
 for(const [id,pt] of Object.entries(districts[room])){
   const steps=route(p,pt,z)
   for(const step of steps){
     for(let j=0;j<6;j++)move(p,(step.x-p.x)/(6-j),(step.z-p.z)/(6-j),z)
     assert.ok(Math.hypot(step.x-p.x,step.z-p.z)<.01,id+' route collision')
   }
   assert.ok(Math.hypot(pt[0]-p.x,pt[1]-p.z)<1.35,id+' unreachable')
 }
})

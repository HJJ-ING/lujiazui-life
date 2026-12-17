import {T} from '../scene/kit.js'
const PI=Math.PI
export const extraBenches=Object.fromEntries([-76,-45,-28,-7,39,65,78].map((x,i)=>['bench'+i,[x,54.72,PI,.636]]))
// Pelvis contact relative to each seat, in room coordinates. Store the standing
// position separately so a save can never land inside furniture.
export const seats={
 ...extraBenches,
 garden:[-18,-34.72,0,.565],riverside:[15,54.72,PI,.636],shopbench:[64.76,-2.23,0,.596],westbench:[-6.42,5.28,0,.596],
 plaza:[6.42,5.28,0,.57],sofa:[-5.365,2.04,PI/2,.628],
 cafe:[3.88,.71,PI/2,.634],food:[3.79,.11,PI/2,.618],
 snack:[4.74,3.02,PI,.618],canteen:[8.24,19.23,-PI/2,.62]
}
export const actionFor=id=>['coffee','americano','iced','oolong','tea','water'].includes(id)?'drink':
 ['rice','noodle','fruitcup'].includes(id)?'meal':'bite'
const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)}
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const turn=(a,b,m)=>a+delta(a,b)*m
const length={take:2.7,drink:4.5,bite:4.1,read:8.1,water:4.3,meal:5.4,sit:9}
export function activity(p,facing,kind,id,seat,zone){
 const origin=p.clone(),chair=seats[seat],target=origin.clone(),approach=origin.clone()
 let dir=kind==='water'?PI*.5:facing
 if(chair){
  dir=chair[2];target.set(chair[0],0,chair[1])
  approach.copy(target).add(new T.Vector3(Math.sin(dir),0,Math.cos(dir)).multiplyScalar(.34))
  if(['cafe','food','snack','canteen'].includes(seat))approach.copy(target).lerp(origin,.26)
 }
 if(kind==='water'){target.set(-16.79,0,-32);approach.copy(target)}
 const path=origin.distanceTo(approach),walkT=path/1.82,downT=chair?.93:0
 const heading=Math.atan2(approach.x-origin.x,approach.z-origin.z)
 const start=walkT+downT,total=2*start+length[kind]
 let time=0,noise=false,az=dir-.89
 // Pick the side with a clear line of sight and avoid cutting through a wall.
 let best=-1
 for(const theta of (seat==="canteen"||seat==="cafe"?[1.24,-1.24,1.5,-1.5]:[-.85,.85,-1.36,1.36,-.53,.53,1.91,-1.91])){
   let n=0
   for(let d=.14;d<2.31;d+=.14){
    const x=target.x+Math.sin(dir+theta)*d,z=target.z+Math.cos(dir+theta)*d
    if(zone.walls?.some(([l,r,b,f])=>x>=l-.06&&x<=r+.06&&z>=b-.06&&z<=f+.06))break
    n++
   }
   if(n>best){az=dir+theta;best=n}
 }
 const pose={kind,id,u:0,sit:0,height:chair?.[3],walk:false,angle:facing,shot:0}
 function tick(dt,audio){
   time+=dt
   const end=time>=total/2,edge=Math.max(0,Math.min(time,total-time))
   const s=smooth((edge-walkT)/Math.max(.001,downT))
   const walk=path>.04&&edge<walkT,wp=walkT>0?T.MathUtils.clamp(edge/walkT,0,1):1
   p.copy(origin).lerp(approach,wp).lerp(target,s)
   const look=end?heading+PI:heading
   pose.angle=turn(facing,path>.18?turn(look,dir,smooth((edge-walkT+.17)/.46)):dir,smooth(edge/.29))
   pose.walk=walk;pose.sit=chair?s:0;pose.u=T.MathUtils.clamp((time-start)/length[kind],0,1)
   pose.shot=smooth((edge-walkT*.48)/(chair?1.02:.53))
   if(!noise&&pose.u>({take:.24,drink:.42,bite:.43,meal:.42,read:.49,water:.21,sit:.31})[kind]){
     noise=true
     audio.one(({take:'bag',drink:'sip',bite:'cup',meal:'cup',read:'page',water:'pour',sit:'bag'})[kind],kind==='sit'?.15:.58)
   }
   return time<total
 }
 function frame(camera){
   const a=pose.shot,d=Math.min(Math.max(1,best*.14),chair?(kind==='sit'?2.03:1.49):kind==='take'?1.84:kind==='water'?2.35:1.57)
   const h=kind==='water'?.984:(chair?(kind==='sit'?1.14:1.29):1.33)-.29*pose.sit
   const offset=kind==='water'?.27:.095
   const pivot=new T.Vector3(p.x+Math.sin(dir)*offset,h,p.z+Math.cos(dir)*offset)
   const pos=new T.Vector3(p.x+Math.sin(az)*d,h+(kind==='water'?.29:.32),p.z+Math.cos(az)*d)
   // Blend across an arc, never through the actor.
   const current=camera.position.clone().sub(p),angle=turn(Math.atan2(current.x,current.z),az,a)
   const radius=T.MathUtils.lerp(Math.hypot(current.x,current.z),d,a)
   const look=camera.getWorldDirection(new T.Vector3()).multiplyScalar(Math.max(.5,current.length())).add(camera.position)
   camera.position.set(p.x+Math.sin(angle)*radius,T.MathUtils.lerp(camera.position.y,pos.y,a),p.z+Math.cos(angle)*radius)
   camera.lookAt(look.lerp(pivot,a))
 }
 return {origin,facing,tick,frame,pose}
}

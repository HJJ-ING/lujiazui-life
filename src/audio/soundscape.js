// All level functions work in world metres. The right axis follows the camera, not the actor.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const levels={master:78,music:52,world:67,steps:52,ui:62,mute:false}
export function preferences(data={}){
 const state={...levels}
 for(const k of Object.keys(levels)){
   if(k==='mute')state.mute=data?.mute===true
   else if(Number.isFinite(data?.[k]))state[k]=clamp(Math.round(data[k]),0,100)
 }
 return state
}
export function spatial(p,yaw,x,z,radius){
 const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
 const pan=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(2.6,d)*.77,-.77,.77)
 return {pan,d,gain:clamp(1-(d-1.8)/radius)**1.55}
}
export const nightAt=time=>time>=1080||time<405
export function ground(room,p){
 if(room==='street')return p.z>49.4?'wood':'stone'
 if(room==='control'||room==='client')return 'soft'
 if(room==='hub')return p.z>15&&p.x>5?'tile':'soft'
 if(room==='office')return p.z>8?'tile':p.z>-6?'wood':'soft'
 if(room==='home')return p.x>=-6&&p.x<=2&&p.z>-.63&&p.z<4.63?'soft':'wood'
 return room==='food'||room==='shop'||room==='snack'?'tile':'wood'
}
export function landscape(room,p,yaw,time){
 const {x,z}=p,night=nightAt(time),mix={},sources=[]
 const bed=(name,vol,pan=0)=>{if(vol>.006)mix[name]={vol,pan}}
 const near=(u,v,r=11)=>spatial(p,yaw,u,v,r)
 const area=(name,vol,u,v,r)=>{const {pan,gain}=near(u,v,r);bed(name,vol*gain,pan)}
 const fx=(id,clips,u,v,r,vol,min,max,first=.65)=>{
   const {pan,gain}=near(u,v,r)
   if(gain>.032)sources.push({id,clips,vol:vol*gain,pan,min,max,first})
 }
 if(room==='menu')bed('inside',.095)
 if(room==='street'){
   const curb=Math.min(Math.abs(z+21),Math.abs(z-14),Math.abs(z-45))
   const green=Math.max(near(5,30,25).gain,near(-18,-32,24).gain,near(-28,53,17).gain)
   bed('roads',(.125+.27*clamp(1-curb/15))*(night?.66:1))
   bed(night?'insects':'birds',(.043+.25*green)*(night?.32:1))
   bed('water',.46*clamp((z-44)/9))
   area('fountain',.44,5,30,11)
   area('office',.22,-57,26,12)
 }else if(['boardroom','client','control'].includes(room)){
   bed('air',.12);bed('office',room==='boardroom'?.073:.154)
   fx('notes',['page','keyb','keyc'],room==='control'?0:-5,-1,12,.42,4,7)
   fx('files',['page','stamp','print'],room==='control'?-8:5,-4,10,.32,9,16,3.2)
 }else if(room==='office'||room==='hub'){
   bed('air',.14);bed('office',room==='office'?.215:.185)
   if(room==='office'){
     fx('front',['keyb','keyc','page'],-3.32,9.5,10,.48,4,7)
     fx('meeting',['page','stamp'],-2,.5,9,.32,5,10)
     fx('talk',['page','keya'],5.89,.1,8,.29,4,9,1.8)
     fx('terminal',['keya','keyb','keyc'],3.6,-10,12,.44,4,6)
     fx('analyst',['keyc','keya','page'],-4,-13,11,.43,4,7,1.6)
     fx('printer',['print'],4.4,-16,12,.35,13,20,5)
   }else{
     for(const s of [-1,1])for(const j of [9,-2,-14]){
       const u=11*s-.89,v=j-2.96
       fx('worker'+s+'/'+j,j===-14&&s<0?['page','stamp','keyc']:['keya','keyc','keyb','page'],u,v,10.5,.56,3.9,6.3,.45)
     }
     fx('copier',['print','stamp'],-6.4,10,8,.29,10,16,3)
     fx('desk',['page','stamp','keya'],0,10.5,8,.42,4,9,1)
     fx('break',['pour','cup'],0,-20,8,.46,5,9)
     const mealRush=(time>=660&&time<840)||(time>=1020&&time<1200)
     area('dining',mealRush?.36:.245,11,18.7,11)
     area('pan',.14,11,16,6.7)
     fx('tray',['tray','cup','dish'],11,16.4,9,.36,3,7,.32)
     fx('tables',['cup','dish'],6.7,19.5,7,.29,4,8,2)
   }
 }else if(room==='home'){
   bed('inside',night?.122:.19)
   area('air',.11,6,1,7)
   if(!night)area('birds',.078,-7,0,10)
 }else if(room!=='menu'){
   bed('air',.105)
   if(room==='food'||room==='snack'||room==='cafe'){
     const peak=(time>=660&&time<840)||(time>=1020&&time<1200)
     bed(room==='food'?'dining':'cafe',(room==='cafe'?.21:.27)*(peak?1.18:.94))
     if(room!=='cafe')area('pan',room==='food'?.285:.18,.6,-4,12)
     fx('diner',['cup','dish'],4,2,11,.35,4,7,1.72)
     fx('table',['cup','tray'],-4.5,-1.3,11,.25,5,9,3.67)
     fx('clerk',room==='cafe'?['latte','pour','cup']:['tray','cup','dish'],.34,-4.5,13,.355,6,10,.45)
   }
   if(room==='suits'){
     bed('inside',.156)
     fx('clerk',['sew','bag'],.34,-4.5,14,.38,6,10)
   }
   if(room==='shop'){
     bed('office',.16)
     fx('clerk',['till','bag'],.34,-4.5,13,.49,4,8)
     fx('customer',['bag'],3.1,2,8,.24,7,11,2)
   }
 }
 return {mix,sources}
}

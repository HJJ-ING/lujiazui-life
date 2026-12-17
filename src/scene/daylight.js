import {T} from './kit.js'
import {air} from './horizon.js'
import {roadMirror,illuminated} from './boulevard.js'
export const looks=['随时间变化','雨后街道','落日余晖','深夜灯下','晴朗白天']
const sat=v=>Math.max(0,Math.min(1,v))
export function conditions(index,time){
 const dark=sat(Math.max((time-1070)/94,(405-time)/77))
 const dawn=sat(1-Math.abs(time-416)/164),sunset=sat(1-Math.abs(time-1064)/119)
 const live=[dark,Math.max(dawn,sunset)*(1-dark),.48+.35*dark]
 const [night,gold,rain]=[live,[.12,0,1],[.043,1,.48],[1,0,.62],[0,0,.035]][index]||live
 return {night,gold,rain}
}
export function nearestPoles(lights,p){
 let a=Infinity,b=Infinity,i=0,j=0
 for(let k=0;k<lights.length;k++){
  const [x,z]=lights[k],d=(x-p.x)**2+(z-p.z)**2
  if(d<a){b=a;j=i;a=d;i=k}
  else if(d<b){b=d;j=k}
 }
 return [[...lights[i],Math.sqrt(a)],[...lights[j],Math.sqrt(b)]]
}
// The full street shadow map is cached. Characters have a second, skinned
// silhouette projected onto the sidewalk, with one stencil write per pixel.
function silhouette(actor){
 const source=actor.pieces
 const axis={value:new T.Vector2()},amount={value:.37},ground={value:.064}
 const mat=new T.MeshBasicMaterial({transparent:true,color:0x060b13,depthWrite:false,side:T.DoubleSide,stencilWrite:true,
  stencilFunc:T.EqualStencilFunc,stencilRef:0,stencilZPass:T.IncrementStencilOp})
 mat.forceSinglePass=true
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{axis,ground})
  shader.vertexShader='uniform vec2 axis;uniform float ground;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec4 at=modelMatrix*vec4(transformed,1.);
    at.xz+=axis*max(0.,at.y-ground);
    at.y=ground;
    vec4 mvPosition=viewMatrix*at;
    gl_Position=projectionMatrix*mvPosition;`)
 }
 const plane=new T.Group()
 actor.body.add(plane)
 for(const [id,orig] of Object.entries(source)){
  if(['brows','eyes'].includes(id))continue
  const copy=new T.SkinnedMesh(orig.geometry,mat)
  plane.add(copy);copy.bind(actor.rig,new T.Matrix4())
  copy.frustumCulled=false;copy.renderOrder=3
 }
 return (dayDir,lights,dark,weight,visible)=>{
  plane.visible=visible
  if(!visible)return
  const p=actor.root.position
  const [x,z,d]=lights[0]
  const direct=dark*sat((11.5-d)/5.5)*sat((lights[1][2]-d)/1.61)
  axis.value.set(-dayDir.x/Math.max(dayDir.y,.29),-dayDir.z/Math.max(dayDir.y,.29))
  if(direct>0){
   const k=direct/3.43
   axis.value.multiplyScalar(1-direct);axis.value.x+=k*(p.x-x);axis.value.y+=k*(p.z-z)
  }
  mat.opacity=amount.value*(weight*(1-dark)+.27*dark+1.06*direct)
  ground.value=p.z>49?.036:.059
 }
}
const c=new T.Color()
export function streetLighting(renderer,scene,camera,sun,outside,actor){
 const renderMirror=roadMirror(renderer,scene,camera)
 const {hemi,rim}=sun.atmosphere
 const shadow=silhouette(actor)
 const bulbs=[0,1].map(i=>{
  const l=new T.PointLight(0xffddae,0,12,1.75);scene.add(l)
  return l
 })
 let previous='',wasOutdoor=false,low=false,mode=0
 const key='ljz-scene-6'
 try{
   let [value,s]=JSON.parse(localStorage.getItem(key)||'[0,false]')
   if(Number.isInteger(value)&&looks[value])mode=value
   low=s===true
 }catch{}
 const store=()=>{try{localStorage.setItem(key,JSON.stringify([mode,low]))}catch{}}
 function update(isStreet,inside,time,t,traffic){
   if(!isStreet){
    if(wasOutdoor||!inside){for(const l of bulbs)l.intensity=0;illuminated(0,0,0);renderMirror(0,t);previous=''}
    if(inside)sun.evening(0)
    shadow(null,null,0,0,false)
    wasOutdoor=false
    return
   }
   wasOutdoor=true
   const {night:n,gold:a,rain:r}=conditions(mode,time)
   const id=mode+'_'+Math.round(a*8)+'_'+Math.round(n*8)+'_'+low,changed=id!==previous
   if(changed){
    // Snap only the large static map, to avoid a second city render every frame.
    previous=id
    const k=Math.round(a*8)/8
    sun.position.set(59+k*35,80-55*k,41-26*k)
    air.sun.value.copy(sun.position).normalize()
    sun.shadow.normalBias=.039
    renderer.shadowMap.needsUpdate=true
   }
   sun.evening(n);air.wet.value=r;air.gold.value=a
   sun.intensity=(3.65-2.36*r+.87*a)*(1-n)+.178*n
   sun.color.setHex(0xffefd4).lerp(c.setHex(0xffac69),a).lerp(c.setHex(0xb2c6fb),n)
   rim.intensity=.61+.48*a-.46*n
   rim.color.setHex(0xc9dfff).lerp(c.setHex(0x8098dc),n)
   hemi.intensity=1.39+.43*r-.49*a-1.116*n
   hemi.color.setHex(0xedf5ff).lerp(c.setHex(0xb4c6ed),n)
   hemi.groundColor.setHex(0x8d8481).lerp(c.setHex(0xffb794),a*.53).lerp(c.setHex(0x777e9b),n)
   scene.fog.density=.0056+.0052*r-.002*n
   scene.fog.color.setHex(0xb3bfce).lerp(c.setHex(0xffbd88),a).lerp(c.setHex(0x172039),n)
   illuminated(n,a,r)
   const p=actor.root.position,lamps=nearestPoles(outside.lamps,p)
   for(let j=0;j<2;j++){
    const [x,z,d]=lamps[j]
    bulbs[j].position.set(x,4.56,z)
    bulbs[j].intensity=(n*59+5*a)*sat((11-d)/3.7)
   }
   const gain=1.14-.65*r+.22*a
   shadow(air.sun.value,lamps,n,gain,true)
   if(traffic)for(const who of traffic.pedestrians){
     const q=who.actor.root
     const close=!low&&q.visible&&p.distanceToSquared(q.position)<420
     if(!who.cast&&close)who.cast=silhouette(who.actor)
     who.cast?.(air.sun.value,close?nearestPoles(outside.lamps,q.position):lamps,n,gain,close)
   }
   renderMirror(low||r<.06?0:r,t,changed)
 }
 return {update,get mode(){return mode},get low(){return low},
  preset(i){if(!looks[i])return;mode=i;previous='';store()},
  quality(){low=!low;previous='';store()}}
}

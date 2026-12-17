import {T,group,box,sign,canvas,cyl,beam,shadow,noise,ball,glow} from './kit.js'
import {photos} from './library.js'
const texes=new Map(),cache=new Map()
export function finish(name,u=1,v=1,tint=0xffffff,k=1){
 const key=[name,u,v,tint,k].join('/')
 if(!cache.has(key)){
   // Share decoded textures between all rooms, with UV repeat per material.
   const color=new T.Color(tint).multiplyScalar(k)
   const material=new T.MeshLambertMaterial({color})
   cache.set(key,material)
   if(typeof window!=='undefined'){
     let entry=texes.get(name)
     if(!entry){
       entry={waiting:[]}
       texes.set(name,entry)
       new T.TextureLoader().load(photos[name]||'texture/'+name+(name==='wool'?'.webp':'.jpg'),base=>{
         base.colorSpace=T.SRGBColorSpace;base.anisotropy=4;base.wrapS=base.wrapT=T.RepeatWrapping
         entry.base=base
         for(const bind of entry.waiting)bind(base)
         entry.waiting.length=0
       },undefined,()=>{entry.failed=true;entry.waiting.length=0;console.warn('贴图读取失败',name)})
     }
     const bind=base=>{
       const map=base.clone()
       map.repeat.set(u,v)
       material.map=map
       material.needsUpdate=true
     }
     if(entry.base)bind(entry.base)
     else if(!entry.failed)entry.waiting.push(bind)
   }
 }
 return cache.get(key)
}
export const oak=()=>finish('brown_planks_03',1,1,0xffcc9e,1.68)
export const walnut=()=>finish('wood_table_001',1,1,0xffeee1,2.9)
export const silk=glow(0xffebc1)
export const black=0x262c2e
export const brass=0xbd8d4a
export function slab(g,m,x,y,z,w,d){
 const o=sign(g,m,x,y,z,w,d);o.rotation.x=-Math.PI/2;return o
}
function painted(id,draw,size=512){
 if(!cache.has(id))cache.set(id,canvas(size,size,draw))
 return cache.get(id)
}
export function pool(g,x,z,w,d,y=.018){
 const m=painted('pool',c=>{
  const grad=c.createRadialGradient(256,256,0,256,256,255)
  grad.addColorStop(0,'rgba(255,215,140,.38)');grad.addColorStop(.55,'rgba(255,219,144,.15)');grad.addColorStop(1,'rgba(255,224,150,0)')
  c.fillStyle=grad;c.fillRect(0,0,512,512)
 })
 m.depthWrite=false;slab(g,m,x,y,z,w,d)
}
export function patina(g,w,d){
 const mat=painted('patina',c=>{
  for(let i=0;i<64;i++){
   c.strokeStyle='rgba(37,19,12,'+(.04*(1-i/64)**4)+')'
   c.strokeRect(i,i,512-2*i,512-2*i)
  }
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
   c.fillStyle='rgba(255,234,189,.19)';c.beginPath()
   const x=17+j*37,y=22+i*94
   c.moveTo(x,y);c.lineTo(x+30,y);c.lineTo(x+100,y+79);c.lineTo(x+70,y+79);c.fill()
  }
 })
 mat.alphaTest=.012;mat.depthWrite=false;slab(g,mat,0,.012,0,w,d)
}
export function pendant(g,x,z,y,ceiling=4.75,r=.38,round=false){
 cyl(g,black,x,(y+ceiling)/2,z,.014,ceiling-y)
 cyl(g,brass,x,y+.15,z,r*.27,.24,16)
 if(round)ball(g,silk,x,y-.08,z,r,1,3)
 else{
  cyl(g,black,x,y,z,r,r*.62,32,.29)
  cyl(g,silk,x,y-r*.307,z,r*.94,.032,32)
  cyl(g,brass,x,y-r*.28,z,r*1.01,.032,32)
 }
 pool(g,x,z,4,3.6)
}
export function leaf(g,x,y,z,r,kind=0,i=0){
 const mat=painted('foliage'+kind,(c,w)=>{
   const colors=[['#173728','#315739','#52743c','#798c49','#9fb464'],['#263923','#4e6635','#758544','#948d39','#c3aa54'],['#214530','#316944','#3a7544','#588944','#84ad5a'],['#0e3025','#174734','#2a6c4a','#699254','#a4be76']][kind]
   for(let k=0;k<37;k++){
     const a=k*2.4,dist=Math.sqrt(noise(107*k))*.395,X=w*(.5+Math.sin(a)*dist),Y=w*(.52+Math.cos(a)*dist)
     for(let j=0;j<59;j++){
      const t=k*55+j,b=noise(t+23)*6.28,l=w*(.007+.019*noise(t+6)),x=X+w*(noise(t+13)-.5)*.21,v=Y+w*(noise(t+18)-.5)*.21
      c.fillStyle=colors[Math.min(4,Math.max(0,Math.floor((1-v/w)*3+noise(t)*2.8-.8)))]
      c.beginPath();c.ellipse(x,v,l,l*(.34+.19*noise(t)),b,0,6.284);c.fill()
       c.strokeStyle='rgba(228,235,176,.23)';c.lineWidth=.66;c.beginPath();c.moveTo(x-l*Math.cos(b)*.8,v-l*Math.sin(b)*.8);c.lineTo(x+l*Math.cos(b)*.83,v+l*Math.sin(b)*.83);c.stroke()
     }
   }
  })
 if(!mat.foliage){
  mat.foliage=new T.MeshLambertMaterial({map:mat.map,side:T.DoubleSide,color:0xc9c6ac,alphaTest:.52})
 }
 for(let k=0;k<3;k++){
  const o=sign(g,mat.foliage,x,y,z,r*2,r*1.8,k*1.04+i)
  o.rotation.x=(k-1)*.61;o.rotation.z=.1*noise(i+k)
 }
}
export function botanical(g,x,z,size=1,flower=false){
 const b=group(g,x,0,z);b.scale.setScalar(size)
 cyl(b,0x945135,0,.23,0,.205,.46,18,1.39);cyl(b,0xb26748,0,.43,0,.297,.07,18)
 cyl(b,0x382823,0,.47,0,.26,.034,18)
 for(let i=0;i<6;i++){
  const a=i*2.4,dx=Math.sin(a),dz=Math.cos(a),h=.64+noise(i)*.7
  beam(b,0x43682e,[0,.42,0],[dx*.27,h,dz*.27],.015)
  for(let j=0;j<3;j++){
   const o=ball(b,[0x27704b,0x62933e,0x2e5736][j],dx*(.32-j*.045),h-.14*j,dz*(.32-j*.045),.082,2.32,1)
   o.rotation.order='YXZ';o.rotation.y=a+Math.sin(j*3)*.6;o.rotation.x=.58+j*.39;o.scale.z=.028
  }
  if(flower)for(let j=0;j<5;j++)ball(b,i%2?0xffbc6f:0xffefe9,dx*.26+.044*Math.sin(j*1.256),h+.095,dz*.26+.044*Math.cos(j*1.256),.043,.8,1)
 }
 shadow(g,x,z,.73*size,.64*size)
}
export function panelArt(g,x,y,z,w,h,n=0,rot=0){
 const b=group(g,x,y,z);b.rotation.y=rot
 box(b,brass,0,0,0,w+.08,h+.08,.09)
 const mat=painted('art'+n,(c,a)=>{
  c.fillStyle=n%2?'#e3d5b9':'#f6efdf';c.fillRect(0,0,a,a)
  c.fillStyle='#bd593b';c.beginPath();c.arc(n%2?310:194,164,80,0,6.29);c.fill()
  for(let i=0;i<6;i++){
   c.fillStyle=['#cabda8','#b8b4a2','#72948b','#547c7d','#2e5350','#1a3136'][i]
   c.beginPath();c.moveTo(0,512)
   for(let k=0;k<=512;k++)c.lineTo(k,238+i*37+62*Math.sin(n+i*.7+k*.014)+noise(k+n)*6)
   c.lineTo(512,512);c.fill()
  }
  c.strokeStyle='#eed29c';c.lineWidth=4;c.strokeRect(21,21,470,470)
 })
 sign(b,mat,0,0,.048,w,h)
}
export function bench(g,x,z,w=2.42){
 for(const s of [-1,1]){
  const a=x+s*w*.39
  box(g,black,a,.245,z,.085,.46,.47);box(g,black,a,.66,z-.27,.08,.55,.08)
 }
 for(let j=-2;j<=2;j++)box(g,oak(),x,.48,z+j*.11,w,.06,.094)
 for(let j=0;j<3;j++)box(g,oak(),x,.63+j*.12,z-.25,w,.1,.06)
 shadow(g,x,z,w*.73,.8)
}

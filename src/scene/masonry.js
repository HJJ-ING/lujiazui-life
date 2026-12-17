import {T,group,box,ball,cyl,beam,noise,sign,label,glow} from './kit.js'
import {curtain} from './horizon.js'
import {finish,leaf} from './surface.js'
const gray=0x706a60,stone=0xb5a692,frame=0x272625
let glass
export function displayGlass(b,x,y,z,w,h,angle=0){
 if(!glass){
  glass=curtain(1).clone()
  glass.uniforms=curtain(1).uniforms
  glass.transparent=true;glass.depthWrite=false
  glass.fragmentShader=glass.fragmentShader.replace('float haze=', 'base=image*.84;float haze=')
   .replace('#include <colorspace_fragment>', 'gl_FragColor.a=.14+.38*fres;\n #include <colorspace_fragment>')
 }
 sign(b,glass,x,y,z,w,h,angle)
}
const inside=new T.MeshLambertMaterial({color:0xb09676,emissive:0xffce84,emissiveIntensity:.19})
const skyLamp=glow(0xffdb93)
function sash(side,x,y,k,wide=false){
 const w=wide?2.29:1.42,h=wide?2.43:1.78
 box(side,stone,x,y,.042,w+.234,h+.237,.132)
 box(side,frame,x,y,.113,w+.102,h+.072,.061)
 const lit=noise(k+36)>.63
 box(side,lit?inside:curtain(k%4),x,y,.157,w,h,.036)
 if(lit){
  for(let i=0;i<3;i++)box(side,0x876243,x-w*.44+.104*i,y,.19,.065,h,.018)
  box(side,skyLamp,x,y+.49,.19,w*.71,.051,.019)
 }
 for(const i of [-1,0,1])box(side,frame,x+i*w*.48,y,.205,.048,h,.059)
 box(side,frame,x,y+h*.22,.203,w,.046,.062)
 box(side,stone,x,y-h*.5-.095,.165,w+.33,.101,.504)
 box(side,gray,x,y+h*.5+.101,.138,w+.32,.073,.352)
}
function balcony(o,x,y,w){
 box(o,stone,x,y,.482,w,.141,.95)
 box(o,frame,x,y+.886,.938,w,.052,.051)
 for(const s of [-1,1])box(o,frame,x+s*w*.49,y+.888,.504,.044,.049,.852)
 for(let z=0;z<=w;z+=.185)box(o,frame,x+z-w/2,y+.456,.934,.021,.838,.019)
 box(o,0x774b34,x-.28,y+.212,.645,1.37,.29,.31)
 for(let i=-2;i<=2;i++)leaf(o,x-.274+i*.26,y+.52,.664,.323,3,i)
}
export function sideWalls(b,w,h,key,depth){
 const home=key==='home',floors=Math.floor((h-4.3)/2.75)
 const service=group(b,-w*.19,h+.61,-depth*.628)
 box(service,0x797773,0,0,0,w*.39,1.21,3.4)
 box(service,0x343636,0,.65,0,w*.409,.152,3.59)
 for(let j=0;j<5;j++)box(service,0x373834,0,j*.185-.366,1.739,w*.337,.056,.086)
 for(const s of [-1,1]){
  const o=group(b,s*w*.5,0,-(depth+1.345)*.5);o.rotation.y=s*1.570796
  o.scale.x=(depth-1.345)/8.69
  box(o,gray,0,.24,.058,8.69,.49,.13)
  box(o,stone,0,3.817,.111,8.7,.185,.28)
  for(let i=-1;i<=1;i++)sash(o,i*2.63,1.928,5+i,true)
  for(let j=0;j<floors;j++){
   const y=5.785+j*2.85
   for(let i=-1;i<=1;i++)sash(o,i*2.63,y,j*8+i+5)
   if(home||j%2===0)balcony(o,-2.63*s,y-1.012,2.151)
   box(o,stone,0,y+1.24,.101,8.67,.091,.221)
  }
  for(const t of [-1,1]){
    cyl(o,gray,4.099*t,h*.5,.139,.07,h)
    for(let j=0;j<h;j+=2.43)box(o,0x4b4946,4.099*t,j+.246,.129,.16,.049,.218)
  }
 }
 const back=group(b,0,0,-depth-.012);back.rotation.y=Math.PI
 box(back,stone,0,.231,.087,w,.474,.19)
 const n=Math.floor(w/2.49)
 for(let j=-1;j<floors;j++){
  const y=j<0?1.929:5.76+j*2.85
  for(let i=0;i<n;i++){
   const x=(i-(n-1)*.5)*(w-.76)/n
   if(j===-1&&i===1){
    box(back,frame,x,1.42,.078,1.67,2.866,.178)
    box(back,gray,x,1.39,.185,1.493,2.711,.1)
    for(const s of [-1,1])box(back,frame,x+.28*s,1.97,.261,.39,.76,.038)
    box(back,skyLamp,x,2.979,.225,.8,.063,.381)
    label(back,'后勤通道',x,1.272,.242,.944,.216,'#dfdfd2','#283331',0)
   }else sash(back,x,y,5+j*7+i)
  }
  box(back,stone,0,y+1.393,.094,w,.091,.232)
 }
 for(const s of [-1,1]){
  const o=group(b,s*(w*.5-.413),0,-.18)
  box(o,gray,0,2.33,.531,.391,.137,.303)
  box(o,skyLamp,0,2.111,.531,.234,.313,.24)
  box(o,gray,0,1.91,.531,.302,.077,.302)
  if(home)for(let i=0;i<4;i++)balcony(b,s*5.736,4.815+i*6,3.56)
 }
}
const stoneWall=()=>finish('marble_01',1,1.4,0xd9cfc0,1.11)
export function lobbyDetails(b){
 for(const s of [-1,1]){
  const fac=group(b,s*10.14,0,-6.87)
  fac.rotation.y=s*Math.PI/2
  for(let i=0;i<8;i++){
   const x=(i-3.5)*2.21
   box(fac,curtain(1),x,2.3,.055,2.142,4.5,.095)
   box(fac,stoneWall(),x-1.114,2.3,.075,.133,4.51,.21)
   box(fac,0x4b5159,x,2.879,.112,2.21,.1,.163)
  }
  const x=s*8.3
  box(b,0x454438,x,5.225,4.186,3.323,1.321,.091)
  for(let j=-6;j<=6;j++)box(b,0x9f8967,x+j*.239,5.21,4.24,.051,1.36,.066)
  for(let j=0;j<5;j++)box(b,skyLamp,s*(1+j*2.16),4.298,3.407,.126,.039,1.08)
  for(const i of [1,5,9]){
   const xx=s*i
   box(b,0x1e252c,xx,.292,2.334,1.97,.462,.17)
   for(let h of [1.32,1.376])box(b,0xacb5a8,xx,h,2.33,1.857,.024,.044)
  }
  for(let y=0;y<3;y++)box(b,0x58432e,s*.311,1.34+y*.236,2.726,.062,.071,.111)
  box(b,0x483d26,s*.311,1.555,2.781,.053,.849,.093)
  box(b,0xf3d9a2,s*.311,1.555,2.823,.029,.773,.024)
  const rear=group(b,s*5.25,0,-16.26);rear.rotation.y=Math.PI
  for(let k=0;k<4;k++)sash(rear,(k-1.5)*2.331,2.49,k+2,true)
 }
 for(let j=0;j<13;j++)box(b,0x646664,0,4.316,2.72+j*.115,20.69,.036,.039)
 label(b,'LUJIAZUI  SECURITIES',0,4.667,4.211,4.646,.194,'#ccb98f')
 label(b,'总部大厅   /   LOBBY',0,2.908,2.627,1.91,.238,'#f9e6c7','#162633')
}
const apples=[0xe7962a,0x9aaa54,0xb9392a].map(color=>{
 const m=new T.MeshStandardMaterial({color,roughness:.48})
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float speck=fract(sin(dot(floor(vViewPosition.xy*310.),vec2(21.84,32.95)))*3617.);
   diffuseColor.rgb*=.91+.13*speck;`)
 }
 return m
})
export function freshFruit(p,i){
 const x=i*.59
 for(let j=0;j<17;j++){
  const upper=j>11,dx=x+((j%3)-1)*.16,dy=1.079+(upper?.134:0),dz=upper?.15*(Math.floor(j/3)-4):Math.floor(j/3)*.174-.215
  const radius=.083+noise(j+6)*.007
  const fruit=ball(p,apples[i+1],dx,dy,dz,radius,i===0?1.12:.958,4)
  fruit.rotation.z=noise(j)*.435-.21
  beam(p,0x573c26,[dx,dy+.071,dz],[dx+.014,dy+.109,dz],.005)
  const l=ball(p,0x41621f,dx+.022,dy+.09,dz,.032,.32,1);l.scale.z=.015;l.rotation.z=.47
 }
 label(p,['赣南橙','青梨','红富士'][i+1],x,.951,.467,.416,.123,'#201d15','#ead186')
}

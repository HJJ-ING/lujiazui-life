import {T,mesh,box,beam,ball,glow,label} from './kit.js'
import {coachFinish} from './horizon.js'
const shapes=new Map()
function coachwork(g,key,paint,profile){
 if(!shapes.has(key)){
  // Each section follows the rocker panel, shoulder, waist and crown.
  const pos=[],index=[]
  for(const [x,bottom,top,width,taper] of profile){
   const half=[[0,0],[.86,0],[.971,.092],[1,.27],[.996,.61],[.982,.76],[.94,.906],[.831,.974],[.54,.997],[0,1]]
   const ring=half.concat(half.slice(1,-1).reverse().map(([z,y])=>[-z,y]))
   for(const [z,y] of ring)pos.push(x,bottom+y*(top-bottom),z*width*(1-y*taper))
  }
  for(let i=0;i<profile.length-1;i++)for(let k=0;k<18;k++){
    const a=18*i+k,b=18*i+(k+1)%18
    index.push(a,a+18,b,b,a+18,b+18)
  }
  const end=(profile.length-1)*18
  for(let i=1;i<17;i++)index.push(0,i,i+1,end,end+i+1,end+i)
  const geo=new T.BufferGeometry()
  geo.setIndex(index);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals()
  shapes.set(key,geo)
 }
 mesh(g,shapes.get(key),paint,0,0,0)
}
const strip=glow(0xfff6ce),brake=glow(0xe53321)
export function sedan(g,hue,i){
 const paint=coachFinish(hue)
 const trim=0x293036
 coachwork(g,'base',paint,[[-2.17,.41,.82,.65,.06],[-2.13,.345,.936,.809,.031],[-1.935,.283,1.032,.915,.022],[-1.55,.276,1.057,.931,.034],[-.78,.271,1.036,.931,.041],[.56,.271,1.013,.93,.031],[1.28,.246,.99,.925,.032],[1.795,.285,.917,.915,.045],[2.053,.322,.825,.872,.054],[2.166,.36,.748,.704,.08]])
 const suv=i===2||i===4,roof=suv?1.64:1.481
 const back=suv?-1.39:-.944
 coachwork(g,'window'+suv,coachFinish(0,true),[[-1.68,.934,1.041,.774,.028],[-1.58,.936,1.12,.823,.054],[back,.938,roof-.042,.865,.185],[-.45,.94,roof,.866,.173],[.311,.96,roof-.028,.865,.166],[.514,.96,roof-.103,.857,.155],[1.126,.94,1.126,.811,.056],[1.328,.913,1.002,.786,.034]])
 coachwork(g,'top'+suv,paint,[[back-.092,roof-.124,roof-.078,.635,.06],[back+.073,roof-.074,roof-.001,.725,.035],[-.45,roof-.042,roof+.037,.727,.015],[.28,roof-.094,roof,.726,.02],[.477,roof-.137,roof-.083,.64,.02]])
 if(i===0){
  box(g,strip,-.23,1.606,0,.49,.168,.268)
  for(const s of [-1,1])label(g,'出租',-.23,1.605,.14*s,.401,.141,'#173136','',s<0?Math.PI:0)
 }
 for(const s of [-1,1]){
  const body=(a,b,r,c=paint)=>beam(g,c,[a[0],a[1],a[2]*s],[b[0],b[1],b[2]*s],r)
  body([back,roof-.089,.687],[-1.64,1.004,.776],.053)
  body([.39,roof-.091,.689],[1.21,.99,.824],.044)
  body([-.22,roof-.069,.713],[-.259,.99,.864],.053,trim)
  body([-1.57,1.015,.855],[1.239,.983,.86],.017,0xbfc8ce)
  body([-.166,.323,.935],[-.182,1.002,.89],.009,trim)
  body([-1.164,.298,.92],[1.23,.298,.92],.031,trim)
  body([-.97,.336,.932],[-1.18,1.014,.868],.006,trim)
  body([1.04,.335,.932],[.972,.986,.864],.006,trim)
  body([-1.72,.728,.932],[1.78,.684,.927],.007,paint)
  for(const x of [-.924,-.052]){
   box(g,trim,x,.873,s*.876,.187,.044,.044)
   box(g,0xc1c0b9,x,.881,s*.902,.162,.028,.017)
  }
  body([.834,1,.813],[.81,1.091,.975],.035,trim)
  const wing=ball(g,paint,.817,1.102,s*1.012,.104,.633,2);wing.scale.z*=1.36
  for(const x of [-1.352,1.352]){
   const arch=new T.Mesh(new T.TorusGeometry(.410,.028,7,30,Math.PI),paint)
   arch.position.set(x,.386,s*.937);g.add(arch)
   const well=new T.Mesh(new T.CircleGeometry(.424,44,0,Math.PI),new T.MeshLambertMaterial({color:0x090d10,side:T.DoubleSide}))
   well.position.set(x,.386,s*.939);g.add(well)
  }
  const head=box(g,strip,2.059,.718,.55*s,.072,.059,.482);head.rotation.y=.418*s
  box(g,trim,-2.12,.791,.538*s,.059,.164,.429).rotation.y=-.301*s
  box(g,brake,-2.137,.821,.541*s,.048,.052,.419).rotation.y=-.301*s
  box(g,0x970e07,-2.145,.776,.54*s,.038,.044,.424).rotation.y=-.301*s
  body([1.986,.756,.812],[1.771,.803,.863],.027,strip)
 }
 box(g,trim,2.128,.502,0,.054,.228,1.309)
 box(g,trim,2.143,.716,0,.041,.099,.72)
 box(g,0x242729,-2.159,.357,0,.066,.092,1.22)
 box(g,0x848587,-2.182,.43,0,.018,.014,1.13)
 box(g,brake,-2.169,.794,0,.021,.038,.916)
 for(const s of [-1,1]){
  box(g,0x091823,s*2.186,.526,0,.054,.177,.493)
  const plate=label(g,'沪 A · '+['57J23','65F16','39S27','19Y88','6E517'][i],s*2.217,.526,0,.447,.146,'#f7faff','#17457c',s*Math.PI/2)
  plate.material.depthWrite=false
  box(g,0xb8b7ac,s*2.18,.375,0,.038,.018,1.14)
  box(g,trim,-2.159,.4,.49*s,.084,.094,.215)
  box(g,0x121316,2.1,.482,.617*s,.079,.112,.184).rotation.y=s*.354
  box(g,strip,2.11,.494,.591*s,.052,.021,.152).rotation.y=s*.354
  box(g,brake,-2.14,.734,.529*s,.051,.016,.416).rotation.y=-.301*s
  for(let j=0;j<5;j++)box(g,0x44454a,2.174,.474+j*.04,s*.431,.013,.012,.41)
 }
 box(g,0xb7b8bb,-2.18,.87,0,.03,.045,.096)
 box(g,0x25272a,-2.115,.963,0,.035,.026,1.26)
}

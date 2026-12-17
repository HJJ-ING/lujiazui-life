import {T,group,box,ball,cyl,label,shadow,glow,batch,noise,beam} from './kit.js'
import {storefront,shopDepth,planter,treeCrown,garden} from './lanes.js'
import {finish,slab,leaf,botanical} from './surface.js'
import {lobbyDetails} from './masonry.js'
import {lamp,asphalt,beams,roadDetails} from './boulevard.js'
import {coachFinish} from './horizon.js'
import {sedan} from './saloon.js'
import {curtain,waterSurface,riverTime} from './horizon.js'
import {skyline} from './city.js'
import {districts,buildingSites} from '../model/places.js'
import {person} from '../controls/player.js'
import {route} from '../controls/path.js'
const white=0xc6c4b9,dark=0x24384c,glass=0x386784,metal=0x97baca,wood=0x974e38
const light=glow(0xffdf95),mint=glow(0x67edd2)
function hq(g){
 const b=group(g)
 lobbyDetails(b)
 box(b,0x234a62,0,27.5,-7,20,55,18)
 for(let i=0;i<37;i++){
   const y=6+i*1.33
   box(b,curtain(0),0,y,-7,20.21,1.17,18.25)
   box(b,0x425362,0,y+.61,-7,20.27,.067,18.33)
 }
 for(let x=-10;x<=10;x+=2)for(const z of [2.25,-16.25])box(b,x%4?0x2a4a5e:white,x,30,z,.14,50,.19)
 for(const x of [-10,-6,-3,3,6,10])box(b,finish('marble_01',1,2),x,2.34,2.15,.37,4.68,.49)
 for(let x=-9;x<10;x+=2){
   box(b,curtain(2),x,2.18,2.1,1.89,4.35,.26)
   for(let y of [.27,2.85,3.92])box(b,metal,x,y,2.253,1.91,.037,.08)
   if(Math.abs(x)>3){box(b,light,x,2.72,2.244,1.275,.026,.015);box(b,metal,x,2.17,2.239,.053,4.22,.014)}
 }
 box(b,0x132634,0,5.15,2.62,21,1.67,3.1)
 box(b,light,0,4.29,4.16,21,.1,.056)
 label(b,'陆 家 嘴 证 券',0,5.33,4.19,7.86,1.13,'#ffeecc')
 for(const x of [-1,1]){
   box(b,dark,x,2,2.36,1.99,4,.26);box(b,curtain(2),x,2,2.52,1.9,3.93,.19)
   box(b,light,x*.16,1.5,2.68,.04,.8,.044)
 }
 box(b,dark,0,.018,3.7,5,.04,2.35)
 for(let i=0;i<3;i++)box(b,mint,0,.051,4.95+i*.48,1.43-i*.27,.02,.09)
}
// Each line has its own stops. Use the same positions for the street signs and dwell times.
const roads=[-21,14,45]
const stations=[
 [[-61,'江畔公寓'],[63,'世纪书亭']],
 [[-59,'地铁广场'],[8,'证券总部']],
 [[-34,'滨江步道'],[59,'轮渡码头']]
]
function vehicle(parent,i){
 const g=group(parent),paint=[0xf6b940,0xedf4ed,0x375881,0x983143,0x16807b,0x445563][i%6],bus=i%6===5
 const len=bus?7.4:4.32
 if(bus)box(g,paint,0,.69,0,len,.7,1.81)
 if(bus){
  box(g,white,0,1.65,0,len,1.75,1.8)
  box(g,coachFinish(0,true),0,1.82,0,len+.04,1.04,1.83)
  for(let j=-3;j<=3;j++)box(g,dark,j,1.82,0,.081,1.04,1.87)
  box(g,paint,0,2.61,0,len+.11,.19,1.84)
  box(g,metal,-.3,2.744,0,3.05,.17,1.28)
  for(let s of [-1,1]){
   box(g,dark,3.757,1.834,s*.52,.035,.86,.032)
   box(g,0xeae4d2,0,.98,s*.922,7.37,.073,.027)
   for(const x of [2.94,-.62]){
    box(g,0x16242d,x,1.364,s*.946,.836,2.22,.047)
    for(const n of [-1,1])box(g,coachFinish(0,true),x+.198*n,1.445,s*.982,.33,1.886,.038)
   }
   box(g,dark,3.581,2.158,s*1.09,.126,.37,.16)
   beam(g,dark,[3.47,2.31,s*.89],[3.58,2.31,s*1.09],.036)
  }
  for(const s of [-1,1])label(g,'滨江环线   06',0,1.86,s*.943,2.4,.47,'#ffe290','#111b25',s<0?Math.PI:0)
 }else{
  sedan(g,paint,i)
 }
 const rims=g.userData.rims=[]
 for(let s of [-1,1]){
  for(let side of [-1,1]){
   const wx=s*len*.313,wz=side*.861
   cyl(g,0x171819,wx,.395,wz,.393,.212,44).rotation.x=Math.PI/2
   cyl(g,0x393939,wx,.395,wz+side*.109,.272,.016,36).rotation.x=Math.PI/2
   cyl(g,0x202226,wx,.395,wz+side*.12,.24,.016,36).rotation.x=Math.PI/2
   cyl(g,0x514e4b,wx,.395,wz+side*.131,.186,.017,36).rotation.x=Math.PI/2
   const hub=group(g,wx,.395,wz+side*.15);rims.push(hub)
   for(let k=0;k<7;k++){const a=k*Math.PI/3.5;box(hub,0x908c85,0,0,0,.019,.527,.027).rotation.z=a}
   batch(hub)
   cyl(g,0x353736,wx,.395,wz+side*.17,.074,.027,20).rotation.x=Math.PI/2
  }
  if(!bus)continue
  box(g,light,len/2,.759,s*.62,.03,.158,.38)
  box(g,0xf44430,-len/2,.779,s*.62,.04,.207,.46)
 }
 if(bus)for(let s of [-1,1]){
   box(g,0x105ab1,s*(len/2+.032),.546,0,.04,.171,.52)
   box(g,0x2f3940,s*(len/2+.019),.403,0,.041,.086,1.664)
   box(g,0x242d35,s*(len/2+.018),.782,0,.034,.194,.744)
   box(g,metal,s*(len/2+.03),.89,0,.037,.03,1.54)
   box(g,metal,-.159,1.039,s*.921,2.92,.023,.024)
 }
 shadow(g,0,0,len*.77,1.51,.064)
 shadow(g,0,0,len*.6,1.276,.067)
 beams(g,len)
 for(const hub of rims)g.remove(hub)
 batch(g)
 for(const hub of rims)g.add(hub)
 g.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.receiveShadow=true})
 return g
}
function ferry(parent,j){
 const b=group(parent)
 box(b,0x13344d,0,-.08,0,10,1.13,2.51)
 for(let k=0;k<2;k++){
   box(b,white,0,.91+k,0,8.8-k*2,1.06,2.34)
   box(b,glass,0,1+k,0,8.9-k*2,.62,2.37)
 }
 box(b,j?0xd34d29:0x34769a,.94,2.76,0,.59,1,.8)
 return b
}
export function neighborhood(parent){
 const g=group(parent),solids=[],walls=[],trees=[],lamps=[]
 function block(x,z,w,d,tall=false){
  const a=[x-w/2,x+w/2,z-d/2,z+d/2];solids.push(a);if(tall)walls.push(a)
 }
 const far=group(parent,-13,0,-104);far.scale.setScalar(2.05);skyline(far)
 box(g,waterSurface(),0,-1.21,32,420,1.61,380)
 box(g,0xd2d5d2,0,-.513,-26,218,.985,166)
 slab(g,finish('concrete_pavement',43,33,0xe2e1df,1.87),0,-.016,-26,218,166)
 slab(g,finish('brown_planks_03',39,1,0xffe6be,1.8),0,.007,52.97,180,7.02)
  for(let x=-88;x<=88;x+=8){
  for(let j=1;j<8;j++)box(g,0x70787a,x+j,.52,56.2,.033,.933,.029)
  for(const v of [.19,.65])box(g,0x657279,x+4,v,56.2,8,.027,.027)
  box(g,metal,x,.49,56.2,.124,1,.12)
  for(let y of [.39,.95])box(g,metal,x+4,y,56.2,8,.068,.1)
 }
 for(const [j,z] of roads.entries()){
  for(const [x,name] of stations[j])for(const s of [-1,1]){
   const pos=z+s*4.56
   cyl(g,dark,x,1.15,pos,.059,2.3)
   box(g,0x167c70,x,2.21,pos,2.34,.66,.1)
   for(const k of [-1,1])label(g,'06  '+name,x,2.22,pos+.056*k,2.23,.54,'#fff5dc','',k<0?Math.PI:0)
   block(x,pos,.17,.17);trees.push([x,pos,1.21])
  }
  asphalt(g,0,.01,z,212,8,38,1.48)
  for(let x=-104;x<105;x+=4)box(g,white,x,.024,z,2.15,.016,.097)
  for(const s of [-1,1])box(g,white,0,.023,z+s*3.91,211,.014,.15)
  for(const x of [-69,-52,-25,0,25,52,69])for(let k=-4;k<=4;k++)box(g,0xbcbdb6,x+k*.53,.033,z,.33,.011,7.75)
 }
 for(const x of [-42,42]){
  asphalt(g,x,.004,-2.8,8,94,1.5,18)
  for(let z=-48;z<43;z+=4)box(g,white,x,.012,z,.11,.014,1.91)
 }
 roadDetails(g,roads)
 for(let x=-79;x<=80;x+=12){
  for(const z of [6.34,21.36]){
   if(Math.abs(x)<7||Math.abs(Math.abs(x)-42)<6||Math.abs(x+22)<6&&z>10||x>60&&z>10)continue
   if(z>10&&(Math.abs(x+22)<9.21||Math.abs(x-68)<9.21))continue
   planter(g,x,z,4.9);block(x,z,4.9,1.12)
  }
 }
 garden(g,block);hq(g);block(0,-6.72,20.44,18.76,true)
 for(const key of buildingSites){
   const w=storefront(g,key,block),[x,z]=districts.street[key]
   const d=shopDepth(key)+.565
   block(x,z-1.23-d*.5,w,d,true)
   if(['cafe','food'].includes(key))for(let s of [-1,1])block(x+s*4.27,z+1.3,3.24,1.48)
 }
 function tree(x,z,n){
   const scale=1.02+noise(n)*.727
   trees.push([x,z,1.52*scale])
   cyl(g,finish('brown_planks_03',1,.31,0x817567,1.57),x,1.32*scale,z,.141,2.74*scale,9,.65)
   for(const s of [-1,1]){
     beam(g,0x685745,[x,1.7*scale,z],[x+s*.73,2.6*scale,z],.063)
   }
   for(let j=0;j<4;j++){
    const a=n+j*1.57
    beam(g,0x4b3729,[x+.242*Math.cos(a),.025,z+.242*Math.sin(a)],[x,.553,z],.078)
   }
   treeCrown(g,x,z,n,scale)
   block(x,z,.32,.32)
 }
 for(let i=0;i<15;i++)for(const z of [-15.5,8,20,39.5,51]){
   const x=-83+i*11.8
   if(Math.abs(Math.abs(x)-42)<5||Math.abs(x)<4||z===8&&Math.abs(x+24)<2||z===51&&(Math.abs(x-53)<6||Math.abs(x+28)<7))continue
   if(z===20&&(Math.abs(x+22)<7.1||Math.abs(x-68)<7.1))continue
   tree(x,z,i+Math.floor(z)+20)
 }
 for(let x=-73;x<=79;x+=15){
   if(Math.abs(Math.abs(x)-42)<5||Math.abs(x)<4)continue
   for(const z of [-16,9,19.02,40,50]){
     if(z===19.02&&(Math.abs(Math.abs(x)-42)<8||Math.abs(x+22)<6.9||Math.abs(x-68)<6.9))continue
     cyl(g,dark,x,2.36,z,.076,4.72)
     lamp(g,x,z,z===9||z===40?1:-1,lamps)
     block(x,z,.22,.24);trees.push([x+.24,z,.94])
     if(z===9&&Math.abs(x)>4){box(g,0x157978,x+.46,3.11,z,.9,1.68,.08);label(g,'浦 东',x+.46,3.52,z+.054,.83,.41)}
   }
 }
 for(let i=0;i<14;i++){
   const x=-88+i*13.8,h=12+noise(i)*32,z=-57
   box(g,curtain(i),x,h/2,z,12,h,11)
   for(let y=1;y<h;y+=1.45)box(g,0x525b62,x,y,z,12.04,.062,11.15)
   for(let k=-5;k<=5;k+=2)box(g,white,x+k,h/2,z+5.6,.115,h,.11)
 }
 for(const x of [-95,95])for(let j=0;j<6;j++){
   const z=-45+j*17,h=9+noise(j)*23
   box(g,curtain(j),x,h/2,z,12,h,13)
   for(let y=1;y<h;y+=2)box(g,dark,x,y,z,12.12,.065,13.1)
 }
 for(let j=0;j<10;j++){
   const x=-80+j*17.85,z=-41
   if(Math.abs(x)>35&&Math.abs(x)<50)continue
   box(g,finish('red_brick',3,2,j%2?0xffedd8:0xdcc6a4),x,4,z,11,8,7);block(x,z,11,7,true)
   for(let i=0;i<3;i++)for(let q=-4;q<=4;q+=2){
     const y=i*2.43+1.55
     box(g,0xded6c9,x+q,y,z+3.51,1.36,1.61,.14)
     box(g,curtain(1),x+q,y,z+3.58,1.23,1.48,.08)
     box(g,0x524d4a,x+q,y,z+3.636,.041,1.48,.05)
     box(g,0x665a54,x+q,y+.33,z+3.638,1.23,.046,.04)
     box(g,0xc3b5a1,x+q,y-.774,z+3.65,1.49,.082,.34)
   }
   for(const k of [-1,1]){
    cyl(g,0xaca19a,x+5.095*k,4,z+3.623,.056,8)
    for(let h=1;h<8;h+=2)box(g,dark,x+5.095*k,h,z+3.637,.151,.048,.142)
   }
   box(g,dark,x,8.12,z,11.6,.35,7.48)
   box(g,0x84694f,x-1.36,8.765,z,4.424,1.04,3.482)
   box(g,0x534e47,x-1.36,9.33,z,4.51,.148,3.587)
 }
 for(const [x,z] of [[5,30],[-18,-30],[-64,-29],[53,-31],[-57,32],[30,30]]){
   slab(g,finish('leafy_grass',5,3,0xdfefb2,1.39),x,.006,z,13,9)
   for(let i of [-1,1])for(let j of [-1,1])tree(x+5*i,z+3*j,x===-18?4:5)
 }
 cyl(g,white,5,.278,30,3.55,.56,36)
 cyl(g,0x59c1cc,5,.57,30,3.26,.051,36);block(5,30,6.5,6.5)
 cyl(g,metal,5,1.08,30,.81,1.2,24,.49);cyl(g,white,5,1.68,30,1.59,.15,24)
 ball(g,0x5db9d3,5,1.83,30,.38,1.93,1)
 for(let i=0;i<8;i++){
   const t=i*Math.PI/4,x=5+Math.cos(t)*2.36,z=30+Math.sin(t)*2.36
   beam(g,0x83ced8,[5+Math.cos(t)*1.49,1.74,30+Math.sin(t)*1.49],[x,.56,z],.061)
 }
 for(let x of [-76,-45,-28,-7,15,39,65,78]){
   const z=54.8
   for(let dx of [-.92,.92])box(g,dark,x+dx,.25,z,.127,.51,.43)
   const plank=finish('brown_planks_03',1,.17,0xc39c7b,1.5)
   for(let j=0;j<3;j++)box(g,plank,x,.61+j*.155,z+.263,2.57,.119,.082).rotation.x=.1
   for(const dx of [-.92,.92])box(g,dark,x+dx,.71,z+.331,.073,.51,.074)
   box(g,plank,x,.48,z,2.57,.14,.61);block(x,z,2.6,.75)
 }
 for(const [id,w,c] of [['metro',7,0x1957a8],['pier',7,0x136175],['east',6,wood]]){
   const [x,z,n]=districts.street[id]
   for(const s of [-1,1])box(g,dark,x+s*w*.43,1.48,z-1.45,.17,2.96,.24)
   box(g,c,x,3.08,z-1.48,w,.86,2.53);label(g,n,x,3.08,z-.181,w-.44,.61)
   box(g,glass,x,1.24,z-2.52,w*.87,2.48,.2)
   if(id==='east')for(let i=0;i<28;i++)box(g,[white,0xcc5b36,dark,0x329899][i%4],x+i*.17-2.39,1.5,z-2.26,.151,.53+noise(i)*.21,.24)
   block(x,z-2,w,.98,true)
 }
 // The opposite bank is decorative and never used for route planning.
 // The low embankment leaves the panorama visible over the river.
 const windows=glow(0xffd67d)
 for(let j=-32;j<=32;j++){
   const x=j*4.3
   box(g,0x343f47,x,.34,127,.08,2.4,.08)
   box(g,windows,x,1.62,127,.18,.17,.19)
   if(j%2===0)treeCrown(g,x,130,j,.63)
 }
 box(g,0x444f58,0,-.3,130,300,1,9)
 box(g,windows,0,.32,125.61,261,.246,.237)
 batch(g)
 const beds=[0,1,2].map(n=>{
   const layer=group(parent)
   for(let s of [-1,1])for(let i=0;i<3;i++)botanical(layer,-18+s*(2.55+i*.51),-32.16+n*1.76,1.25,true)
   batch(layer);layer.visible=false;return layer
 })
 const zone={street:true,lamps,grow:days=>beds.forEach((b,i)=>{b.visible=i<days}),solids,walls,trees,bounds:[-85,85,-48,55.4],spawn:[0,19.28]}
 return {...zone,init:()=>traffic(parent,zone)}
}

function traffic(parent,zone){
 const lines=[]
 for(const [j,z] of roads.entries())for(let side of [-1,1]){
   for(let i=0;i<5;i++){
     const type=[0,2+(j+(side>0?1:0))%3,1,5,2+(j+2)%3][i]
     const car=vehicle(parent,type),targets=type===5?stations[j].map(([a])=>a):type===0?[[side<0?-72:67],[side<0?-19:31],[side<0?56:-30]][j]:[]
     car.rotation.y=side===1?0:Math.PI
     lines.push({car,x:(i*40+16*j+(side===1?7:-7)+104)%200-100,z:z+side*1.91,side,v:6.4+j*.85,targets,wait:0,type})
   }
 }
 const boats=[0,1,2].map(i=>ferry(parent,i)),ids=['metro','cafe','entry','food','pier','snack','shop','home','suits','park','east','garden']
 const pedestrians=Array.from({length:18},(_,i)=>{
   const actor=person(parent,[0x94614b,0x1a7173,0x48577a,0x8f4549,0x2a3243,0xd8b98a][i%6],0xdda666,i%6+1,true)
   const start=i%ids.length,at=districts.street[ids[start]]
   actor.root.position.set(at[0]+(i%3-1)*.69,0,at[1]+(i>=12?1.8:.4))
   return {actor,start,i,delay:i*.42,path:[],dest:'',last:-1}
 })
 let elapsed=0
 function tick(dt,p,clock){
  elapsed+=dt
  for(const line of lines){
   const {car,side,z,v}=line
   let x=line.x
   const stop=side*(p.x-x)
   const blocked=lines.some(b=>b!==line&&z===b.z&&(side*(b.x-x)+200)%200<8)
   const buffer=line.type===5?7.35:5.65
   const crossing=pedestrians.some(({actor})=>{const q=actor.root.position;return Math.abs(q.z-z)<1.72&&side*(q.x-x)>0&&side*(q.x-x)<buffer})
   if(line.wait>0)line.wait=Math.max(0,line.wait-dt)
   else if(!blocked&&!crossing&&!(Math.abs(p.z-z)<1.6&&stop>0&&stop<buffer)){
    x+=side*dt*v
    for(const tx of line.targets)if((tx-line.x)*side>0&&(tx-x)*side<=0){
      x=tx;line.wait=line.type===5?3.55:2.36
    }
   }
   if(Math.abs(x)>100)x-=Math.sign(x)*200
   line.moving=x!==line.x
   if(line.moving)for(const hub of car.userData.rims)hub.rotation.z-=dt*v/.395
   car.position.set(x,0,z);line.x=x
   car.visible=Math.abs(z-p.z)<65&&Math.abs(x-p.x)<92
  }
  boats.forEach((b,i)=>{b.position.set((elapsed*(i+2)+i*79)%244-122,Math.sin(elapsed+i)*.05,64+i*8)})
  let budget=2
  for(const ped of pedestrians){
   const {actor,i,path}=ped,point=actor.root.position
   const phase=clock<660?0:clock<840?1:clock<1080?2:3
   if(ped.delay>0)ped.delay-=dt
   if(!path.length&&ped.delay<=0&&budget>0){
     const plans=[
       ['entry','cafe','metro','shop','suits','garden'],
       ['food','snack','park','cafe','pier','shop'],
       ['entry','east','shop','metro','park','cafe'],
       ['home','food','pier','metro','snack','suits']
     ][phase]
     ped.last=(ped.last+1)%plans.length
     ped.dest=plans[(i+ped.last)%plans.length]
     path.push(...route(point,districts.street[ped.dest],zone))
     if(!path.length)ped.delay=1
     budget--
   }
   let step=dt*(1.27+.115*(i%5))
   const moving=path.length>0
   ped.activity=ped.dest?({entry:'去证券总部开会',metro:'去赶地铁',cafe:'去买咖啡',food:'约同事吃本帮菜',home:'下班回公寓',shop:'补充日用品',snack:'带一份小笼包',suits:'去量西装尺寸',park:'到公园散步',east:'去书亭看财经周刊',garden:'去看银杏',pier:'去码头看江景'})[ped.dest]:'等同事'
   if(ped.dest&&!moving)ped.activity='在'+districts.street[ped.dest][2].split(' · ')[0]+'停留'
   while(path.length&&step>0){
     const h=path[0],dx=h.x-point.x,dz=h.z-point.z,d=Math.hypot(dx,dz)
     if(d>.0001){
       const diff=Math.atan2(dx,dz)-actor.root.rotation.y
       actor.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*12)
       ped.phase=(ped.phase||0)+Math.min(d,step)*5.022
       point.x+=dx*Math.min(d,step)/d;point.z+=dz*Math.min(d,step)/d
     }
     if(d<=step)path.shift()
     step-=d
     if(!path.length)ped.delay=4+i%6
   }
   const dist=point.distanceTo(p)
   actor.root.visible=dist<50&&dist>.53
   if(dist<37)actor.animate(elapsed+i,moving,false,ped.phase||0)
  }
 }
 return {tick:(dt,p,time)=>{tick(dt,p,time);riverTime(elapsed)},pedestrians,lines}
}

import {T,group,box,cyl,ball,glow,label,shadow,batch,noise} from './kit.js'
import {curtain} from './horizon.js'
import {retail} from './retail.js'
import {financeFloor,files,dataPanel,papers} from './finance.js'
import {finish,slab,botanical,patina,pendant} from './surface.js'
import {person} from '../controls/player.js'
import {districts,locations} from '../model/places.js'
const wood=0x92553c,oak=0xc18b59,dark=0x283848,cream=0xffebd1,green=0x326c59,gl=0x527c93,light=glow(0xffe2ae),ice=glow(0x93e3ed)
function room(parent,w,d,base,wall){
 const g=group(parent),solids=[],walls=[]
 const block=(x,z,a,b,tall=false)=>{
   const rect=[x-a/2,x+a/2,z-b/2,z+b/2];solids.push(rect);if(tall)walls.push(rect)
 }
 box(g,base,0,-.08,0,w,.16,d);box(g,cream,0,4.86,0,w,.22,d)
 for(let j=-w/2;j<w/2;j+=1.2)box(g,wood,j,.001,0,.012,.002,d)
 for(const s of [-1,1]){
  box(g,wall,0,2.4,s*d/2,w,4.8,.18);block(0,s*d/2,w,.2,true)
  if(w<=20)box(g,wall,s*w/2,2.4,0,.18,4.8,d);block(s*w/2,0,.2,d,true)
  for(let k=-d/2+2;k<d/2;k+=4){
    if(w<=20)box(g,curtain(1),s*(w/2-.11),2.41,k,.04,3.6,3.82)
    else{for(let j of [.36,4.47])box(g,dark,s*(w/2-.11),j,k,.24,.76,4);box(g,dark,s*(w/2-.11),1.14,k,.24,.093,4)}
    box(g,dark,s*(w/2-.141),2.41,k,.1,3.66,.07)
    box(g,light,s*w*.3,4.69,k,2,.1,.55)
  }
  box(g,light,s*w*.41,4.63,0,.129,.1,d)
 }
 box(g,dark,0,1.53,d/2-.135,3.27,3.08,.11)
 for(let s of [-1,1])box(g,gl,s*.749,1.44,d/2-.22,1.46,2.82,.065)
 label(g,w>20?'电梯   /   选择楼层':'返回街区',0,3.57,d/2-.171,3.7,.56,'#fff9c6','#183044',Math.PI)
 const plant=(x,z)=>{
   cyl(g,cream,x,.338,z,.364,.673,12,1.15)
   for(let i=0;i<8;i++)ball(g,i%2?0x237c5a:0x56a461,x+.22*Math.cos(i),1.04+noise(i)*.74,z+.22*Math.sin(i),.182,3.35,1).rotation.z=-.49*Math.cos(i)
   shadow(g,x,z,.84,.8);block(x,z,.77,.77)
 }
 const chair=(x,z,angle,col)=>{
   const c=group(g,x,0,z);c.rotation.y=angle
   box(c,col,0,.49,0,.72,.14,.708);box(c,col,0,.789,-.31,.72,.69,.102)
   for(const s of [-1,1])for(const l of [-1,1])box(c,dark,s*.27,.224,l*.266,.071,.48,.07)
   shadow(c,0,0,.71,.71)
 }
 return {g,block,plant,chair,zone:{bounds:[-w/2+.46,w/2-.46,-d/2+.46,d/2-.46],solids,walls,spawn:[0,d/2-4.83]}}
}
function desk(g,x,z,col){
 box(g,col,x,.88,z,4.65,.16,1.43);box(g,dark,x,.395,z,4.34,.78,1.07)
 box(g,light,x,.752,z+.56,4.21,.056,.06);shadow(g,x,z,3.25,1.37)
}
function workstation(g,x,z,i){
 box(g,dark,x,1.27,z,.103,.63,.13)
 box(g,0x142438,x,1.61,z,1.53,.875,.094)
 box(g,0x162f47,x,1.61,z+.058,1.435,.797,.022)
 for(let j=0;j<13;j++){
   const h=noise(i*13+j)*.53+.06
   box(g,j%3?ice:light,x-.571+j*.092,1.29+h*.5,z+.078,.068,h,.016)
 }
 box(g,dark,x,.989,z+.43,.76,.042,.32)
}
export function liftDoor(parent){
 box(parent,dark,7.746,1.799,14,.16,3.61,3.46)
 for(let j of [-1,1])box(parent,0x7b8993,7.634,1.701,14+j*.781,.1,3.392,1.533)
 label(parent,'↑   12 · 26 · 31 · 38 F',7.59,3.89,14,4.6,.56,'#ffe7b0','#20354a',-Math.PI/2)
}
export function floor(parent){
 const {g,zone,plant,block,chair}=room(parent,38,44,0x788896,0x374755)
 slab(g,finish('concrete_pavement',9,10,0x9db8d8,1.18),0,.006,0,38,44);patina(g,38,44)
 const staff=[],workers={}
 let now=0
 zone.workers=workers
 zone.tickCrowd=t=>{now=t;for(const w of staff)w.actor.animate(t+w.offset,false,false,0,w.until>t)}
 for(let s of [-1,1]){
   for(let i=-9;i<=9;i++){
    const x=s*(54+noise(i+3*s)*31),z=i*9,h=8+noise(i+87*s)*49
    box(g,curtain(i),x,h/2-22,z,8,h,8)
    for(let y=1;y<h;y+=1.6)box(g,0xc6e1ef,x,y-22,z,8.12,.054,8.1)
   }
 }
 box(g,0x6799ae,0,-21,0,280,.1,310)
 for(let j of [-1,1]){
   for(let z of [15,3.5,-8,-19]){
     plant(j*16.73,z)
     if(z!==15){
       box(g,dark,j*12,1.46,z,13.89,2.92,.22)
       box(g,wood,j*12,2.977,z,13.89,.126,.28)
       for(let i=0;i<27;i++)box(g,oak,j*(5.42+i*.495),1.43,z,.064,2.91,.31)
       block(j*12,z,13.89,.34,true)
     }
   }
   for(const z of [-14,-2,9]){
     const x=j*11
     desk(g,x,z-1.84,oak);block(x,z-1.84,4.72,1.51)
     dataPanel(g,x+.96,1.493,z-1.89,(z+16)%4);files(g,x-2.12,.96,z-1.86,5);papers(g,x,.961,z-1.51)
     const id=Object.keys(districts.hub).find(id=>districts.hub[id][0]===x&&districts.hub[id][1]===z)
     label(g,districts.hub[id][2],x,2.34,z-4.1,6.72,.89,'#fff6cc','#152c3d')
     for(const k of [-1,1]){
       const x1=j*(11+4.6*k)
       desk(g,x1,z+1.65,dark);dataPanel(g,x1,1.46,z+1.54,(z+15)%4);papers(g,x1-1.24,.968,z+1.9);files(g,x1+1.34,.961,z+1.68,6);chair(x1,z+2.73,Math.PI,dark)
       if(k<0){
        const deskTitle=Object.values(districts.hub).find(([px,pz])=>Math.abs(px-x1)<.01&&Math.abs(pz-z-.12)<.01)[2]
        const plate=label(g,deskTitle,x1,1.42,z+.9,3.54,.57,'#fff3cf','#1b4443',Math.PI)
        plate.material.side=T.FrontSide
        box(g,0x1b4443,x1,1.42,z+.921,3.56,.59,.028)
        box(g,dark,x1,.889,z+.923,.08,1,.05)
       }
       block(x1,z+2,4.74,2.61)
     }
     const s=person(parent,j>0?0x36574c:0x3b475c,0x845936,z===9?1:z===-2?4:3,true)
     s.root.position.set(x-.89,0,z-2.96);block(x-.89,z-2.96,.5,.5)
     box(g,dark,x-.89,.986,z-2.36,.68,.046,.31)
     const w={actor:s,until:0,offset:x+z}
     staff.push(w)
     workers['worker'+j+'/'+z]=duration=>{w.until=now+duration}
   }
 }
 for(let j of [-1,1]){
   box(g,light,j*3.48,.02,0,.055,.02,42)
   for(const z of [-16,-5,6,17])box(g,dark,j*3.95,2.314,z,.61,4.72,.61),block(j*3.95,z,.61,.61,true)
 }
 desk(g,0,10.5,wood);block(0,10.5,4.8,1.52)
 label(g,'26F    /    项 目 委 托',0,1.97,10.4,4.92,1.09,'#9ff5e8','#10273c')
 box(g,dark,0,1.541,10.34,.18,1.35,.08)
 desk(g,0,-20.56,wood);block(0,-20.56,4.7,1.46)
 label(g,'茶水吧    /    RIVER LOUNGE',0,2.52,-21.85,7.15,.85,'#fff2d6')
 for(let j=-5;j<=5;j++)cyl(g,cream,j*.34,1.089,-20.25,.098,.26)
 for(let i=0;i<3;i++)plant(-7+i*4.6,17.66)
 // The canteen occupies the former empty bay between the lift and the south windows.
 box(g,finish('brown_planks_03',4,2,0xffe2bd,1.65),11.82,.019,18.49,13.34,.03,6.74)
 desk(g,11,16.46,0x307466);block(11,16.42,4.8,1.58)
 box(g,0x286550,11,2.986,15.246,6.2,1.07,.154)
 label(g,'员工食堂   /   取餐口',11,2.993,15.345,5.79,.753,'#ffefcc')
 for(let i=-2;i<=2;i++){
   const x=11+i*.819
   box(g,dark,x,1.014,16.63,.716,.063,.653)
   cyl(g,cream,x,1.075,16.64,.252,.08,20,1.13)
   for(let j=-1;j<=1;j++)ball(g,[0x4e9457,0xffe19e,0xb34923][j+1],x+j*.135,1.145,16.66,.103,.74,1)
 }
 const cook=person(parent,0xddd8c5,0x39846c,4,true)
 cook.root.position.set(11,0,15.52);block(11,15.52,.58,.5)
 staff.push({actor:cook,until:0,offset:2})
 for(const x of [6.93,15.75]){
   cyl(g,finish('brown_planks_03',1,1,0xffe2bd,1.5),x,.826,19.23,1.02,.124,24)
   cyl(g,dark,x,.421,19.23,.089,.846)
   for(const d of [-1,1]){
     chair(x+d*1.31,19.23,-d*Math.PI/2,0x38796f)
     cyl(g,cream,x+.47*d,.922,19.23,.124,.066,32,1.2)
     cyl(g,green,x+.34*d,.984,19.57,.052,.18,24)
   }
   block(x,19.23,3.53,2.09)
   for(let j=0;j<3;j++){
     cyl(g,dark,x+j-.95,4.2,19.23,.024,1.25)
     cyl(g,light,x+j-.95,3.526,19.23,.311,.302,24,.49)
   }
 }
 const diner=person(parent,0x375763,0xffab5c,1,true)
 diner.root.position.set(14.32,0,17.03);diner.root.rotation.y=-1.86
 staff.push({actor:diner,until:0,offset:3});block(14.32,17.03,.51,.51)
 batch(g)
 return zone
}
export function localRoom(parent,id){
 if(['client','control','boardroom'].includes(id))return financeFloor(parent,id)
 if(id!=='home')return retail(parent,id)
 const {g,zone,block,plant}=room(parent,16,17,0xd3aa83,0xe0ccac)
 plant(-6.9,6);plant(6.9,6);plant(-6.9,-6.97)
 {
  const honors=group(parent,-2,0,2)
  botanical(honors,0,0,.6,true);honors.position.y=.49
  box(honors,0xb98c47,.63,.158,0,.453,.312,.075)
  label(honors,'01   分析师',.63,.16,.04,.435,.098,'#ffffff','#254651')
  const flowerBox=group(parent,7.25,0,5.12)
  box(flowerBox,wood,0,.52,0,.76,1.04,2.41)
  for(let k=-1;k<=1;k++)botanical(group(flowerBox,0,1.051,k*.72),0,0,.761,true)
  flowerBox.visible=honors.visible=false
  zone.decorate=(rank,days)=>{honors.visible=rank>0;flowerBox.visible=days>=3}
  block(7.25,5.12,.782,2.49)
  slab(g,finish('brown_planks_03',4,4,0xffd7ad,1.9),0,.006,0,16,17)
  box(g,finish('wool',4,3,0xeaddc5,1.5),-2,.021,2,8,.028,5.27)
  for(let j=0;j<3;j++){
    box(g,oak,-4+j*1.56,2.75,-8.37,1.32,2.1,.12)
    box(g,[0x415b6a,0x214956,0xc79261][j],-4+j*1.56,2.75,-8.29,1.18,1.95,.083)
    ball(g,[0xe19666,cream,green][j],-4+j*1.56,2.84,-8.2,.395,1.2,2).scale.z=.04
  }
  for(let j of [-1,1]){
    const x=-4+j*2.79
    box(g,wood,x,.35,-6.83,1.01,.7,.96)
    cyl(g,dark,x,1.02,-6.83,.039,.66);cyl(g,light,x,1.41,-6.83,.33,.4,24,.58)
    block(x,-6.83,1.02,.99)
  }
  for(let k=0;k<5;k++)box(g,k%2?0x3e6d71:0xde9969,-1.82,.515+k*.061,2.03,.58,.056,.35)
  for(let s of [-1,1]){
   box(g,wood,6.48,1.28,1+s*1.38,1.75,1.81,2.54)
   box(g,dark,5.57,1.66,1+s*1.38,.042,.089,.623)
  }
  for(let k=0;k<4;k++)cyl(g,k%2?green:cream,6.1,2.34,-.55+.53*k,.15,.38,20)
  plant(2,5)
  box(g,wood,-4,.348,-5.82,4.27,.661,3.55)
  box(g,0xfffaf4,-4,.744,-5.82,4.29,.32,3.51)
  box(g,finish('wool',4,3,0x798caa,1.54),-4,.942,-5.27,4.32,.16,2.45)
  for(const s of [-1,1])box(g,cream,-4+s*.937,1.007,-6.87,1.77,.33,.89)
  block(-4,-5.82,4.33,3.58)
  for(let k=0;k<4;k++){
    box(g,k%2?wood:oak,2+k*1.3,1.72,-6.86,1.28,3.45,1.49)
    box(g,light,2+k*1.3,1.39,-6.081,.04,.62,.09)
  }
  block(3.95,-6.86,5.26,1.5,true)
  for(let j=0;j<3;j++){
    box(g,finish('wool',2,2,0x497064,1.39),-5.61,.287,.8+j*1.24,1.001,.48,1.206)
    box(g,finish('wool',2,2,0x274d47,1.65),-6.14,.646,.8+j*1.24,.276,.94,1.24)
    if(j!==1)box(g,finish('wool',1,1,0xefb274,1.74),-5.89,.819,.8+j*1.24,.29,.547,.78).rotation.z=.25
  }
  block(-5.72,2,1.29,3.82)
  cyl(g,finish('wood_table_001',1,1,0xffcfac,2.6),-2,.42,2,1.11,.13,40);cyl(g,dark,-2,.25,2,.36,.5)
  block(-2,2,2.22,2.22)
  box(g,0x2f3941,6.69,1,1,1.61,2,6.28);block(6.69,1,1.63,6.28)
  box(g,cream,6.69,2.06,1,1.73,.167,6.4)
  label(g,'江畔公寓   /   1702',0,3.94,-8.36,5.86,.6,'#423429')
 }
 batch(g);return zone
}

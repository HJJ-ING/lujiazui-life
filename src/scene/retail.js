import {T,group,box,ball,cyl,noise,sign,label,canvas,shadow,batch,beam,glow} from './kit.js'
import {slab,finish,brass,patina,panelArt,oak,walnut,silk,black,pendant,pool,botanical,bench,leaf} from './surface.js'
import {character,mannequin} from './people.js'
const ivory=0xf5ead2,china=0xe9edf1,forest=0x195448,red=0x9f3423,steel=0x83918e,coffee=0x3b241a
const white=glow(0xfff8e4),orange=glow(0xffb145)
const merch=[0xd04c24,0x77ac88,0xe9b945,0x245580,ivory,0x61acb2,0xc94f59,0x427d45]
const fabrics=[0x2c3d51,0x5c3c33,0xa2896e,0x313337,0x696e6b,0x623840]
export function glasshouse(g,x,z,depth=3,side=0){
 const b=group(g,x,0,z);b.rotation.y=side
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
    const k=group(b,s*(j*.91+.56),0,0)
    box(k,black,0,1.38,0,.93,2.76,.69)
    box(k,0x486c75,0,1.37,.36,.865,2.45,.05)
    box(k,white,0,2.61,.425,.873,.083,.071)
    for(let i=0;i<5;i++){
     box(k,ivory,0,.24+i*.46,.514,.865,.061,.34)
     for(let l=0;l<4;l++){
       const y=.46+i*.46,d=-.3+l*.199,c=merch[(j+i+Math.floor(l/2)+depth)%8]
       cyl(k,c,d,y,.52,.08,.32,10);cyl(k,china,d,y,.52,.082,.129,10)
       cyl(k,c,d,y+.155,.52,.054,.117,10,.43);cyl(k,black,d,y+.23,.52,.035,.033)
     }
    }
    box(k,black,.41,1.4,.727,.054,2.57,.05);box(k,steel,.311,1.28,.746,.022,.48,.044)
   }
 }
}
function mug(g,x,y,z,c=ivory){
 cyl(g,c,x,y+.101,z,.086,.189,20,1.12)
 cyl(g,coffee,x,y+.196,z,.089,.006,20)
 cyl(g,0xebbd83,x,y+.201,z,.058,.002,18)
 cyl(g,c,x,y+.012,z,.151,.024,24)
}
function coffeeBar(g,x,z){
 const b=group(g,x,1,z)
 box(b,0x94a7a8,0,.35,0,1.4,.63,.673)
 box(b,black,0,.24,.36,1.32,.382,.16);box(b,ivory,0,.56,.35,1.32,.136,.128)
 for(const s of [-1,1]){
  for(let j=0;j<4;j++)cyl(b,black,s*(.14+.124*j),.56,.428,.032,.018,16).rotation.x=1.571
  cyl(b,steel,s*.331,.408,.49,.128,.089);box(b,black,s*.427,.375,.584,.049,.046,.289,s*.33)
  mug(b,.29*s,.003,.538)
 }
 for(let j=0;j<5;j++)cyl(b,china,-.43+j*.235,.743,.1,.087,.16,16)
 box(b,black,1.09,.26,0,.432,.52,.44)
 cyl(b,coffee,1.09,.695,0,.147,.361,22,1.35);cyl(b,black,1.09,.891,0,.211,.055,24)
}
export function basket(g,x,y,z,levels,food=true){
 for(let j=0;j<levels;j++){
  cyl(g,0xc78a41,x,y+.092+.195*j,z,.368,.184,32)
  cyl(g,0xf1bf76,x,y+.176+.195*j,z,.375,.035,32)
  cyl(g,0x83532a,x,y+.196+.195*j,z,.351,.003,32)
  if(j===levels-1&&food)for(let i=0;i<7;i++){
   const a=i*Math.PI/3,u=i===6?x:x+.212*Math.sin(a),v=i===6?z:z+.212*Math.cos(a)
   ball(g,ivory,u,y+.26+.195*j,v,.096,.82,2)
   cyl(g,0xf8e5ba,u,y+.337+.195*j,v,.051,.066,10,.52)
  }
 }
}
function product(g,x,y,z,j){
 const c=merch[(j+16)%8]
 box(g,c,x,y+.147,z,.208,.295,.16)
 box(g,ivory,x,y+.199,z+.082,.175,.082,.01)
 box(g,ivory,x,y+.054,z+.082,.132,.011,.01)
 cyl(g,j%2?forest:red,x,y+.133,z+.095,.044,.012).rotation.x=1.57
}
function rack(g,x,z,angle){
 const b=group(g,x,0,z);b.rotation.y=angle
 for(let j=0;j<5;j++){
  const y=.24+j*.39
  box(b,ivory,0,y,0,3.77,.06,.91)
  for(let s of [-1,1]){
   const o=group(b,0,y+.04,0);o.rotation.y=s===1?0:Math.PI
   for(let i=-7;i<8;i++){
    product(o,i*.24,0,.344,j*3+Math.floor(i/3)+Math.round(x))
    box(o,i%3?0xffce5b:0xe33925,i*.24,-.058,.467,.173,.079,.01)
   }
  }
 }
}
export function jacketRack(g,x,z,turn=0){
 const b=group(g,x,0,z);b.rotation.y=turn
 for(const s of [-1,1]){cyl(b,brass,s*1.95,1.095,0,.027,2.19);box(b,black,s*1.95,.043,0,.12,.086,1.07)}
 box(b,brass,0,2.15,0,3.94,.048,.046)
 for(let i=-6;i<=6;i++){
  const t=group(b,i*.29,0,0),c=fabrics[(i+6)%6]
  t.rotation.y=-.94
  cyl(t,brass,0,2.02,0,.014,.27)
  box(t,oak(),0,1.91,0,.64,.052,.063)
  box(t,c,0,1.42,0,.51,.883,.194)
  for(const s of [-1,1]){
   box(t,c,.291*s,1.471,0,.134,.79,.216).rotation.z=s*.107
   box(t,0x999384,.051*s,1.68,.106,.069,.29,.015).rotation.z=-s*.27
  }
  box(t,brass,0,1.37,.103,.027,.027,.021)
 }
}
export function lantern(g,x,z,y){
 cyl(g,black,x,(4.8+y)/2,z,.017,4.8-y)
 ball(g,0xcb3c25,x,y,z,.377,1.21,3)
 for(let j=-3;j<=3;j++)cyl(g,0xed8f46,x,y+j*.115,z,Math.sqrt(1-(j*.115/.456)**2)*.383,.018,24)
 for(let s of [-1,1])cyl(g,brass,x,y+s*.432,z,.156,.073)
 cyl(g,orange,x,y-.604,z,.051,.286,12,1.21)
}
export function retail(parent,id){
 const cafe=id==='cafe',food=id==='food',shop=id==='shop',suits=id==='suits',snack=id==='snack'
 const [w,d,tint]=({cafe:[15,16,forest],food:[19,20,0x253d52],shop:[14,18,0x09698a],suits:[14,15,0x463631],snack:[13,16,red]})[id]
 const g=group(parent),solids=[],walls=[],actors=[],steam=[],wood=walnut(),lightwood=oak(),back=-d/2+.13
 const block=(x,z,width,depth,tall=false)=>{
  const b=[x-width/2,x+width/2,z-depth/2,z+depth/2];solids.push(b);if(tall)walls.push(b)
 }
 function staff(x,z,hue,style,angle=0,clerk=false){
  const o=character(parent,hue,brass,style,true)
  o.root.position.set(x,0,z);o.root.rotation.y=angle;block(x,z,.52,.52);actors.push({o,clerk})
  if(clerk&&!suits){
    const c=snack?ivory:tint
    box(o.root,c,0,1.074,.161,.371,.654,.022)
    box(o.root,0xf4eccd,-.089,1.345,.178,.127,.052,.007)
    if(snack||shop)cyl(o.head,c,0,.11,0,.11,.08,24,1.04)
  }
  return o
 }
 function guest(x,z,yaw,style,hue){
  const o=character(parent,hue,brass,style,'guest')
  o.root.position.set(x,0,z);o.root.rotation.y=yaw
  actors.push({o,seated:true,kind:cafe?'drink':snack?'bite':'meal',size:[2,4,6].includes(style)?.054:0})
 }
 const base=shop||food?finish('marble_01',4,4,shop?0xf5faff:0xfff0cf,shop?1.64:1):cafe||snack?finish('concrete_pavement',4,4,0xfff6ef,1.28):finish('brown_planks_03',3,3,0xffc395)
 const wall=cafe||snack?finish('red_brick',4,1.5,cafe?0xf6f3ed:0xfedbb8):finish('plastered_wall_02',4,2,0xfff2de)
 slab(g,base,0,0,0,w,d);patina(g,w,d)
 box(g,shop?ivory:cafe?0x493730:0xf0dfc5,0,4.86,0,w,.2,d)
 box(g,wall,0,2.39,back-.03,w,4.8,.2);block(0,back-.03,w,.2,true)
 box(g,wall,0,2.39,d/2-.09,w,4.8,.18);block(0,d/2-.09,w,.18,true)
 box(g,wood,0,1.66,d/2-.24,2.78,3.32,.14)
 label(g,'返回街区',0,3.66,d/2-.21,2.39,.42,'#fff5de','#284340',Math.PI)
 for(const s of [-1,1]){
  const x=w*.5*s
  block(x,0,.18,d,true)
  for(let i=-d*.5+1.21;i<d*.5;i+=2.47){
    box(g,wood,x,2.41,i-1.15,.184,4.8,.124)
    box(g,steel,x,2.56,i,.12,.062,2.48)
    box(g,steel,x,2.36,i,.075,3.36,.05)
    box(g,wood,x,4.38,i,.26,.86,2.53)
    box(g,wood,x,.55,i,.27,1.1,2.53)
    box(g,lightwood,x,1.126,i,.56,.076,2.53)
    if(!suits){
      box(g,0xc2d5ca,x*1.9,1.4,i,1,8,2.52)
      leaf(g,x+s*1.98,2.51,i,2.89,i>0?2:0,i)
      cyl(g,wood,x+s*2.08,1.47,i,.091,3)
    }else box(g,wood,x,2.36,i,.12,4.72,2.54)
  }
  for(const z of [d/2-1.37,back+1.3]){
   botanical(g,x-s*.94,z,1.38,!shop);block(x-s*.94,z,.71,.71)
  }
 }
 for(let j=-2;j<=2;j++){
  const z=j*d*.19
  box(g,shop?white:wood,0,4.614,z,w,.208,shop?.33:.23)
  if(!shop)for(let k=-2;k<=2;k++){
   const x=k*w*.185
   cyl(g,black,x,4.407,z,.103,.26,16);cyl(g,white,x,4.269,z,.09,.022,16)
  }
 }
 function counter(x,z,length,c){
  const b=group(g,x,0,z)
  box(b,c,0,.485,0,length,.957,1.12);box(b,shop?white:lightwood,0,.952,0,length+.12,.096,1.25)
  box(b,silk,0,.887,.58,length,.028,.032)
  for(let i=-length/2;i<length/2;i+=.11)box(b,shop?ivory:wood,i,.456,.567,.037,.836,.026)
  shadow(g,x,z,length*.73,1.28);block(x,z,length+.12,1.26)
 }
 function sideCounter(x,z,n,c,turn){
   const b=group(g,x,0,z);b.rotation.y=turn
   box(b,c,0,.5,0,n,1,1.14)
   box(b,shop?white:lightwood,0,1,0,n+.09,.097,1.24)
   for(let i=0;i<n-.08;i+=.112)box(b,shop?ivory:wood,i-n/2+.053,.477,.573,.041,.918,.034)
   box(b,black,0,1.179,0,.173,.244,.107)
   box(b,black,0,1.422,0,.561,.386,.082).rotation.x=-.16
   label(b,shop?'自助结账':'排队取号',0,1.417,.065,.522,.249,'#fffddb','#245651')
   for(let i=0;i<4;i++)box(b,ivory,.544,1.064+i*.022,.01,.348,.023,.512,i*.048)
   if(shop)for(let i=0;i<5;i++)product(b,-1.36+.213*i,1.047,.381,i)
   else botanical(group(b,-.61,1.046,0),0,0,.48,true)
   block(x,z,1.26,n+.12);shadow(g,x,z,1.12,n*.78)
 }
 function till(x,z){
   box(g,black,x,1.22,z,.086,.47,.12)
   box(g,black,x,1.41,z,.59,.38,.078).rotation.x=-.16
   label(g,'欢迎光临',x,1.407,z+.072,.511,.221,'#effee2','#2f5447')
 }
 function stools(x,z,r,n,color){
  for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
    const o=group(g,u,0,v);o.rotation.y=a
    cyl(o,color,0,.476,0,.302,.114,20)
    for(const m of [-1,1])for(const n of [-1,1])box(o,wood,m*.183,.218,n*.177,.061,.44,.065)
    if(!snack){box(o,color,0,.764,.242,.541,.467,.098);box(o,wood,0,.969,.25,.578,.063,.11)}
    shadow(g,u,v,.68,.6)
  }
 }
 if(cafe){
  // A light metal canopy suspended inside masonry, with a freestanding work island.
  counter(-.6,-3.51,7,steel)
  box(g,steel,-3.14,.496,-1.648,1.16,.982,2.45);block(-3.14,-1.648,1.17,2.45)
  box(g,lightwood,-3.14,.965,-1.648,1.26,.081,2.49)
  for(let i=0;i<20;i++)box(g,wood,-2.554,.478,-.51-i*.117,.037,.912,.055)
  for(let j=0;j<3;j++){
   const z=-.842-j*.762
   box(g,wood,-3.145,1.053,z,.864,.061,.61)
   for(const i of [-1,1]){
    const x=-3.15+i*.196
    ball(g,0xb97938,x,1.164,z,.175,.57,2)
    for(let q=-1;q<=1;q++)box(g,0xfed397,x+.052*q,1.257,z,.016,.012,.096,.5)
   }
  }
  guest(-4.85,3.545,Math.PI,2,0x437269)
  guest(-4.85,1.541,0,1,0x866040)
  guest(3.89,2.251,Math.PI/2,3,0x264565)
  for(let s of [-1,1]){
   box(g,steel,s*3.94,1.68,-3.78,.086,3.38,.094)
   box(g,steel,s*3.94,1.68,-6.64,.086,3.38,.094)
   const roof=box(g,0x8c9692,s*2.26,3.76,-5.05,4.68,.086,4.12)
   roof.rotation.z=-s*.212
   for(let k=0;k<15;k++)box(g,0xd1c9ac,s*(.1+k*.306),4.256-k*.066,-5.05,.034,.038,4.14)
   box(g,silk,0,3.248,-5+s*1.772,8.51,.041,.052)
  }
  label(g,'梧 桐 咖 啡   /   WUTONG',-.15,3.788,-2.914,5.616,.55,'#fff7dd','#263e37')
  coffeeBar(g,-2.62,-3.55);till(1.73,-3.56)
  for(let i=0;i<5;i++){mug(g,-.76+i*.361,1,-3.26);mug(g,-.76+i*.361,1,-3.69,forest)}
  for(const s of [-1,1]){
    label(g,s<0?'冰美式    22':'桂花拿铁    32',s*2.2,2.52,back+.14,3.4,1.04,'#efe2c9','#2a3834')
    for(let i=0;i<5;i++)product(g,s*(1.57+i*.281),1.56,back+.51,i)
    box(g,wood,s*2.19,1.46,back+.46,3.55,.18,.53)
  }
  staff(.04,-4.64,0xe7dec9,2,0,true);staff(-3.01,-5.16,0x8b7160,1,.25,true)
  for(const z of [-.76,2.55,5.4]){
    cyl(g,lightwood,-4.85,.833,z,.756,.081,32);cyl(g,wood,-4.85,.422,z,.087,.83)
    stools(-4.85,z,1.082,2,forest);mug(g,-4.59,.883,z);block(-4.85,z,1.63,2.77);pendant(g,-4.85,z,2.89)
  }
  box(g,wood,4.93,.833,.75,1.45,.127,7.91);block(4.93,.75,2.92,7.97)
  for(let z=-2.35;z<4.5;z+=1.53){
    box(g,black,4.93,.419,z,.93,.82,.086);mug(g,4.67,.897,z)
    cyl(g,lightwood,3.88,.51,z,.337,.082,18);cyl(g,black,3.88,.256,z,.056,.51)
    pendant(g,4.93,z,2.74,4.78,.209,true)
  }
  botanical(g,2.984,4.716,1.78);block(2.984,4.716,.89,.89);staff(3.136,-.7,0xab724e,5,1.24)
 }else if(food){
  box(g,wood,0,1.76,back+.2,18.2,3.51,.186)
  for(const x of [-4,0,4])panelArt(g,x,2.116,back+.356,3.36,2.316,4+x/4)
  sideCounter(2.484,3.38,1.96,0x633e2b,-Math.PI/2)
  staff(3.525,3.482,0x7c3c33,4,-1.5,true)
  label(g,'迎 宾   /   取 号',2.61,2.464,3.55,1.976,.417,'#fff0ae','#5d3a25')
  for(const s of [-1,1])cyl(g,brass,2.61+s*.82,3.721,3.55,.019,2.102)
  box(g,wood,0,.453,back+1.05,6,.874,1.21);block(0,back+1.05,6,1.21)
  for(let j=-3;j<=3;j++)basket(g,j*.79,.896,back+1.05,1+j*j%2,false)
  for(const s of [-1,1])for(const i of [3,4,5]){
    const t=i*.7854,x=s*5.8+Math.sin(t)*1.955,z=.11+Math.cos(t)*1.955
    guest(x,z,t+Math.PI,s<0?i:7-i,[0x4d6455,0x993429,0x566378][i-3])
  }
  for(let s of [-1,1]){
    for(const z of [-5.91,.11,5.91]){
     const x=s*5.8
     cyl(g,wood,x,.417,z,.581,.844,28)
     cyl(g,tint,x,.78,z,1.63,.28,48)
     cyl(g,0xc5cec4,x,.951,z,.932,.048,40)
     cyl(g,ivory,x,1.003,z,.432,.067,32)
     botanical(group(g,x,1.046,z),0,0,.384,true)
     for(let j=0;j<8;j++){
       const u=group(g,x,0,z);u.rotation.y=j*.7854
       cyl(u,china,0,.943,1.275,.218,.046,24)
       cyl(u,china,0,1.015,1.276,.082,.148,24,1.57)
       cyl(u,china,.234,1.011,1.044,.071,.157,16)
       for(let k=0;k<2;k++)box(u,wood,-.294+.033*k,.939,1.279,.016,.015,.388)
     }
     shadow(g,x,z,2.81,2.81);stools(x,z,2.04,8,tint);block(x,z,4.68,4.68)
     pendant(g,x,z,2.887,4.73,.803)
    }
    for(let k=0;k<24;k++)box(g,wood,s*(3.22+k*.25),1.5,-2.98,.065,3,.21)
    block(s*6.095,-2.98,5.95,.24,true)
    lantern(g,s*2.72,-3.39,2.62)
   }
   label(g,'弄 堂 本 帮 菜',0,2.92,-4.66,4.63,.695,'#fbd89e','#452c21')
   staff(-2.62,3.68,0x663636,6,.84)
 }else if(shop){
  glasshouse(g,0,back+.42);block(0,back+.75,6.07,1.12,true)
  label(g,'COLD DRINKS     /     冷藏鲜饮',0,3.27,back+.37,6.04,.77,'#f9fbef','#146489')
  sideCounter(-2.736,3.245,3.18,tint,Math.PI/2)
  staff(-3.819,3.151,ivory,5,1.46,true)
  label(g,'收银台   /   CHECKOUT',-2.77,2.438,4.62,2.21,.455,'#ffffff','#0c6376')
  for(const s of [-1,1])cyl(g,steel,-2.77+s*.813,3.702,4.62,.015,2.122)
  for(const x of [-1.184,1.184]){
   box(g,ivory,x,.428,-5.253,1.989,.846,1.162);block(x,-5.253,2.041,1.19)
   box(g,tint,x,.62,-4.651,1.987,.282,.026)
   for(let k=-3;k<=3;k++)for(let i=-2;i<=2;i++)product(g,x+.252*k,.854,-5.25+i*.191,i+k+7)
  }
  for(let s of [-1,1]){
   for(const z of [-2.9,1.748]){
    if(s<0&&z>0)continue
    rack(g,s*3.65,z,Math.PI/2);block(s*3.65,z,.98,3.81,true)
    label(g,z<0?'日 常 补 给':s<0?'02  零 食':'01  轻 食',s*3.65,2.57,z+1.45,1.75,.57,'#ffffff',s<0?'#da7324':'#1d7797')
    for(const o of [-1,1])box(g,steel,s*3.65+o*.591,3.71,z+1.451,.022,1.94,.023)
   }
   for(let j=0;j<2;j++){rack(g,s*6.237,-4+j*4.18,Math.PI/2);block(s*6.237,-4+j*4.18,1,3.84,true)}
   box(g,ivory,s*3.951,.497,5.412,3.756,.984,1.12);box(g,tint,s*3.951,.866,6.005,3.78,.174,.065)
   box(g,0x769f9e,s*3.951,1.016,5.412,3.684,.078,1.071);block(s*3.951,5.412,3.836,1.29)
  }
  staff(2.536,2.85,0x8f5639,4,1.57)
 }else if(suits){
  slab(g,finish('plastered_wall_02',2,1,0x6a3035),0,.021,1.51,6.3,7.4)
  counter(-.35,-3.41,5.45,wood);staff(.26,-4.58,0x5d473f,3,0,true)
  for(let i=0;i<6;i++)box(g,fabrics[i],-1.91,1.047+i*.083,-3.446,1.37,.079,.872)
  for(let j=0;j<4;j++)for(let i=-8;i<=8;i++){
    const x=i*.622,y=.526+j*.64
    box(g,fabrics[(i+j+12)%6],x,y,back+.43,.588,.59,.516)
    for(let n=0;n<3;n++)box(g,brass,x,y+.152*n-.156,back+.699,.422,.025,.018)
  }
  label(g,'江 畔 裁 缝    /    BESPOKE',0,3.54,back+.32,6.55,.58,'#fcd894')
  for(let s of [-1,1]){
   jacketRack(g,5.85*s,.2,1.57);block(5.85*s,.2,.85,4.16,true)
   const x=3.703*s
   cyl(g,brass,x,.138,1.52,.877,.25,32)
   const o=mannequin(parent,s===1?0x637684:0x956047,brass,s===1?3:1,true)
   o.head.visible=false
   cyl(o.root,oak(),0,1.62,0,.077,.11,18);cyl(o.root,brass,0,1.698,0,.04,.052,16)
   o.root.position.set(x,.26,1.52);o.root.rotation.y=-s*.39;block(x,1.52,1.79,1.79)
   pendant(g,x,1.52,3.26,4.8,.36,true);bench(g,x,4.81);block(x,4.81,2.49,.67)
   for(let i=0;i<12;i++)box(g,fabrics[i%6],x+(i-6)*.189,.62,4.861,.177,.219,.42)
  }
  for(let j=0;j<12;j++)box(g,ivory,.56+j*.116,1.026,-3.14,.113,.016,.193).rotation.y=.13
  for(const k of [-1,0,1])pendant(g,k*.976,-3.41,2.66,4.8,.241)
 }else{
  box(g,ivory,0,1.55,back+.23,w-.41,3.25,.16)
  counter(-.7,-3.44,7.523,red);till(2.464,-3.49)
  for(let j=-4;j<=4;j++){
   const x=j*1.05
   box(g,red,x,1.66,back+.365,.096,3.29,.128)
   for(let i=0;i<10;i++)box(g,0xb4aa93,x+.5,.166+i*.31,back+.326,1.023,.012,.04)
  }
  for(let j=-4;j<4;j++)basket(g,j*.818-.52,1,-3.44,(j+6)%3+1)
  for(let j=0;j<4;j++){
   const x=j*1.47-3.61
   const mat=canvas(128,128,c=>{
    const p=c.createRadialGradient(64,64,0,64,64,61);p.addColorStop(0,'rgba(255,248,240,.48)');p.addColorStop(1,'rgba(255,251,242,0)');c.fillStyle=p;c.fillRect(0,0,128,128)
   })
   mat.depthWrite=false;mat.alphaTest=.005
   for(let q=0;q<3;q++)steam.push([sign(parent,mat.clone(),x,1.64,-3.4,.68,1.04),j+q/3])
  }
  for(const s of [-1,1]){
   staff(s,-4.612,ivory,s===1?5:6,0,true)
   lantern(g,4.23*s,-3.5,2.98)
   for(let j=-4;j<=5;j+=3){
    const x=s*4.74
    box(g,lightwood,x,.82,j,1.3,.102,1.54)
    for(let i of [-1,1])box(g,wood,x+i*.44,.398,j,.151,.773,1.18)
    stools(x,j,1.02,2,wood);basket(g,x,.88,j,1);mug(g,x+.4,.87,j+.33)
    block(x,j,1.37,2.69)
    if(j===2||j===-1)guest(x,j-.966,0,s<0?4:1,j===2?0x487278:0x8b4539)
   }
  }
  box(g,red,0,3.67,-3.57,7.21,1.14,.14)
  label(g,'南 市 点 心    ·    现 包 现 蒸',0,3.7,-3.48,6.78,.7,'#fff0ad')
  for(const s of [-1,1])box(g,brass,s*3.31,4.49,-3.57,.04,.63,.04)
  staff(-2.02,-1.82,0x304c5b,1,Math.PI)
 }
 batch(g)
 const states={cafe:[.2,5.13],suits:[0,4.33],snack:[0,4.62],shop:[0,5.41],food:[0,6.32]}
 return {solids,walls,bounds:[-w/2+.5,w/2-.5,back+.54,d/2-.47],spawn:states[id],tickCrowd:t=>{
  for(const [i,{o,clerk,seated,kind,size}] of actors.entries()){
    const u=((t+3.61*i)%(12+i%4))/5.48
    const motion=seated&&u<1?{u,sit:1,kind,id:snack?'soup':cafe?'coffee':'rice',height:size?.593:.619,offset:size}:null
    o.animate(t+i*1.26,false,false,0,clerk&&Math.cos(t+i)>.18,seated,motion)
  }
  for(const [s,j] of steam){const u=(t*.51+j)%1;s.position.y=1.43+u*1.31;s.position.x=Math.floor(j)*1.47-3.61+.087*Math.sin(t*2+j);s.material.opacity=.95*(1-Math.abs(u-.5)*2)}
 }}
}

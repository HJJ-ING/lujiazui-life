import {T,group,box,ball,sign,canvas,cyl,noise,shadow,label,beam,glow} from './kit.js'
import {finish,slab,black,oak,walnut,silk,brass,leaf,botanical,bench,pendant} from './surface.js'
import {sideWalls,displayGlass,freshFruit} from './masonry.js'
import {curtain} from './horizon.js'
import {districts} from '../model/places.js'
import {jacketRack,glasshouse,basket} from './retail.js'
const white=0xf9ecd5,teal=0x145343,iron=0x2f3538,red=0x973124,light=glow(0xffdd85)
const signs={
 shop:[0x096884,'日夜便利','NIGHT & DAY    24H','鲜食','冷饮'],
 cafe:[0x194c3c,'梧桐咖啡','WUTONG COFFEE','手冲','烘焙'],
 suits:[0x292935,'江畔裁缝','RIVERSIDE TAILOR','量体','定制'],
 home:[0x573528,'江畔公寓','RIVER COURT','甲座','乙座'],
 food:[0x56382c,'弄堂本帮菜','NONGTANG  ·  SHANGHAI','本帮','小炒'],
 snack:[0x78271c,'南市点心','NANSHI  ·  DIM SUM','生煎','小笼']
}
const mosaic=new Map()
function custom(n,fn){
 if(!mosaic.has(n)){
  const m=canvas(512,512,fn);m.transparent=false;mosaic.set(n,m)
 }
 return mosaic.get(n)
}
function tiles(){
 const b=custom('tile',(c,w,h)=>{
  c.fillStyle='#adada5';c.fillRect(0,0,w,h)
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){
   const v=201+Math.floor(32*noise(i*32+j))
   c.fillStyle='rgb('+v+','+(v-4)+','+(v-12)+')';c.fillRect(i*16,j*16,15,15)
  }
 })
 b.map.wrapS=b.map.wrapT=T.RepeatWrapping;b.map.repeat.set(3,3)
 if(!mosaic.has('clay'))mosaic.set('clay',new T.MeshLambertMaterial({map:b.map}))
 return mosaic.get('clay')
}
function poster(g,k,x,y,z,n){
 const word=signs[k][n%2?3:4],id=word+n
 const m=custom(id,(c,w,h)=>{
  const tone=['#154d47','#a33a27','#225276','#a35620'][n%4]
  c.fillStyle='#ffedc7';c.fillRect(0,0,w,h);c.fillStyle=tone;c.fillRect(15,15,482,482)
  c.fillStyle='#f4d598';c.beginPath();c.arc(256,254,191,0,Math.PI*2);c.fill()
  c.fillStyle=tone;c.font='bold 158px Microsoft YaHei';c.textAlign='center';c.fillText(word,256,313)
  c.fillStyle='#ffecd8';c.font='bold 28px Arial';c.fillText('S H A N G H A I     /    0'+(n+1),256,479)
 })
 sign(g,m,x,y,z,.623,.89)
}
export function planter(g,x,z,w=3.6){
 const b=group(g,x,0,z)
 box(b,0x9b8e7c,0,.198,0,w,.415,.763)
 box(b,0x503623,0,.417,0,w-.16,.06,.611)
 for(let j=0;j<w/.48;j++){
   const xx=-w/2+.23+j*.48
   leaf(b,xx,.64,.015,.476,3,j)
   for(let i=0;i<4;i++){
    const dx=xx+noise(i+j*4)*.42-.21,dz=noise(i+j*7)*.61-.31,h=.77+noise(3*i+j)*.248
    beam(b,0x34512c,[dx-.08,.465,dz],[dx,h,dz],.009)
    ball(b,[0xfffcdf,0xffbb75,0xf29c85,0xffefd3][i],dx,h,dz,.057,.78,1)
   }
 }
 shadow(g,x,z,w*.8,.961)
}
function bike(g,x,z,s){
 const b=group(g,x,0,z);b.rotation.y=s*.29
 if(!mosaic.has('wheel'))mosaic.set('wheel',new T.TorusGeometry(.318,.029,7,32))
 for(const j of [-1,1]){
   const tire=new T.Mesh(mosaic.get('wheel'),new T.MeshLambertMaterial({color:iron}));tire.position.set(j*.57,.349,0);b.add(tire)
   for(let i=0;i<9;i++)box(b,0x929b96,j*.57,.349,0,.007,.625,.006).rotation.z=i*.349
   beam(b,0xd9a736,[j*.57,.349,0],[j*.327,.903,0],.029)
   beam(b,0xd9a736,[j*.57,.349,0],[-.14,.364,0],.031)
   beam(b,0xd9a736,[-.14,.364,0],[j*.322,.896,0],.028)
 }
 box(b,0xd9a736,0,.773,0,.728,.052,.056)
 box(b,black,-.337,.926,0,.264,.068,.169);box(b,iron,.34,.974,0,.059,.046,.546)
 box(b,iron,.574,.826,0,.312,.223,.402);box(b,0xf0bb34,.582,.95,0,.311,.014,.409)
 shadow(b,0,0,1.09,.363)
}
function market(g,x,z,block){
 // The foot of the exterior stair and the displays leave a clear centre aisle.
 const a=group(g,7.27,0,1.52)
 box(a,iron,0,4.55,-.68,1.29,.12,1.57)
 for(const s of [-1,1]){
   const u=s*.545
   box(a,iron,u,2.29,-.26,.092,4.59,.09)
   for(const y of [-.086,.93])beam(a,iron,[u,4.6+y,0],[u,.015+y,6.42],y>0?.03:.062)
   for(let i=0;i<=24;i++){
     const h=i*4.58/24
     box(a,0x787877,u,h+.45,6.42-i*.2675,.025,1,.024)
   }
   for(const d of [1,2,3,4])box(a,iron,u,2.28-.358*d,d,.062,4.58-.716*d,.062)
 }
 for(let j=0;j<24;j++)box(a,0x535657,0,.083+j*.191,6.32-j*.2675,1.16,.082,.289)
 block(x+7.27,z+2.9,1.3,6.99)
 shadow(g,7.27,4.55,.96,4.23)
 const v=group(g,-3.49,0,1.34)
 box(v,white,0,1.009,0,1.13,2.013,.806)
 box(v,0xa52b24,0,.546,.416,1.084,.988,.065)
 box(v,iron,0,.39,.452,.782,.201,.035)
 box(v,0x244941,.294,.864,.462,.365,.203,.046)
 box(v,0x396570,0,1.45,.416,1.05,.885,.049)
 label(v,'冰  镇  饮  料',0,1.934,.481,.793,.134,'#ae2c17','#f9efd0')
 for(let j=0;j<3;j++){
   const h=1.042+j*.283
   box(v,silk,0,h,.515,1,.044,.069)
   for(let k=0;k<7;k++){
    const dx=(k-3)*.142
    cyl(v,[0xa93618,0xf8d46b,0x62af9e,0xfff9ce,0xb14365][(j+k)%5],dx,h+.14,.512,.056,.197)
    cyl(v,white,dx,h+.14,.512,.057,.052)
    box(v,iron,dx,h,.558,.062,.019,.013)
   }
 }
 block(x-3.49,z-.36,1.14,.89)
 const p=group(g,-6.101,0,3.402);p.rotation.y=.184
 cyl(p,oak(),0,1.262,-.38,.038,2.52)
 const palette=[0xb62d20,0xffcd56,0x097171,0xffedcd]
 for(let j=0;j<12;j++){
   const phi=j*Math.PI/6
   const panel=new T.Mesh(new T.CylinderGeometry(.041,1.535,.555,5,1,true,phi,Math.PI/6),new T.MeshLambertMaterial({color:palette[j%4],side:T.DoubleSide}))
   panel.position.set(0,2.367,-.38);p.add(panel)
   beam(p,white,[0,2.648,-.38],[Math.sin(phi)*1.54,2.09,Math.cos(phi)*1.54-.38],.009)
 }
 cyl(p,brass,0,2.666,-.38,.061,.082)
 box(p,0xa13825,0,.552,0,1.782,.653,.911)
 label(p,'时令鲜果',0,.564,.469,1.24,.298,'#fdf1cc','#a13825')
 box(p,oak(),0,.876,0,1.88,.083,1)
 for(const s of [-1,1]){
   cyl(p,iron,.662*s,.231,.288,.228,.095,24).rotation.x=1.57
   cyl(p,brass,.662*s,.231,.342,.116,.011,24).rotation.x=1.57
 }
 for(let i=-1;i<=1;i++){
   box(p,walnut(),i*.59,.945,.046,.557,.11,.812)
   freshFruit(p,i)
 }
 shadow(p,0,.077,1.97,1.325);block(x-6.101,z+1.702,2.04,1.33)
}
function stairs(g){
 for(let t=0;t<2;t++){
  const b=group(g,4.96,4.61+t*3,.9);b.rotation.y=t?0:Math.PI
  if(!t)b.position.z=1.88
  for(let j=0;j<12;j++){
   box(b,iron,-1.94+j*.335,j*.25,0,.35,.085,1.06)
   if(j%2===0)box(b,iron,-1.91+j*.335,j*.25+.454,.486,.035,1.04,.043)
  }
  for(const y of [-.116,.94])beam(b,iron,[-2,y,.5],[2,y+3,.5],y>0?.027:.056)
  box(b,iron,2.56,3.01,0,1.29,.086,1.22)
 }
}
export function shopDepth(key){return key==='suits'||key==='snack'?5.34:10.035}
export function storefront(g,key,block){
 const [x,z]=districts.street[key],[color,title,en]=signs[key],w=key==='home'?18:key==='shop'?16:13
 const b=group(g,x,0,z-1.7),home=key==='home',shop=key==='shop',cafe=key==='cafe',food=key==='food'||key==='snack',suit=key==='suits'
 const h=home?30:shop?13:suit?10:9.3
 const masonry=shop?tiles():suit?finish('plastered_wall_02',3,2):finish('red_brick',4,home?11:3,home?0xe3d3cd:food?0xffdabe:0xb5aca7)
 const depth=shopDepth(key)
 sideWalls(b,w,h,key,depth)
 const wood=walnut(),trim=shop?white:food?wood:suit?brass:iron
 box(b,masonry,0,h/2,-(depth+1.345)*.5,w,h,depth-1.345)
 box(b,masonry,0,(h+4.14)/2,-.69,w,h-4.14,1.41)
 box(b,trim,0,4.34,0,w+.15,.18,.68)
 box(b,trim,0,h,.2625-depth*.5,w+.38,.21,depth+.565)
 box(b,0x17211f,0,1.68,-1.273,w-.37,3.43,.075)
 for(const s of [-1,1]){
   box(b,masonry,(w/2-.26)*s,2,-.41,.565,4,1.55)
   box(b,trim,(w/2-.68)*s,h*.5,-.001,.084,h,.239)
   for(let i=1;i<h;i+=1.5)box(b,iron,(w/2-.68)*s,i,.021,.16,.055,.289)
 }
 for(let y=4.56;y<h-2;y+=3){
  const count=shop?6:home?7:5
  for(let i=0;i<count;i++){
    const xx=(i-(count-1)/2)*((w-1.5)/count)
    const c=shop?0x77796f:iron
    box(b,c,xx,y+1.38,.024,1.75,2.17,.11)
    box(b,curtain(i),xx,y+1.38,.086,1.63,2.04,.052)
    for(let k=0;k<8;k++)box(b,noise(i+k+y)<.51?0xa59881:0xe0cdac,xx-.743+k*.212,y+1.91,.118,.212,.87,.018)
    for(const j of [-1,0,1]){
     box(b,c,xx+j*.414,y+1.38,.14,.033,2.01,.061)
     box(b,c,xx,y+1.39+j*.554,.14,1.69,.04,.049)
    }
    box(b,0xb3a294,xx,y+.299,.12,1.91,.124,.45)
    if(i%3===0){
     box(b,0x695748,xx,y+.5,.269,1.35,.274,.257)
     for(let a=-2;a<=2;a++)leaf(b,xx+a*.241,y+.756,.249,.313,i%4,a)
    }
    if(i===1||shop&&i===4){
     box(b,0xc9c4b7,xx+.312,y+1,.34,.947,.65,.438)
     cyl(b,0x62625e,xx+.242,y+1,.569,.267,.035,22).rotation.x=1.571
     for(let k=0;k<7;k++)box(b,white,xx+.242,y+.808+.062*k,.598,.496,.014,.012)
    }
  }
  if(!shop)box(b,0xa99a82,0,y+2.776,.013,w,.087,.27)
 }
 if(shop){stairs(b);market(b,x,z,block)}
 const signW=home?8:shop?10.78:w-.465
 box(b,color,0,3.696,.194,signW,1.13,.399)
 for(const j of [-1,1])box(b,shop?light:brass,0,3.706+j*.503,.404,signW-.17,.044,.039)
 label(b,title.split('').join(' '),0,3.855,.407,4.312,.64,'#fff6df')
 label(b,en,0,3.388,.41,4.04,.241,'#f5d8a4')
 for(let s of [-1,1]){
   for(let i=1;i<=4;i++)box(b,trim,s*(1.147+(i-1)*(w/2-1.51)/3),1.56,.119,.11,3.08,.154)
   box(b,trim,s*.552,.112,.098,1.11,.224,.166)
   box(b,trim,s*.54,2.53,.118,1.113,.081,.181)
   box(b,curtain(1),s*.54,1.4,-.03,1.058,2.58,.051)
   displayGlass(b,s*(w/4+.28),1.732,.065,w/2-1.72,2.653,0)
   box(b,brass,s*.106,1.23,.239,.038,.554,.065)
   box(b,trim,s*.035,1.58,.146,.051,3.116,.15)
   for(const j of [.38,1.02,2.61])box(b,iron,s*(w/4+.36),j,.102,w/2-1.47,.041,.087)
   box(b,light,s*3.35,2.681,-.411,3.243,.052,.074)
   box(b,trim,s*(w*.25+.417),.23,.094,w*.5-1.4,.448,.378)
   const u=s*(shop?3.91:3.46)
   if(shop){
     const chill=group(b,u,.25,-1.05);chill.scale.set(.794,.828,.8);glasshouse(chill,0,0)
   }else if(suit){
     const displays=group(b,u,.35,-.658);displays.scale.set(.87,1,.8);jacketRack(displays,0,0)
   }else if(food){
     box(b,wood,u,.769,-.53,3.8,.73,.826)
     for(let k=-2;k<=2;k++)basket(b,u+k*.726,1.135,-.474,1+Math.abs(k)%2)
   }else{
     for(let i=-2;i<=2;i++){
      for(let j=0;j<2;j++)box(b,wood,u,1+j*.768,-.612,3.69,.055,.683)
      botanical(group(b,u+i*.737,1.028,-.506),0,0,.531,true)
      for(let a=0;a<3;a++)cyl(b,a===1?white:teal,u+i*.726+(a-1)*.2,1.923,-.643,.08,.263,14,.85)
     }
   }
   const pane=new T.MeshLambertMaterial({color:0xb9ddea,transparent:true,opacity:.157,depthWrite:false})
   box(b,pane,u,1.643,.035,w*.5-1.76,2.85,.045)
   poster(b,key,s*1.632,1.57,.252,s===1?0:1)
   if(shop||food)poster(b,key,s*2.307,1.34,.252,s===1?3:2)
   if(food){
     for(let k=0;k<3;k++){
      const a=s*(2.45+k*1.1)
      ball(b,0xde3822,a,2.338,.811,.287,1.26,2)
      for(let j of [-1,1])cyl(b,brass,a,2.338+j*.33,.811,.137,.043)
      cyl(b,0xefae3a,a,1.91,.811,.039,.187);cyl(b,iron,a,2.882,.811,.017,.46)
     }
   }
   if(suit||home)pendant(b,s*2.01,.719,2.717,3.152,.172,true)
   if(cafe||key==='food'){
    const x1=s*4.27
    cyl(b,oak(),x1,.781,3,.875,.09,28);cyl(b,iron,x1,.404,3,.072,.815)
    for(const j of [-1,1]){
     cyl(b,color,x1+j*1.16,.494,3,.361,.09,18)
     cyl(b,iron,x1+j*1.16,.249,3,.038,.476)
     cyl(b,white,x1+j*.422,.915,3,.082,.18,18)
    }
    botanical(group(b,x1,.843,3),0,0,.421,true)
    shadow(b,x1,3,2.51,.94)
   }else if(shop){
     if(s===1){bench(b,4.76,2.415,3.8);block(x+4.76,z+.728,3.91,.72)}
     else{bike(b,-4.28,5.14,1);block(x-4.28,z+3.44,1.85,.69)}
   }
   planter(b,s*(w/2-1.635),.818,2.22);block(x+s*(w/2-1.635),z-.884,2.33,.82)
   botanical(b,s*2.6,1.236,1.07,s===1);block(x+s*2.6,z-.464,.52,.57)
 }
 label(b,shop?'24 H':home?'1702':cafe?'OPEN':food?'取号':'营业中',0,1.879,.243,.874,.261,'#fff4df','#222d29')
 if(!home){
  const n=32,l=shop?9.8:w-.382
  for(let i=0;i<n;i++){
   const paint=food?iron:suit?color:i%2?color:white
   const a=box(b,paint,(i-15.5)*l/n,3.008,.799,l/n,.089,1.68);a.rotation.x=.194
   box(b,paint,(i-15.5)*l/n,2.755,1.604,l/n,.221,.051)
  }
  for(let i=0;i<=20;i++){
    const a=i*.37-3.7,h=2.52+.023*a*a
    if(i)beam(b,iron,[a-.37,2.52+.023*(a-.37)**2,1.814],[a,h,1.814],.012)
    if(i%2===0)ball(b,light,a,h-.039,1.814,.056,1.28,1)
  }
  const a=group(b,-1.928,0,2);a.rotation.y=.34
  box(a,oak(),0,.651,0,.824,1.224,.15).rotation.x=-.16
  poster(a,key,0,.705,.183,3);block(x-1.928,z+.3,.86,.45)
 }
 shadow(b,0,.6,w*.8,2.733)
 return w
}
export function treeCrown(g,x,z,n,scale){
 for(let j=0;j<10;j++){
   const t=j*2.4+noise(n)*3.8,s=j>=7?.52:1,r=(1.24+noise(j+n)*.887)*scale
   const dx=x+Math.sin(t)*r*s,dz=z+Math.cos(t)*r*s,y=scale*((j>=7?5.02:3.45)+noise(n*9+j)*1.42)
   const start=[x,1.66*scale,z],base=[x+.44*(dx-x),.48*y+.91*scale,z+.44*(dz-z)]
   beam(g,0x574739,start,base,.077*scale)
   beam(g,0x403a2e,base,[dx,y,dz],.043*scale)
   beam(g,0x4a392b,base,[dx-.37*Math.cos(t),y-.32,dz+.28*Math.sin(t)],.027*scale)
   leaf(g,dx,y,dz,scale*(.99+noise(n*13+j)*.76),n%5?j%2?0:2:1,j+n)
 }
 shadow(g,x,z,2.85*scale,2.63*scale,.046)
}
export function garden(g,block){
 for(const s of [-1,1]){
  const x=-18+s*3.67
  for(let j=0;j<5;j++){
    planter(g,x,-33.95+1.76*j,2.72)
    for(let k=0;k<2;k++)botanical(g,x+s*(1.306+k*.741),-33.986+j*1.6,.78+noise(j+k)*1.031,true)
  }
  block(x+s*.64,-30.38,4.33,8.46)
  box(g,iron,-18+s*1.85,1.65,-33.94,.102,3.3,.123)
 }
 for(let i=-7;i<=7;i++){
   const x=-18+i*.32
   box(g,oak(),x,3.366,-33.94,.143,.131,2.21)
   leaf(g,x,3.361,-33.56,.823,i%3?3:2,i)
 }
 slab(g,finish('concrete_pavement',1,3),-18,.017,-30,3.57,9.9)
 bench(g,-18,-34.78);block(-18,-34.78,2.6,.69)
 for(const j of [-1,1]){
   planter(g,j*6.41,3.884,5.34);block(j*6.41,3.884,5.41,.81)
   for(const i of [4,8.66])botanical(g,j*i,3.631,1.53)
   bench(g,j*6.422,5.216,3.91);block(j*6.422,5.216,3.97,.81)
   bike(g,j*10.875,4.821,j);block(j*10.875,4.821,1.881,.687)
 }
}

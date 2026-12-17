import {T,group,box,ball,cyl,glow,canvas,sign,label,shadow,batch,noise} from './kit.js'
import {slab,finish,patina,botanical,walnut as woodFinish,pendant} from './surface.js'
import {person} from '../controls/player.js'
import {skyline} from './city.js'
import {roadshows} from '../model/company.js'
const walnut=0x764c39,wood=0xa46e4a,brass=0xd89b52,cream=0xf1dabe,dark=0x293443,blue=0x132939
const fmt=x=>x.toFixed(2)
function feed(c,w,h,seed=0){
  c.fillStyle='#06162a';c.fillRect(0,0,w,h)
  c.fillStyle='#0f3856';c.fillRect(0,0,w,37)
  c.font='bold 21px Arial';c.fillStyle='#4ee9d8';c.fillText('ECM   /   LJS    0'+(seed+1)+'       BOOK   •   SIM',15,26)
  c.fillStyle='#16354b'
  for(let y=55;y<h;y+=27)c.fillRect(0,y,w,2)
  c.lineWidth=3
  for(let i=0;i<35;i++){
    const y=120+35*Math.sin(seed+i*.2)+noise(i+seed)*39
    c.fillStyle=i%3?'#fa7780':'#47d9a5'
    c.fillRect(11+i*9,y,6,7+noise(i+14)*29)
    c.fillRect(13+i*9,y-11,2,49)
    c.fillRect(11+i*9,h-8,6,-noise(i+2)*53)
  }
  c.font='17px Consolas'
  for(let j=0;j<11;j++){c.fillStyle=j%2?'#f78886':'#51dab5';c.fillText((29+noise(j+seed)*4).toFixed(2)+'    '+(noise(j+1)*1000|0),348,62+j*21)}
}
export function building(parent){
  const g=group(parent),solids=[],walls=[]
  const out=group(parent,-55,-14,21);out.rotation.y=Math.PI/2;skyline(out)
  const warm=glow(0xffe2a4),cool=glow(0x9ffbff),white=glow(0xfff7ea)
  function block(x,z,w,d,wall=false){
    const a=[x-w/2,x+w/2,z-d/2,z+d/2];solids.push(a);if(wall)walls.push(a)
  }
  function wall(c,x,z,w,d){
    box(g,c,x,2.6,z,w,5.2,d);block(x,z,w,d,true)
  }
  for(const [z,d,floor,top] of [[14,12,0x716c68,cream],[1,14,0xb99675,walnut],[-13,14,0x172939,blue]]){
    box(g,floor,0,-.08,z,16,.16,d)
    slab(g,z>8?finish('marble_01',3,3,0xf8f2e8):z<0?finish('concrete_pavement',4,4,0x53788c):finish('brown_planks_03',3,3,0xffdaba,1.4),0,.006,z,16,d)
    box(g,top,0,5.32,z,16,.25,d)
    for(let j=-7;j<8;j+=2)box(g,z<0?0x22394d:0x544030,j,.002,z,.016,.003,d)
    for(let k=0;k<d;k+=2)box(g,z<0?0x22394d:0x544030,0,.002,z+d/2-k,16,.003,.014)
    wall(z<0?blue:walnut,8,z,.25,d)
    if(z!==1)wall(z>0?cream:blue,-8,z,.25,d)
    else{
      block(-8,z,.25,d,true)
      for(let k=-6;k<=8;k+=2)box(g,dark,-7.86,2.6,k,.22,5.2,.125)
      for(const y of [.26,3.86,5])box(g,dark,-7.86,y,z,.18,.22,d)
      box(g,cream,-7.86,.33,z,.17,.65,d)
    }
    for(const side of [-1,1]){
      for(const x of [2.1,6.7])box(g,z<0?cool:warm,side*x,5.135,z,.126,.091,d)
      for(let k=-4;k<=4;k+=2){
        box(g,z<0?slate():wood,side*4.5,5.09,z+k,4.2,.126,.58)
        box(g,z<0?cool:white,side*4.5,5,z+k,3.9,.061,.34)
      }
      box(g,z<0?cool:warm,7.84,.25,z,.062,.06,d)
    }
    const light=new T.PointLight(z<0?0x71dafa:0xffdb9c,z<0?30:19,12)
    light.position.set(0,4,z);g.add(light)
  }
  function slate(){return 0x3a5265}
  for(let z=-5.8;z<7.9;z+=.32)box(g,wood,0,5.12,z,13,.15,.09)
  wall(walnut,0,20,16,.24);wall(blue,0,-20,16,.24)
  for(const z of [8,-6]){
    const base=z===8?walnut:dark
    wall(base,-3.05,z,9.9,.23);wall(base,6.65,z,2.7,.23)
    box(g,base,3.6,4.51,z,3.41,1.42,.24)
    for(const x of [1.9,5.3]){
      box(g,brass,x,1.9,z,.17,3.8,.43)
      box(g,warm,x,1.9,z+.23,.07,3.8,.06)
    }
    label(g,z===8?'02    路 演 室    ↑':'03    交 易 终 端    ↑',3.6,4.37,z+.138,3.27,.57,'#fff4d1')
    label(g,z===8?'01    接 待 大 厅':'02    路 演 室',3.6,4.37,z-.138,3.24,.57,'#fff4d1','',Math.PI)
    box(g,z===8?warm:cool,3.6,.022,z,3.3,.036,.102)
  }
  function plant(x,z){
    botanical(g,x,z,1.61,true);block(x,z,.82,.82)
  }
  for(const x of [-6.33,-5.1,-3.8])pendant(g,x,13.83,3.74,5.18,.268,true)
  for(const x of [-7,-4.8,1.1,6.7])plant(x,9.25)
  for(const x of [-7,7]){plant(x,-4.83);plant(x,6.55)}
  for(let x=-7;x<1.8;x+=.26)box(g,wood,x,2.62,8.142,.033,5.15,.054)
  box(g,0x412c26,-2,3.06,8.27,5.61,2.51,.21)
  label(g,'陆 家 嘴 证 券',-2,3.12,8.39,4.59,.81,'#ffe2a2')
  label(g,'L U J I A Z U I     S E C U R I T I E S',-2,2.45,8.4,4.24,.29,'#ebc891')
  for(let j=0;j<3;j++)box(g,warm,-2.18+j*.18,3.86,8.41,.114,.22+j*.13,.05).rotation.z=-.31
  box(g,finish('marble_01',2,1),-2,.531,10.27,5.15,1.06,1);block(-2,10.27,5.15,1.05);block(-3.32,9.31,.65,.65)
  box(g,woodFinish(),-2,.61,10.8,4.47,.79,.074)
  box(g,warm,-2,.174,10.83,4.58,.052,.06)
  box(g,brass,-2,1.092,10.27,5.31,.08,1.08)
  const front=person(g,0x574740,0xeeeeea,4)
  front.root.position.set(-3.32,0,9.31)
  const staff=[front],until=[0,0,0]
  let now=0
  const workers={front:dt=>{until[0]=now+dt},terminal:dt=>{until[1]=now+dt},analyst:dt=>{until[2]=now+dt}}
  box(g,dark,-3.38,1.4,10.21,.94,.52,.12)
  for(let i=0;i<3;i++){
    const z=13.25+i*1.53;box(g,dark,-6.71,.39,z,1.4,.58,1.44)
    box(g,0x514036,-7.23,.81,z,.46,1.21,1.44)
    box(g,0xc7aa88,-6.66,.67,z,1,.17,1.43)
  }
  block(-6.72,14.79,1.61,4.58)
  for(let z=10;z<20;z+=3){
    box(g,cream,7.6,2.63,z,.62,5.22,.75);block(7.6,z,.62,.75)
    box(g,warm,7.25,2.62,z,.038,5.23,.052)
  }
  label(g,'陆家嘴街区    ↑',0,3.44,19.86,4,.72,'#ffe3b0','',Math.PI)
  box(g,dark,0,1.49,19.84,4,2.98,.12)
  for(const x of [-.94,.94])box(g,0x356282,x,1.45,19.76,1.81,2.87,.1)
  function chair(x,z,angle){
    shadow(g,x,z,.65,.58);const o=group(g,x,0,z);o.rotation.y=angle
    cyl(o,slate(),0,.32,0,.08,.49)
    cyl(o,dark,0,.08,0,.31,.09)
    box(o,dark,0,.524,0,.66,.149,.72);box(o,dark,0,1,-.31,.663,.94,.12)
    for(let i=0;i<5;i++)box(o,slate(),0,.77+i*.12,-.378,.56,.026,.012)
    for(const j of [-1,1])box(o,dark,j*.36,.791,0,.083,.077,.59)
  }
  shadow(g,-2,1,3,5.71);shadow(g,-2,10.44,3.61,1.32);shadow(g,.77,-4.04,1.31,.92)
  box(g,walnut,-2,.88,1,2.86,.173,8.33);box(g,wood,-2,.978,1,2.8,.04,8.22)
  for(const j of [-1,1]){
    for(let i=0;i<5;i++){
      chair(-2+j*2.09,-2+i*1.52,-j*Math.PI/2)
      box(g,cream,-2+j*.95,1.015,-2+i*1.52,.56,.027,.42)
      cyl(g,0x83b9d4,-2+j*.94,1.108,-1.51+i*1.52,.083,.235)
    }
    box(g,walnut,-2,.42,1+3*j,2,.83,.44)
  }
  block(-2,1,5.11,8.33)
  const panel=canvas(1280,608,()=>{});panel.transparent=false
  box(g,0x162336,-2.5,2.87,-5.74,7.38,3.66,.25)
  sign(g,panel,-2.5,2.88,-5.582,7.15,3.4)
  box(g,wood,.77,.54,-4.04,1.51,1.06,.81);block(.77,-4.04,1.53,.84)
  label(g,'路演定价',.77,.7,-3.618,1.31,.39,'#fff4cd')
  const feeds=Array.from({length:6},(_,i)=>canvas(512,304,(...a)=>feed(...a,i)))
  const live=canvas(1232,420,()=>{}),tape=canvas(2048,80,(c,w,h)=>{
    c.fillStyle='#081927';c.fillRect(0,0,w,h);c.font='bold 34px Consolas'
    for(let i=0;i<8;i++){
      c.fillStyle=i%2?'#ff7174':'#36ebb2'
      c.fillText('E0'+i+(i%2?'  +':'  −')+(noise(i)*3).toFixed(2)+'%',i*256+4,56)
    }
  })
  tape.map.wrapS=T.RepeatWrapping
  for(const side of [-1,1]){
    for(let row=0;row<3;row++){
      const z=-10-row*3.17,x=side*4.36
      shadow(g,x,z,4.13,1.65);box(g,slate(),x,.85,z,5.8,.18,1.28);block(x,z+.23,5.83,2.21)
      box(g,cool,x,.814,z+.66,5.79,.034,.049)
      for(const x1 of [x-2.72,x+2.72])box(g,dark,x1,.377,z,.13,.75,1.1)
      for(let i=0;i<3;i++){
        const a=x+(i-1)*1.84
        if(!(row===0&&i===(side>0?0:2))&&!(i===1&&row===(side>0?0:1)))chair(a,z+1.02,Math.PI)
        box(g,dark,a,1.61,z,.098,1.49,.094)
        box(g,blue,a,1,z+.44,.86,.056,.29)
        for(let j=0;j<2;j++){
          box(g,0x030e1b,a,1.45+j*.77,z,1.79,.788,.12)
          sign(g,row===0&&i===0&&side===1&&j===1?live:feeds[(i*2+j+row)%6],a,1.45+j*.77,z+.068,1.7,.72)
        }
      }
    }
    sign(g,feeds[1],side*7.81,3.17,-13,7,3.15,-side*Math.PI/2)
  }
  for(const [x,z,s] of [[4.36,-10,1],[-4.36,-13.17,2]]){
    const clerk=person(g,s===1?0x324456:0x316358,0x239789,s,true)
    clerk.root.position.set(x,0,z+.971);clerk.root.rotation.y=Math.PI
    staff.push(clerk)
  }
  box(g,0x030e18,0,2.56,-19.67,13.71,4.71,.24)
  sign(g,live,0,2.4,-19.53,12.8,3.68)
  sign(g,tape,0,4.53,-19.52,13.46,.51)
  for(const x of [-6.77,6.77])box(g,cool,x,2.56,-19.52,.055,4.71,.08)
  function update(x,known,unlocked){
    panel.redraw((c,w,h)=>{
      c.fillStyle='#f7fcff';c.fillRect(0,0,w,h)
      c.fillStyle='#174976';c.fillRect(0,0,w,112)
      c.fillStyle='white';c.font='bold 51px Microsoft YaHei';c.fillText('陆家嘴示例科技  /  首次公开发行',58,76)
      c.fillStyle='#234564';c.font='bold 36px Microsoft YaHei'
      c.fillText(known?'毛募资目标   8 亿元     ·     拟发行   2,500 万股':'项目路演    /    联系发行人获取资料',62,189)
      if(!known)return
      ;[['底线',24],['当前试算',x.price],['估值锚点',31.68]].forEach(([a,n],i)=>{
        c.fillStyle=i===1?'#16acaa':'#346dc2';c.fillRect(90+i*231,504-n*4.6,134,n*4.6)
        c.fillStyle='#183f65';c.fillText(fmt(n),102+i*231,482-n*4.6);c.fillText(a,93+i*231,557)
      })
      c.fillText('拟用于研发和扩产',813,321)
      c.fillText(unlocked?'模拟内控   22–36 元':'等待合规核查',813,404)
      if(unlocked)c.fillText('机构需求   '+x.inst+' 万股',813,489)
    })
    live.redraw((c,w,h)=>{
      c.fillStyle='#07192f';c.fillRect(0,0,w,h)
      c.fillStyle='#6fede1';c.font='bold 46px Microsoft YaHei';c.fillText('陆家嘴证券   /   IPO 簿记建档',44,68)
      c.fillStyle='#c8f5ff';c.font='bold 34px Microsoft YaHei'
      if(!unlocked){c.fillText('项目待解锁     •     请先完成尽职调查',48,231);return}
      c.fillText(roadshows[x.road].name+'路演      '+fmt(x.price)+' 元       '+fmt(x.multiple)+' 倍       包销 '+fmt(x.take)+' 万股',44,139)
      x.orders.forEach((o,i)=>{
        const y=175+39*i
        c.fillStyle=o.demand?'#59eac9':'#96adc9';c.font='26px Microsoft YaHei';c.fillText(o.name+'   '+o.limit+' 元',45,y+19)
        c.fillRect(297,y,o.demand*.185+2,21);c.fillText(o.demand+' 万股',1020,y+19)
      })
    })
  }
  batch(g)
  return {solids,walls,bounds:[-7.48,7.48,-19.08,19.18],spawn:[0,15.45],update,workers,tick:t=>{now=t;tape.map.offset.x=t*.058;staff.forEach((actor,i)=>actor.animate(t+i,false,false,0,t<until[i]))}}
}

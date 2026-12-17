import {T,box,cyl,group,label,shadow,batch,noise,ball,sign,canvas,glow} from './kit.js'
import {finish,walnut,oak,slab,silk,brass,black,patina,botanical,pendant,panelArt,pool} from './surface.js'
import {character} from './people.js'
import {skyline} from './city.js'
import {levelsHQ} from '../model/places.js'
const paper=0xf9f3e8,steel=0x596469,ink=0x172a34,teal=0x1b5352
const screenCache={}
export function dataPanel(g,x,y,z,i,w=1.32,h=.76){
 screenCache[i]??=canvas(640,360,(c,w,h)=>{
  c.fillStyle=i%2?'#12212e':'#102331';c.fillRect(0,0,w,h)
  c.font='bold 20px Microsoft YaHei';c.fillStyle='#a7e6dc';c.fillText(['PROJECT     /     调整明细','DOCS     /     底稿索引','REVIEW     /     质量控制','MEETING     /     项目汇报'][i],20,33)
  for(let j=0;j<13;j++){
   c.fillStyle='#223849';c.fillRect(16,48+j*23,594,1)
   c.fillStyle='#98adbc';c.font='13px Consolas';c.fillText('0'+j+'     '+['EV/EBITDA','NET DEBT','PERIOD','ORDER','ADJUST','BALANCE','DSCR'][j%7],21,64+j*23)
   for(let k=0;k<4;k++){
    c.fillStyle=j%3?'#80ebce':'#ffc184'
    const n=noise(j*4+k+3)*75
    if(i!==1&&k===3)c.fillRect(492,56+j*23,n*1.45,7)
    else c.fillText(k===3?'FILED':(n*6).toFixed(2),192+k*105,64+j*23)
   }
  }
 })
 box(g,black,x,y,z,w+.07,h+.07,.074)
 sign(g,screenCache[i],x,y,z+.039,w,h)
}
export function files(g,x,y,z,n=4){
 for(let j=0;j<n;j++){
  box(g,[0x694536,ink,0xc3c9ba,teal,0x984a30][j%5],x+.093*j,y+.19,z,.084,.38,.28)
  box(g,paper,x+.093*j,y+.218,z+.141,.063,.213,.008)
  cyl(g,steel,x+.093*j,y+.064,z+.146,.015,.008).rotation.x=Math.PI*.5
 }
}
export function papers(g,x,y,z){
 for(let j=0;j<3;j++){
  const q=group(g,x+j*.039,y+.004+j*.006,z)
  q.rotation.y=.12+.14*j
  box(q,paper,0,0,0,.28,.005,.38)
  for(let k=0;k<9;k++)box(q,k?steel:teal,0,.0036,-.138+.028*k,.21,.001,k?.003:.016)
 }
}
function executive(g,x,z,a){
 const b=group(g,x,0,z);b.rotation.y=a
 box(b,0x41352e,0,.49,0,.66,.14,.6)
 box(b,0x493c34,0,.896,-.288,.666,.815,.098).rotation.x=-.09
 for(const s of [-1,1])box(b,steel,s*.34,.683,0,.045,.046,.49)
 cyl(b,steel,0,.235,0,.056,.46)
 for(let i=0;i<5;i++){
  const r=group(b);r.rotation.y=i*1.256
  box(r,steel,0,.092,.152,.05,.046,.316);cyl(r,black,0,.064,.294,.06,.054).rotation.z=1.57
 }
 shadow(g,x,z,.82,.73)
}
export function financeFloor(parent,id){
 const g=group(parent),w=28,d=24,solids=[],walls=[],actors=[]
 const block=(x,z,width,depth,tall=false)=>{
   const b=[x-width/2,x+width/2,z-depth/2,z+depth/2];solids.push(b);if(tall)walls.push(b)
 }
 const client=id==='client',qc=id==='control',wood=walnut(),stone=finish('marble_01',3,2,0xfff7eb),metal=0x9a8462
 const color=client?teal:qc?ink:0x4c342c
 slab(g,qc?finish('concrete_pavement',6,6,0x9ebbd5,.8):client?stone:finish('brown_planks_03',5,4,0xffdbc1,1.18),0,0,0,w,d)
 patina(g,w,d)
 box(g,0xece4d9,0,4.97,0,w,.2,d)
 box(g,color,0,2.49,11.92,w,5,.2)
 box(g,steel,0,1.72,11.77,3.65,3.5,.27)
 for(const s of [-1,1])box(g,0xbeb9af,s*.79,1.65,11.6,1.553,3.32,.14)
 label(g,'↕　总部电梯',0,3.98,11.73,3.35,.51,'#fde8ba','',Math.PI)
 block(0,12,w,.26,true)
 const backdrop=group(parent,-16,-(client?11:qc?22:31),-63)
 backdrop.scale.setScalar(1.48);skyline(backdrop)
 box(g,0x6899a2,0,-32,-40,260,.2,240)
 for(const s of [-1,1]){
  block(s*14,0,.22,24,true)
  for(let i=-4;i<=4;i++){
   const x=s*(24+noise(i+6)*15),height=14+noise(i)*24
   box(g,0x7693a2,x,height/2-30,i*8,7,height,7)
   for(let j=0;j<height;j+=1.72)box(g,0xb5cbd7,x,j-30,i*8,7.1,.11,7.1)
  }
  for(let j=-12;j<=12;j+=2)box(g,steel,s*13.9,2.4,j,.13,4.9,.097)
  box(g,ink,s*13.9,.24,0,.16,.48,24)
  box(g,steel,s*13.9,1.14,0,.16,.06,24)
  for(const z of [7,-6]){box(g,stone,s*11.4,2.45,z,1,4.9,1);block(s*11.4,z,1,1,true)}
  for(const x of [1.86,5.55,9.6,12.9]){
   box(g,black,x*s,4.82,0,.149,.139,d)
   for(let z=-10;z<=11;z+=4)box(g,silk,x*s,4.742,z,.084,.025,3.47)
  }
  for(const z of [9,-9]){botanical(g,12*s,z,1.8);block(12*s,z,1.05,1.1)}
 }
 for(let x=-14;x<=14;x+=2)box(g,steel,x,2.4,-11.91,.12,4.9,.11)
 block(0,-12,w,.2,true)
 box(g,ink,0,.25,-11.91,w,.5,.18)
 const glass=new T.MeshLambertMaterial({color:0xc8ecfa,transparent:true,opacity:.16,depthWrite:false})
 function divider(x,z,len,turn=0){
  const b=group(g,x,0,z);b.rotation.y=turn
  box(b,glass,0,2,0,len,4,.04)
  for(let j=0;j<=len;j+=2)box(b,ink,j-len/2,2,0,.06,4,.12)
  for(const y of [.07,1.1,1.2,4])box(b,ink,0,y,0,len,.044,.073)
  block(x,z,turn?.1:len,turn?len:.1,true)
 }
 function actor(x,z,style,rot=0,typing=false){
   const o=character(parent,[ink,teal,0x72483c,steel][style%4],brass,style,true)
   o.root.position.set(x,0,z);o.root.rotation.y=rot;actors.push({o,typing})
   block(x,z,.48,.47)
 }
 function table(x,z,w,d,m=wood){
  box(g,m,x,.846,z,w,.123,d)
  box(g,brass,x,.778,z,w-.048,.03,d-.048)
  for(const s of [-1,1])box(g,ink,x+s*w*.35,.40,z,.18,.8,d*.86)
  shadow(g,x,z,w*.8,d);block(x,z,w,d);papers(g,x+.18,.911,z)
 }
 function shelf(x,z,n=3){
  box(g,wood,x,1.8,z,n*1.5,3.6,.47)
  for(let k=0;k<6;k++){
    box(g,oak(),x,.43+.489*k,z+.33,1.5*n,.058,.414)
    for(let j=0;j<n;j++)files(g,x-.725*n+j*1.5,.467+.489*k,z+.34,10+(j+k)%5)
  }
  block(x,z,n*1.5,1,true)
 }
 if(client){
   divider(1,1,8,Math.PI/2);divider(9,2.8,8)
   table(-5,-.45,5.6,1.76);actor(-5,-1.98,2)
   for(const s of [-1,1]){
    executive(g,-5+s*1.76,.99,Math.PI);block(-5+s*1.76,.99,.78,.85)
    cyl(g,paper,-5+s*1.32,.99,-.03,.084,.158,18)
    pendant(g,-5+s*1.66,-.4,3.09,4.88,.32,true)
   }
   box(g,wood,-5,2,-5.7,9,4,.17);block(-5,-5.7,9,.18,true)
   panelArt(g,-7.61,2.26,-5.56,2.33,2.55,2)
   label(g,'客户访谈   /   12 A',-3.76,2.37,-5.56,4.16,.62,'#f9e1ba')
   shelf(6.3,-8,6);table(5.2,-3.95,5,1.33,ink);actor(6.39,-5.08,1,0,true)
   dataPanel(g,4.19,1.46,-4.04,1);files(g,6.07,.91,-3.68,9)
   label(g,'资料室    /    授权查阅',6.4,3.96,-7.76,5.31,.51,'#172837','#eee2ca')
 }else if(qc){
   table(0,-1.92,6.6,1.48,ink);actor(.24,-3.04,4)
   for(const x of [-2,2]){dataPanel(g,x,1.5,-2,2);files(g,x-.4,.91,-1.44,7)}
   shelf(-8,-7.33,4)
   for(const s of [-1,1])for(const z of [-2,3.69]){
    const x=s*8;table(x,z,6,1.49,stone)
    for(let j=-1;j<=1;j++){dataPanel(g,x+j*1.75,1.43,z,1+j);executive(g,x+1.75*j,z+1.39,Math.PI);block(x+1.75*j,z+1.39,.74,.74)}
    if(s>0)actor(x-.92,z-1.14,3,0,true)
   }
   box(g,ink,1.63,2.2,-8.19,11,4.4,.2);block(1.63,-8.19,11,.24,true)
   dataPanel(g,2,2.04,-8.03,2,6.01,3.18)
   label(g,'31   /   质量控制部',0,3.46,-1.88,4.7,.62,'#b2ffeb','#142837')
   for(const x of [-2.04,2.04])cyl(g,ink,x,4.11,-1.91,.018,1.49)
 }else{
   divider(3.36,-3,14,Math.PI/2)
   table(-3.7,-2.52,3.69,6.11)
   actor(-3.65,-6.34,3)
   for(let k=-2;k<=2;k++){
    for(const s of [-1,1]){
     const x=-3.7+s*2.36,z=-2.52+k*1.19
     executive(g,x,z,-s*1.57);block(x,z,.72,.76);papers(g,x-s*1.07,.912,z)
     cyl(g,paper,x-s*.88,.996,z+.24,.078,.169,20)
    }
    pendant(g,-3.7,-2.52+k*1.08,3.14,4.85,.33,true)
   }
   table(8,-2.93,5.32,1.75);dataPanel(g,9.1,1.48,-3.1,3);executive(g,8,-4.35,0);block(8,-4.35,.85,.8)
   box(g,wood,8,1.93,-7.6,5.8,3.86,.18);block(8,-7.6,5.8,.2,true);panelArt(g,8,2.19,-7.47,3.94,1.74,3)
   label(g,'项目经理室',8,3.45,-7.42,2.52,.42,'#f4efda')
 }
 for(const s of [-1,1]){
  const x=9*s,z=8.87
  box(g,color,x,.39,z,5,.7,1.52);box(g,color,x,.87,z+.52,5,.79,.51);block(x,z,5,1.52)
  for(let i=-2;i<=2;i++)box(g,i%2?0xbb9676:color,x+i*.95,.84,z+.18,.81,.654,.32).rotation.x=.12
  pool(g,x,z-1.01,4,2)
 }
 label(g,levelsHQ[id],0,4.34,7.71,5.15,.521,'#fff2d2','#142837')
 for(const s of [-1,1])box(g,black,s*2.38,4.68,7.71,.037,.47,.04)
 batch(g)
 return {bounds:[-13.5,13.5,-11.36,11.33],solids,walls,spawn:[0,7.11],tickCrowd:t=>actors.forEach(({o,typing},i)=>o.animate(t+i,false,false,0,typing&&Math.sin(t*.89+i)>.1))}
}

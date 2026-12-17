import {box,cyl,ball,beam,group,glow,noise,shadow,label,batch} from './kit.js'
import {curtain} from './horizon.js'
const ice=0xd7eff6,teal=0x3098b1,glass=0x326c96,slate=0x214d72
export function skyline(parent){
  const g=group(parent)
  function tower(x,z,w,h,d,i){
    const c=[0x559dc0,0x76b6cc,0x4488ad,0x2a648e,0x618bb0,0x94c8d3,0x5093b2][i%7]
    const b=group(g,x,0,z)
    box(b,curtain(i),0,h/2,0,w,h,d)
    const trim=i%3?ice:0x254f73
    for(let y=1;y<h;y+=i%2?1.15:1.85)box(b,i%2?0x637988:slate,0,y,0,w+.06,.041,d+.06)
    for(const side of [-1,1]){
      for(let j=0;j<=w;j+=i%3===0?1:w)box(b,trim,j-w/2,h/2,side*d/2,.13,h,.15)
      box(b,trim,side*w/2,h/2,0,.1,h,.42*d)
    }
    box(b,ice,0,h,0,w+.3,.46,d+.3)
    box(b,glass,.2,h+.48,0,w*.62,.8,d*.66)
    if(i%3===0)cyl(b,ice,0,h+1.5,0,.11,3)
  }
  for(let i=0;i<90;i++){
    let x=i%18*10-84,z=-40-Math.floor(i/18)*11
    tower(x,z,5+Math.floor(noise(i)*4),7+noise(i+12)*((x>4&&x<53)?19:36),6+noise(i+43)*3,i)
  }
  for(let i=0;i<7;i++)for(const side of [1,-1]){
    tower(side*(56+noise(i)*5),-26+i*9,6,6+noise(i+6)*18,7,i+2)
    if(side<0)tower(-34,-22+i*9,7,6+noise(i)*15,7,i)
  }
  const p=group(g,12,0,-5)
  cyl(p,ice,0,.55,0,5.5,1.1,24,.78)
  for(let i=0;i<3;i++){
    const t=i*Math.PI*2/3,cs=Math.cos(t),sn=Math.sin(t)
    beam(p,ice,[cs*4.8,0,sn*4.8],[cs*.72,11,sn*.72],.73)
    cyl(p,ice,cs*.72,16,sn*.72,.52,31,12)
  }
  for(const [y,r] of [[10.4,4.45],[29.3,3.06],[37.9,1.16]]){
    ball(p,0xe64c7c,0,y,0,r,1,2)
    for(let j=-2;j<=2;j++)cyl(p,j===0?0x822e67:0xff98b5,0,y+j*r*.225,0,Math.sqrt(1-(j*.225)**2)*r*1.018,r*(j===0?.18:.04),32)
    cyl(p,ice,0,y-r*.72,0,r*.79,.32,32)
  }
  for(let j=0;j<5;j++)cyl(p,j%2?glass:ice,0,18+j*1.25,0,1.52,.74,16)
  cyl(p,ice,0,34.1,0,.65,7,12,.72)
  for(let j=0;j<7;j++)cyl(p,j%2?ice:0xde3966,0,39+j*.92,0,.35-j*.038,.94)
  const s=group(g,33,0,-18)
  for(let i=0;i<59;i++){
    const r=5.7-i*.044
    for(const [offset,h,c] of [[.42,.82,curtain(0)],[.89,.13,ice]]){
      const layer=cyl(s,c,0,i*.94+offset,0,r,h,12,.993)
      layer.rotation.y=i*.033;layer.scale.z*=.75
    }
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,ang=i*.033,rad=r*1.009
      const x=rad*Math.sin(a),z=rad*Math.cos(a)*.75
      box(s,0xd5edf5,x*Math.cos(ang)+z*Math.sin(ang),i*.94+.47,z*Math.cos(ang)-x*Math.sin(ang),.09,1,.09)
    }
  }
  const w=group(g,45,0,-22)
  w.rotation.y=-.16
  box(w,curtain(2),0,18,0,7.5,36,5)
  for(let i=0;i<37;i++)box(w,0x80cfe5,0,i,0,7.59,.095,5.07)
  for(const side of [-1,1]){
    box(w,ice,side*3.46,22,0,.66,44,5.1)
    beam(w,ice,[side*3.2,42,2.57],[-side*3.26,0,2.57],.15)
    const post=box(w,0x4f95b9,side*2.96,39.7,0,.69,7.6,5)
    post.rotation.z=-side*.12
  }
  box(w,0x88bed8,0,43.7,0,7.62,1.8,5.2);box(w,ice,0,44.7,0,7.68,.37,5.3)
  const j=group(g,23,0,-14)
  for(let i=0;i<13;i++){
    const r=4.9-i*.28,h=4.1-i*.198,y=i*4.1-i*(i-1)*.099
    cyl(j,slate,0,y+h/2,0,r,h,8)
    for(let k=0;k<4;k++)cyl(j,ice,0,y+(k+.5)*h/4,0,r+.14,.145,8)
    for(let k=0;k<8;k++)cyl(j,0xc2d3db,r*Math.sin(k*Math.PI/4),y+h/2,r*Math.cos(k*Math.PI/4),.14,h,6)
  }
  cyl(j,ice,0,40.1,0,1.25,6,8,.05)
  for(const [x,z,h,i] of [[-18,-10,26,3],[-9,-20,31,2],[1,-26,24,0],[16,-26,18,1],[5,-14,11,4],[34,-1,13,1],[45,-5,18,2],[25,1,7,2],[50,10,9,5],[-19,9,13,2],[-20,19,19,6]])tower(x,z,7,h,7,i)
  batch(g);return g
}

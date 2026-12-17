import {faceGeometry,coiffure} from './head.js'
import {T,group,box,shadow,cyl,beam} from './kit.js'
// Profiles are elliptical cross-sections in metres. Static pieces on each joint share a material.
const sphere=new T.SphereGeometry(1,16,12)
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide})
function fuse(joint){
 const coords=[],indices=[],colors=[],normals=[]
 const vec=new T.Vector3(),nm=new T.Matrix3()
 for(const m of [...joint.children]){
   if(!m.isMesh)continue
   const geom=m.geometry,pos=geom.attributes.position,n=geom.attributes.normal,tint=m.material.color
   const offset=coords.length/3
   m.updateMatrix();nm.getNormalMatrix(m.matrix)
   for(let i=0;i<pos.count;i++){
     vec.fromBufferAttribute(pos,i).applyMatrix4(m.matrix);coords.push(vec.x,vec.y,vec.z)
     vec.fromBufferAttribute(n,i).applyNormalMatrix(nm);normals.push(vec.x,vec.y,vec.z)
     const shade=geom.attributes.color
     colors.push(tint.r*(shade?.getX(i)??1),tint.g*(shade?.getY(i)??1),tint.b*(shade?.getZ(i)??1))
   }
   if(geom.index)for(const idx of geom.index.array)indices.push(idx+offset)
   else for(let i=0;i<pos.count;i++)indices.push(i+offset)
   m.removeFromParent()
 }
 if(!coords.length)return
 const g=new T.BufferGeometry()
 for(const [k,v] of [['position',coords],['normal',normals],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
 g.setIndex(indices)
 const m=new T.Mesh(g,cloth);m.frustumCulled=true;joint.add(m)
}
const paint=new Map()
function surface(g,geom,c){
 if(!paint.has(c))paint.set(c,new T.MeshBasicMaterial({color:c}))
 const m=new T.Mesh(geom,paint.get(c));g.add(m);return m
}
function oval(g,c,x,y,z,rx,ry,rz,tilt=0){
 const o=surface(g,sphere,c);o.position.set(x,y,z);o.scale.set(rx,ry,rz);o.rotation.z=tilt;return o
}
function tube(g,c,pts,r){
 return surface(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),Math.max(5,pts.length*2),r,5),c)
}
function rings(g,c,rows,n=24){
 const verts=[],idx=[],tone=[]
 for(const [j,[y,rx,rz,z=0,x=0,a=1]] of rows.entries())for(let i=0;i<n;i++){
   const t=i*Math.PI*2/n,h=j*n+i,b=j*n+(i+1)%n
   verts.push(x+rx*Math.sin(t),y,z+rz*Math.cos(t));tone.push(a,a,a)
   if(j)idx.push(h-n,b-n,h,h,b-n,b)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3));mesh.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 mesh.setIndex(idx);mesh.computeVertexNormals();return surface(g,mesh,c)
}
function patch(g,c,points){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
 const ix=[];for(let i=1;i<points.length-1;i++)ix.push(0,i,i+1)
 geo.setIndex(ix);geo.computeVertexNormals();surface(g,geo,c)
}
function sculpt(g,style,lite){
 const skin=[0xe0a07c,0xe1ab8b,0xf4c3a4,0xca906d,0xf4b796,0xd79d7c,0xf2bb94][style%7]
 const hair=[0x221c22,0x292027,0x3c2724,0x50494a,0x24181b,0x32221b,0x462d2b][style%7]
 const long=[2,4,6].includes(style%7)
 surface(g,faceGeometry(style,skin),0xffffff)
 surface(g,coiffure(style),0xffffff)
 const ex=long?.033:.035,ez=long?.072:.081
 for(const s of [-1,1]){
   oval(g,0xfff1df,s*ex,-.001,ez,.018,.014,.014)
   oval(g,0x482a21,s*ex,-.001,ez+.0132,.006,.006,.0019)
   oval(g,0x17161a,s*ex,-.001,ez+.0147,.00375,.004,.001)
   oval(g,0xffffff,s*ex-.0017,.001,ez+.0158,.0012,.0013,.00075)
   const brow=long?.094:.106
   for(let j=0;j<(lite?1:5);j++){
    tube(g,hair,[[s*.015,.012+j*.00076,brow+.001],[s*.032,.017+.001*j,brow-.001],[s*.048,.017+j*.00085,brow-.010],[s*.058,.013,brow-.016]],lite?.0024:.00078)
   }
   if(long)oval(g,0xffda91,.084*s,-.041,.003,.004,.008,.004)
   if([1,3].includes(style)){
     const pts=[]
     for(let i=0;i<=30;i++){const a=i*Math.PI/15;pts.push([s*(.038+.032*Math.cos(a)),.001+.0205*Math.sin(a),.105-.009*Math.cos(a)])}
     tube(g,0x403539,pts,.0016);tube(g,0x453f3b,[[s*.07,.001,.095],[s*.086,.003,.045],[s*.084,.004,.001]],.002)
   }
 }
 if([1,3].includes(style))tube(g,0x403539,[[-.006,.007,.112],[0,.008,.114],[.006,.007,.112]],.002)
 if(!long){
   for(let s of [-1,1])oval(g,hair,s*.074,.047,.021,.011,.046,.043)
   for(let i=0;i<(lite?12:44);i++){
     const a=i/(lite?12:44),part=style%2?-1:1
     const pts=[[part*.055,.074+a*.021,.05-a*.059],[part*.012,.061+a*.077,.099-a*.091],[-part*.043,.051+a*.07,.084-a*.085],[-part*.075,.028+a*.044,.045-a*.06]]
     tube(g,hair,pts,.008)
     if(!lite)tube(g,style===3?0x82716b:0x492d23,pts.map(([x,y,z])=>[x,y+.004,z+.007]),.00072)
   }
 }else{
   oval(g,hair,0,-.061,-.089,.081,.136,.053)
   if(style===4)oval(g,hair,0,-.02,-.151,.047,.148,.045)
 }

}
export function mannequin(parent,suit=0x1f344e,accent=0x159b96,style=0,lite=false){
 const root=group(parent),pelvis=group(root,0,.908,0),chest=group(pelvis),jacket=group(chest),head=group(chest,0,.751,.011),skin=[0xe0a07c,0xe1ab8b,0xf4c3a4,0xca906d,0xf4b796,0xd79d7c,0xf2bb94][style%7]
 const female=[2,4,6].includes(style%7),legs=[],arms=[]
 shadow(root,0,0,.5,.33,.078)
 if(female)root.scale.set(.94,.95,.94)
 rings(chest,skin,[[.526,.074,.069],[.6,.059,.064],[.68,.053,.055,.004]])
 rings(jacket,0xffffff,[[-.131,.216,.144,0,0,.75],[-.079,.213,.149],[.025,.212,.144],[.10,.179,.121],[.184,female?.14:.16,.112],[.32,.18,.124,.005],[.43,.21,.127,.005],[.494,.216,.103],[.52,.18,.091],[.556,.106,.086],[.56,.04,.041]])
 rings(chest,0xececed,[[.515,.095,.091],[.585,.068,.068],[.587,.057,.061]])
 // Follow the arc of the chest so the shirt and tie stay above the jacket on all sides.
 const row=[[.213,.006,.124],[.316,.036,.134],[.43,.058,.138],[.5,.064,.119],[.555,.058,.095],[.569,.052,.09]]
 for(let i=1;i<row.length;i++){
  const [a,w,z]=row[i-1],[b,v,k]=row[i]
  patch(chest,0xf6f8ff,[[-w,a,z],[w,a,z],[v,b,k],[-v,b,k]])
 }
 const boots=0x261e24
 for(const s of [-1,1]){
   const edge=[[0,.201,.127],[s*.08,.31,.137],[s*.142,.416,.122],[s*.112,.44,.131],[s*.148,.459,.113],[s*.072,.562,.096]]
   const inside=[[0,.201,.127],[s*.034,.31,.14],[s*.058,.416,.144],[s*.065,.44,.143],[s*.073,.459,.137],[s*.072,.562,.096]]
   for(let i=1;i<edge.length;i++)patch(jacket,0xe2e4e5,[edge[i-1],edge[i],inside[i],inside[i-1]])
   tube(jacket,0xbbbdc2,edge,.0011)
   patch(chest,0xffffff,[[s*.064,.558,.105],[s*.049,.475,.148],[0,.53,.127]])
   tube(chest,0x223447,[[s*.113,.056,.103],[s*.157,.06,.066]],.005)
   const thigh=group(pelvis,s*.094,-.012,0),shin=group(thigh,0,-.431,.006),foot=group(shin,0,-.391,0)
   rings(thigh,0x263247,[[-.469,.05,.051,.002],[-.432,.067,.077,.007],[-.385,.068,.072,.004],[-.275,.078,.085],[0,.089,.094],[.064,.075,.082]])
   rings(shin,0x263247,[[-.408,.066,.07,0,0,.7],[-.369,.064,.07],[-.341,.061,.067,0,0,.75],[-.31,.065,.064],[-.179,.069,.079,-.012],[-.096,.07,.077,-.006],[-.01,.065,.071,.006],[.03,.045,.054]])
   oval(foot,boots,0,.003,.042,.067,.062,.139)
   oval(foot,0x161626,0,-.038,.054,.071,.023,.143)
   oval(foot,boots,0,-.019,.117,.065,.041,.08)
   for(let j=0;j<3&&!lite;j++)tube(foot,0x50424b,[[-.03,.034-j*.005,.081+j*.013],[0,.058-j*.005,.081+j*.013],[.03,.034-j*.005,.081+j*.013]],.0023)
   legs.push([thigh,shin,foot])
   const arm=group(chest,s*.202,.455,0),elbow=group(arm,0,-.293,0),sleeve=group(arm),cuff=group(elbow)
   rings(sleeve,0xffffff,[[-.322,.054,.061],[-.26,.061,.07],[-.088,.075,.088],[-.009,.076,.088],[.034,.065,.073],[.056,.047,.055],[.064,.008,.01]])
   rings(cuff,0xffffff,[[-.247,.052,.053],[-.17,.055,.055],[-.078,.064,.067],[0,.061,.066],[.03,.044,.042]])
   rings(elbow,0xe5edef,[[-.262,.048,.048],[-.241,.049,.048]])
   oval(elbow,skin,0,-.305,0,.036,.069,.045)
   for(let i=0;i<4;i++)oval(elbow,skin,-s*.006,-.35+(i===3?.015:0),i*.018-.026,.014,.039,.011)
   oval(elbow,skin,-s*.023,-.308,.034,.018,.041,.019,s*.29)
   if(s<0&&!lite){oval(elbow,0xe7b570,-.053,-.21,0,.009,.026,.026);oval(elbow,0x1b3044,-.06,-.21,0,.004,.021,.021)}
   arms.push([arm,elbow,sleeve,cuff])
 }
 patch(chest,accent,[[0,.257,.143],[-.024,.306,.15],[-.016,.42,.151],[.016,.42,.151],[.024,.306,.15]])
 patch(chest,accent,[[-.016,.42,.151],[-.011,.515,.137],[.011,.515,.137],[.016,.42,.151]])
 oval(chest,accent,0,.513,.138,.019,.021,.012)
 tube(chest,0x333c48,[[.087,.366,.123],[.13,.375,.11],[.172,.383,.085]],.004)
 for(const y of [.107,.192])oval(chest,0xb88e5b,0,y,.12,.007,.007,.006)
 patch(chest,0xf4f4ed,[[.115,.373,.111],[.143,.398,.108],[.164,.38,.094]])
 tube(chest,0x21364a,[[0,.49,-.105],[0,.317,-.121],[0,.13,-.118],[0,-.081,-.15]],.0017)
 let bag,can
 if(style===0){
   bag=group(arms[1][1],.011,-.49,.008)
   box(bag,0x432d26,0,0,0,.111,.26,.38);box(bag,0x281f23,0,.036,0,.12,.175,.388)
   box(bag,0xe6b975,.064,.009,0,.009,.034,.063)
   tube(bag,0x322323,[[0,.114,-.076],[0,.181,-.064],[0,.181,.061],[0,.114,.076]],.012);fuse(bag)
   can=group(arms[1][1],.029,-.472,.044);can.visible=false
   cyl(can,0x135a70,0,-.048,0,.119,.231,22)
   cyl(can,0x32abac,0,.064,0,.13,.023,22)
   beam(can,0x25899f,[0,-.122,.065],[0,.073,.333],.029)
   beam(can,0xc39152,[0,.073,.333],[0,.091,.37],.047)
   tube(can,0x174655,[[0,.052,-.105],[0,.155,-.059],[0,.147,.092],[0,.042,.122]],.015);fuse(can)
 }
 for(const s of [-1,1]){
   tube(jacket,0xbebfcb,[[s*.065,.5,-.104],[s*.12,.41,-.106],[s*.131,.322,-.088],[s*.112,.192,-.085],[s*.119,.063,-.118],[s*.133,-.106,-.116]],.0014)
   tube(jacket,0xc7c5b7,[[s*.193,.5,-.047],[s*.17,.51,-.067],[s*.102,.535,-.084],[s*.059,.551,-.081]],.0015)
   tube(jacket,0xb6aabb,[[s*.081,.041,.136],[s*.113,.043,.122],[s*.165,.049,.095]],.0045)
   for(let i=0;i<3;i++)oval(arms[s>0?1:0][1],0x875e43,s*.054,-.221+i*.018,-.004,.003,.006,.006)
 }
 if(!lite){
   for(let i=-28;i<=28;i++){
     const b=i/32,k=Math.sqrt(1-b*b)
     tube(jacket,i%2===0?0xe5e6ed:0xd4d7db,[[.212*b,-.12,-.15*k],[.212*b,.025,-.145*k],[.16*b,.184,-.113*k],[.18*b,.32,.005-.125*k],[.21*b,.43,.005-.128*k],[.216*b,.493,-.104*k]],.00042)
   }
 }
 sculpt(head,style,lite)
 const clothParts=[jacket,...arms.flatMap(a=>a.slice(2))]
 for(const j of [...legs.flat(),...arms.flat(),jacket,chest,head])fuse(j)
 const fabric=cloth.clone()
 for(const j of clothParts)j.children[0].material=fabric
 fabric.color.setHex(suit)

 const pin=group(chest,.089,.428,.134)
 oval(pin,0xffc85c,0,0,0,.012,.014,.004);pin.visible=false
 return {root,head,water:on=>{if(bag){bag.visible=!on;can.visible=on}},distinction:n=>{pin.visible=n>=4},dress:color=>fabric.color.setHex(color),animate(t,walking,fast=false,phase=t*(fast?12:8.8),typing=false,seated=false){
   const a=phase,wave=walking?Math.sin(a):0
   pelvis.position.y=.908+(walking?-.026+.033*Math.abs(wave):.003*Math.sin(t*2))
   chest.rotation.y=wave*.119;chest.rotation.x=walking?(fast?.14:.052):0
   head.rotation.y=walking?-.07*wave:.094*Math.sin(t*1.08)
   head.rotation.x=.032*Math.sin(t*1.61)
   for(let i=0;i<2;i++){
     const s=i?1:-1,[leg,knee,foot]=legs[i],[arm,elbow]=arms[i]
     const bend=walking?Math.max(0,s*Math.cos(a))*(fast?1.05:.72):.04
     leg.rotation.x=s*wave*(fast?.67:.48)-bend*.36-.027
     knee.rotation.x=bend+.033;foot.rotation.x=-(leg.rotation.x+knee.rotation.x)*.68
     arm.rotation.x=-wave*s*(style===0&&i?.19:.41)+.075
     arm.rotation.z=s*.105;elbow.rotation.x=walking&&fast?-.48:-.168
     if(seated){
       pelvis.position.y=.622+.002*Math.sin(t*1.34)
       leg.rotation.x=-1.425;knee.rotation.x=1.56;foot.rotation.x=-.135
       chest.rotation.x=.112;head.rotation.x=.134+.085*Math.sin(.92*t)
       arm.rotation.z=s*.127
       arm.rotation.x=i?-.41-.14*Math.sin(1.5*t):-.51
       elbow.rotation.x=i?-1.27-.35*Math.sin(1.5*t):-.96
     }else if(can?.visible){
       chest.rotation.x=.245;head.rotation.x=.22;arm.rotation.x=i?-.89:-.19
       elbow.rotation.x=i?.077:-.38;can.rotation.x=1.347+.16*Math.sin(t*5)
     }else if(typing){
       head.rotation.x=.29;chest.rotation.x=.135
       arm.rotation.x=-.38;arm.rotation.z=-s*.095
       elbow.rotation.x=-.75+Math.sin(t*19+i*2)*.057
     }
   }
 }}
}
import {actorRig} from './character.js'
export const character=actorRig

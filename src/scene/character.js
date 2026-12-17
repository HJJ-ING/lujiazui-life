import {T,group,shadow,box,cyl,ball,beam} from './kit.js'
import {refine,faceStyle,briefcase,tailoring} from './tailoring.js'
import {models} from './rigAsset.js'
import {photos} from './library.js'
import {handProps} from './props.js'
const geometry=new Map(),materials=new Map(),textures=new Map()
const vec=(...v)=>new T.Vector3(...v)
const clip=x=>Math.max(0,Math.min(x,1)),mix=(a,b,k)=>a+(b-a)*k
const smooth=x=>clip(x)**2*(3-2*clip(x))
function decode(s,Kind){
 const text=atob(s),a=new Uint8Array(text.length)
 for(let i=0;i<text.length;i++)a[i]=text.charCodeAt(i)
 return new Kind(a.buffer)
}
function modelGeometry(sex,part){
 const key=sex+part
 if(geometry.has(key))return geometry.get(key)
 const [p,u,j,w,f]=models[sex].meshes[part],g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(decode(p,Int16Array),x=>x/15000),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(Float32Array.from(decode(u,Int16Array),x=>x/20000),2))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(decode(j,Uint8Array),4))
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(Float32Array.from(decode(w,Uint8Array),x=>x/255),4))
 g.setIndex(new T.Uint16BufferAttribute(decode(f,Uint16Array),1))
 const W=g.attributes.skinWeight
 for(let i=0;i<W.count;i++){
  const k=W.getX(i)+W.getY(i)+W.getZ(i)+W.getW(i)
  for(let j=0;j<4;j++)W.array[i*4+j]/=k||1
 }
 if(part==='shoes'){
  const P=g.attributes.position
  for(let i=0;i<P.count;i++)if(P.getY(i)>.099){
   const d=clip((P.getY(i)-.098)*19)
   P.setX(i,mix(P.getX(i),Math.sign(P.getX(i))*.117,.31*d))
   P.setZ(i,P.getZ(i)*(1-.29*d))
  }
 }
 g.computeVertexNormals()
 geometry.set(key,g)
 return g
}
function texture(name){
 if(typeof window==='undefined')return null
 if(!textures.has(name)){
   const t=new T.TextureLoader().load(photos[name]||'texture/'+name+'.webp')
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   textures.set(name,t)
 }
 return textures.get(name)
}
function material(name,c=0xffffff,cut=0,r=.72){
 const k=[name,c,cut,r].join('/')
 if(!materials.has(k)){
  const m=new T.MeshStandardMaterial({color:c,roughness:r,map:texture(name),side:T.DoubleSide,alphaTest:cut})
  if(name==='oxford'){
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying float shoeY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shoeY=position.y;')
    shader.fragmentShader='varying float shoeY;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.017,.029),smoothstep(.078,.098,shoeY));')
   }
  }
  if(name.startsWith('skin_')){
   m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      outgoingLight+=diffuseColor.rgb*vec3(.144,.067,.032)*pow(1.-facing,2.);
      float pore=fract(52.982*fract(dot(floor(vMapUv*3200.),vec2(.06711,.005838))));
      outgoingLight*=1.+.053*(pore-.5);
      #include <opaque_fragment>`)
   }
  }
  materials.set(k,m)
 }
 return materials.get(k)
}
function tailored(sex,suit){
 const m=material('suit_'+sex,0xffffff,0,.624).clone()
 const wool=texture('wool')
 if(wool){wool.wrapT=wool.wrapS=T.RepeatWrapping;wool.repeat.set(8,8);m.bumpMap=wool;m.bumpScale=.052}
 const tint=new T.Color(suit)
 m.userData.tint=tint
 m.onBeforeCompile=shader=>{
   shader.uniforms.dye={value:tint}
   shader.fragmentShader='uniform vec3 dye;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float value = dot(diffuseColor.rgb,vec3(.3,.58,.12));
    float sel=1.-smoothstep(.05,.19,value);
    float weave=.932+.051*sin(vMapUv.y*2208.+vMapUv.x*297.)+.061*texture2D(bumpMap,vMapUv*8.).r;
    vec3 fabric=clamp(value*40.,.07,3.)*dye*weave;
    diffuseColor.rgb=mix(diffuseColor.rgb,fabric,sel*${sex==='male'?'0.96':'0.60'});`)
 }
 m.customProgramCacheKey=()=>sex
 return m
}
export function actorRig(parent,suit=0x1f344e,accent=0x159b96,style=0,lite=false){
 const female=[2,4,6].includes(style%7),sex=female?'female':'male',source=models[sex],root=group(parent),body=group(root)
 root.userData.actor=true
 const bones=[],pose={},origin=[]
 for(const [name,parentIndex,x,y,z] of source.bones){
  const b=new T.Bone();b.name=name;origin.push(vec(x,y,z))
  b.position.set(x,y,z);if(parentIndex>=0)b.position.sub(origin[parentIndex])
  bones.push(b);pose[name]=b;(bones[parentIndex]||body).add(b)
 }
 const rig=new T.Skeleton(bones)
 body.updateMatrixWorld(true);rig.calculateInverses()
 const suitMat=tailored(sex,suit),skin=material('skin_'+sex,[0xfff4ed,0xfbe8dc,0xfcefe3,0xf7ddd0,0xfff8f0,0xf6d6bd,0xffecdc][style%7],0,.56)
 const alt=[3,4,5].includes(style%7),hairColor=[0x423533,0x302625,0x46302e,0x877876,0x2b2424,0x4a3328,0x5a453c][style%7]
 const hair=alt?'alt':'hair',hairTex=female?alt?'ponytail01':'bob01':alt?'short04':'short01'
 const pieces={}
 for(const [part,mat] of [['body',skin],['suit',suitMat],['shoes',material('oxford',0xffffff,0,.35)],['eyes',material('iris',0xffffff,0,.196)],['brows',material(female?'eyebrow003':'eyebrow001',0x403333,.17)],[hair,material(hairTex,hairColor,.35,.63)]]){
   let geom=modelGeometry(sex,part)
   if(style===0&&['body','suit'].includes(part))geom=refine(geom,part,sex)
   if(style&&part==='body')geom=faceStyle(geom,style,sex)
   const m=new T.SkinnedMesh(geom,mat)
   body.add(m);m.bind(rig,new T.Matrix4());m.frustumCulled=false
   m.receiveShadow=true;pieces[part]=m
 }
 if(!female)for(const s of ['.L','.R']){
    const sock=cyl(pose['shin'+s],0x202536,0,-.381,.012,.039,.116,17,.96)
    sock.scale.z*=1.05
 }
 const head=group(pose.head,0,female?.036:.049,.002)
 const eyeLight=[]
 for(let s of [-1,1]){
   const reflection=ball(head,new T.MeshBasicMaterial({color:0xfff4dc}),s*(female?.030:.0316)-.0016,.0019,female?.0906:.094,.00105,.84,1)
   eyeLight.push(reflection)
 }
 const lids=[-1,1].map(s=>{
  const o=ball(head,[0xc69277,0xc28b72,0xd1a384][style%3],s*(female?.031:.032),.002,female?.088:.092,.014,1,2)
  o.scale.z=.0031;o.rotation.y=.11*s
  return o
 })
 if(style===3||style===1){
   const frame=new T.MeshStandardMaterial({color:0x493830,metalness:.44,roughness:.35})
   for(const s of [-1,1]){
    const o=new T.Mesh(new T.TorusGeometry(.029,.00145,7,32),frame);head.add(o)
    o.position.set(.036*s,.003,.095);o.scale.y=.726;o.rotation.y=s*.22
    beam(head,frame,[s*.064,.008,.09],[s*.081,.012,-.012],.0018)
   }
   beam(head,frame,[-.008,.006,.101],[.008,.006,.101],.0014)
 }
 const badge=group(pose.chest,.083,.049,.151)
 cyl(badge,0xd8ad48,0,0,0,.014,.005,24).rotation.x=1.57
 box(badge,0xffeb9c,0,0,.003,.004,.021,.002)
 badge.visible=false
 const pin=style===0?tailoring(pose.chest,pose["fore.L"]):badge
 pin.visible=false
 const fx=style===0||lite==='guest'?handProps(body):null
 const sides=[-1,1].map(sign=>{
  const s=sign<0?'.R':'.L',arm=pose['arm'+s],fore=pose['fore'+s],palm=pose['palm'+s],thigh=pose['thigh'+s],shin=pose['shin'+s],foot=pose['foot'+s]
  return {sign,s,arm,fore,palm,thigh,shin,foot,upper:fore.position.length(),lower:palm.position.length(),a:shin.position.length(),b:foot.position.length()}
 })
 shadow(root,0,0,.57,.45,.057)
 const ground=sides.map(q=>shadow(root,.118*q.sign,.012,.175,.272,.05))
 const soleY=origin[bones.indexOf(sides[0].foot)].y,hip=pose.hips.position.y
 const bag=style===0?group(body):null
 if(bag)briefcase(bag)
 const scratch=new T.Quaternion(),inv=new T.Quaternion(),rest=new T.Quaternion(),basis=new T.Matrix4()
 const A=vec(),B=vec(),C=vec(),D=vec(),X=vec(1,0,0),qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion()
 // Analytic two-bone reach. The elbow pole stays behind and outside the torso.
 function reach(q,x,y,z,curl=1){
   const {sign,arm,fore,palm,upper:a,lower:b}=q
   A.set(x,y,z).applyMatrix4(basis).sub(arm.position)
   const dist=Math.max(Math.abs(a-b)+.001,Math.min(a+b-.0001,A.length()))
   A.normalize();B.set(.38*sign,-1.22,-.65)
   B.addScaledVector(A,-A.dot(B)).normalize()
   const along=(a*a-b*b+dist*dist)/(2*dist),r=Math.sqrt(Math.max(.00001,a*a-along*along))
   C.copy(A).multiplyScalar(along).addScaledVector(B,r)
   D.copy(A).multiplyScalar(dist).sub(C)
   arm.quaternion.setFromUnitVectors(B.copy(fore.position).normalize(),C.normalize())
   fore.quaternion.setFromUnitVectors(B.copy(palm.position).normalize(),D.normalize()).premultiply(inv.copy(arm.quaternion).invert())
   palm.quaternion.copy(fore.quaternion).premultiply(arm.quaternion).invert().multiply(rest.setFromAxisAngle(X,-1.57)).slerp(scratch.identity(),1-curl)
 }
 let amt=0,running=0,step=0,lastT=-1,tilt=0,bearing=null,sway=0,speed=0
 function animate(t,walking=false,fast=false,phase=null,typing=false,seated=false,action=null){
   const dt=lastT<0?.05:Math.min(.11,Math.max(.001,t-lastT));lastT=t
   const ease=1-Math.exp(-dt*15)
   const change=root.rotation.y-(bearing??root.rotation.y)
   bearing=root.rotation.y
   tilt=mix(tilt,THREEclamp(Math.atan2(Math.sin(change),Math.cos(change))/(dt*4.8)),1-Math.exp(-dt*8.1))
   amt=mix(amt,walking?1:0,ease);running=mix(running,fast?1:0,ease)
   step=phase??(t*6.04)
   const wave=Math.cos(step-.27),sit=action?.sit??(seated?1:0),u=action?.u||0,kind=action?.kind
   const weight=action?smooth(u/.2)*smooth((1-u)/.18):0
   if(bag)bag.visible=!seated&&!action&&!typing
   const ride=Math.sin(Math.PI*sit),breath=Math.sin(t*1.91),m=amt*(1-sit)*(1-weight)
   const blink=(t+.417*style)%(4.29+.317*style)
   for(const catchlight of eyeLight)catchlight.visible=blink<1.86||blink>2.015
   for(const lid of lids){
    lid.visible=blink>1.86&&blink<2.015
    if(lid.visible)lid.scale.y=.006*Math.sin((blink-1.86)*20.26)
   }
   const hipUp=(.022+.014*running)*Math.sin(step*2-2.02)*m
   pose.hips.position.set(-Math.sin(step)*.022*m,mix(hip-.009+hipUp-(.029+.032*running)*m,action?.height??(female?.593:.619),sit),-.012*m)
   pose.hips.rotation.set(0,wave*.093*m,.039*m*Math.sin(step))
   pose.spine.rotation.set(.034+.09*m*running+.38*ride+(typing?.12:0)+(kind==='water'?.31*weight:0),-.12*m*wave,-.023*Math.sin(step)*m)
   pose.chest.rotation.set(-.019+.008*breath+.034*sit,-.084*wave*m,.015*breath)
   pose.neck.rotation.set(.01+ride*.16+(typing?.17:0),.069*Math.sin(t*1.17)*(1-m)*(1-weight),0)
   pose.head.rotation.set(.008*Math.cos(t*1.85)-.059*m*running+weight*(kind==='read'?.40:kind==='drink'?-.147:.12)+.071*sit,.056*m*wave+.062*Math.sin(t*.87)*(1-m)*(1-weight),.02*breath)
   pose.jaw.rotation.x=weight*(kind==='bite'||kind==='meal')?(.027+.032*Math.sin(17*t))*weight:0
   pose.chest.rotation.y+=tilt*.21*m-.12*weight*(kind==='take'?1:0)
   pose.spine.rotation.z-=tilt*m*(.078+.101*running)
   pose.neck.rotation.y+=.268*tilt*m
   pose.head.rotation.y+=.116*tilt*m
   pose.head.rotation.x+=kind==='take'?.171*weight:0
   pose.chest.rotation.z+=bag?.visible?.019-.028*Math.sin(step)*m:0
   const hold=!!fx&&kind&&kind!=='sit'
   if(hold||typing){
      pose.chest.updateMatrix();pose.spine.updateMatrix();pose.hips.updateMatrix()
      basis.copy(pose.hips.matrix).multiply(pose.spine.matrix).multiply(pose.chest.matrix).invert()
   }
   fx?.show(action,weight,pose.hips.position.y-hip)
   for(const q of sides){
     const {sign:s,thigh,shin,foot,arm,fore,palm}=q
     const phase=(step+(s>0?Math.PI:0))%(Math.PI*2)/(Math.PI*2)
     const stance=.614-.224*running
     const a=phase<stance?phase/stance:(phase-stance)/(1-stance)
     const arc=phase<stance?0:Math.sin(a*Math.PI)
     const swing=phase<stance?1-2*a:2*smooth(a)-1
     const z=(.384+.142*running)*m*swing+.021
     const shoe=ground[s<0?0:1]
     shoe.position.z=mix(z+.086,.501,sit);shoe.visible=arc*m<.5
     // Roll forward from heel strike, stay flat through mid-stance and
     // pivot on the ball of the shoe immediately before toe-off.
     const roll=m*(phase<stance?
       -.145*(1-smooth(a/.19))+.31*smooth((a-.72)/.28):
       .31*(1-a)-.145*a+(.32+.37*running)*Math.sin(a*Math.PI*1.54))
     const liftFoot=Math.max(-.057*Math.sin(roll),.158*Math.sin(roll))
     const y=pose.hips.position.y-soleY-(.085+running*.138)*arc*m-.017-liftFoot
     const cosK=THREEclamp((y*y+z*z-q.a*q.a-q.b*q.b)/(2*q.a*q.b))
     const knee=Math.acos(cosK),angle=-Math.atan2(z,y)-Math.atan2(q.b*Math.sin(knee),q.a+q.b*Math.cos(knee))
     const bend=Math.acos(THREEclamp((pose.hips.position.y-soleY-q.b+.017)/q.a))
     const thighAngle=mix(angle+.039,-bend,sit),shinAngle=mix(knee-.074,bend+.018,sit)
     thigh.rotation.set(thighAngle,.025*s,-s*.034*(1-sit))
     shin.rotation.set(shinAngle,0,0)
     foot.rotation.set(-thighAngle-shinAngle+roll,.071*s,0)
     const carry=s<0&&bag?.visible,amp=carry?.173:.367+running*.259
     arm.rotation.set(-s*wave*m*amp+.038-.313*sit,s*.043*m,s*((carry?.085:.044)+ride*.19+.044*running*m))
     fore.rotation.set(-.147-m*running*(carry?.214:.85)-.805*sit+.047*s*wave*m,0,0)
     palm.rotation.set(.121*sit,-s*.96*sit,0)
     const grip=hold&&fx.targets[s<0?0:1]?weight*(kind==='read'?.77:kind==='take'?1.807:kind==='meal'&&s<0?1.55:1.31):carry?1.574:sit?.39:.45
     for(let j=1;j<=5;j++){
       const y=j===1?(kind==='take'?.44:.161):.711
       pose['finger'+j+q.s].rotation.z=-s*y*grip
       pose['tip'+j+q.s].rotation.z=-s*(j===1?.26:.715)*grip
     }
     if(typing||hold){
       qa.copy(arm.quaternion);qb.copy(fore.quaternion);qc.copy(palm.quaternion)
       let pos=typing?[s*.135,.994+.014*Math.sin(t*21+s),.336]:fx?.targets[s<0?0:1]
       if(pos){
        reach(q,...pos)
        if(kind==='take')palm.rotateY(-1.46)
        arm.quaternion.slerp(qa,typing?0:1-weight);fore.quaternion.slerp(qb,typing?0:1-weight);palm.quaternion.slerp(qc,typing?0:1-weight)
       }
     }
     if(carry){
       bag.position.set(.027,-.119,.012)
       let joint=palm
       while(joint!==body){joint.updateMatrix();bag.position.applyMatrix4(joint.matrix);joint=joint.parent}
       const target=.196*tilt+.074*Math.sin(step-.68)*m
       speed+=dt*((target-sway)*62-10.64*speed)
       sway+=speed*dt
       bag.rotation.set(-sway,.167*tilt,.049-.093*tilt)
       bag.position.z+=.021*sway
     }
   }
 }
 animate(0)
 return {root,head,rig,pose,body,pieces,animate,distinction:n=>pin.visible=n>=4,dress:color=>suitMat.userData.tint.setHex(color)}
}
function THREEclamp(n){return Math.min(1,Math.max(-1,n))}

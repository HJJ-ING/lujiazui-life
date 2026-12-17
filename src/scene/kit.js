import * as T from '../../vendor/three.module.js'
import {backdrop,air} from './horizon.js'
export {T}
const mats=new Map(),geos=new Map()
export function material(c){
  if(c?.isMaterial)return c
  if(!mats.has(c)) mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:false}))
  return mats.get(c)
}
function geo(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
export function group(parent,x=0,y=0,z=0){
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
}
export function mesh(g,geometry,c,x,y,z,w=1,h=1,d=1){
  if(c===undefined)throw Error('Material missing from offline build')
  const o=new T.Mesh(geometry,material(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
export function box(g,c,x,y,z,w,h,d,ry=0){
  const o=mesh(g,geo('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
  o.rotation.y=ry;return o
}
export function cyl(g,c,x,y,z,r,h,n=12,ratio=1){
  return mesh(g,geo('c'+n+'_'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),c,x,y,z,r,h,r)
}
export function ball(g,c,x,y,z,r,sy=1,detail=0){
  return mesh(g,geo('s'+detail,()=>new T.IcosahedronGeometry(1,detail)),c,x,y,z,r,r*sy,r)
}
export function beam(g,c,a,b,r){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a))
  const o=cyl(g,c,...a.map((v,i)=>(v+b[i])/2),r,d.length(),8)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o
}
export function glow(color){return new T.MeshBasicMaterial({color})}
export function canvas(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h
  const ctx=el.getContext('2d');draw(ctx,w,h)
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,alphaTest:.08})
  mat.redraw=fn=>{fn(ctx,w,h);tex.needsUpdate=true};return mat
}
export function sign(g,mat,x,y,z,w,h,ry=0){
  const o=mesh(g,geo('plane',()=>new T.PlaneGeometry()),mat,x,y,z,w,h);o.rotation.y=ry;return o
}
export function label(g,text,x,y,z,w,h,color='#eefaff',bg='',ry=0){
  return sign(g,canvas(Math.round(140*w/h),140,(c,a,b)=>{
    if(bg){c.fillStyle=bg;c.fillRect(0,0,a,b)}
    c.fillStyle=color;c.font='bold 92px "Microsoft YaHei", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,a/2,b*.52,a*.94)
  }),x,y,z,w,h,ry)
}
export function shadow(g,x,z,rx,rz,y=.012){
  const mat=geo('shade',()=>canvas(128,128,c=>{
    const grad=c.createRadialGradient(64,64,2,64,64,63)
    grad.addColorStop(0,'rgba(9,30,54,.51)');grad.addColorStop(.6,'rgba(9,35,53,.20)');grad.addColorStop(1,'rgba(9,40,60,0)')
    c.fillStyle=grad;c.fillRect(0,0,128,128)
  }))
  const o=sign(g,mat,x,y,z,rx*2,rz*2);o.rotation.x=-Math.PI/2;return o
}
// Static geometry of a given shape and finish shares a single draw call.
export function batch(g){
  g.updateWorldMatrix(true,true)
  const groups=new Map(),inv=g.matrixWorld.clone().invert()
  g.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||o.material.transparent||o.isInstancedMesh)return
    const key=o.geometry.uuid+o.material.uuid
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(o)
  })
  for(const objects of groups.values()){
    if(objects.length<3)continue
    const first=objects[0],set=new T.InstancedMesh(first.geometry,first.material,objects.length)
    objects.forEach((o,i)=>{set.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent()})
    set.computeBoundingSphere();g.add(set)
  }
}
export function sky(scene){
  const sky=new T.Mesh(new T.SphereGeometry(360,48,28),backdrop())
  sky.frustumCulled=false
  sky.renderOrder=10;scene.add(sky)
  scene.fog=new T.FogExp2(0xb9e1f5,.0024)
  const rim=new T.DirectionalLight(0xdce9ff,.76);rim.position.set(-52,42,-54);scene.add(rim)
  const hemi=new T.HemisphereLight(0xfffaff,0xb5d4f5,1.67);scene.add(hemi)
  const sun=new T.DirectionalLight(0xffecd2,2.35)
  sun.position.set(58,85,43);scene.add(sun)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-76,right:76,top:72,bottom:-72,near:1,far:232})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.00015;sun.shadow.normalBias=.055
  sun.atmosphere={rim,hemi}
  sun.evening=d=>{sky.material.uniforms.dusk.value=d;air.dark.value=d;air.gold.value=0;air.wet.value=0;scene.fog.density=.0024;rim.color.setHex(0xdce9ff);hemi.color.setHex(0xfffaff);hemi.groundColor.setHex(0xb5d4f5);sun.intensity=2.72-d*2.02;rim.intensity=.72-.55*d;hemi.intensity=1.54-d*.71;sun.color.setHex(0xffebc9).lerp(new T.Color(0xff9670),d);scene.fog.color.setHex(0xb9e1f5).lerp(new T.Color(0x4f5d86),d)}
  return sun
}
export function noise(i){let n=Math.sin(i*3564.73+3)*1897;return n-Math.floor(n)}

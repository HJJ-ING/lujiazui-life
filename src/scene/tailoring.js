import {T,group,cyl,box,beam,ball,mesh} from './kit.js'
import {models} from './rigAsset.js'

// One edge split for the hero. Adjacent triangles can share a point while
// preserving separate texture coordinates at the island boundaries.
const cache=new Map()
export function refine(g,part,sex){
 const key=sex+part
 if(cache.has(key))return cache.get(key)
 const point=[],uv=[],joints=[],weights=[],index=[],edges=new Map(),topology=new Map(),vertices=new Map()
 const id=[],orig=g.attributes,src=g.index.array
 function put(ids,factors,pos,tex){
  let k=point.length/3
  point.push(...pos);uv.push(...tex)
  const inf=new Map()
  for(let l=0;l<ids.length;l++)for(let c=0;c<4;c++){
   const i=ids[l]*4+c,b=orig.skinIndex.array[i]
   inf.set(b,(inf.get(b)||0)+orig.skinWeight.array[i]*factors[l])
  }
  const best=[...inf].sort((a,b)=>b[1]-a[1]).slice(0,4)
  let total=best.reduce((v,a)=>v+a[1],0)
  for(let l=0;l<4;l++){joints.push(best[l]?.[0]||0);weights.push((best[l]?.[1]||0)/total)}
  return k
 }
 for(let i=0;i<orig.position.count;i++){
  const a=new T.Vector3().fromBufferAttribute(orig.position,i),tag=a.toArray().join(',')
  if(!vertices.has(tag))vertices.set(tag,{n:i,a,adj:new Set()})
  id[i]=vertices.get(tag)
 }
 const edge=(a,b)=>Math.min(a,b)*65536+Math.max(a,b)
 function pair(a,b,c){
  const i=id[a],j=id[b],k=edge(i.n,j.n)
  if(!topology.has(k))topology.set(k,[])
  topology.get(k).push(id[c].a)
  i.adj.add(j);j.adj.add(i)
 }
 for(let i=0;i<src.length;i+=3){
  const a=src[i],b=src[i+1],c=src[i+2]
  pair(a,b,c);pair(b,c,a);pair(c,a,b)
 }
 const tex=i=>new T.Vector2().fromBufferAttribute(orig.uv,i)
 for(let i=0;i<id.length;i++){
  const {a,adj,n}=id[i]
  let q=new T.Vector3()
  const closed=[...adj].every(v=>topology.get(edge(n,v.n))?.length===2)
  for(let v of adj)q.add(v.a)
  const relax=part==='suit'?.192:.306
  q.copy(a.clone().lerp(q.multiplyScalar(1/Math.max(1,adj.size)),closed?relax:0))
  put([i],[1],q.toArray(),tex(i).toArray())
 }
 function mid(a,b){
  const key=edge(a,b)
  if(!edges.has(key)){
    const pair=topology.get(edge(id[a].n,id[b].n))
    const q=id[a].a.clone().lerp(id[b].a,.5)
    if(pair.length===2)q.lerp(pair[0].clone().lerp(pair[1],.5),part==='suit'?.11:.215)
    edges.set(key,put([a,b],[.5,.5],q.toArray(),tex(a).lerp(tex(b),.5).toArray()))
  }
  return edges.get(key)
 }
 for(let i=0;i<src.length;i+=3){
  const a=src[i],b=src[i+1],c=src[i+2],d=mid(a,b),e=mid(b,c),f=mid(c,a)
  index.push(a,d,f,d,b,e,d,e,f,f,e,c)
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.Float32BufferAttribute(point,3))
 out.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 out.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 out.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 out.setIndex(index)
 if(part==='suit')folds(out)
 out.computeVertexNormals()
 // Smooth normal discontinuities at UV splits on the face, never the lapels.
 if(part==='body'){
  const groups=new Map(),n=out.attributes.normal
  for(let i=0;i<n.count;i++){
    const k=point.slice(i*3,i*3+3).map(a=>Math.round(100000*a)).join(',')
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(i)
  }
  for(const list of groups.values())if(list.length>1){
    const s=new T.Vector3()
    for(const i of list)s.add(new T.Vector3().fromBufferAttribute(n,i))
    s.normalize()
    for(const i of list)n.setXYZ(i,s.x,s.y,s.z)
  }
 }
 cache.set(key,out)
 return out
}
function folds(g){
 const p=g.attributes.position,gauss=t=>Math.exp(-t*t)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x)
  const back=z<0?-1:1
  if(y<.83){
    // Trouser break at ankle, tension above knee, pressed creases on front.
    const knee=gauss((y-.466)/.079),cuff=gauss((y-.147)/.081)
    let k=(.0047*cuff+.0036*knee)*Math.sin(127*y+z*21+29*x)
    k+=.0047*gauss((a-.115)/.017)*gauss((y-.464)/.311)
    p.setZ(i,z+k*back)
  }else if(a>.19&&y<1.364){
    p.setZ(i,z+.0047*Math.sin(129*y+x*34)*gauss((y-1.16)/.092))
  }else if(z<-.043&&a<.177){
    const pleat=.0043*Math.sin(y*109+Math.abs(x)*52)*gauss((y-1.135)/.073)
    p.setZ(i,z+pleat+.0021*gauss(x/.009))
  }
 }
}
export function faceStyle(g,style,sex){
 if(!style)return g
 const key='style'+style
 if(cache.has(key))return cache.get(key)
 const out=g.clone(),p=out.attributes.position,level=models[sex].bones[4][3]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)-level,z=p.getZ(i)
  if(y<-.18||y>.038||Math.abs(x)>.09)continue
  const a=Math.sin(style*4.04),weight=Math.exp(-(((y+.034)/.047)**2))
  p.setX(i,x*(1+.108*weight*a))
  p.setY(i,y+level+.0045*Math.cos(style*2)*weight)
  if(z>.086)p.setZ(i,z+.003*weight*Math.sin(style))
 }
 out.computeVertexNormals();cache.set(key,out)
 return out
}
export function briefcase(b){
 const leather=new T.MeshStandardMaterial({color:0x512d1b,roughness:.485})
 const edge=new T.MeshStandardMaterial({color:0x251614,roughness:.42})
 const brass=new T.MeshStandardMaterial({color:0xb48649,roughness:.29,metalness:.41})
 const seam=0x987154
 // Sewn gussets and piping share the same rounded cross section.
 const shape=new T.Shape()
 shape.moveTo(-.167,-.125);shape.lineTo(.167,-.125);shape.quadraticCurveTo(.193,-.125,.193,-.1)
 shape.lineTo(.193,.103);shape.quadraticCurveTo(.193,.125,.17,.125);shape.lineTo(-.17,.125)
 shape.quadraticCurveTo(-.193,.125,-.193,.103);shape.lineTo(-.193,-.1)
 shape.quadraticCurveTo(-.193,-.125,-.167,-.125)
 const geo=new T.ExtrudeGeometry(shape,{depth:.084,bevelThickness:.008,bevelSize:.006,bevelSegments:3,curveSegments:5})
 mesh(b,geo,leather,-.042,-.177,0).rotation.y=Math.PI/2
 for(let s of [-1,1]){
  box(b,edge,0,-.169,s*.199,.059,.213,.005)
  const outline=new T.CatmullRomCurve3(shape.getPoints(7).slice(0,-1).map(v=>new T.Vector3(.049*s,v.y-.177,v.x)),true)
  mesh(b,new T.TubeGeometry(outline,76,.0028,6,true),edge,0,0,0)
  box(b,edge,s*.051,-.161,0,.005,.009,.372)
  box(b,seam,s*.052,-.167,0,.002,.0013,.371)
  for(let k of [-1,1]){
   box(b,edge,s*.052,-.14,k*.124,.006,.163,.024)
   box(b,brass,s*.057,-.156,k*.124,.006,.035,.029)
   box(b,edge,s*.061,-.156,k*.124,.003,.017,.016)
  }
  box(b,brass,0,-.046,s*.08,.037,.011,.032)
  cyl(b,edge,0,-.012,s*.08,.009,.069,12)
 }
 beam(b,leather,[0,.021,-.083],[0,.021,.083],.012)
}
export function tailoring(chest,fore){
 const gold=new T.MeshStandardMaterial({color:0xd0b489,metalness:.35,roughness:.32})
 const badge=group(chest,.095,.051,.203)
 badge.rotation.set(-.31,.27,0)
 cyl(badge,gold,0,0,0,.011,.004,20).rotation.x=1.571
 box(badge,0x193145,0,0,.003,.008,.012,.002)
 const pocket=group(chest,.111,.008,.206);pocket.rotation.set(-.217,.225,.099)
 box(pocket,0x243245,0,0,0,.076,.009,.004)
 box(pocket,0xd4d1c9,0,.008,0,.055,.009,.004).rotation.z=.048
 const watch=group(fore,0,-.258,.005)
 watch.rotation.x=-.052
 const band=cyl(watch,0x312521,0,0,0,.043,.022,26)
 band.scale.x=.038
 cyl(watch,gold,.036,0,0,.018,.008,26).rotation.z=1.571
 cyl(watch,0x152331,.041,0,0,.015,.003,26).rotation.z=1.571
 box(watch,0xfff5db,.043,.005,.002,.002,.012,.001)
 box(watch,0xfff5db,.043,.001,-.004,.002,.001,.009)
 return badge
}

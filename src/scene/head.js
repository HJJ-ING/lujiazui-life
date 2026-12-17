import {T} from './kit.js'
import {quads,male,female} from './portraitData.js'
const meshes=new Map()
export function faceGeometry(style,skin){
 if(meshes.has(style))return meshes.get(style)
 const f=[2,4,6].includes(style%7),data=f?female:male,pos=[],idx=[],colors=[]
 const tint=new T.Color(skin),lip=new T.Color(f?0xb04d4a:0xa85d55)
 for(let j=0;j<data.length;j+=3){
   const x=data[j]/100000,y=data[j+1]/100000,z=data[j+2]/100000
   const dx=Math.abs(x),L=f?-.069:-.075
   const mouth=Math.abs(y-L)<.0068*(1-(dx/.026)**2)&&z>(f?.088:.098)
   const blush=Math.exp(-(((dx-.048)/.022)**2+((y+.033)/.015)**2))
   const shadow=Math.exp(-(((dx-.034)/.021)**2+((y-.002)/.012)**2))
   const c=tint.clone()
   if(z>.04)c.lerp(new T.Color(0xc26553),.21*blush).multiplyScalar(1-.19*shadow)
   if(mouth)c.lerp(lip,.88)
   if(z>.06&&z<(f?.09:.098)&&y<-.062&&y>-.081&&dx<.021)c.multiplyScalar(.54)
   if(y<-.094&&z<.063)c.multiplyScalar(.74)
   const neck=Math.min(1,Math.max(0,(-y-.11)*38))
   pos.push(x*(1-neck*.26)*(1+[.02,.07,0,.04,-.025,-.04,.01][style%7]),y,z*(1-neck*.48)+neck*.013)
   colors.push(c.r,c.g,c.b)
 }
 for(let i=0;i<quads.length;i+=4){
   const [a,b,c,d]=quads.slice(i,i+4)
   idx.push(a,b,c,c,d,a)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 meshes.set(style,geo);return geo
}
export function coiffure(style){
 const verts=[],ix=[],colors=[],n=64,rows=26
 const f=[2,4,6].includes(style%7),part=style%2?-1:1
 const color=new T.Color([0x211b1c,0x30221c,0x39241e,0x5c5551,0x21181b,0x39251d,0x512d21][style%7])
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
   const t=i/n*6.283185,u=j/rows,a=Math.cos(t),b=Math.sin(t)
   const base=.054+.008*Math.cos(t*5)-.021*Math.exp(-((b*part+.54)**2)/.093)
   const edge=a>.5?base:a>.16?-.01+(a-.16)/.34*(base+.01):-.012+Math.min(0,a)*.08
   const theta=.012+Math.acos(Math.max(-1,(edge-.019)/.135))*u
   const strand=Math.sin(t*31+u*4),r=Math.sin(theta)
   const v=[b*.088*r-part*.011*(1-u),.019+.126*Math.cos(theta)+.009*(1-u),.117*r*a-.012]
   if(a>.37)v[2]+=.014*r*u
   v[0]*=1.05;v[1]-=.007
   if(a<0&&u>.64)v[2]-=(u-.64)*.045
   if(f&&u>.74&&a<.16){v[1]-=(u-.74)*(style===4?.88:.49);v[0]*=1+(u-.74)*.6}
   verts.push(...v)
   const k=(.93+.18*strand)*(.7+.5*(1-u))
   colors.push(color.r*k,color.g*k,color.b*k)
   if(j){const h=j*n+i,l=j*n+(i+1)%n;ix.push(h-n,h,l,l,l-n,h-n)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(ix);g.computeVertexNormals();return g
}

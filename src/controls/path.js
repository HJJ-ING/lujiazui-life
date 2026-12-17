import {canStand} from './player.js'
// A* with a coarse grid outdoors and quarter-metre cells for the office.
export function route(p,[tx,tz],zone){
 const step=zone.street?.5:.25
 const open=[],visited=new Map()
 const key=(x,z)=>x*10000+z
 function add(x,z,cost,prev){
   const k=key(x,z)
   if((visited.get(k)??Infinity)<=cost||prev&&!canStand(x,z,zone,.33))return
   visited.set(k,cost)
   const n={x,z,cost,prev,f:cost+Math.hypot(tx-x,tz-z)}
   let j=open.length
   open.push(n)
   while(j>0&&open[(j-1)>>1].f>n.f){open[j]=open[(j-1)>>1];j=(j-1)>>1}
   open[j]=n
 }
 add(Math.round(p.x/step)*step,Math.round(p.z/step)*step,0,null)
 while(open.length){
   let a=open[0],last=open.pop()
   if(open.length){
     let i=0
     while(2*i+1<open.length){
       let j=2*i+1
       if(j+1<open.length&&open[j+1].f<open[j].f)j++
       if(open[j].f>=last.f)break
       open[i]=open[j];i=j
     }
     open[i]=last
   }
   if(visited.get(key(a.x,a.z))<a.cost)continue
   if(Math.hypot(a.x-tx,a.z-tz)<1.32){
     const out=[]
     while(a.prev){out.push({x:a.x,z:a.z});a=a.prev}
     return out.reverse()
   }
   for(const dx of [-step,0,step])for(const dz of [-step,0,step]){
     if(!dx&&!dz)continue
     if(dx&&dz&&(!canStand(a.x+dx,a.z,zone)||!canStand(a.x,a.z+dz,zone)))continue
     add(a.x+dx,a.z+dz,a.cost+Math.hypot(dx,dz),a)
   }
 }
 return []
}

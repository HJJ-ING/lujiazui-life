import {character} from '../scene/people.js'
export const person=character
export function canStand(x,z,zone,r=.31){
  const [left,right,back,front]=zone.bounds
  return x>=left&&x<=right&&z>=back&&z<=front&&!zone.solids.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r)
}
export function move(p,dx,dz,zone){
  if(canStand(p.x+dx,p.z,zone))p.x+=dx
  if(canStand(p.x,p.z+dz,zone))p.z+=dz
}
// Retract camera before a wall is crossed, including at room thresholds.
export function follow(camera,p,yaw,elev,zone,max=4.65){
  const sx=Math.sin(yaw),sz=Math.cos(yaw)
  let distance=0
  for(let i=.1;i<=max+.001;i+=.1){
    const x=p.x+sx*i,z=p.z+sz*i
    if(zone.trees?.some(([tx,tz,r])=>i>1.2&&(x-tx)**2+(z-tz)**2<r*r))break
    if(zone.walls?.some(([a,b,c,d])=>x>a-.15&&x<b+.15&&z>c-.15&&z<d+.15))break
    distance=i
  }
  camera.position.set(p.x+sx*distance,Math.max(1.72,Math.min(4.38,1.56+elev*distance)),p.z+sz*distance)
  camera.lookAt(p.x-sx*2.6,1.43-elev*.66,p.z-sz*2.6)
  return distance
}

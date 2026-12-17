import {T} from '../scene/kit.js'
import {character} from '../scene/people.js'
import {items} from '../model/career.js'
// The paused fitting dialog only renders on demand.
let studio
function makeStudio(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setSize(600,840,false)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,5/7,.025,22)
 const actor=character(scene)
 const key=new T.DirectionalLight(0xffe6ce,2.17),fill=new T.DirectionalLight(0x98dfff,1.8)
 key.position.set(3.2,4.4,3.9)
 fill.position.set(-2.1,2.6,-2.2)
 scene.add(key,fill,new T.HemisphereLight(0xfff6f1,0xbcd4df,1.53))
 const canvas=renderer.domElement
 canvas.setAttribute('aria-label','拖动查看角色和服装')
 return {actor,camera,renderer,canvas,scene,yaw:-.28,closeUp:false}
}
export function fitting(suit,rank=0){
 const stage=document.querySelector('#fitting')
 if(!stage)return
 studio??=makeStudio()
 const {actor,camera,renderer,canvas,scene}=studio
 actor.distinction(rank)
 stage.prepend(canvas)
 const zoom=stage.querySelector('#detail')
 function draw(){
   const y=studio.closeUp?1.506:.936
   camera.position.set(0,y+.035,studio.closeUp?1.64:4.04)
   camera.lookAt(0,y,0)
   actor.root.rotation.y=studio.yaw
   actor.animate(.1,false)
   zoom.textContent=studio.closeUp?'看全身':'看近景'
   renderer.render(scene,camera)
 }
 let start=null
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=e.clientX}
 canvas.onpointermove=e=>{if(start!==null){studio.yaw+=(e.clientX-start)*.012;start=e.clientX;draw()}}
 canvas.onpointerup=canvas.onlostpointercapture=()=>{start=null}
 zoom.onclick=()=>{studio.closeUp=!studio.closeUp;draw()}
 for(const item of stage.parentElement.querySelectorAll('[data-preview]')){
   item.onclick=()=>preview(item.dataset.preview)
 }
 function preview(k){
   actor.dress(items[k][5])
   stage.querySelector('strong').textContent=items[k][0]
   draw()
 }
 preview(suit)
}

import {embedded} from './library.js'
import {preferences,nightAt,ground,spatial,landscape} from './soundscape.js'
const key='ljz-mix-1'
const rand=(a,b)=>a+Math.random()*(b-a)
const buses=['music','world','steps','ui']
const clips=['hint','take','confirm','reward','retry','checkout','door','page','lift','wake','stamp','bag','tray','sip','pour','till','dish','pass']
const trim={music:.84,world:1,steps:.68,ui:.77}
function getPrefs(){try{return preferences(JSON.parse(localStorage.getItem(key)))}catch{return preferences()}}
async function loadFile(name){
 if(embedded[name]){
   const data=atob(embedded[name]),bytes=new Uint8Array(data.length)
   for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
   return bytes.buffer
 }
 const res=await fetch('audio/'+name+'.mp3')
 if(!res.ok)throw Error(name)
 return res.arrayBuffer()
}
export function soundtrack(){
 const prefs=getPrefs(),cache=new Map(),busesOut={},playing=new Map(),due=new Map(),movingSounds=new Map()
 let ctx,master,ambience,score,available=true,area='menu',minutes=510,p={x:0,z:0},angle=0
 let mutedPause=false,reading=false,hidden=document.hidden,lastStep=-10,foot=-1,scanAt=0,lastHint=-10
 const fade=(v,g,sec=.04)=>{v.setTargetAtTime(g,ctx.currentTime,sec)}
 const gain=(to,v)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g}
 function mix(){
   if(!ctx)return
   fade(master.gain,prefs.mute||mutedPause||hidden?0:prefs.master/100,.022)
   for(const k of buses)fade(busesOut[k].gain,prefs[k]/100*trim[k],.028)
   fade(ambience.gain,reading?.41:1,.15)
   fade(score.gain,reading?.69:1,.25)
 }
 function buffer(name){
   if(!cache.has(name)){
     cache.set(name,loadFile(name).then(data=>ctx.decodeAudioData(data)).catch(e=>{
       console.warn('音频未能加载',name,e);return null
     }))
   }
   return cache.get(name)
 }
 function unlock(){
   if(!available||hidden)return
   if(!ctx){
    try{
     ctx=new AudioContext({latencyHint:'interactive',sampleRate:24000})
     const limit=ctx.createDynamicsCompressor()
     limit.threshold.value=-9;limit.knee.value=5;limit.ratio.value=7;limit.attack.value=.004;limit.release.value=.14
     limit.connect(ctx.destination)
     master=gain(limit,0)
     for(const k of buses)busesOut[k]=gain(master,0)
     ambience=gain(busesOut.world,1);score=gain(busesOut.music,1)
     mix()
     if(!prefs.mute){
       buffer('hint')
       update()
       for(const id of clips)buffer(id)
     }
    }catch(e){available=false;ctx=null;console.warn('音频设备不可用',e);return}
   }
   if(ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(()=>{})
 }
 function set(values){
   Object.assign(prefs,preferences({...prefs,...values}))
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
   mix()
   if(!prefs.mute){unlock();update()}
 }
 function voice(name,to,vol,pan,loop,rate,wait){
   const node=ctx.createBufferSource(),level=gain(to,vol),field=ctx.createStereoPanner()
   field.pan.value=pan
   node.connect(field);field.connect(level)
   node.loop=loop;node.playbackRate.value=rate
   let ended=false
   const v={node,level:level.gain,pan:field.pan,stop(sec=.1){
     if(ended)return
     ended=true;fade(level.gain,0,sec/4)
     if(node.buffer)node.stop(ctx.currentTime+sec)
   }}
   const discard=()=>{
     ended=true;node.disconnect();field.disconnect();level.disconnect()
     if(playing.get(name)===v)playing.delete(name)
     movingSounds.delete(v)
   }
   const asked=ctx.currentTime
   buffer(name).then(b=>{
     if(!b||ended||(!loop&&(ctx.currentTime-asked>1.05||prefs.mute||hidden||mutedPause))){discard();return}
     node.buffer=b;node.onended=discard
     node.start(Math.max(ctx.currentTime,asked+wait),loop&&to!==score?Math.random()*b.duration:0)
   })
   return v
 }
 function one(name,vol=.64,pan=0,rate=1,wait=0,channel='ui',anchor=null){
   if(!ctx||hidden||mutedPause||prefs.mute||!prefs.master||!prefs[channel])return
   if(name==='hint'){if(ctx.currentTime-lastHint<.1)return;lastHint=ctx.currentTime}
   const v=voice(name,channel==='world'?ambience:busesOut[channel],vol,pan,false,rate,wait)
   if(channel==='world')movingSounds.set(v,anchor)
   return v
 }
 function loops(scene){
   scene[nightAt(minutes)?'night':'day']={vol:area==='home'?.83:1,pan:0}
   for(const [name,v] of playing){
     if(!scene[name]){
       v.stop(name==='day'||name==='night'?1.35:.43)
       playing.delete(name)
     }
   }
   for(const [id,{vol,pan}] of Object.entries(scene)){
     const song=id==='day'||id==='night'
     let v=playing.get(id)
     if(!v){
       v=voice(id,song?score:ambience,0,pan,true,1,0)
       playing.set(id,v)
     }
     fade(v.level,vol,song?.5:.17);fade(v.pan,pan,.09)
   }
 }
 function update(){
   if(!ctx||hidden||prefs.mute||mutedPause)return
   const snapshot=landscape(area,p,angle,minutes)
   loops(snapshot.mix)
   return snapshot.sources
 }
 function enter(id,point,yaw,t){
   p=point;angle=yaw;minutes=t
   if(id!==area){
     due.clear();scanAt=0;lastStep=-10;foot=-1
     for(const v of movingSounds.keys())v.stop(.14)
     movingSounds.clear()
   }
   area=id;update()
 }
 function hit(step,fast){
   if(!ctx||step===null||step===foot||ctx.currentTime-lastStep<.155)return
   foot=step;lastStep=ctx.currentTime
   const kind=ground(area,p)
   const vol=kind==='tile'?.55:kind==='soft'?.64:.82
   one(kind+Math.floor(Math.random()*3),vol*(fast?1.09:.98),step%2?.115:-.115,rand(.935,1.056)*(fast?1.095:1),0,'steps')
 }
 function street(traffic,now){
   if(!traffic)return
   if(now>=(due.get('passing')||0)){
     for(const car of traffic.lines){
       const ahead=(p.x-car.x)*car.side
       if(car.wait>0||!car.moving||ahead<6.4||ahead>12||Math.abs(p.z-car.z)>8)continue
       const h=spatial(p,angle,car.x,car.z,21)
       one('pass',.31*h.gain,h.pan,car.type===5?.85:rand(.93,1.06),0,'world',{car})
       due.set('passing',now+rand(2.45,3.42));break
     }
   }
   if(now>=(due.get('walker')||0)){
     for(const w of traffic.pedestrians){
       const q=w.actor.root.position
       if(!w.path.length||q.distanceTo(p)>4.8)continue
       const h=spatial(p,angle,q.x,q.z,4)
       one('stone'+w.i%3,.29*h.gain,h.pan,rand(.85,1.14),0,'world')
       due.set('walker',now+rand(.35,.48));break
     }
   }
 }
 function tick(point,yaw,t,step,fast,traffic,workers){
   p=point;angle=yaw;minutes=t
   if(!ctx||hidden||mutedPause)return
   hit(step,fast)
   const now=ctx.currentTime
   if(now<scanAt)return
   scanAt=now+.112
   const sources=prefs.mute?landscape(area,p,angle,minutes).sources:update()||[]
   if(area==='street')street(traffic,now)
   for(const [v,a] of movingSounds){
     if(a?.car){
       const h=spatial(p,angle,a.car.x,a.car.z,19)
       fade(v.pan,h.pan,.08);fade(v.level,h.gain*.39,.12)
     }else if(a?.id){
       const s=sources.find(f=>f.id===a.id)
       fade(v.level,s?.vol||0,.14)
       if(s)fade(v.pan,s.pan,.12)
     }
   }
   for(const s of sources){
     if(!due.has(s.id))due.set(s.id,now+s.first)
     if(due.get(s.id)>now)continue
     const index=due.get(s.id+'-index')||0
     const name=s.clips[index%s.clips.length]
     one(name,s.vol,s.pan,rand(.94,1.04),0,'world',{id:s.id})
     if(name.startsWith('key'))workers?.[s.id]?.(name==='keyc'?1.78:name==='keya'?2.63:3.45)
     due.set(s.id+'-index',index+1)
     due.set(s.id,now+rand(s.min,s.max))
   }
 }
 function mode(mode){
   if(reading===(mode==='read')&&mutedPause===(mode==='pause'))return
   reading=mode==='read';mutedPause=mode==='pause';mix()
   if(!mutedPause)update()
 }
 function visibility(){
   hidden=document.hidden
   if(!ctx)return
   mix()
   if(hidden){
    for(const v of movingSounds.keys())v.stop(.09)
    ctx.suspend().catch(()=>{})
   }else{unlock();update()}
 }
 document.addEventListener('visibilitychange',visibility)
 for(const ev of ['pointerdown','keydown','click'])document.addEventListener(ev,unlock,{capture:true,passive:true})
 return {prefs,unlock,one,enter,tick,set,mode,available:()=>available,track:()=>nightAt(minutes)?'江面晚灯':'梧桐初晴'}
}

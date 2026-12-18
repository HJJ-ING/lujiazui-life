import {T,sky,group} from './scene/kit.js'
import {streetLens} from './scene/lens.js'
import {streetLighting,looks} from './scene/daylight.js'
import {neighborhood} from './scene/town.js'
import {building} from './scene/building.js'
import {floor,liftDoor,localRoom} from './scene/interiors.js'
import {person,follow,move,canStand} from './controls/player.js'
import {activity,actionFor} from './controls/routine.js'
import {route} from './controls/path.js'
import {fresh,objective,spots,complete,talk,stages} from './interaction/npc.js'
import {priceIPO} from './model/pricing.js'
import {score} from './model/scoring.js'
import {markets} from './model/company.js'
import {$,all,modal,head,show,guide} from './ui/hud.js'
import {openTerminal} from './ui/terminal.js'
import {review,documents} from './ui/review.js'
import {districts,locations,buildingSites,nextStop} from './model/places.js'
import {dine,meals,catalog,items,venues,kiosks,project,createLife,buy,use,award,advance,bed,pay} from './model/career.js'
import {title,status,marks,cityMap,atlas,jobs,history,brief,work,shop,bag,toast} from './ui/life.js'
import {officeFor,levelsHQ} from './model/places.js'
import {record,draft,nextDesk,act,train,discover,water,stages4} from './model/practice.js'
import {elevator,passport,visit,onward,receipt,shopTalk} from './ui/practice.js'
import {soundtrack} from './audio/mixer.js'
import {soundSettings,soundButtons} from './ui/sound.js'
const audio=soundtrack()
soundButtons(audio)
let stride=0,zoom=3.92,hiddenUI=false,routine=null,pace=0
const canvas=$('#world'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,stencil:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.045,560)
const sun=sky(scene)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const street=group(scene),outside=neighborhood(street),cast={}
street.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
const user=person(scene),p=user.root.position
const renderStreet=streetLens(renderer,camera)
const lightRig=streetLighting(renderer,scene,camera,sun,outside,user)
const rooms={street:{group:street,zone:outside}}
let room='street',zone=outside,game=fresh('neutral'),life=createLife(),playing=false,near=null,walk=[],yaw=0,elev=.35
let destination=null,finalGoal=null,traffic=null,redraw=false,blocked=false,drag=null,recent=-1,heading=0,interactAction=null,elapsed=0
let autoSave=0,saveOK=true,travel=false
const shade=$('#shade'),keys=new Set(),veil=$('#veil'),saveKey='ljz-life-v3'
const active=()=>playing&&shade.hidden&&!blocked
const paused=()=>!shade.hidden
const modalState=()=>{
 const dialog=$('#modal')
 audio.mode(!paused()||dialog.classList.contains('mixer')?'live':dialog.classList.contains('paused')?'pause':'read')
}
const watcher=new MutationObserver(modalState)
watcher.observe(shade,{attributes:true,attributeFilter:['hidden']})
watcher.observe($('#modal'),{attributes:true,attributeFilter:['class']})
const business=()=>life.current?nextDesk(life):(game.done?'board':objective(game,true))
const aim=()=>venues[room]?'counter':room==='home'?'bed':business()
const stop=()=>nextStop(room,finalGoal||aim())
function save(){
 if(!playing)return
 try{
   localStorage.setItem(saveKey,JSON.stringify({life,room,game,x:routine?.origin.x??p.x,z:routine?.origin.z??p.z,yaw,elev}))
   saveOK=true
 }catch(e){if(saveOK)toast('本地保存不可用，请保持游戏窗口开启。');saveOK=false}
}
function load(){
 try{
  const v=JSON.parse(localStorage.getItem(saveKey))
  return v&&districts[v.room]&&v.life?.owned&&v.game?.stage&&Number.isFinite(v.x)?v:null
 }catch{return null}
}
function initRoom(id){
 if(rooms[id])return
 const g=group(scene)
 if(id==='office'){
   const z=building(g);liftDoor(g)
   for(const [k,c,a,s] of [['cfo',0x263758,0xf2bc63,1],['fund',0x197675,0xffdd94,2],['risk',0x803f46,0xeed195,4],['boss',0x31394d,0x62bde4,3]]){
     const [x,t]=spots[k]
     cast[k]=person(g,c,a,s);cast[k].root.position.set(x,0,t)
     z.solids.push([x-.21,x+.21,t-.21,t+.21])
   }
   rooms[id]={group:g,zone:z}
 }else rooms[id]={group:g,zone:id==='hub'?floor(g):localRoom(g,id)}
 g.traverse(obj=>{
  if(!obj.isMesh||obj.material.transparent||obj.material.isMeshBasicMaterial)return
  obj.receiveShadow=true
  let actor=false
  for(let a=obj;a&&a!==g;a=a.parent)if(a.userData.actor){actor=true;break}
  if(!actor&&!obj.material.isMeshStandardMaterial&&obj.position.y<4.52)obj.castShadow=true
 })
}
function panel(){
 const next=stop(),q=districts[room][next],job=life.current?project(life.current.id,life.current.n):null
 const local=room==='home'||!!venues[room]
 const name=local?locations[room]:job?job.name:game.done?'自由活动':'IPO · '+stages[game.stage-1]
 const info=local?(room==='home'?'回家休息，吃饭或换装':room==='suits'?'前往柜台试穿或购买西装':'前往柜台，购物后按 B 使用'):job?job.client+'　'+(draft(life).stage+1)+'/5 '+stages4[draft(life).stage]:game.done?'打开工作面板继续接单':markets[game.market].name+'市场　'+game.stage+' / 5　最高 ¥1,800'
 $('#task').innerHTML='<div class="tiny">'+title(life)+'　/　'+locations[room]+'</div><strong>'+name+'</strong><div class="tiny">'+info+'</div><div class="todo">'+(finalGoal?'导航中　':'下一站　')+q[2]+(officeFor(finalGoal||aim())&&officeFor(finalGoal||aim())!==room?'　'+levelsHQ[officeFor(finalGoal||aim())].split('　')[0]:'')+'</div><button data-act="'+(travel?'cancel':'go')+'">'+(travel?'停止带路':'带路 ↗')+'</button> '+(game.stage===4&&room==='office'?'<button data-act="visits">回访与改价</button>':'')+(local?'<button data-act="nav-leave">出门</button>':'')+(districts[room].chair&&!travel?'<button data-act="nav-chair">找座位</button>':'')+(game.done&&!local?'<button data-act="report">IPO 复盘</button>':'')
 status(life)
}
function sync(){
 if(rooms.office)rooms.office.zone.update(priceIPO(game),game.stage>1,game.stage>2)
 user.distinction?.(record(life).rank)
 rooms.home?.zone.decorate?.(record(life).rank,record(life).garden?.days)
 outside.grow?.(record(life).garden?.days||0)
 user.dress(items[life.suit][5]);panel();near=null;recent=-1;redraw=true
}
function cancel(){
 walk=[];travel=false;destination=finalGoal=null;keys.clear();drag=null
 if(playing)panel()
}
function arrive(id,x,z,dir=0){
 initRoom(id)
 for(const [key,r] of Object.entries(rooms))r.group.visible=key===id
 room=id;zone=rooms[id].zone
 sun.castShadow=true
 const outdoors=id==='street',reach=outdoors?80:id==='hub'?33:24
 sun.position.set(outdoors?58:-66,outdoors?85:47,43)
 const sc=sun.shadow.camera
 Object.assign(sc,{left:-reach,right:reach,top:reach,bottom:-reach})
 sc.updateProjectionMatrix()
 renderer.shadowMap.needsUpdate=true
 if(id==='street'&&!traffic)traffic=outside.init()
 keys.clear();walk=[];drag=null
 yaw=dir;elev=id==='street'?.119:.34;heading=dir+Math.PI
 p.set(x??zone.spawn[0],0,z??zone.spawn[1]);user.root.visible=true
 // Saved positions from before the canteen was furnished may now be inside a table.
 if(!canStand(p.x,p.z,zone))p.set(zone.spawn[0],0,zone.spawn[1])
 stride=0;pace=0;audio.enter(room,p,yaw,life.time)
 $('#tags').innerHTML='';show($('#near'),false)
 sync();save()
}
function fade(action){
 blocked=true;veil.classList.add('black');keys.clear()
 setTimeout(()=>{action();veil.classList.remove('black');blocked=false},215)
}
function resize(){
 redraw=true;camera.aspect=innerWidth/innerHeight
 camera.fov=playing?51:Math.max(44,Math.min(69,68/camera.aspect))
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(lightRig.low?Math.min(devicePixelRatio,1,1280/innerWidth):Math.min(devicePixelRatio,1.45,2304/innerWidth));renderer.setSize(innerWidth,innerHeight,false)
}
window.addEventListener('resize',resize)
function pick(m){
 game=fresh(m)
 all('[data-market]').forEach(el=>{el.classList.toggle('selected',el.dataset.market===m);el.setAttribute('aria-pressed',String(el.dataset.market===m))})
 $('#mnote').textContent=({cautious:'需求放缓，留意包销。',neutral:'需求处于基准水平，适合首次体验。',optimistic:'市场活跃，留意过度折价。'})[m]
}
$('#markets').innerHTML=Object.entries(markets).map(([k,v])=>'<button data-market="'+k+'">'+v.name+' <small>×'+v.s.toFixed(1)+'</small></button>').join('')
function home(){
 hiddenUI=false;document.body.classList.remove('cleanShot')
 $('#cover').inert=$('#hud').inert=false;playing=false;cancel()
 for(const [key,v] of Object.entries(rooms))v.group.visible=key==='street'
 sun.castShadow=true;sun.evening(0);sun.position.set(58,85,43);user.root.visible=false
 Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80});sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
 show(shade,false);show($('#cover'),true);show($('#hud'),false)
 const saved=load()
 show($('#resume'),!!saved)
 if(saved)$('#resume').textContent='继续上次进度　·　第 '+saved.life.day+' 天　¥'+saved.life.cash
 audio.enter('menu',p,0,510);pick(game.market);resize()
}
function start(restore=false){
 const data=restore?load():null
 fade(()=>{
   if(data){
     game=data.game;life=data.life
     if(game.edition!==61&&!game.done){
       if(game.stage===5)game.stage=4
       game.edition=61;game.payRate=100
     }
   }
   else{game=fresh(game.market);life=createLife()}
   close();playing=true;show($('#cover'),false);show($('#hud'),true);resize()
   arrive(data?.room||'street',data?.x,data?.z,data?.yaw)
   toast(data?'欢迎回来，'+title(life):'L 切换街景　·　J 工作　·　M 地图　·　E 互动　·　H 隐藏界面')
 })
}
function close(){
 $('#cover').inert=$('#hud').inert=false;show(shade,false);$('#modal').innerHTML='';interactAction=null;keys.clear();drag=null
 if(playing){sync();save()}
 document.activeElement?.blur()
}
function setLook(i){
 lightRig.preset(i);redraw=true
 if(!paused())toast('街景　·　'+looks[i]+'　　L 切换，Esc 调画质')
}
function pause(){
 save()
 modal(head('SESSION PAUSED','暂停休息')+'<p>'+(saveOK?'进度已保存到当前浏览器。':'当前浏览器不允许保存，请勿关闭游戏。')+'未提交的输入不会存档。</p><h3>街景光线　·　L</h3><p>只调节室外光线和路面，游戏时钟照常运行。</p><div class="actions">'+looks.map((v,i)=>'<button class="'+(i===lightRig.mode?'primary':'')+'" data-act="look-'+i+'">'+v+'</button>').join('')+'</div><p><button data-act="quality">切换至'+(lightRig.low?'精细画质':'流畅画质')+'</button>　'+(lightRig.low?'流畅模式已关闭实时路面倒影和路人投影。':'精细模式已开启，卡顿时可切换。')+'</p><div class="actions"><button data-act="menu">回到首页</button><button class="primary" data-act="close">继续游戏</button></div>','paused')
}
function finishAction(id){
 const prior=game.stage
 complete(game,id)
 if(prior===1&&game.stage===2)audio.one('take')
 else if(id==='desk'||id==='book')audio.one('confirm')
 else if(id!=='boss')audio.one('page',.32)
 if(game.stage!==prior)advance(life,20)
 if(game.done&&id==='boss'&&!life.ipoPaid){
  const points=score(priceIPO(game)).total
  game.reward=pay(1800,points)
  const growth=train(life,'ipo',points,{topic:'IPO · 订单与配售',note:'先核对每一档限价对应的有效订单，再看分配结构。总量充足时，分组错配仍可能留下包销余额。'})
  game.merits=growth
  audio.one('reward',.8);award(life,'ipo','IPO · '+markets[game.market].name+'市场',game.reward,points,'发行价 '+game.price+' 元，机构预留 '+Math.round(game.ratio*100)+'%，缴款率 '+game.payRate+'%，包销试算 '+(priceIPO(game).funding/1e4).toFixed(2)+' 万元。')
 }
 close()
 if(game.done&&id==='boss')review(game)
}
function transit(id,keep=false,to=null){
 if(!keep)cancel()
 const out=districts.street[room]
 if(id==='lift'||id==='down')audio.one('lift',.61)
 else audio.one('door',.325,0,1.13)
 fade(()=>{
   if(id==='entry')arrive('office')
   if(id==='exit')arrive('street',0,4.62,Math.PI)
   if(id==='lift'||id==='down'){
    const target=to||(keep&&officeFor(finalGoal))||'office'
    if(target==='office')arrive('office',5.08,14,Math.PI/2)
    else arrive(target)
   }
   if(id==='leave')arrive('street',out[0],out[1]+1.16,Math.PI)
   if(buildingSites.includes(id))arrive(id)
   if(keep&&finalGoal)go(finalGoal)
 })
}
function endRoutine(){
 if(!routine)return
 p.copy(routine.origin);heading=routine.facing;routine=null;pace=0;recent=-1;near=null
 document.body.classList.remove('performing');show($('#gesture'),false)
 save()
}
function perform(kind,id,text,seat){
 endRoutine();cancel();close()
 routine=activity(p,heading,kind,id,seat,zone)
 const button=$('#gesture')
 button.textContent=text+'　'
 const end=document.createElement('small');end.textContent='E 结束';button.append(end)
 document.body.classList.add('performing');show(button,true)
}
function seating(id){
 const list=Object.entries(life.bag).filter(([k,n])=>n>0&&items[k]).map(([k,n])=>'<button data-act="seated-'+k+'">'+items[k][0]+' × '+n+'</button>').join('')
 modal(head('A MOMENT IN SHANGHAI',districts[room][id][2])+
 '<p>坐一会儿，或翻阅财经周刊。随身带的食物也可以拿出来享用。</p><div class="actions"><button data-act="relax-sit">坐下休息 15 分钟</button><button class="primary" data-act="relax-read">阅读 20 分钟</button></div>'+
 (list?'<h3>从背包取用</h3><div class="actions">'+list+'</div>':'<p class="muted">背包里还没有食物。可以先去附近店铺逛逛。</p>'))
}
function rest(id){
 const offers={
  bed:['睡到次日早上','精力恢复至 100，早上 8 点起床。凌晨七点前入睡会在当天八点醒来。'],
  sofa:['沙发上坐一会儿','休息 45 分钟，恢复 32 点精力和 8 点心情。'],
  fridge:['吃一顿家常饭','用餐 30 分钟，补充 55 点饱腹。'],
  break:['喝水休息','休息 30 分钟，补充 22 点精力与 15 点饱腹。'],
  park:['在喷泉旁散步','花 30 分钟放松，心情提升 28 点。'],
  garden:['在银杏树下阅读','花 40 分钟，恢复 25 点心情与 18 点精力。'],
  dock:['看江面日落','在步道待到傍晚，心情提升 40 点。已过傍晚则散步 20 分钟。'],
  pier:['乘船夜游浦江','模拟游览 60 分钟，心情提升 45 点。'],
  east:['在书亭翻阅财经周刊','阅读 20 分钟，心情提升 16 点。'],
  metro:['乘地铁到总部附近','模拟通勤 15 分钟，返回总部广场。']
 }
 const [name,note]=offers[id]
 if(id==='garden'){
   const f=record(life).garden||{days:0}
   return modal(head('GINKGO GARDEN   /   '+f.days+' · 3','银杏花园')+'<p>认养一小片花床。在三个不同的游戏日来浇水，公寓窗边就会添一排花。每次花费 15 分钟，心情恢复 18 点。</p><div class="actions"><button data-act="relax-sit">坐一会儿</button><button data-act="rest-garden">树下阅读 40 分钟</button><button class="primary" data-act="water" '+(f.days>=3||life.day===f.watered?'disabled':'')+'>'+(f.days>=3?'花箱已送到家':life.day===f.watered?'今天已浇水':'给花床浇水')+'</button></div>')
 }
 modal(head('OFF DUTY    /    '+locations[room],name)+'<p>'+note+'</p><button data-act="rest-'+id+'" class="primary">确定　·　免费</button>')
}
function relax(id){
 audio.one(({bed:'wake',sofa:'wake',fridge:'tray',break:'pour',east:'page',metro:'lift'})[id]||'confirm',.61)
 const values={sofa:[45,32,0,8],fridge:[30,0,55,0],break:[30,22,15,0],park:[30,0,0,28],garden:[40,18,0,25],dock:[life.time<1110?1110-life.time:20,0,0,40],pier:[60,0,0,45],east:[20,0,0,16],metro:[15,0,0,0]}
 if(id==='bed')bed(life)
 else {
  const [dt,e,h,m]=values[id]
  advance(life,dt)
  life.energy=Math.min(100,life.energy+e);life.hunger=Math.min(100,life.hunger+h);life.mood=Math.min(100,life.mood+m)
 }
 if(id==='sofa')return perform('sit',id,'在家休息　·　精力 +32','sofa')
 if(id==='fridge')return perform('meal','rice','家常饭　·　饱腹 +55')
 if(id==='break')return perform('drink','water','茶水间小憩　·　精力 +22')
 if(id==='garden'||id==='east')return perform('read',id,'财经周刊　·　授权额度与实际回购金额要分开看',id)
 if(id==='pier'||id==='dock'){yaw=Math.PI;elev=.15;heading=0}
 close();toast(id==='bed'?'早上好，新的一天开始了。':'状态已更新')
 if(id==='metro')fade(()=>arrive('street'))
}
function lunch(){
 const list=Object.entries(meals).map(([key,[name,price,hunger,energy,mood]])=>'<div class="jobrow"><div>'+name+'<small>饱腹 +'+hunger+'　精力 +'+energy+'　心情 +'+mood+'</small></div><button data-act="dine-'+key+'" '+(life.cash<price?'disabled':'')+'>¥ '+price+(life.cash<price?' · 不足':'　取餐')+'</button></div>').join('')
 modal(head('26F   /   LUNCH BREAK','员工食堂')+'<div class="bar">余额 ¥'+life.cash+'　 ·　饱腹 '+Math.round(life.hunger)+' / 100</div>'+list+'<p class="muted">取餐后直接用餐 25 分钟，期间仍有日常消耗。也可以去茶水吧免费休息。</p><div class="actions"><button data-act="nav-break">去茶水吧</button><button data-act="close">返回</button></div>')
}
function interact(){
 if(!active()||!near)return
 const id=near;cancel()
 if(id==='lift'||id==='down')return elevator(room)
 if(['entry','exit','leave',...buildingSites].includes(id))return transit(id)
 if(id.startsWith('bench')||['chair','riverside','plaza','shopbench','westbench'].includes(id))return seating(id)
 if(id==='canteen')return lunch()
 if(room==='street'&&kiosks[id])return shop(life,id)
 if(id==='counter')return shop(life,room)
 if(id==='closet')return shop(life,id)
 if(id==='board')return jobs(life,game)
 if(id==='manual')return passport(life)
 if(id==='suite'){
   if(record(life).rank<3)return modal(head('38F   /   项目经理室','项目经理权限')+'<p>成为项目经理后可在这里主持组会，恢复精力和心情。</p><button data-act="career">查看晋升条件</button>')
   return modal(head('38F   /   专属办公室','主持晨会')+'<p>复盘历史项目，恢复精力 30、心情 20，消耗 20 分钟。每天一次。</p><button class="primary" data-act="standup" '+(record(life).meeting===life.day?'disabled':'')+'>开始复盘</button>')
 }
 if((levelsHQ[room]&&room!=='office'&&id!=='break')){
   if(!life.current||nextDesk(life)!==id){
     if(catalog.some(c=>c.id===id)&&life.current?.id!==id){
       const job=project(id,life.counts[id]||0)
       return modal(head(job.code,job.name)+'<p>'+job.client+'　·　'+job.brief+'</p><button class="primary" data-act="accept-'+id+'">接下委托　¥'+job.base+' 上限</button>')
     }
     return life.current?onward(life):jobs(life,game)
   }
   const d=draft(life)
   if(d.stage!==2)return visit(life)
   return work(project(id,d.n),(_,x,choice)=>{
     if(act(life,id,{x,choice})){audio.one('confirm');save();panel();onward(life,'底稿已锁定。请带着计算过程到 31 层回答复核问题。')}
   },d)
 }
 if(room!=='office')return rest(id)
 if(id==='desk'||id==='book'){
   if(game.stage===5)return documents(game,2)
   if(game.stage<(id==='book'?4:3))return modal(head('ACCESS   /   '+spots[id][2],'先完成上一项任务')+'<p>请先前往'+spots[objective(game,true)][2]+'。</p>')
   return openTerminal(game,id==='book',patch=>{Object.assign(game,patch);finishAction(id)},x=>{zone.update(x,true,true);redraw=true})
 }
 if(id==='boss'&&game.done)return review(game)
 const [name,line,ok]=talk(id,game,priceIPO(game))
 interactAction=()=>finishAction(id)
 modal(head(spots[id][2],name)+'<p>'+line+'</p><button class="primary" data-act="accept">'+ok+'　→</button>','chat')
}
function visits(){
 modal(head('ROADSHOW   /   FOLLOW-UP','回访与改价')+'<p>已保存初价 '+game.price.toFixed(2)+' 元。选择地点后按 E 互动。</p>'+['cfo','fund','risk','desk','book'].map(id=>'<button class="file" data-act="nav-'+id+'">'+spots[id][2]+'<small>带路 →</small></button>').join(''))
}
function reached(){
 heading=Math.atan2(districts[room][destination][0]-p.x,districts[room][destination][1]-p.z)
 yaw=heading-Math.PI+(room==='street'?0:.5)
 if(destination==='counter'){yaw=room==='food'?-1.15:room==='shop'?1.23:.11;heading=yaw+Math.PI;elev=.29}
 if(room==='hub'&&destination==='canteen'){heading=Math.PI;yaw=.14;elev=.245}
 if(room==='street'&&(kiosks[destination]||destination==='shop')){yaw=destination==='vend'?.26:0;heading=Math.PI+yaw;elev=.17}
 if(room==='street'&&['dock','pier'].includes(destination)){yaw=Math.PI;elev=.15;heading=0}
 if(finalGoal!==destination)return transit(destination,true)
 near=destination;recent=-1;cancel()
}
function go(goal=aim()){
 if(paused())close()
 if(near===goal)return interact()
 travel=true;finalGoal=goal;destination=stop()
 const pt=districts[room][destination]
 walk=route(p,pt,zone);keys.clear();panel()
 if(!walk.length){
   if(Math.hypot(pt[0]-p.x,pt[1]-p.z)<2.17)reached()
   else {cancel();toast('前路被挡，请先走到通道中央。')}
 }
}
function browse(){
 cancel();atlas(room,life)
 const point=room==='street'?p:{x:districts.street[room]?.[0]||0,z:districts.street[room]?.[1]||4}
 cityMap($('#largeMap'),'street',point,outside,nextStop('street',business()),yaw,true)
}
function handle(a){
 if(routine){endRoutine();if(['finish','interact','pause'].includes(a))return}
 const [cmd,id]=a.split('-')
 if(cmd==='look'){setLook(+id);close();return}
 if(cmd==='quality'){lightRig.quality();resize();pause();return}
 if(cmd==='relax'&&(near?.startsWith('bench')||['chair','riverside','plaza','shopbench','westbench','garden'].includes(near))){
    const reading=id==='read'
    advance(life,reading?20:15)
    life.mood=Math.min(100,life.mood+(reading?16:8))
    life.energy=Math.min(100,life.energy+(reading?6:12))
    const tips=['换股前先核对股份类别和登记日','回购获授权不等于已经支出','大股东配售旧股，与公司发行新股分开记账','核对转股价格，先查最近一次调价公告']
    return perform(id,id,reading?'财经周刊　·　'+tips[life.day%tips.length]:'坐下歇一会儿　·　精力 +12',near==='chair'?room:near)
 }
 if(cmd==='lift'&&near===(room==='office'?'lift':'down')&&levelsHQ[id]&&id!==room){const port=near;close();return transit(port,false,id)}
 if(cmd==='standup'&&room==='boardroom'&&near==='suite'&&record(life).rank>=3&&record(life).meeting!==life.day){
   advance(life,20);record(life).meeting=life.day;life.energy=Math.min(100,life.energy+30);life.mood=Math.min(100,life.mood+20)
   audio.one('confirm');save();status(life);return history(life)
 }
 if(cmd==='water'&&near==='garden'&&water(life)){
   return perform('water','garden',record(life).garden.days===3?'新花箱已送到家里':'浇水　·　明天再来看花')
 }
 if(cmd==='talk'&&venues[room]&&near==='counter'){
   if(discover(life,room)){audio.one('reward');advance(life,5);save();status(life)}
   return shopTalk(life,room)
 }
 if(cmd==='phase'&&life.current&&nextDesk(life)===near){
   const j=project(life.current.id,life.current.n),result=act(life,near,{choice:Number(id)})
   if(!result)return
   audio.one(result.amount?'reward':result.ok?'confirm':'retry',.7);save();sync()
   if(result.amount)return receipt(life,j,result)
   if(!result.ok&&!result.back){near=nextDesk(life);return visit(life,result.why)}
   return onward(life,result.back?'质控未放行，请先回 26 层修改原底稿。':result.why)
 }
 if(cmd==='nav'){audio.one('hint',.44);return go(id)}
 if(cmd==='dine'&&room==='hub'&&near==='canteen'&&Object.hasOwn(meals,id)){
   if(!dine(life,id)){audio.one('retry');return}
   audio.one('checkout',.37);audio.one('tray',.52,0,1,.21);audio.one('cup',.3,-.18,1,1.03)
   return perform('meal',id,meals[id][0]+'　·　余额 ¥'+life.cash,'canteen')
 }
 if(cmd==='accept'&&id){audio.one('take');life.current={id,n:life.counts[id]||0};save();panel();return brief(project(id,life.current.n),life)}
 if(cmd==='rest')return relax(id)
 if(cmd==='eat'||cmd==='seated'){
   if(!use(life,id)){audio.one('retry');return bag(life,'没有库存')}
   return perform(actionFor(id),id,items[id][0]+'　·　背包剩余 '+life.bag[id],cmd==='seated'?(near==='chair'?room:near):null)
 }
 if(cmd==='buy'){
   const site=room==='street'&&kiosks[near]?near:venues[room]&&near==='counter'?room:null
   if(!site)return
   const ok=buy(life,site,id);save();user.dress(items[life.suit][5]);status(life)
   audio.one(ok?'checkout':'retry',.64);if(ok)audio.one(items[id][5]?'bag':'till',.27,0,1,.07)
   if(ok&&!items[id][5])return perform('take',id,'收下'+items[id][0]+'　·　按 B 从背包取用')
   return shop(life,site,ok?'买到'+items[id][0]+(items[id][5]?'，已经换上。':'，已放进背包。'):'无法购买')
 }
 if(cmd==='wear'&&life.owned.includes(id)){audio.one('bag',.29);life.suit=id;save();user.dress(items[id][5]);return shop(life,'closet','已换上'+items[id][0])}
 if(cmd==='round'){
   game=fresh(id);life.ipoPaid=false;life.current=null;close();go(business());return
 }
 if(a.startsWith('file')){audio.one('page',.39);return documents(game,Number(a.at(-1)))}
 if(['docs','jobs','history','atlas','visits','report'].includes(a))audio.one('page',.28,0,1.22)
 else if(['guide','bag','go','start','confirm','resume','portrait','ipo','again','sound'].includes(a))audio.one('hint',.52)
 if(playing&&!paused()&&!['go','interact'].includes(a))cancel()
 ;({
   start:()=>load()?modal(head('NEW CAREER','重新开始职业生涯？')+'<p>这会替换已有的本地存档。若想继续上次的进度，请关闭此提示并选择「继续上次进度」。</p><button class="primary" data-act="confirm">确认新开</button>'):start(),
   confirm:()=>start(),resume:()=>start(true),menu:()=>{save();close();home()},
   again:()=>modal(head('IPO','新一轮发行')+'<p>保留工资、物品及结算记录，使用同一发行人练习另一种市场环境。</p>'+Object.entries(markets).map(([k,v])=>'<button class="file" data-act="round-'+k+'">'+v.name+'市场　×'+v.s+'</button>').join('')),
   career:()=>passport(life),sound:()=>soundSettings(audio),portrait:()=>shop(life,'portrait'),jobs:()=>jobs(life,game),history:()=>history(life),bag:()=>bag(life),atlas:browse,
   ipo:()=>{life.current=null;close();go(business())},guide,interact,pause,close,docs:()=>documents(game),go,cancel,report:()=>review(game),
   accept:()=>interactAction?.(),visits
 })[a]?.()
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||blocked||btn.disabled)return
 if(btn.dataset.market){audio.one('hint',.55);return pick(btn.dataset.market)}
 if(btn.dataset.preview)audio.one('bag',.22,0,1.28)
 if(btn.id==='deliver'&&$('#warn')?.textContent)audio.one('retry',.58)
 if(btn.dataset.road||btn.id==='minus'||btn.id==='plus'||(btn.id==='save'&&paused()))audio.one('hint',.37)
 if(btn.dataset.act)handle(btn.dataset.act)
})
window.addEventListener('keydown',e=>{
 if(blocked)return
 if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(!paused())handle('sound')
   else if($('#modal').classList.contains('mixer'))close()
   return
 }
 if(e.code==='Escape'&&!e.repeat){if(paused())close();else if(playing)handle('pause');return}
 if(paused()){
   if(e.code==='KeyE'&&!e.repeat&&interactAction)interactAction()
   return
 }
 if(!active())return
 if(e.code==='KeyL'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){if(room==='street')setLook((lightRig.mode+1)%looks.length);else toast('走到室外可以切换街景');return}
 if(e.code==='KeyH'&&!e.repeat){hiddenUI=!hiddenUI;document.body.classList.toggle('cleanShot',hiddenUI);return}
 const action={KeyK:'career',Tab:'guide',KeyM:'atlas',KeyB:'bag',KeyJ:'jobs',KeyE:'interact'}[e.code]
 if(action){e.preventDefault();if(!e.repeat)handle(action);return}
 if(['KeyA','KeyD','KeyS','KeyW','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){
   e.preventDefault();if(routine)endRoutine();if(travel)cancel();keys.add(e.code)
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();drag=null;if(travel)cancel();save()})
window.addEventListener('pagehide',save)
canvas.onwheel=e=>{if(active()){zoom=T.MathUtils.clamp(zoom+e.deltaY*.003,1.65,7.3);e.preventDefault()}}
canvas.onpointerdown=e=>{
 if(active()){if(travel)cancel();drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
}
canvas.onpointermove=e=>{
 if(!drag||!active())return
 yaw-=(e.clientX-drag[0])*.005
 elev=T.MathUtils.clamp(elev+(e.clientY-drag[1])*.003,-.28,.79)
 drag=[e.clientX,e.clientY]
}
canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null
function tick(dt,t){
 const before=p.clone(),low=life.energy<15||life.hunger<15
 const sprint=!low&&life.mood>10&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))
 const forward=keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD')
 const goal=travel?(room==='street'?5.05:3.92):forward?(sprint?4.38:low?.93:1.57):0
 pace=goal?T.MathUtils.lerp(pace,goal,1-Math.exp(-dt*13)):0
 const speed=dt*pace
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 let ending=false
 if(routine){
   if(!routine.tick(dt,audio)){endRoutine();ending=true}
   else heading=routine.pose.angle
 }else if(walk.length){
   let left=speed
   while(walk.length&&left>0){
     const cur=walk[0],dx=cur.x-p.x,dz=cur.z-p.z,m=Math.hypot(dx,dz)
     if(m<.001){walk.shift();continue}
     const amount=Math.min(m,left,.22)
     move(p,amount*dx/m,amount*dz/m,zone);left-=amount
     if(m<=amount+.001)walk.shift()
   }
   const [tx,tz]=districts[room][destination]
   const next=walk.length>7?walk[7]:{x:tx,z:tz}
   const angle=Math.atan2(p.x-next.x,p.z-next.z)-yaw
   yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*8)
   elev=room==='street'?.17:.36
   if(!walk.length){ending=true;reached()}
   else if(dt>0&&before.distanceTo(p)<.00001){cancel();toast('请先移到通道中间，再选择带路。')}
 }else{
   yaw+=dt*2.5*axis('ArrowLeft','ArrowRight')
   elev=T.MathUtils.clamp(elev+dt*axis('ArrowDown','ArrowUp'),-.28,.79)
   const fw=axis('KeyW','KeyS'),right=axis('KeyD','KeyA'),k=speed/Math.max(1,Math.hypot(fw,right))
   for(let j=0;j<2;j++)move(p,k*(right*Math.cos(yaw)-fw*Math.sin(yaw))/2,k*(-fw*Math.cos(yaw)-right*Math.sin(yaw))/2,zone)
 }
 const dist=before.distanceTo(p),moving=routine?routine.pose.walk:dist>.0001&&!ending
 if(moving&&!ending&&!routine){
  const delta=Math.atan2(p.x-before.x,p.z-before.z)-heading
  heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*16))
 }
 const fast=pace>2.56
 if(moving)stride+=dist*2*Math.PI/(fast?2.7:1.25)
 user.root.rotation.y=heading;user.animate(t,moving,fast,stride,false,false,routine?.pose)
 if(room==='office'){
   zone.tick(t)
   for(const [id,npc] of Object.entries(cast)){
     const [x,z]=spots[id];npc.animate(t+x,false);npc.root.rotation.y=Math.atan2(p.x-x,p.z-z)
   }
 }
 if(room==='street')traffic.tick(dt,p,life.time)
 else zone.tickCrowd?.(elapsed)
 audio.tick(p,yaw,life.time,moving?Math.floor(stride/Math.PI):null,fast,traffic,zone.workers)
 life.minutes+=dt*(sprint&&moving?1.8:1.14)
 if(life.minutes>=1){
   advance(life,Math.floor(life.minutes));life.minutes%=1;status(life)
 }
 if(t-autoSave>6){save();autoSave=t}
 const distance=follow(camera,p,yaw,elev,zone,zoom)
 if(routine)routine.frame(camera)
 else if(room==='street'&&distance>2){
  const shoulder=.244*Math.min(1,distance-2)
  camera.position.x+=Math.cos(yaw)*shoulder
  camera.position.z-=Math.sin(yaw)*shoulder
  camera.position.y+=Math.sin(stride*2)*.013*Math.min(1,pace/2.9)
 }
 user.root.visible=!!routine||distance>1.14
 camera.updateMatrixWorld()
 if(t-recent>.08||recent<0){
   const next=stop(),target=districts[room][next]
   near=marks(room,next,p,camera)
   if(room==='street'){
     let tag=$('#commuter')
     if(!tag){tag=document.createElement('div');tag.id='commuter';tag.className='tag commuter';$('#tags').append(tag)}
     tag.hidden=true
     if(!near)for(const who of traffic.pedestrians){
       const q=who.actor.root.position
       if(q.distanceTo(p)>4.8||!who.actor.root.visible)continue
       const v=new T.Vector3(q.x,2.12,q.z).project(camera)
       if(v.z<0||v.z>1||Math.abs(v.x)>.76||Math.abs(v.y)>.68)continue
       tag.hidden=false;tag.style.left=50*(v.x+1)+'%';tag.style.top=50*(1-v.y)+'%'
       tag.textContent=['小江','许姐','陆工','吴经理','沈老师','程远','方宁','高阿姨','周姐','李先生','沈洋','卫经理','袁女士','厉先生','严助理','田经理','谢会计','孙姐'][who.i]+' · '+who.activity
       break
     }
   }
   cityMap($('#map'),room,p,zone,next,yaw);recent=t
   $('#area').textContent=(room==='office'?(p.z>8?'接待大厅':p.z>-6?'路演室':'交易区'):locations[room])+' · '+Math.hypot(p.x-target[0],p.z-target[1]).toFixed(0)+' m'
 }
}
let last=0
function frame(ms){
 const t=ms/1000,dt=Math.min(.085,t-last);last=t
 if(!playing){
   const drift=Math.sin(t*.118)*2.5
   camera.position.set(12+drift,71,137)
   camera.lookAt(camera.aspect>1.12?-36:0,22,-92)
 }else if(active()){elapsed+=dt;tick(dt,elapsed)}
 if(!paused()||!playing||blocked||redraw){
   lightRig.update(playing&&room==='street',playing&&room!=='street',life.time,elapsed,traffic)
   renderStreet(scene,camera,playing&&room==='street'&&!lightRig.low,routine?.pose.shot||0);redraw=false
 }
 requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#loading').textContent='图形连接中断，请刷新页面。';show($('#loading'),true)})
home();frame(0);show($('#loading'),false)

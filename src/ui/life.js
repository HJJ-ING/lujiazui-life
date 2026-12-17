import {modal,head,$,all,show} from './hud.js'
import {items,catalog,project,evaluate,venues,kiosks,pay} from '../model/career.js'
import {districts,locations} from '../model/places.js'
import {T} from '../scene/kit.js'
import {stages} from '../interaction/npc.js'
import {record,ranks,progress,draft,nextDesk} from '../model/practice.js'
import {routeCard,paper,precedent} from './practice.js'
import {fitting} from './fitting.js'
export const fmtTime=l=>'第 '+l.day+' 天　'+String(Math.floor(l.time/60)).padStart(2,'0')+':'+String(Math.floor(l.time%60)).padStart(2,'0')
export const title=l=>ranks[record(l).rank]
const button=(id,label,cls='',disabled=false)=>'<button data-act="'+id+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const acts=(...buttons)=>'<div class="actions">'+buttons.join('')+'</div>'
let timer
export function toast(text){
 $('#toast').textContent=text;show($('#toast'),true)
 clearTimeout(timer);timer=setTimeout(()=>show($('#toast'),false),3500)
}
function gauges(l){
 return ['energy','hunger','mood'].map((k,i)=>'<span class="gauge"><span>'+['精力','饱腹','心情'][i]+' '+Math.round(l[k])+'</span><i><b style="width:'+l[k]+'%;background:'+(l[k]<20?'#ff8065':['#72ecc6','#ffc878','#9bbfff'][i])+'"></b></i></span>').join('')
}
export function status(l){
 $('#life').innerHTML='<div><strong>¥ '+l.cash.toLocaleString('zh-CN')+'</strong><span>'+fmtTime(l)+'</span></div><div>'+gauges(l)+'</div>'
}
export function jobs(l,g){
 const list=[...catalog.slice(6),...catalog.slice(0,6)].map(c=>{
   const job=project(c.id,l.counts[c.id]||0),chosen=l.current?.id===c.id
   return '<section class="job '+(chosen?'chosen':'')+'"><small>'+job.code+'　/　'+job.team+'</small><h3>'+job.name+'</h3><strong>'+job.client+'</strong><p>'+job.brief+'</p><div><b>最高 ¥'+job.base+'</b>'+button('accept-'+c.id,chosen?'继续 →':'接单 →')+'</div></section>'
 }).join('')
 modal(head('26F    /    DEAL DESK','项目委托')+'<div class="bar">'+title(l)+'　·　累计收入 ¥'+l.earned+'　·　'+Object.values(l.counts).reduce((n,v)=>n+v,0)+' 笔结算</div>'+
 '<div class="jobrow"><span>'+progress(l)+'</span>'+button('career','职业手册 · K')+'</div><p class="muted">前六类取材自公开公告，点接单可查原文。去 12 层见客户、调底稿，在 26 层测算，到 31 层复核，最后去 38 层汇报。换单保留各自进度。</p>'+
 '<div class="jobrow"><div><b>IPO 簿记建档　·　最高 ¥1,800</b><small>'+(g.done?'已结算，可换市场再做一轮':'五阶段长项目　/　'+stages[g.stage-1])+'</small></div>'+button(g.done?'again':'ipo',g.done?'再接一轮':'继续 IPO','primary')+'</div>'+
 '<div class="jobgrid">'+list+'</div>'+acts(button('history','查看已结算项目'),button('close','返回')),'review')
}
export function history(l){
 modal(head('ARCHIVE    /    CAREER','结算记录')+'<p>最近 30 笔　·　累计收入 ¥'+l.earned+'</p>'+l.log.map(a=>'<details><summary>'+a.name+'<em>¥'+a.amount+'</em><small>第 '+a.day+' 天　'+a.points+' 分</small></summary><p>'+a.details+'</p>'+paper(a)+'</details>').join('')+button('jobs','返回委托'))
}
export function brief(job,l){
 modal(head(job.code+'    /    '+job.team,job.name)+precedent(job.id)+routeCard(l)+'<p>'+job.brief+'</p><blockquote>'+job.method+'</blockquote><p class="muted">模拟基础工时 95 分钟，最高 ¥'+job.base+'。初稿测算占 75 分，判断占 25 分，退回后可修订。结算按初稿、定稿与核验表现综合评分。客户和报酬均为教学设定。</p>'+acts(button('jobs','其他项目'),button('nav-'+nextDesk(l),'前往'+['访谈','资料室','工位','质控部','汇报室'][draft(l).stage]+' →','primary')),'review')
}
export function work(job,submit,d){
 modal(head(job.code+'    /    '+job.client,job.name)+precedent(job.id)+'<div class="bar">'+job.brief+'</div>'+
 (d.feedback?'<blockquote>质控退回　'+d.feedback+'</blockquote>':'')+'<div class="evidence">'+job.docs.map(([h,d],i)=>'<div><small>0'+(i+1)+'　'+h+'</small><p>'+d+'</p></div>').join('')+'</div>'+
 '<details><summary>查看测算方法与评分口径</summary><p>'+job.method+' 数值满分 75 分，误差每达到 '+(+job.scale.toFixed(3))+' '+job.unit+' 扣完 75 分，按比例取整。融资不足、保护不足或还本超限额外扣 20 分，最低 0 分。处理意见占 25 分。</p></details>'+
 '<label class="ask" for="answer">'+job.metric+'（'+job.unit+'）</label><input type="number" min="'+job.min+'" max="'+job.max+'" step="'+job.step+'" id="answer" placeholder="'+job.min+' – '+job.max+'　最小步长 '+job.step+'"><div id="whatif" class="bar"></div><h3>提交给项目负责人的意见</h3>'+
 job.options.map((v,i)=>'<label class="pick"><input type="radio" name="advice" value="'+i+'"> '+v+'</label>').join('')+'<div id="warn"></div>'+acts(button('close','稍后处理'),'<button class="primary" id="deliver">保存底稿送质控 →</button>'),'review')
 const answer=$('#answer')
 answer.oninput=()=>{$('#whatif').textContent=answer.validity.valid&&Number.isFinite(answer.valueAsNumber)?job.live(answer.valueAsNumber):'请输入范围内的有效数值。'}
 if(d.revision){
   answer.value=d.x;answer.oninput();all('input[name=advice]')[d.choice].checked=true
 }
 $('#deliver').onclick=()=>{
  const choice=Number($('input[name=advice]:checked')?.value),x=answer.valueAsNumber,res=evaluate(job,x,choice)
  if(!res){$('#warn').textContent='请核对数值范围和步长，并选一条处理意见。';return}
  submit(res,x,choice)

 }
}
function effect(k){
 const a=items[k]
 return a[5]?'永久服饰 · 可在家换装':['精力','饱腹','心情'].map((v,i)=>a[i+2]?v+' +'+a[i+2]:'').filter(Boolean).join('　')
}
export function bag(l,message=''){
 modal(head('POCKET    /    '+title(l),'钱包与背包')+'<div class="receipt"><strong>¥'+l.cash+'</strong><span>'+fmtTime(l)+'</span></div><div class="needs">'+gauges(l)+'</div>'+
 '<p class="okmsg">'+message+'</p>'+Object.entries(l.bag).filter(([,v])=>v>0).map(([k,v])=>'<div class="jobrow"><div>'+items[k][0]+' × '+v+'<small>'+effect(k)+'</small></div>'+button('eat-'+k,['coffee','americano','iced','oolong','tea','water'].includes(k)?'喝一口':'享用')+'</div>').join('')+
 '<p class="muted">身穿'+items[l.suit][0]+'。去咖啡馆、便利店或餐厅采购，回公寓可免费用餐、睡觉或换衣。精力或饱腹过低会走慢，心情低落时无法冲刺。</p>'+
 acts(button('atlas','找店铺'),button('portrait','查看人物'),button('history','项目记录'))+'<h3>收支明细</h3>'+l.ledger.slice(0,12).map(a=>'<div class="line"><span>第 '+a.day+' 天　'+a.label+'</span><b>'+(a.delta>0?'+':'−')+' ¥'+Math.abs(a.delta)+'</b></div>').join('')+'<small>初始安家费 ¥120　·　累计劳动报酬 ¥'+l.earned+'</small>')
}
export function shop(l,id,message=''){
 const closet=id==='closet',profile=id==='portrait',tailor=closet||profile||id==='suits'
 const [name,goods]=profile?['人物与服饰',l.owned]:closet?['我的衣柜',l.owned]:(venues[id]||kiosks[id])
 modal(head('SHANGHAI    /    余额 ¥'+l.cash,name)+'<div class="needs">'+gauges(l)+'</div>'+(tailor?'<div class="tailor"><section id="fitting"><strong></strong><div><span>拖动转身</span><button id="detail"></button></div></section><div><p class="muted">'+(profile?title(l)+'　·　到公寓衣柜换装':'试穿免费，'+(closet?'点换上即可穿出门':'购买后自动换上'))+'</p>':'')+'<p class="okmsg">'+message+'</p>'+
 goods.map(k=>{
   const [v,price]=items[k],owned=l.owned.includes(k)
   return '<div class="jobrow"><div>'+v+'<small>'+effect(k)+'</small></div>'+(tailor?'<button data-preview="'+k+'">试穿</button>':'')+(profile?'':button((closet?'wear-':'buy-')+k,closet?(k===l.suit?'穿着中':'换上'):(owned?'已拥有':'¥ '+price+(price>l.cash?' · 不足':'　购买')),'',closet?k===l.suit:owned||price>l.cash))+'</div>'
 }).join('')+acts((venues[id]?button('talk',record(l).finds.includes(id)?'重读手记':'和店员聊聊'):'')+button('bag',profile?'返回背包':'打开背包'),button('close',profile?'关闭':'继续逛','primary'))+(tailor?'</div></div>':''),tailor?'review':'')
 if(tailor)fitting(l.suit,record(l).rank)
}
export function atlas(room,l){
 const list=(r,ids)=>ids.map(k=>button('nav-'+k,districts[r][k][2])).join('')
 modal(head('LUJIAZUI    /    '+locations[room],'城市地图')+
 '<p class="bar">选择地点即可步行带路，途中按 WASD 取消。到达门口后按 E 进入。</p><canvas id="largeMap" width="1280" height="500"></canvas>'+
 '<div class="dest">'+list('street',Object.keys(districts.street).filter(id=>!id.startsWith('bench')))+'</div><h3>总部大楼</h3>'+[['1F　接待与发行','office',['cfo','desk','book','boss','lift']],['12F　访谈与资料','client',['interview','archive']],['26F　投行业务','hub',['board','break','canteen']],['31F　质量控制','control',['quality','manual']],['38F　汇报与复盘','boardroom',['committee','suite']]].map(([name,area,ids])=>'<div class="jobrow"><span>'+name+'</span><div class="dest">'+list(area,ids)+'</div></div>').join('')+
 (districts[room].chair?'<h3>店内</h3>'+list(room,['chair']):'')+'<h3>家与日常</h3><div class="dest">'+list('home',['bed','closet','sofa','fridge'])+'</div>','review')
}
export function cityMap(node,room,p,z,aim,yaw,large=false){
 const c=node.getContext('2d'),w=node.width,h=node.height
 c.fillStyle='#0f2639';c.fillRect(0,0,w,h)
 const [a,b,f,k]=z.bounds,X=x=>(x-a)/(b-a)*(w-40)+20,Y=y=>(y-f)/(k-f)*(h-42)+21
 function rect(x,y,b,d,color){c.fillStyle=color;c.fillRect(X(x),Y(y),Math.max(2,X(x+b)-X(x)),Math.max(2,Y(y+d)-Y(y)))}
 rect(a,f,b-a,k-f,'#3b6176')
 if(room==='street'){
   for(const r of [-21,14,45])rect(a,r-4,b-a,8,'#284256')
   for(const r of [-42,42])rect(r-4,f,8,93,'#284256')
   rect(-84,54,168,6,'#3c9ba5')
 }
 for(const [x,u,y,v] of z.solids)rect(x,y,u-x,v-y,'#183448')
 const q=districts[room]
 function dot(x,y,r,color){c.beginPath();c.arc(X(x),Y(y),r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 if(q[aim]){
   c.strokeStyle='#78ffe0';c.setLineDash([6,6]);c.lineWidth=2;c.beginPath();c.moveTo(X(p.x),Y(p.z));c.lineTo(X(q[aim][0]),Y(q[aim][1]));c.stroke();c.setLineDash([])
 }
 for(const [id,[x,y,n]] of Object.entries(q)){
   dot(x,y,aim===id?9:5,id===aim?'#5affd1':'#dfba75')
   if(large&&!kiosks[id]&&!/bench|plaza/.test(id)){
    c.font='bold 23px Microsoft YaHei';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#0d2236';c.fillStyle='white'
    c.strokeText(n,X(x),Y(y)-16);c.fillText(n,X(x),Y(y)-16)
   }
 }
 c.save();c.translate(X(p.x),Y(p.z));c.rotate(-yaw);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-14);c.lineTo(-9,10);c.lineTo(0,6);c.lineTo(9,10);c.fill();c.restore()
}
export function marks(room,aim,p,camera){
 const tags=$('#tags')
 let nearest=null,min=2.19
 for(const [id,[x,z,name]] of Object.entries(districts[room])){
   const d=Math.hypot(p.x-x,p.z-z),target=id===aim
   if(d<min){nearest=id;min=d}
   let tag=$('#tag-'+id)
   if(!tag){tag=document.createElement('div');tag.id='tag-'+id;tags.append(tag)}
   const point=new T.Vector3(x,kiosks[id]?1.65:room==='street'?3:2.27,z).project(camera)
   const blocked=room==='office'&&[8,-6].some(k=>(p.z-k)*(z-k)<0)
   if(((kiosks[id]||/bench|plaza/.test(id))&&!target&&d>3.8)||blocked||point.z<0||point.z>1||Math.abs(point.x)>.9||Math.abs(point.y)>.9||d>(target?40:room==='street'?13:6)){
     tag.hidden=true;continue
   }
   tag.hidden=false;tag.className='tag'+(target?' target':'')
   tag.style.left=(1+point.x)*50+'%';tag.style.top=(1-point.y)*50+'%'
   tag.textContent=name+'  '+d.toFixed(1)+'m'
 }
 show($('#near'),!!nearest)
 if(nearest)$('#near').textContent='E　'+districts[room][nearest][2]
 return nearest
}

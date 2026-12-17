import {modal,head} from './hud.js'
import {record,progress,draft,nextDesk,lesson,stages4,ranks,perks,goals,clues} from '../model/practice.js'
import {project} from '../model/career.js'
import {levelsHQ,officeFor,districts} from '../model/places.js'
import {sources} from '../model/transactions.js'
export function precedent(id){
 const src=Object.hasOwn(sources,id)&&sources[id]
 if(!src)return ''
 return '<div class="precedent"><b>公告原型　·　'+src[0]+'</b>　'+src[1]+' <a href="'+src[2]+'" target="_blank" rel="noopener noreferrer">查原文 ↗</a><br><small>以下为独立模拟交易。客户、数量与费用按本单材料核算。离线可完成全部环节。</small></div>'
}
const btn=(action,text,main=false)=>'<button data-act="'+action+'"'+(main?' class="primary"':'')+'>'+text+'</button>'
const bar=body=>'<div class="actions">'+body+'</div>'
export function elevator(room){
 modal(head('LUJIAZUI   /   LIFT','选择楼层')+Object.entries(levelsHQ).reverse().map(([id,name])=>'<button class="file" data-act="lift-'+id+'" '+(room===id?'disabled':'')+'>'+name+'<small>'+(room===id?'所在楼层':'前往 ↗')+'</small></button>').join('')+bar(btn('close','返回')))
}
export function routeCard(l){
 const d=draft(l),goal=nextDesk(l),j=project(l.current.id,l.current.n)
 const where=levelsHQ[officeFor(goal)].split('　')[0]+' · '+districts[officeFor(goal)][goal][2]
 return '<div class="path4">'+stages4.map((x,i)=>'<span class="'+(i===d.stage?'on':i<d.stage?'past':'')+'">'+(i<d.stage?'✓ ':'0'+(i+1)+' ')+x+'</span>').join('')+'</div>'+
 '<div class="bar">'+j.client+'　/　'+j.name+'　·　下一站 '+where+'</div>'+
 (d.feedback?'<blockquote>'+d.feedback+'</blockquote>':'')+
 (d.stage>=3?'<p>工作底稿 V'+(d.revision+1)+'　·　'+j.metric+' '+d.x+j.unit+'　'+j.options[d.choice]+'</p>':'')
}
export function visit(l,message=''){
 const d=draft(l),j=project(l.current.id,d.n),goal=nextDesk(l),q=lesson(j,d.stage===3)
 const heading=head(j.code+'    /    '+j.client,stages4[d.stage]),button=btn('phase','确认任务范围并立项 →',true)
 const evidence='<div class="evidence">'+j.docs.map(([h,doc])=>'<div><small>'+h+'</small><p>'+doc+'</p></div>').join('')+'</div>'
 let body=''
 if(d.stage===0)body='<p><b>林经理</b>　“'+j.brief+'”</p><blockquote>本次交付　'+j.metric+'（'+j.unit+'）及一项处理建议。<br>已取得模拟委托授权并完成利益冲突初筛。资料仅限项目组使用。</blockquote><p>访谈纪要只是起点。下一步去同层资料室核实客户说法。</p>'+bar(button)
 if(d.stage===1||d.stage===3)body=(d.stage===3?'<details><summary>展开复核所依据的三份材料</summary>'+evidence+'</details>':'<p>'+j.brief+'</p>')+'<h3>'+(d.stage===1?'档案员':'周老师')+'　·　'+q.ask+'</h3>'+q.options.map((txt,i)=>'<button class="file" data-act="phase-'+i+'">'+txt+'</button>').join('')+(message?'<blockquote>请重新核对　'+message+' 本次误选扣 5 分。</blockquote>':'')
 if(d.stage===4)body='<p>秦总已收到质控意见，请确认以下内部汇报摘要。正式交易还需要按业务类型履行后续程序。</p>'+evidence+'<p><b>计算过程</b>　'+j.explain+'</p><blockquote>'+j.reason+'</blockquote>'+bar(btn('phase','提交汇报并归档结算 →',true))
 modal(heading+routeCard(l)+body,'review')
}
export function onward(l,why=''){
 const k=nextDesk(l)
 modal(head('WORKING PAPERS','项目进展')+routeCard(l)+(why?'<p>'+why+'</p>':'')+bar(btn('jobs','切换委托')+btn('nav-'+k,'带我去下一站 →',true)),'review')
}
export function receipt(l,j,r){
 modal(head(j.code+'    /    '+j.client,j.name+' · '+r.grade+' 级')+
 '<div class="receipt"><strong>+ ¥'+r.amount+'</strong><span>'+r.points+' 分　·　职业经验 +'+r.gain+'</span></div>'+
 (r.promotion?'<h3 class="promotion">晋升　'+r.promotion+'</h3>':'')+
 '<p>'+progress(l)+'</p><blockquote>'+r.details+'</blockquote><h3>收进手册　·　'+lesson(j,true).topic+'</h3><p>'+lesson(j,true).note+'</p>'+
 '<details><summary>评分与报酬</summary><p>定稿通过后取得 60 分，加初稿分数的 40%，合计四舍五入。每次核验误选或初稿退回扣 5 分，最多扣 30 分。报酬按上限 × [12% + 88% × (得分 ÷ 100)²] 四舍五入。</p></details>'+
 bar(btn('career','职业手册')+btn('bag','钱包')+btn('jobs','下一份委托',true)),'review')
}
export function paper(a){
 if(!a.file)return ''
 const f=a.file
 return precedent(f.id)+'<h3>'+f.topic+'</h3><div class="evidence">'+f.docs.map(([name,line])=>'<div><small>'+name+'</small><p>'+line+'</p></div>').join('')+'</div><p>'+f.method+'</p>'+
 f.versions.map((v,i)=>'<blockquote><b>V'+(i+1)+'　'+f.metric+' '+v.x+f.unit+'　·　'+(v.feedback?'质控退回':'定稿')+'</b><p>'+v.choice+'</p>'+(v.feedback?'<p>'+v.feedback+'</p>':'')+'</blockquote>').join('')+
 '<p><b>复核问答</b>　'+f.question+'　'+f.answer+'</p><p><b>定稿测算</b>　'+f.explain+'</p>'
}
export function passport(l){
 const r=record(l)
 modal(head('FIELD NOTES    /    '+r.xp+' XP','职业手册 · '+ranks[r.rank])+'<div class="bar">'+progress(l)+'</div><p>结算分数四舍五入后计入经验。同类业务首次达到 80 分记为达标一类，重复做可继续积累经验。原有职级保留。</p>'+
 ranks.map((t,i)=>'<div class="jobrow"><div><b>'+t+'</b>　'+perks[i]+'<small>'+goals[i][0]+' 经验　·　'+goals[i][1]+' 类业务达标</small></div><strong>'+(i===r.rank?'当前':i<r.rank?'已获':'待解锁')+'</strong></div>').join('')+
 '<h3>业务知识卡　·　'+Object.keys(r.cards).length+'</h3>'+(Object.keys(r.cards).length?Object.entries(r.cards).map(([k,v])=>'<details><summary>'+k+'</summary><p>'+v+'</p></details>').join(''):'<p>完成项目后会自动收录。</p>')+
 '<h3>银杏花园　'+(r.garden?.days||0)+' / 3 天</h3><p>在三个不同的游戏日浇花，将花箱带回家。</p>'+btn('nav-garden','前往银杏花园')+
 '<h3>街区手记　'+r.finds.length+' / 5</h3><p>在五家店的柜台和店员聊一聊，集齐后可获得江雾蓝西装。</p>'+r.finds.map(id=>'<details><summary>'+clues[id][0]+'</summary><p>'+clues[id][1]+'</p></details>').join('')+
 bar(btn('history','结算记录')+btn('jobs','找项目')+btn('atlas','去逛街')),'review')
}
export function shopTalk(l,id){
 const r=record(l),[topic,text,hint]=clues[id],order=Object.keys(clues),left=[...order,...order].slice(order.indexOf(id)+1).find(k=>!r.finds.includes(k))
 modal(head('CITY NOTES    /    '+r.finds.length+' · 5',topic)+'<p>'+text+'</p><blockquote>'+(left?(left===order[order.indexOf(id)+1]?hint:'还有别的店铺值得看看。'):'手记集齐，江雾蓝西装已送至公寓衣柜。'+r.cards['街区手记 · 现金与履约'])+'</blockquote>'+bar(btn('career','职业手册')+(left?btn('nav-'+left,'去'+districts.street[left][2],true):btn('portrait','看看新西装',true))))
}

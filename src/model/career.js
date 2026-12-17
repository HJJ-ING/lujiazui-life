// 项目取材于通用业务环节。公司、条款、奖励、客户偏好均为虚构。
import {extraProjects,caseJob} from './transactions.js'
export const catalog=[
 ['ma','并购估值','并购顾问','并购组',880,'股权报价','万元','息税折旧摊销前利润 EBITDA × 可比倍数，再减有息债务、加可用现金。只计入已经核实的协同价值。'],
 ['bond','公司债询价','债务融资','债券组',620,'票面利率','%', '按票面平价发行，选择能覆盖发行规模的最低利率。出价不低于投资者的最低要求时，该笔意向才有效。'],
 ['abs','应收款 ABS','结构融资','结构组',790,'次级比例','%','在本期静态模型里，先用可用利差吸收净损失，再用次级承担。客户希望保护优先档，同时尽可能多发优先档。'],
 ['equity','增发融资','股权融资','资本组',580,'新发股数','万股','在不突破股本限制的前提下，用最少新股筹足指定净额。股数按整数万股向上取整。'],
 ['audit','盈利质量调查','财务尽调','财务组',510,'可持续利润','万元','从账面净利润中扣掉一次性税后收益，加回经核验的一次性税后损失。日常经营费用不能加回。'],
 ['credit','偿债压力测试','信用分析','信用组',680,'还本上限','万元','按压力后的现金流测算偿债覆盖倍数。用可供偿债现金除以最低覆盖要求，再扣除当期利息。本金只取整万元。']
].map(([id,name,team,site,base,metric,unit,method])=>({id,name,team,site,base,metric,unit,method})).concat(extraProjects)
const clients=[
 ['嘉禾冷链','东桥物流','岩湾港机','晟达仓储','瑞枫医药','申浦工业'],
 ['林岸新材','蓝帆装备','河畔水务','宁禾制造','云栖材料','远浦电气'],
 ['海沐供应链','知行商贸','澄光租赁','琉璃家居','汇锦物流','泽江汽配'],
 ['千帆光学','浦汀智控','岚芯检测','海庭电机','麦穗食品','津桥云网'],
 ['衡丰零售','虹桥影业','长青文旅','明汐传媒','临江食品','松石医药'],
 ['云亭置业','西岸环保','河光储运','融星电力','江临机电','归舟文旅']
]
const rnd=(n,k=1)=>Math.floor(((n+1)*37*k+(n+3)*19+k*7)%17)
const f=v=>+v.toFixed(4)
export function project(id,n=0){
  const i=catalog.findIndex(c=>c.id===id),meta=catalog[i],r=k=>rnd(n,k+i+1)
  if(extraProjects.includes(meta))return caseJob(meta,n)
  const client=clients[i][n%6],code=id.toUpperCase()+'-'+String(n+1).padStart(3,'0')
  const make=(brief,docs,answer,min,max,step,scale,explain,live,options,correct,reason)=>({
    ...meta,client,code,n,brief,docs,answer:f(answer),min,max,step,scale,explain,live,
    options:options.map((_,j)=>options[(j+n+i)%options.length]),correct:(correct+3-(n+i)%3)%3,reason})
  // Even numbered orders have a second set of terms. Revisit the documents before applying the formula.
  if(n%2&&id==='ma'){
    const e=480+r(1)*35,m=6+r(2)%5,d=750+r(3)*65,c=210+r(4)*23,restricted=60+r(5)*8,v=e*m-d+c-restricted
    return make('项目进入交割复核。客户只为可自由支配的现金付款，算出收购全部股权的价格。',
      [['财务报表','正常化 EBITDA '+e+' 万元，货币资金 '+c+' 万元。'],['交易比较','采用企业价值 / EBITDA '+m+' 倍。有息债务 '+d+' 万元。'],['银行函证','上述货币资金中有 '+restricted+' 万元为冻结保证金。交割协议约定该项不计价。']],
      v,0,13000,1,v*.24,e+' × '+m+' − '+d+' + ('+c+' − '+restricted+') = '+v+' 万元',
      x=>'按本次现金定义，隐含企业价值 '+(x+d-c+restricted)+' 万元',
      ['按银行函证剔除受限保证金','把所有账面货币资金加回','全部货币资金归零'],0,'交割协议已排除冻结保证金。仅把剩余可动用的现金加回股权价值。')
  }
  if(n%2&&id==='bond'){
    const b=215+r(1)*5,a=2+r(2)%3,h=1+r(3)%4,t=2+r(4)%3,need=a+t,bp=b+35
    return make('为 '+need+' 亿元三年期公司债选择最低足额覆盖票面。定价前收到撤单，只计算仍有效的认购意向。',
      [['甲机构','最低票面 '+(b/100).toFixed(2)+'%，确认 '+a+' 亿元。'],['乙机构','原拟按 '+((b+10)/100).toFixed(2)+'% 买入 '+h+' 亿元，定价前已书面撤回。'],['丙机构','最低票面 '+(bp/100).toFixed(2)+'%，确认 '+t+' 亿元。']],
      bp/100,1.8,4.5,.01,.45,'乙已撤回。甲、丙合计 '+need+' 亿元，最低可行票面 '+(bp/100).toFixed(2)+'%。',
      x=>'有效意向 '+((Math.round(x*100)>=b?a:0)+(Math.round(x*100)>=bp?t:0))+' / '+need+' 亿元　年息 '+f(need*x*100)+' 万元',
      ['仍按乙原意向计入','从簿中移除乙，向甲丙确认缴款','只要加息乙就一定回来'],1,'存档撤单确认，覆盖量只能来自当前仍有效的订单。')
  }
  if(n%2&&id==='abs'){
    const l=6+r(2)*.5,spread=1+r(3)%5*.25,buf=1+(n%3)*.5,v=l+buf
    return make('年末集中兑付。客户要为当期净损失保留保护，再按约定加一层缓冲。请测算最低次级比例。',
      [['资产池','已扣除预计回收后，兑付日压力净损失率 '+l+'%。'],['归集日历','预计利差 '+spread+'% 要在兑付日后两个月才回款，无过桥资金。'],['保护要求','必须在兑付日额外留足 '+buf+' 个百分点缓冲。均以初始本金为基准。']],
      v,0,22,.05,5,l+' − 0 + '+buf+' = '+v+'%',
      x=>'兑付日扣除损失后还剩 '+f(x-l)+' 个百分点保护',
      ['先扣全部预计利差','把预计回收再扣一次','当日保护不计入延期的利差'],2,'归集晚于兑付，利差不能提前填补当天的缺口。')
  }
  if(n%2&&id==='equity'){
    const p=10+r(1),target=12000+r(2)*500,cost=110+r(3)*15,fee=1+r(4)%3,v=Math.ceil(100*(target+cost)/(p*(100-fee)))
    return make('客户拟增发募集净资金 '+target+' 万元。按整万股发行，同时考虑固定和浮动两笔费用，测算最低股数。',
      [['发行价','确定每股 '+p+' 元，假设足额发行。'],['费用清单','固定费用 '+cost+' 万元。'],['承销协议','另收毛募资额的 '+fee+'% 作为承销费。发行上限为 3,000 万股。']],
      v,1,3000,1,v*.32,'('+target+' + '+cost+') ÷ ['+p+' × '+(100-fee)+'%] 向上取整为 '+v+' 万股',
      x=>'净募资 '+f(x*p*(100-fee)/100-cost)+' 万元　承销费 '+f(x*p*fee/100)+' 万元',
      ['按毛额计算比例费，再扣固定费用','只计固定费用','按扣费后净额计算比例费'],0,'承销费的计费基础是毛额。每发行一股，实际留下的金额要先乘以扣费后的比例。')
  }
  if(n%2&&id==='audit'){
    const p=1500+r(1)*95,a=310+r(2)*26,b=65+r(3)*9,v=p-a
    return make('卖方建议把维修费从成本里剔除。结合底稿还原可持续利润，金额均为税后。',
      [['利润表','账面净利润 '+p+' 万元，含下述损益。'],['处置合同','出售闲置办公楼产生一次性收益 '+a+' 万元。'],['采购记录','本年设备保养费 '+b+' 万元，连续五年都有同类支出，明年也需要。']],
      v,0,4000,1,v*.28,p+' − '+a+' = '+v+' 万元',
      x=>'与报表净利润差额 '+(x-p)+' 万元',
      ['按卖方建议加回保养费','剔除处置收益，保留设备保养费','保留处置收益并加回保养费'],1,'历史付款与预算均指向经常性维护支出，不能因为卖方建议就把它加回。')
  }
  if(n%2&&id==='credit'){
    const c=3400+r(1)*175,hold=470+r(2)*35,risk=120+r(3)%4*10,int=220+r(4)*28,v=Math.floor((c-hold)*100/risk-int)
    return make('借款人在本季度到期日以前必须完成还款。重新核定可承受的最大本金偿还额，向下取整。',
      [['现金预算','原可偿债资金 '+c+' 万元，未支付利息，包含下述货款。'],['客户通知','其中 '+hold+' 万元货款推迟至还款日之后才到账。没有备用额度。'],['贷款约定','当期利息 '+int+' 万元，最低覆盖倍数 '+risk/100+' 倍，考核日为到期日。']],
      v,0,6000,1,v*.3,'('+c+' − '+hold+') ÷ '+risk/100+' − '+int+' 向下取整为 '+v+' 万元',
      x=>'到期日覆盖 '+((c-hold)/(x+int)).toFixed(4)+' 倍　计划本息 '+(x+int)+' 万元',
      ['年底前到账即可计入','把延期货款视为已收现','剔除晚到货款，按到期日复核'],2,'本次覆盖倍数要在还款日达标，晚到的货款不能用于当期偿债。')
  }
  if(id==='ma'){
    const e=480+r(1)*35,m=6+r(2)%5,d=750+r(3)*65,c=130+r(4)*23,s=45+r(5)*13,v=e*m-d+c
    return make('买方拟收购全部股权。请按独立经营价值给出第一轮股权报价，尚未验证的协同先不计价。',
      [['财报','正常化年度 EBITDA 为 '+e+' 万元。'],['可比交易','同口径企业价值 / EBITDA 为 '+m+' 倍。'],['交割清单','有息债务 '+d+' 万元，可用现金 '+c+' 万元。管理层另外声称有 '+s+' 万元潜在协同，尚无合同支持。']],
      v,0,13000,1,v*.24,e+' × '+m+' − '+d+' + '+c+' = '+v+' 万元',
      x=>'对应企业价值 '+(x+d-c)+' 万元，隐含倍数 '+((x+d-c)/e).toFixed(2)+' 倍',
      ['并入全部预计协同','核对净债务，协同另设兑现条件','把企业价值直接当作股权价'],1,'股权买方还要考虑目标公司欠下的净债务。尚无证据的协同不宜全额预付。')
  }
  if(id==='bond'){
    const b=230+r(1)*5,a=2+r(2)%3,h=2+r(3)%3,t=1+r(4)%3,need=a+h+(n%4?t:0),bp=b+(n%4?30:15)
    return make('客户要发行 '+need+' 亿元三年期固定利率债券。按面值发行，控制利息成本，同时满足全额认购。按单利支付年息。',
      [['机构甲','最低票面 '+(b/100).toFixed(2)+'%，意向 '+a+' 亿元。'],['机构乙','最低票面 '+((b+15)/100).toFixed(2)+'%，意向 '+h+' 亿元。'],['机构丙','最低票面 '+((b+30)/100).toFixed(2)+'%，意向 '+t+' 亿元。三家需求互相独立。']],
      bp/100,1.8,4.5,.01,.45,'前 '+(n%4?'三':'两')+' 家累计覆盖 '+need+' 亿元，最低可行票面 '+(bp/100).toFixed(2)+'%。',
      x=>'有效意向 '+[a,h,t].reduce((v,q,j)=>v+(Math.round(x*100)>=b+15*j?q:0),0)+' / '+need+' 亿元　年息 '+f(need*x*100)+' 万元',
      ['把意向当成已缴款','利率越低越好，不用管需求','核对订单有效性和缴款安排'],2,'定价要同时考虑覆盖情况和年息，初步意向仍有无法兑现的风险。')
  }
  if(id==='abs'){
    const pool=(4+r(1)%7)*10000,l=6+r(2)*.5,spread=1+r(3)%5*.25,buf=1+(n%3)*.5,v=l-spread+buf
    return make('把 '+pool+' 万元应收款分成优先和次级。给压力净损失留出保护，并按客户要求再保留缓冲。只考虑本金保护。',
      [['资产池','压力净损失率 '+l+'%，已经扣掉回收。'],['现金流','本期实际可用于吸收损失的利差为资产池的 '+spread+'%。'],['风险偏好','抵扣利差后，需在损失率之上额外留 '+buf+' 个百分点缓冲。所有比例以初始本金为分母。']],
      v,0,22,.05,5,l+' − '+spread+' + '+buf+' = '+v+'%',
      x=>'优先本金 '+f(pool*(1-x/100))+' 万元　压力后剩余保护 '+f(x+spread-l)+' 个百分点',
      ['再扣一次回收','复核利差是否能及时归集','次级能消除全部信用风险'],1,'利差的可用时间和金额都会影响保护效果。本次没有模拟逐月现金流和触发条款。')
  }
  if(id==='equity'){
    const p=8+r(1),target=12000+r(2)*500,cost=100+r(3)*20,old=26000+r(4)*500,v=Math.ceil((target+cost)/p)
    return make('为扩产募集净资金 '+target+' 万元。股东希望尽量少稀释，计算最低足额发行数量。假设发行全部完成。',
      [['询价纪要','确定发行价格为每股 '+p+' 元。'],['费用清单','本轮固定费用 '+cost+' 万元，无比例费用。'],['股本台账','原股本 '+old+' 万股，本轮客户授权上限为 3,000 万股，新股按整万股发行。']],
      v,1,3000,1,v*.32,'('+target+' + '+cost+') ÷ '+p+' 向上取整为 '+v+' 万股',
      x=>'净募资 '+(x*p-cost)+' 万元　新增股占发行后 '+(x/(old+x)*100).toFixed(2)+'%',
      ['股数向下取整以减少稀释','只比较毛募资额','核对净额与发行后股本'],2,'净额要扣费用。向下取整可能留下资金缺口。')
  }
  if(id==='audit'){
    const p=1500+r(1)*95,a=310+r(2)*26,b=65+r(3)*9,c=85+r(4)*6,v=p-a+b
    return make('投委会需要一个可持续利润估计。核对三份底稿，用约定口径还原持续经营水平。所有金额均为税后。',
      [['利润表','净利润 '+p+' 万元，已包含下述全部项目。'],['合同与凭证','一次性处置仓库收益 '+a+' 万元，另有一次性搬迁损失 '+b+' 万元，均已核实。'],['薪酬表','销售人员每年都有的奖金 '+c+' 万元，管理层提出也要加回。']],
      v,0,4000,1,v*.28,p+' − '+a+' + '+b+' = '+v+' 万元',
      x=>'与报表净利润差额 '+(x-p)+' 万元',
      ['保留常规奖金费用，单独列调整表','将全部奖金加回','只调整损失，不扣处置收益'],0,'常规奖金需要持续支付。调整口径要对一次性损益作对称处理，保留报表原数。')
  }
  const c=3400+r(1)*175,l=10+r(2)%5*5,risk=120+r(3)%4*10,int=220+r(4)*28,v=Math.floor(c*(100-l)/risk-int)
  return make('客户准备重新安排今年的债务到期额。请在压力情景下给出可以承受的最大本金偿还额，不能低于客户设定的最低覆盖倍数。',
    [['现金预算','基准可用于还本付息的资金 '+c+' 万元，尚未支付本期利息。'],['压力假设','订单回款放慢，资金减少 '+l+'%。'],['约束条件','利息 '+int+' 万元，最低覆盖倍数 '+risk/100+' 倍。覆盖倍数 = 压力现金 ÷（本金 + 利息）。']],
    v,0,6000,1,v*.3,c+' × '+(100-l)+'% ÷ '+risk/100+' − '+int+' 向下取整为 '+v+' 万元',
    x=>'压力覆盖 '+(c*(1-l/100)/(x+int)).toFixed(4)+' 倍　计划本息 '+(x+int)+' 万元',
    ['仅看利润不看现金','核对回款时间和债务到期日','把利息从分母剔除'],1,'全年总量达标仍可能有月度缺口，需要连同到期日复核。')
}
export const tier=pts=>pts>=90?'S':pts>=80?'A':pts>=70?'B':pts>=60?'C':'D'
export const pay=(base,pts)=>Math.round(base*(.12+.88*Math.pow(pts/100,2)))
export function evaluate(job,x,choice){
  if(!Number.isFinite(x)||x<job.min||x>job.max||Math.abs(x/job.step-Math.round(x/job.step))>.00001||![0,1,2].includes(choice))return null
  const gap=Math.abs(x-job.answer),breach=['bond','equity','abs'].includes(job.id)?x<job.answer:job.id==='credit'&&x>job.answer
  const calc=Math.max(0,Math.round(75*(1-gap/job.scale))-(breach?20:0))
  const judgment=choice===job.correct?25:0,points=calc+judgment
  return {points,calc,judgment,breach,pay:pay(job.base,points),grade:tier(points)}
}
export const items={
 citrus:['崇明蜜橘',7,3,11,8],fruitcup:['时令鲜果杯',13,5,23,10],oolong:['冷泡乌龙茶',6,16,2,3],iced:['冰镇橘子汽水',5,9,5,7],
 coffee:['桂花拿铁',32,28,3,6],americano:['冰美式',22,23,0,2],cake:['栗子蛋糕',29,3,18,10],
 bun:['鲜肉生煎',18,4,35,5],noodle:['葱油拌面',28,6,52,5],rice:['本帮红烧肉套餐',58,10,82,14],
 water:['柠檬苏打水',8,8,3,3],bread:['蝴蝶酥',15,3,24,6],salad:['鸡肉三明治',20,5,38,4],
 tea:['茉莉鲜奶茶',23,14,9,11],soup:['小笼包',26,6,47,7],
 wine:['晋升纪念 · 勃艮第西装',0,0,0,0,0x70273b],river:['街区限定 · 江雾蓝西装',0,0,0,0,0x5785a1],
 navy:['午夜蓝西服',0,0,0,0,0x1f344e],gray:['银灰细纹西服',520,0,0,8,0x68758a],cream:['米白亚麻西服',800,0,0,10,0xd8c4a1],pine:['松石绿礼服',1280,0,0,14,0x13514b]
}
export const venues={
 cafe:['梧桐咖啡',['coffee','americano','cake']],food:['弄堂本帮菜',['bun','noodle','rice']],shop:['日夜便利',['water','bread','salad']],
 suits:['江畔裁缝',['navy','gray','cream','pine']],snack:['南市点心',['tea','soup','bun']]
}
export const kiosks={fruit:['时令鲜果摊',['citrus','fruitcup']],vend:['自助售货机',['iced','oolong','water']]}
export function createLife(){
 return {day:1,time:510,cash:120,earned:0,energy:86,hunger:78,mood:75,bag:{},owned:['navy'],suit:'navy',ledger:[],counts:{},current:null,log:[],ipoPaid:false,minutes:0}
}
export function advance(l,minutes){
  l.time+=minutes
  if(l.time>=1440){l.day+=Math.floor(l.time/1440);l.time%=1440}
  for(const [k,d] of [['energy',.049],['hunger',.078],['mood',.018]])l[k]=Math.max(0,l[k]-d*minutes)
}
export function bed(l){
  advance(l,l.time<420?480-l.time:1920-l.time)
  l.energy=100;l.hunger=Math.max(38,l.hunger);l.mood=Math.min(100,l.mood+32)
}
export function entry(l,label,delta){
 l.cash+=delta
 if(delta>0)l.earned+=delta
 l.ledger.unshift({label,delta,day:l.day});l.ledger.length=Math.min(l.ledger.length,50)
}
export const meals={
 daily:['今日双拼饭',18,63,10,6],
 soup:['小馄饨配青菜',12,46,5,4],
 special:['葱油鸡腿饭配例汤',25,79,15,9]
}
export function dine(l,key){
 const m=meals[key]
 if(!Array.isArray(m)||m[1]>l.cash)return false
 entry(l,'员工食堂 · '+m[0],-m[1])
 advance(l,25)
 l.hunger=Math.min(100,l.hunger+m[2]);l.energy=Math.min(100,l.energy+m[3]);l.mood=Math.min(100,l.mood+m[4])
 return true
}
export function buy(l,site,key){
  const item=items[key]
  if(!item||!(venues[site]||kiosks[site])?.[1].includes(key)||l.cash<item[1]||l.owned.includes(key))return false
  entry(l,item[0],-item[1])
  if(item[5]){l.owned.push(key);l.suit=key;l.mood=Math.min(100,l.mood+item[4])}
  else l.bag[key]=(l.bag[key]||0)+1
  return true
}
export function use(l,key){
  if(!(l.bag[key]>0)||!items[key]||items[key][5])return false
  l.bag[key]--
  ;['energy','hunger','mood'].forEach((k,i)=>l[k]=Math.min(100,l[k]+items[key][i+2]))
  return true
}
export function award(l,id,name,amount,points,details,duration=95){
 if(id==='ipo'){if(l.ipoPaid)return false;l.ipoPaid=true}
 else if(!l.current||l.current.id!==id||l.current.n!==(l.counts[id]||0))return false
 else l.current=null
 l.counts[id]=(l.counts[id]||0)+1
 entry(l,name,amount)
 l.log.unshift({name,points,amount,day:l.day,details});l.log.length=Math.min(l.log.length,30)
 advance(l,id==='ipo'?175:duration)
 l.energy=Math.max(0,l.energy-12);l.hunger=Math.max(0,l.hunger-10);l.mood=Math.min(100,l.mood+(points>=80?7:-3))
 return true
}

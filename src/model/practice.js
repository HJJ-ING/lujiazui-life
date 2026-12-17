import {project,evaluate,pay,tier,advance,award} from './career.js'

// Each assignment has a source check, an analyst's locked draft and an independent review.
import {extraChecks} from './transactions.js'
const files={
 ma:[
  ['卖方发来一张含协同的报价截图。财务总监说协同一定能兑现。','索取交割债务清单、银行余额证明和已签订单','仅用卖方报价单的合计数','净债务影响股东拿到的金额。协同要另找依据，截图本身不能证明可兑现。','客户问，为什么不能直接用企业价值付给股东？','收购后还需承担净债务，报价应从企业价值过渡到股权价值','可比倍数一定已经扣除了目标公司的负债','企业价值 → 股权价值','用同一时点的有息债务和可动用现金调整，协同另列。'],
  ['卖方表示银行账户余额全部算现金。交割协议有现金定义。','要求逐户银行回函，核对受限条款','核对总账的货币资金合计即可','现金存在和可以支取是两件事。先把冻结保证金单列。','若保证金在交割前解冻，如何更新？','取得解冻证明，按协议时点重新计算','只看原函证，永远不能更新','受限资金','按交易约定和截止日判断能否支配，保留变动记录。']],
 bond:[
  ['客户只发了认购合计。不同机构有各自的票面底线。','索取带最低利率和认购量的分户意向簿','直接用各家认购量加总','每档利率对应不同的有效需求。保留原始时间和条件。','销售同事说已经足额，可以把意向写成实缴吗？','保留意向口径，另行跟踪确认和缴款','足额意味着资金已到账','询价覆盖','先按最低利率排序，逐档加总有效意向。意向仍可能变化。'],
  ['原始簿上有三家。销售提示收到撤回函。','核对撤回机构、时间和最新有效订单','沿用昨天留存的完整簿','定价应基于截止时仍有效的需求。原簿和变更都要留痕。','撤单后若没有一档能覆盖，应如何上报？','披露缺口，请负责人重新评估规模或发行安排','假设撤单必会恢复并报足额','撤单与留痕','把撤单后的需求与原簿分版保存，避免重复计入。']],
 abs:[
  ['资产方只提供了年度利差率，本期要保护优先本金。','核对净损失口径、归集日历和本期可用利差','把年化利差率整笔当成本期现金','本期可用金额、计量期间和分母必须匹配。','净损失已经扣了回收，还能再减回收吗？','不能，重复抵扣会低估保护需求','可以，回款越多越保守','信用增级','次级先承受约定损失，保护水平仍受回款、费用和条款限制。'],
  ['预计利差存在，但到账和兑付可能跨月。','调取归集日历、兑付安排和备用额度确认','只确认全年利差总额','年度盈利不保证兑付日有钱，先核对时间。','两个月后的利差能否直接作为今天的保护？','无过桥资金时不计，单列后续回收','折现后就视同今日现金','期限错配','现金何时能用和能收多少需要分开判断。']],
 equity:[
  ['客户说要筹足净额，发行规模受授权上限约束。','核对发行价格、固定费用及股东授权','只拿毛募资目标除以股价','净额等于到账毛额扣除相关费用，且股数受限。','按最小单位取整时为什么还要回代？','验证净额足够且没有突破授权上限','因为向下取整总能满足净额','股本稀释','新增占比以发行后总股本为分母。净额不足时要重新讨论方案。'],
  ['合同附件另有一项按比例收取的承销费。','调取承销协议，复核计费基数和固定费用','只沿用上次发行的固定费','计费基数会改变每股实际可用资金。','若最低足额股数超过股东授权，怎么办？','上报缺口，重新讨论授权或融资安排','在底稿上自行提高授权上限','发行费用','若按毛额计费，每股净贡献为发行价乘以一减费率。']],
 audit:[
  ['管理层把处置收益和员工奖金一起列为调整项。','取处置合同、搬迁凭证及历年薪酬台账','按管理层调整表逐笔加回','判断能否持续发生，且一次性收益和损失要对称处理。','正常化利润可以替代已披露的净利润吗？','保留报表原数，单列调整桥和凭证','直接覆盖公司利润表','盈利质量','从会计利润到持续经营估计，每笔调整都需要说明依据。'],
  ['卖方说设备保养费只发生一次。','核对历年采购明细及明年维护预算','仅向当期负责人确认一次','多年反复支出通常服务于持续经营。','如果保养费每年金额不同，能全额加回吗？','不能仅因金额变化就判断为一次性','只要金额不同就能加回','经常性费用','费用波动与是否持续发生是两件事。']],
 credit:[
  ['客户希望用利润表支持还款计划。','调取到期表、现金预算与最低覆盖条款','只收取最新净利润','覆盖考察的是同一期间能用来还本付息的现金。','覆盖倍数分母需要包含什么？','本期需偿还的本金和利息','只含本金，利息忽略','偿债覆盖','可用现金除以当期本息。结果达标后还要核对现金时点。'],
  ['大客户要求延后付款，借款人说本年还会到账。','核对延期通知、还款日和备用授信','仅核对年末余额预算','期间之内也可能出现流动性缺口。','还款日前没有现金，但全年达标，该怎么办？','列明当日缺口，核实可用备用资金或协商展期','只报告全年达标，不列时点缺口','还款日现金','把逐日回款和还款排在同一时间线上，再判断资金能否覆盖。']]
}
export const ranks=['实习分析师','分析师','高级分析师','项目经理','业务总监']
export const perks=['入职手册','公寓绿植与纪念牌','专属酒红西服','38 层项目办公室使用权','滨江金色领针']
export const goals=[[0,0],[80,1],[250,2],[540,3],[1000,5]]
export function record(l){
 if(!l.practice){
  const rank=[600,2200,5500,12000].filter(n=>l.earned>=n).length
  l.practice={rank,xp:goals[rank][0],passed:[],cards:{},drafts:{},finds:[],garden:{watered:0,days:0}}
  if(rank>=2&&!l.owned.includes('wine'))l.owned.push('wine')
 }
 return l.practice
}
export function progress(l){
 const r=record(l),goal=goals[r.rank+1]
 return goal?'升至'+ranks[r.rank+1]+'　经验 '+r.xp+' / '+goal[0]+'　达标业务 '+r.passed.length+' / '+goal[1]+' 类':'已达最高职级　·　经验 '+r.xp
}
Object.assign(files,extraChecks)
export function lesson(job,review=false){
 const line=files[job.id][job.n%2],i=review?4:0,swap=(job.n+Object.keys(files).indexOf(job.id)+(review?1:0))%2
 const options=[line[i+1],line[i+2]]
 if(swap)options.reverse()
 return {ask:line[i],options,right:swap,why:review?line[8]:line[3],topic:line[7],note:line[8]}
}
export function draft(l){
 if(!l.current)return null
 const {id,n}=l.current,drafts=record(l).drafts
 if(!drafts[id]||drafts[id].n!==n)drafts[id]={n,stage:0,errors:0,revision:0}
 return drafts[id]
}
export const stages4=['客户访谈','核对底稿','测算与建议','质量复核','汇报归档']
export function nextDesk(l){
 return ['interview','archive',l.current?.id,'quality','committee'][draft(l)?.stage??0]
}
export function train(l,id,points,card){
 const r=record(l),before=r.rank
 const gain=Math.round(points)
 r.xp+=gain
 if(points>=80&&!r.passed.includes(id))r.passed.push(id)
 if(card)r.cards[card.topic]=card.note
 while(goals[r.rank+1]&&r.xp>=goals[r.rank+1][0]&&r.passed.length>=goals[r.rank+1][1])r.rank++
 if(r.rank>=2&&!l.owned.includes('wine'))l.owned.push('wine')
 return {gain,promotion:r.rank>before?ranks[r.rank]+'　·　'+perks[r.rank]:''}
}
export function act(l,station,data={}){
 const d=draft(l)
 if(!d||nextDesk(l)!==station||d.n!==(l.counts[l.current.id]||0))return null
 const j=project(l.current.id,d.n)
 if(d.stage===0){advance(l,10);d.stage++;return {ok:true}}
 if(d.stage===1||d.stage===3){
  const review=d.stage===3,q=lesson(j,review)
  if(![0,1].includes(data.choice))return null
  if(q.right!==data.choice){d.errors++;advance(l,5);return {ok:false,why:q.why}}
  if(review){
   const check=evaluate(j,d.x,d.choice)
   if(!check||d.x!==j.answer||!check.judgment){
    d.stage=2;d.revision++;advance(l,10)
    d.feedback=(d.x!==j.answer?'数值与底稿不符。'+j.method:'')+(!check?.judgment?'处理意见需要重写。'+j.reason:'')
    if(d.revision>=2)d.feedback+=' 复核示范　'+j.explain
    d.versions.at(-1).feedback=d.feedback
    return {ok:false,back:true,why:d.feedback}
   }
  }
  d.stage++;advance(l,10)
  return {ok:true,why:q.why}
 }
 if(d.stage===2){
  const res=evaluate(j,data.x,data.choice)
  if(!res)return null
  ;(d.versions??=[]).push({x:data.x,choice:data.choice})
  d.first??=res.points;d.x=data.x;d.choice=data.choice;d.stage++;d.feedback=''
  advance(l,20)
  return {ok:true}
 }
 const res=evaluate(j,d.x,d.choice)
 if(!res||d.x!==j.answer||!res.judgment)return null
 const points=Math.max(0,Math.round(60+d.first*.4)-Math.min(30,d.errors*5+d.revision*5)),amount=pay(j.base,points)
 const q=lesson(j,true)
 const details=j.metric+' '+d.x+j.unit+'。'+j.options[d.choice]+'。测算 '+j.explain+'。'+j.reason+' 初稿 '+d.first+' 分，补正 '+d.revision+' 次，核验误选 '+d.errors+' 次。'
 if(!award(l,j.id,j.client+' · '+j.name,amount,points,details,45))return null
 l.log[0].file={id:j.id,n:j.n,docs:j.docs,metric:j.metric,unit:j.unit,explain:j.explain,topic:q.topic,method:j.method,question:q.ask,answer:q.options[q.right],versions:d.versions.map(v=>({...v,choice:j.options[v.choice]}))}
 const growth=train(l,j.id,points,q)
 delete record(l).drafts[j.id]
 return {ok:true,amount,points,grade:tier(points),details,...growth}
}
export function water(l){
 const r=record(l),g=r.garden??={watered:0,days:0}
 if(g.watered===l.day||g.days>=3)return false
 g.watered=l.day;g.days++;advance(l,15);l.mood=Math.min(100,l.mood+18)
 if(g.days===3)r.cards['银杏园 · 花期记录']='同一片花床在三个不同的日子留下三次养护记录。回家看看新添的窗台花箱。'
 return true
}
export const clues={
 cafe:['一张拼单小票','店员把顾客预存的咖啡钱和今天已经售出的杯数分开记。','去日夜便利，看看同样收了钱的储值卡。'],
 shop:['卡里的余额','顾客充值后还可以来换东西。店长指了指台账里的待兑付余额。','南市点心的预订簿还有另一种收款。'],
 snack:['明早的点心','蒸笼还没上灶，昨晚就有人付了订金。今天先备料，取货时记交付。','本帮菜馆的团餐也要先备料。'],
 food:['月底的团餐','客户已用餐，合同却约定月底才付账。老板把未收款列在另一栏。','去江畔裁缝，看一件西服从量体到交付要多久。'],
 suits:['量体到交衣','收订金、裁布、试穿、交付、结尾款。裁缝的订单比收款记录多了几列。','五张记录拼在一起，讲的是现金流和履约的时间差。']
}
export function discover(l,id){
 const r=record(l)
 if(!clues[id]||r.finds.includes(id))return false
 r.finds.push(id)
 if(r.finds.length===5){
  r.cards['街区手记 · 现金与履约']='收款、履约和确认收入可能发生在不同时间。看到账流水，也要问合同义务是否已履行。'
  if(!l.owned.includes('river'))l.owned.push('river')
 }
 return true
}

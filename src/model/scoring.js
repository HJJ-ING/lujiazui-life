import {gate,explainGate} from './mandate.js'
import {company as C,issueSizeWan as size,clamp,fairValue as F} from './company.js'
// 偏离 5% 内给满分。认购倍数 1.5 至 5 倍、模拟首日偏离不超过 5% 为偏好区间。
export const accuracy=d=>d<=.05?30:d<=.15?30-(d-.05)*150:Math.max(0,15-(d-.15)*100)
export const coverage=m=>m<1?0:m<1.5?40*(m-1):m<=5?20:m<=10?20-(m-5)*1.6:Math.max(0,12-1.2*(m-10))
export const balance=r=>r<.70?15*r/.70:r<=.85?15:Math.max(5,15-(r-.85)*10/.15)
export const dayScore=f=>clamp(10*(.20-Math.abs(f))/.15,0,10)
export const rubric=['定价准确性','认购覆盖','募资效率','配售质量','首日稳定性','合规与风险']
export const caps=[30,20,15,15,10,10]
export function score(x){
  const dev=Math.abs(x.price-F)/F,base=balance(x.actual),fill=x.paid/size
  const rules=[x.price<C.complianceLow||x.price>C.complianceHigh,x.take>size*.10,x.price<C.minAcceptablePrice]
  // 6.1：结构分乘实缴占发行量的比例，避免以缩小分母、增加包销的方式提分。
  const values=[accuracy(dev),coverage(x.multiple),clamp(15*x.net/C.targetProceeds,0,15),
    base*fill,dayScore(x.first),Math.max(0,10-5*rules[0]-3*rules[2])*(1-Math.sqrt(clamp(x.take/size,0,1)))]
  const decision=gate(x),raw=values.reduce((a,b)=>a+b,0)
  // Rejected drafts earn neither income nor XP.
  const total=+(decision.eligible?raw:raw/2).toFixed(2)
  const grade=!decision.eligible?decision.status:total>=90?'S':total>=80?'A':total>=70?'B':total>=60?'C':'D'
  const losses=values.map((v,i)=>caps[i]-v),worst=losses.indexOf(Math.max(...losses))
  return {...decision,raw,values,dev,base,fill,rules,total,grade,worst}
}
export function feedback(x){
  if(!gate(x).eligible)return explainGate(x)
  const {worst,values}=score(x)
  if(values[2]>14.8&&values[0]===30&&values[1]===20&&values[3]===15&&values[4]===10&&x.take===0)return '目标已完成，投资者全额缴款。试着降低路演成本，检查有效订单与首日模拟偏离是否变化。'
  const notes=[x.price>F?'发行价高于估值锚点，先检查还有几家机构愿意下单。':'发行折价较大。尝试在保留关键订单的前提下提高价格。',
    x.multiple<1.5?'认购热度偏低。先看限价附近会退出的机构，再判断加大路演有没有用。':'认购过热，发行人可能让出了过多价值。试试更高的价格。',
    '净募资偏低。比较调价增加的收入与路演费用。',x.take>0?'部分额度落到承销商手里。先按两类有效需求重新分配额度。':'实际机构占比偏离 70% 至 85% 的教学目标。',
    x.first<0?'模拟首日跌幅偏大。先核对客户目标，再检查路演触达和有效订单。':'模拟首日涨幅过高，复核是否过度折价。',
    '先核对内控区间、发行人底线和包销占比，再谈更高的价格。']
  return rubric[worst]+'扣分最多。'+notes[worst]
}

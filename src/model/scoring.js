import {company as C,issueSizeWan as size,clamp,fairValue as F} from './company.js'
// 偏离 5% 内给满分。认购倍数 3 至 5 倍、模拟首日回报 10% 至 30% 为偏好区间。
export const accuracy=d=>d<=.05?30:d<=.15?30-(d-.05)*150:Math.max(0,15-(d-.15)*100)
export const coverage=m=>m<1?0:m<3?10*(m-1):m<=5?20:m<=10?20-(m-5)*1.6:Math.max(0,12-1.2*(m-10))
export const balance=r=>r<.70?15*r/.70:r<=.85?15:Math.max(5,15-(r-.85)*10/.15)
export const dayScore=f=>f<0?0:f<.10?100*f:f<=.30?10:f<=.50?10-30*(f-.30):Math.max(0,4-(f-.50)*4/.30)
export const rubric=['定价准确性','认购覆盖','募资效率','配售质量','上市后表现','合规与风险']
export const caps=[30,20,15,15,10,10]
export function score(x){
  const dev=Math.abs(x.price-F)/F,base=balance(x.actual),fill=x.placed/size
  const rules=[x.price<C.complianceLow||x.price>C.complianceHigh,x.take>size*.10,x.price<C.minAcceptablePrice]
  // V2.1.1：结构分乘投资者承接率，避免以缩小分母、增加包销的方式提分。
  const values=[accuracy(dev),coverage(x.multiple),clamp(15*x.net/C.targetProceeds,0,15),
    base*fill,dayScore(x.first),Math.max(0,10-5*rules[0]-4*rules[1]-3*rules[2])]
  const total=+values.reduce((a,b)=>a+b,0).toFixed(2)
  const grade=total>=90?'S':total>=80?'A':total>=70?'B':total>=60?'C':'D'
  const losses=values.map((v,i)=>caps[i]-v),worst=losses.indexOf(Math.max(...losses))
  return {values,dev,base,fill,rules,total,grade,worst}
}
export function feedback(x){
  const {worst}=score(x)
  const notes=[x.price>F?'发行价高于估值锚点，先检查还有几家机构愿意下单。':'发行折价较大。尝试在保留关键订单的前提下提高价格。',
    x.multiple<3?'认购热度偏低。先看限价附近会退出的机构，再判断加大路演有没有用。':'认购过热，发行人可能让出了过多价值。试试更高的价格。',
    '净募资偏低。比较调价增加的收入与路演费用。',x.take>0?'部分额度落到承销商手里。先按两类有效需求重新分配额度。':'实际机构占比偏离 70% 至 85% 的教学目标。',
    x.first<.1?'模拟首日回报偏低。比较降价带来的认购变化和发行人少拿的资金。':'模拟首日涨幅过高，复核是否过度折价。',
    '先核对内控区间、发行人底线和包销占比，再谈更高的价格。']
  return rubric[worst]+'扣分最多。'+notes[worst]
}

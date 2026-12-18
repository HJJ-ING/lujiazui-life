import {company as C,issueSizeWan as size} from './company.js'

// Course mandate. Only the paid-share floor is borrowed from the 2023 example.
// All amounts are yuan. Quantities use 10,000 shares and are continuous estimates.
export const mandate=Object.freeze({cashLimit:250000000,paidFloor:0.70})
export function gate(x){
  const reasons=[]
  if(x.gross<C.targetProceeds)reasons.push('募资不足')
  if(x.price<C.minAcceptablePrice)reasons.push('低于商业底线')
  if(x.price<C.complianceLow||x.price>C.complianceHigh)reasons.push('超出内控区间')
  if(x.paid+1e-8<size*mandate.paidFloor)reasons.push('缴款不足 70%')
  if(x.funding>mandate.cashLimit)reasons.push('超出包销授权')
  const eligible=!reasons.length
  return {eligible,reasons,status:eligible?'可报送':reasons.includes('缴款不足 70%')?'模拟中止':'退回重拟'}
}
export function explainGate(x){
  if(x.gross<C.targetProceeds)return '客户要求毛募资至少 8 亿元。请用目标金额除以 2,500 万股，重新定价。'
  if(x.price>C.complianceHigh)return '先回到 22–36 元内控区间，再核对机构限价。'
  if(!x.inst&&x.ratio>0)return '最后一家机构的限价是 32 元。散户不能填补预留的机构额度，请回到限价或调整配售。'
  if(x.payRate<70)return '缴款率本身低于 70%。即使全部获配也无法过线，请重新询价并核实缴款能力。'
  if(!gate(x).eligible)return '核查两类可承接量和弃购缺口。减少空置额度，必要时重新询价。'
  return x.take>0?'方案可报送。比较实缴缺口和分组空额，尝试降低资金占用。':'方案可报送。请向主管说明哪笔订单会在提价后退出。'
}

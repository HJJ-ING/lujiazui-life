import {priceIPO} from '../model/pricing.js'
import {markets,roadshows} from '../model/company.js'
export const num=(v,n=2)=>v.toLocaleString('zh-CN',{minimumFractionDigits:n,maximumFractionDigits:n})
export const pct=(v,d=1)=>num(100*v,d)+'%'
export const money=v=>num(v/1e4,2)+' 万元'
export const summary=x=>markets[x.market].name+'市场　·　'+num(x.price)+' 元　·　'+roadshows[x.road].name+'路演　·　机构计划 '+pct(x.ratio,0)
export const fact=(name,v)=>'<div class="fact"><small>'+name+'</small><strong>'+v+'</strong></div>'
export const lesson='<p class="muted">本订单簿为教学模拟数据，机构名称、报价及认购数量均为预设参数，仅用于教学。散户需求（万股）= 2,500 × exp[−2 ×（报价 ÷ 31.68 − 1）] × 市场系数 × 路演系数。敏感度和评分权重未经市场标定。</p>'
export function orderbook(x){
  return '<div class="scroll"><table><thead><tr><th>模拟机构</th><th>限价 / 元</th><th>意向 / 万股</th><th>态度</th><th>路演</th><th>价格</th><th>有效 / 万股</th></tr></thead><tbody>'+
    x.orders.map(o=>'<tr class="'+(o.demand?'active':'off')+'"><td>'+o.name+'</td><td>'+o.limit+'</td><td>'+num(o.qty,0)+'</td><td>'+o.attitude+'</td><td>'+(o.reached?'触达':'未触达')+'</td><td>'+(o.affordable?'可接受':'超限')+'</td><td>'+num(o.demand,0)+'</td></tr>').join('')+'</tbody></table></div>'
}
export function curve(x){
  const range=[10,50],pts=[]
  for(let i=100;i<=500;i++){
    const price=i/10
    pts.push([price,priceIPO({...x,price}).multiple])
    if([22,24,26,28,30,32].includes(price))pts.push([price,priceIPO({...x,price:price+.000001}).multiple])
  }
  const max=Math.ceil(pts[0][1]),X=p=>32+10*(p-range[0]),Y=v=>99-v/max*86
  return '<svg class="curve" viewBox="0 0 456 126" aria-label="不同价格的有效需求倍数"><path fill="#1a4555" d="M32,99 '+pts.map(([p,m])=>'L'+X(p)+','+Y(m)).join(' ')+' L432,99Z"/>'+
    [0,Math.floor(max/2),max].map(v=>'<path stroke="#345268" d="M32 '+Y(v)+'h400"/><text x="2" y="'+(Y(v)+4)+'">'+v+'×</text>').join('')+
    [10,20,30,40,50].map(v=>'<text x="'+(X(v)-7)+'" y="118">'+v+'</text>').join('')+
    '<polyline points="'+pts.map(([p,m])=>X(p)+','+Y(m)).join(' ')+'" stroke="#58e8cf" stroke-width="2" fill="none"/><path stroke="#ffcc71" stroke-dasharray="3,3" d="M'+X(x.price)+' 6V99"/><circle r="4" fill="#ffcc71" cx="'+X(x.price)+'" cy="'+Y(x.multiple)+'"/></svg>'
}
export function allocations(x){
  return '<div class="scroll"><table><thead><tr><th>分配 / 万股</th><th>有效需求</th><th>计划额度</th><th>实际获配</th><th>未配额度</th></tr></thead><tbody>'+
    [['机构',x.inst,x.iq,x.I],['散户',x.retail,x.rq,x.R]].map(([name,d,q,v])=>'<tr><td>'+name+'</td><td>'+num(d)+'</td><td>'+num(q)+'</td><td>'+num(v)+'</td><td>'+num(q-v)+'</td></tr>').join('')+'</tbody></table></div>'
}
export function proceeds(x){
  return '<div class="facts">'+fact('投资者实缴',money(x.investor))+fact('假设包销',money(x.funding))+fact('拟募资总额',money(x.gross))+fact('预计净额',money(x.net))+'</div>'
}

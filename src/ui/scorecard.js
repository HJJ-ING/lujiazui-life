import {rubric,caps} from '../model/scoring.js'
import {num,pct,money} from './orderbook.js'
export function scorecard(x,s){
  const details=[
    ['较估值锚点'+(x.price>=31.68?'高 ':'低 ')+pct(s.dev,2),'偏差 d = |'+x.price+' − 31.68| ÷ 31.68。5% 内得 30 分，15% 时降至 15 分，30% 及以上归零，各段线性变化。'],
    ['有效需求 '+num(x.multiple)+' 倍','('+num(x.inst)+' + '+num(x.retail)+') ÷ 2,500 = '+num(x.multiple,4)+'。1 倍及以下为 0 分，1.5–5 倍满分，10 倍 12 分，20 倍及以上 0 分。各段线性变化。'],
    ['净额达目标 '+pct(x.net/8e8),money(x.gross)+' − '+money(x.cost)+' = '+money(x.net)+'。净额 ÷ 80,000 万元 × 15，最高 15 分。毛募资是否达标另列。'],
    ['实际机构 '+pct(x.actual)+'，投资者实缴占发行量 '+pct(s.fill),'投资者获配 '+num(x.placed)+' 万股，其中机构 '+num(x.I)+' 万股。机构占比从 0 至 70% 线性升至 15 分，70%–85% 满分，再线性降至 5 分。结构分 '+num(s.base)+' × 实缴占比 '+pct(s.fill,2)+' = '+num(s.values[3])+'。没有投资者获配时为 0 分。'],
    ['模拟首日回报 '+pct(x.first,2),'估值项 0.45 × (31.68 − 发行价) ÷ 31.68，需求项 (倍数 − 3) ÷ 30，市场项 0.03 × (情景系数 − 1)。三项分别为 '+x.effects.map(v=>pct(v,3)).join('、')+'，相加后限制在 −30% 至 80%。模拟回报的绝对值不超过 5% 得 10 分，达到 20% 得 0 分，中间线性递减。'],
    ['包销占发行量 '+pct(x.take/2500),'起始 10 分，越过内控区间减 5，低于商业底线减 3。余分乘以（1 − 包销比例的平方根）。报送前另查毛目标、实缴和授权。']
  ]
  return '<div>'+details.map(([caption,why],i)=>'<details><summary><b>'+rubric[i]+'</b><em>'+num(s.values[i])+' / '+caps[i]+'</em><small>'+caption+'</small></summary><p>'+why+'</p></details>').join('')+'</div>'
}
export function radar(c,s){
  const ctx=c.getContext('2d');ctx.scale(2,2);ctx.translate(200,162)
  const loc=(i,r)=>[Math.sin(i*Math.PI/3)*r,-Math.cos(i*Math.PI/3)*r]
  function poly(points,stroke,fill){
    ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath()
    ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke()
    if(fill){ctx.fillStyle=fill;ctx.fill()}
  }
  for(let k=1;k<=5;k++)poly(caps.map((_,i)=>loc(i,k*21)),'#31536a')
  const pts=s.values.map((v,i)=>loc(i,v/caps[i]*105))
  poly(pts,'#4df3d3','#29cab644')
  pts.forEach(([x,y],i)=>{
    ctx.fillStyle='#6ef2cd';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill()
    const [a,b]=loc(i,141);ctx.font='bold 15px Microsoft YaHei';ctx.fillStyle='#e1edf6';ctx.textAlign='center'
    ctx.fillText(rubric[i],a,b+4)
  })
}

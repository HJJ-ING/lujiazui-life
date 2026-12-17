import {priceIPO} from '../model/pricing.js'
import {roadshows,markets} from '../model/company.js'
import {$,all,modal,head} from './hud.js'
import {num,pct,orderbook,lesson,allocations,proceeds,curve,fact} from './orderbook.js'
export function openTerminal(g,book,save,preview){
  const state={...g}
  modal(head(book?'04   /   ORDER BOOK':'03   /   ROADSHOW',book?'簿记建档与配售':'路演初步定价')+
    '<div class="bar">'+markets[g.market].name+'市场 ×'+markets[g.market].s.toFixed(1)+'　 · 　发行 2,500 万股　 · 　毛募资目标 8 亿元</div>'+
    `<div class="terminal"><aside><div class="control"><label for="price">发行价 / 元</label>
    <div class="pricefield"><button id="minus">−</button><input type="number" id="price" min="10" max="50" step=".01"><button id="plus">+</button></div>
    <input type="range" id="ps" min="10" max="50" step=".01" aria-label="滑动调价">
    <div class="ends"><span>10</span><span>内控 22–36</span><span>50</span></div></div>
    <div class="control"><label>路演投入</label><div class="options">`+
    Object.entries(roadshows).map(([id,v])=>'<button data-road="'+id+'">'+v.name+'<small>'+v.cost*8e4+'万</small></button>').join('')+
    `</div><div id="reach"></div></div>
    <div class="control"><label for="ratio">机构计划配售 / %</label>
    <input type="number" id="ratio" min="0" max="100" step="1">
    <input type="range" id="rs" min="0" max="100" step="1" aria-label="机构配售比例">
    <div class="muted">`+(book?'两类额度不调剂，剩余由承销商接手。':'初价阶段先按当前计划试算，下一步可调。')+
    '</div></div><div id="error" role="alert"></div><div id="action"></div></aside><div id="results"></div></div>','wide')
  const price=$('#price'),ratio=$('#ratio'),ps=$('#ps'),rs=$('#rs')
  price.value=ps.value=g.price;ratio.value=rs.value=Math.round(g.ratio*100)
  rs.disabled=ratio.disabled=!book
  let confirmed=false
  function render(){
    confirmed=false
    state.price=price.valueAsNumber;state.ratio=ratio.valueAsNumber/100
    const x=priceIPO(state)
    all('[data-road]').forEach(b=>b.classList.toggle('selected',b.dataset.road===state.road))
    $('#reach').textContent='触达前 '+roadshows[state.road].reach+' 家 · 散户 ×'+roadshows[state.road].retail
    const message=x.error||(price.validity.stepMismatch?'价格最多两位小数。':ratio.validity.stepMismatch?'配售比例请填整数百分比。':'')
    $('#error').textContent=message
    if(message){$('#results').textContent='输入有效参数后显示试算结果。';$('#action').innerHTML='';return}
    preview(x)
    const warnings=[]
    if(x.price<22||x.price>36)warnings.push('越过模拟内控区间，风险项扣 5 分。')
    if(x.price<24)warnings.push('低于 CFO 底线 24 元，扣 3 分。')
    if(x.price===32)warnings.push('恰好达到毛募资目标。再加一分钱，所有机构都会退出。')
    if(!x.inst)warnings.push('已高于机构最高限价 32 元。')
    if(x.take>250)warnings.push('包销超过 10%，扣 4 分。')
    if(x.take>0&&x.multiple>=1)warnings.push(x.inst<x.iq?'总量足够，机构额度过高。':'总量足够，散户额度过高。')
    $('#error').textContent=warnings.join(' ')
    $('#action').innerHTML='<button id="save" class="primary">'+(book?'确认配售方案 →':'保存初价 →')+'</button>'
    $('#save').onclick=()=>{
      if(book&&!confirmed){
        confirmed=true
        $('#save').textContent='锁定发行，去找主管'
        $('#error').textContent+=' 锁定后本轮不能再改。'
        return
      }
      save({price:x.price,road:x.road,ratio:x.ratio})
    }
    $('#results').innerHTML='<div class="facts">'+fact('估值锚点','31.68 元')+fact('认购倍数',num(x.multiple)+' ×')+fact('包销余额',num(x.take,1)+' 万股')+fact('实际机构占比',pct(x.actual))+'</div>'+
      '<h3>机构订单簿 <small>有效需求 '+num(x.inst,0)+' 万股</small></h3>'+orderbook(x)+
      '<div class="duo"><div><h3>发行价与需求倍数 <small>元 / 倍</small></h3>'+curve(x)+'</div><div><h3>资金去向 <small>毛募资'+(x.gross>=8e8?'达标':'未达标')+' · 路演费 '+num(x.cost/1e4,0)+' 万元</small></h3>'+proceeds(x)+'</div></div>'+
      allocations(x)+'<p class="muted">实际机构占比按投资者获配总量计算。'+(x.placed===0?'本次无人获配，按 0% 计。':'')+' 态度系数为积极 1、中性 0.8、谨慎 0.6。散户有效需求 '+num(x.retail)+' 万股。</p>'+lesson
  }
  for(const [input,slider] of [[price,ps],[ratio,rs]]){
    slider.oninput=()=>{input.value=slider.value;render()}
    input.oninput=()=>{slider.value=input.value;render()}
  }
  for(const [id,k] of [['minus',-1],['plus',1]])$('#'+id).onclick=()=>{
    ps.value=(Math.round((price.valueAsNumber||30)*100)+k*10)/100;price.value=ps.value;render()
  }
  all('[data-road]').forEach(b=>b.onclick=()=>{state.road=b.dataset.road;render()})
  render()
}

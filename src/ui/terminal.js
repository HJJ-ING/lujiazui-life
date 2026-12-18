import {checkPanel,boundary,stress} from './mandate.js'
import {explainGate} from '../model/mandate.js'
import {score} from '../model/scoring.js'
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
    <div class="muted">`+(book?'两组额度不调剂。':'初价阶段先按当前计划试算，下一步可调。')+
    '</div></div><div class="control"><label for="rate">获配后缴款率 / %　·　假设</label><input id="rate" type="number" min="0" max="100" step="1"></div><div id="error"  role="alert"></div><div id="action"></div></aside><div id="results"></div></div>','wide')
  const price=$('#price'),ratio=$('#ratio'),ps=$('#ps'),rs=$('#rs')
  price.value=ps.value=g.price;ratio.value=rs.value=Math.round(g.ratio*100)
  rs.disabled=ratio.disabled=!book
  const rate=$('#rate')
  rate.value=g.payRate??100
  rate.disabled=!book
  rate.oninput=()=>render()
  let confirmed=false
  function render(){
    confirmed=false
    state.payRate=rate.valueAsNumber;state.price=price.valueAsNumber;state.ratio=ratio.valueAsNumber/100
    const x=priceIPO(state)
    all('[data-road]').forEach(b=>b.classList.toggle('selected',b.dataset.road===state.road))
    $('#reach').textContent='触达前 '+roadshows[state.road].reach+' 家 · 散户 ×'+roadshows[state.road].retail
    const message=x.error||(price.validity.stepMismatch?'价格最多两位小数。':ratio.validity.stepMismatch?'配售比例请填整数百分比。':'')
    $('#error').textContent=message
    if(message){$('#results').textContent='输入有效参数后显示试算结果。';$('#action').innerHTML='';return}
    preview(x)
    const s=score(x)
    const warn=!s.eligible?explainGate(x):x.price===32?'再加一分钱，所有机构都会退出。':explainGate(x)
    $('#error').textContent=warn
    $('#action').innerHTML='<button id="save" class="primary">'+(book?(s.eligible?'确认配售方案 →':'查看退回原因 →'):'保存初价 →')+'</button>'
    $('#save').onclick=()=>{
      if(book&&!s.eligible){
        const title=s.status+'　·　'+num(s.total)+' 诊断分'
        modal(head('04   /   CHECK',title)+checkPanel(x,true)+stress(x)+
          '<p>草案未锁定。六项合计 '+num(s.raw)+' 分，未通过时折半显示，仅用于比较。不发行、不出资、不计报酬或经验。</p>'+
          '<p>先检查 32 元限价，再检查配售计划。至少需要 '+num(2500*.7)+' 万股实缴。改变缴款率只代表切换假设，实际工作中需重新核实缴款。</p>'+
          boundary+'<button class="primary" id="revise">返回簿记，修改草案 →</button>','review')
        $('#revise').onclick=()=>openTerminal(state,book,save,preview)
        return
      }
      if(book&&!confirmed){
        confirmed=true
        $('#save').textContent='锁定发行，去找主管'
        $('#error').textContent+=' 锁定后本轮不能再改。'
        return
      }
      save({payRate:x.payRate,price:x.price,road:x.road,ratio:x.ratio})
    }
    $('#results').innerHTML=checkPanel(x)+'<div class="facts">'+fact('估值锚点','31.68 元')+fact('认购倍数',num(x.multiple)+' ×')+fact('拟包销',num(x.take,1)+' 万股')+fact(s.eligible?'预计得分':'折半诊断分',num(s.total))+'</div>'+
      '<h3>机构订单簿 <small>有效需求 '+num(x.inst,0)+' 万股</small></h3>'+orderbook(x)+
      '<div class="duo"><div><h3>发行价与需求倍数 <small>元 / 倍</small></h3>'+curve(x)+'</div><div><h3>资金试算 <small>拟募资'+(x.gross>=8e8?'达标':'未达标')+' · 路演费 '+num(x.cost/1e4,0)+' 万元</small></h3>'+proceeds(x)+'</div></div>'+
      allocations(x)+stress(x)+boundary+'<p class="muted">实际机构占比 '+pct(x.actual)+'，按投资者获配总量计算。'+(x.placed===0?'本次无人获配，按 0% 计。':'')+' 态度系数为积极 1、中性 0.8、谨慎 0.6。散户有效需求 '+num(x.retail)+' 万股。</p>'+lesson
  }
  for(const [input,slider] of [[price,ps],[ratio,rs]]){
    slider.oninput=()=>{input.value=slider.value;render()}
    input.oninput=()=>{slider.value=input.value;render()}
  }
  for(const [id,k] of [['minus',-1],['plus',1]])$('#'+id).onclick=()=>{
    ps.value=(Math.round((price.valueAsNumber||30)*100)+k)/100;price.value=ps.value;render()
  }
  all('[data-road]').forEach(b=>b.onclick=()=>{state.road=b.dataset.road;render()})
  render()
}

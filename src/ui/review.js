import {checkPanel,boundary,stress} from './mandate.js'
import {compare} from '../model/scenarios.js'
import {feedback} from '../model/scoring.js'
import {priceIPO} from '../model/pricing.js'
import {head,modal,$} from './hud.js'
import {scorecard,radar} from './scorecard.js'
import {num,pct,lesson,proceeds,allocations,orderbook,summary,money} from './orderbook.js'
export function review(g){
  if(g.done&&g.edition!==61)return modal(head('ARCHIVE','旧版发行记录')+'<p>该单按旧规则结算，报酬 ¥'+(g.reward||0)+'。请按 K 查看原记录，或按 J 重开一轮试用新版规则。</p><button data-act="jobs">查看委托</button>')
  const list=compare(g),{result:x,points:s}=list[0]
  const goal=x.gross>=8e8?'毛募资已达标':'毛募资还差 '+money(8e8-x.gross)
  modal(head('05    /    DEAL REVIEW','IPO 簿记建档结果报告')+
    '<div class="payout">本单报酬 + ¥'+(g.reward||0)+'　 · 　已结算'+(g.merits?'　·　经验 +'+g.merits.gain+(g.merits.promotion?'　·　晋升 '+g.merits.promotion:''):'')+'</div><div class="bar">'+summary(x)+'　·　缴款率 '+x.payRate+'%</div><div class="recap"><section><div class="grade">'+s.grade+' <strong>'+num(s.total)+'<small> / 100</small></strong></div><canvas id="radar" width="800" height="650"></canvas></section><section><h3>六维评分 <small>点开查看计算过程</small></h3>'+scorecard(x,s)+'</section></div>'+
    checkPanel(x).replace('可报送','已结算')+stress(x)+'<blockquote><b>交易主管　·　'+goal+'</b><p>'+feedback(x)+'</p></blockquote>'+
    '<h3>同等条件下，换一个价格 · 仅作试算</h3><div class="scroll"><table><thead><tr><th>方案</th><th>发行价</th><th>认购倍数</th><th>净募资 / 万元</th><th>包销 / 万股</th><th>评分 / 诊断</th></tr></thead><tbody>'+
    list.map(({result:r,points:t,clipped},i)=>'<tr class="'+(i?'':'active')+'"><td>'+['你的方案','减 2 元','加 2 元'][i]+(clipped?' *':'')+'</td><td>'+num(r.price)+'</td><td>'+num(r.multiple)+'</td><td>'+num(r.net/1e4)+'</td><td>'+num(r.take)+'</td><td>'+(t.eligible?'':t.status+' · ')+num(t.total)+'</td></tr>').join('')+
    '</tbody></table></div><p class="muted">仅改变价格。退回和中止的方案只显示折半诊断分。带 * 的比较价已调整到 22–36 元模拟内控区间，可能重合。模拟回报不代表未来表现。</p>'+
    '<h3>估值锚点 31.68 元　·　模拟首日回报 '+pct(x.first,2)+'</h3>'+proceeds(x)+allocations(x)+
    '<div class="actions"><button data-act="jobs">查看新委托</button><button class="primary" data-act="close">回到交易区</button></div>','review')
  radar($('#radar'),s)
}
export function documents(g,id){
  if(id===3)return review(g)
  const x=priceIPO(g),names=['拟上市公司财务尽职调查摘要','机构投资者初步报价汇总表','IPO 发行定价与配售方案','IPO 簿记建档结果报告']
  const open=[g.stage>1,g.stage>2,g.stage>3,g.done]
  if(id===undefined){
    modal(head('DEAL ROOM','项目文件')+names.map((n,i)=>'<button class="file" data-act="file'+i+'" '+(open[i]?'':'disabled')+'>0'+(i+1)+'　'+n+'<small>'+(open[i]?'打开 →':['接项目后','尽调后','保存初价后','结算后'][i])+'</small></button>').join(''))
  }else if(open[id]){
    const body=[
      '<h3>陆家嘴示例科技股份有限公司</h3><p>上年净利润 2 亿元，发行前 1 亿股，本轮新发 2,500 万股。计划筹资用于研发和产能扩建，毛募资目标 8 亿元，发行人商业底线为 24 元。</p><p>摊薄每股收益 = 2 亿 ÷ 1.25 亿 = 1.60 元。按可比市盈率 18 倍、成长调整 10% 计算，参考公允价为 31.68 元。达到目标所需价格为 8 亿 ÷ 2,500 万 = 32 元。</p><p class="muted">公司与财务资料为教学设定。</p>',
      '<p>'+(g.stage===3?'尚未定价，按默认试算。':'')+summary(x)+'</p>'+orderbook(x)+lesson,
      '<p>'+(g.stage===4?'草案　':'已锁定　')+summary(x)+'</p>'+checkPanel(x)+proceeds(x)+allocations(x)+boundary+'<p>获配后模拟缴款率 '+x.payRate+'%。实际机构占比 '+pct(x.actual)+'，路演费 '+money(x.cost)+'。</p>'
    ]
    modal(head('DEAL ROOM   /   0'+(id+1),names[id])+body[id]+'<button data-act="docs">← 文件列表</button>','review')
  }
}

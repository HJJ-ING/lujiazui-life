import {gate,explainGate,mandate} from '../model/mandate.js'
import {score} from '../model/scoring.js'
import {money,num,pct} from './orderbook.js'
export function checkPanel(x,more=false){
 const {eligible,reasons,status}=gate(x),s=score(x)
 return '<section class="gate '+(eligible?'ready':'hold')+'"><header><b>'+status+'　·　'+(eligible?'通过本单检查':reasons.join(' / '))+'</b><span>实缴占发行量 '+pct(x.paid/2500,2)+'</span></header>'+
 '<div>已配 '+num(x.placed)+'　−　弃购 '+num(x.abandoned)+'　＝　实缴 '+num(x.paid)+' 万股　｜　未配 '+num(x.unplaced)+' 万股</div>'+
 '<div>若包销余股需 '+money(x.funding)+'　·　授权 '+money(mandate.cashLimit)+'　·　风险项 '+num(s.values[5])+' / 10</div>'+
 (more?'<p>'+explainGate(x)+'</p>':'')+'</section>'
}
export const boundary='<p class="muted">情景假设两组均按所选比例缴款。模拟实缴少于发行量的 70% 即中止，参考三态股份 2023 年发行条款。固定额度、8 亿元毛目标和 2.5 亿元授权均为本游戏设定。未通过时所有金额仅作试算。</p>'
export function stress(x){
 return '<div class="stress"><b>持仓压力试算</b>　假设承接余股后按发行价的 90% 卖出，忽略费用，模拟亏损 '+money(x.funding*.1)+'。购股出资本身不等于损失。</div>'
}

import {T} from '../scene/kit.js'
import {markets} from '../model/company.js'
import {spots,stages,objective} from '../interaction/npc.js'
export const $=q=>document.querySelector(q)
export const all=q=>[...document.querySelectorAll(q)]
export const show=(node,on)=>node.hidden=!on
export const closeButton='<button class="close" data-act="close" aria-label="关闭">×</button>'
export function modal(body,kind=''){
  $('#modal').className=kind;$('#modal').innerHTML=closeButton+body
  $('#modal').scrollTop=0;show($('#shade'),true)
  $('#cover').inert=$('#hud').inert=true
  $('#modal').tabIndex=-1;$('#modal').focus({preventScroll:true})
}
export function head(kicker,title){
  return '<div class="eyebrow">'+kicker+'</div><h2>'+title+'</h2>'
}
export function guide(){
  modal(head('FIELD MANUAL   /   01','操作手册')+`
    <p>用 <kbd>WASD</kbd> 移动，按住鼠标左键拖动或用方向键转动视角。靠近人物和设备时按 <kbd>E</kbd>。按 <kbd>V</kbd> 调整背景音乐、环境声、脚步和提示音，按 <kbd>Tab</kbd> 查看说明，<kbd>Esc</kbd> 关闭面板或暂停。点击任务栏中的「带路」可步行前往当前目标，手动移动会中断带路。选择「回访与改价」可以再向三人询价或返回讲台。</p>
    <h3>职业与日常</h3><p>按 M 选地点，J 查看工作与切换委托，B 查看钱包、使用物品或点「查看人物」转动角色。到江畔裁缝可以先试穿再购买。按住 Shift 加速。投行业务中心在大厅右侧电梯的 26 层。点带路会步行并自动穿过门厅。暂停时可保存。新开职业生涯将替换进度。</p><p>其余十二类委托先在 12 层访谈并调底稿，在 26 层测算，去 31 层质控，再到 38 层汇报。被退回时回到工位修改。按 L 循环切换自动光照、雨后、落日、深夜和晴天。按 Esc 可直接选择街景和画质，光线不会改变时钟。按 K 查看职业手册，按 H 收起或恢复界面，滚轮可拉近或推远镜头。完成会消耗时间、精力和饱腹。状态低时跑步变慢，可在公寓或公司免费恢复。26 层靠近电梯有员工食堂，地图可选取餐口。左上角随时能换路线。商店购物后按 B 取用，也可到咖啡店、餐馆或滨江长椅旁按 E 坐下享用。动作中按 E 提前结束。</p><h3>这笔发行怎么做</h3><p>进门找 CFO，去路演室询问机构和合规官。在讲台保存初价，进入交易区调整配售，锁定后找主管结算。初价保存后可以回访三人，询问他们对最新价格的意见。</p>
    <div class="reading"><b>发行价　10–50 元</b>价格越高，每股募资越多。超过机构限价，该笔订单全部退出。超出模拟内控 22–36 元只可试算。24 元是本案例发行人的底线。<br>
    <b>路演投入</b>基础、标准、密集分别触达前 2、4、6 家机构，散户需求乘 0.85、1、1.15，费用分别为 160、400、800 万元。新增机构仍受限价约束。<br>
    <b>机构计划配售比例　0–100%</b>决定给机构预留多少股份。两类额度不调剂，试算时假定承销商承接余股。即使总需求超过发行量，配错比例也会产生包销。<br>
    <b>模型锚点</b>2 亿元净利润 ÷（1 亿原股本 + 2,500 万新股）= 1.60 元每股收益。乘 18 倍市盈率和 1.10 成长系数，得 31.68 元。毛募资目标 8 亿元，净额另扣路演费。</div>
    <p>报送前须满足 8 亿元毛目标、商业底线和内控区间。两组获配后按同一假设比例缴款。实缴不足发行量的 70% 模拟中止，参考三态股份当次条款。拟包销超过 2.5 亿元退回。退回和中止只显示折半诊断分，均可重拟，不发钱、不计经验。以上资金授权为教学设定。</p><p>评分权重依次为定价 30、认购 20、净募资 15、配售 15、首日稳定性 10、合规风险 10。S / A / B / C 的起点为 90 / 80 / 70 / 60 分，其余为 D。三种市场都有达到 S 级的方案，适合的配额可能不同。</p>
    <p class="muted">发行人、报价及投资者均为虚构。内控区间、回报、评分与包销安排仅用于教学。场景中红涨绿跌的行情带为装饰，与订单簿无关。</p>`)
}

import {gate} from '../model/mandate.js'
import {priceIPO} from '../model/pricing.js'
import {markets} from '../model/company.js'
import {feedback,score} from '../model/scoring.js'
export const spots={
  entry:[0,3.55,'进入证券总部'],exit:[0,18.91,'返回街区'],
  cfo:[-.78,11.71,'林总 · 发行人 CFO'],fund:[2.09,4.52,'顾经理 · 机构投资者'],
  risk:[5.89,.1,'周老师 · 合规官'],desk:[.8,-3.12,'路演定价台'],
  book:[2.56,-8.35,'簿记终端'],boss:[-.65,-12.24,'秦总 · 交易主管']
}
export const stages=['项目承接','尽职调查','路演定价','簿记建档','发行结算']
export const fresh=market=>({market,edition:61,payRate:100,price:30,road:'mid',ratio:.75,stage:1,fund:false,risk:false,done:false})
export function objective(g,inside){
  if(!inside)return 'entry'
  return ['','cfo',g.fund?'risk':'fund','desk','book','boss'][g.stage]
}
export function complete(g,id){
  if(id==='cfo'&&g.stage===1)g.stage=2
  if(g.stage===2&&['fund','risk'].includes(id)){
    g[id]=true
    if(g.fund&&g.risk)g.stage=3
  }
  if(id==='desk'&&g.stage===3)g.stage=4
  if((id==='book'&&g.stage===4)||(id==='boss'&&g.stage===5&&!g.done)){
    const x=priceIPO(g)
    if(x.error||!gate(x).eligible){g.stage=4;return}
    if(id==='book')g.stage=5
    else g.done=true
  }
}
export function talk(id,g,x){
  const p=x.price.toFixed(2),m=markets[g.market].s
  if(id==='boss'){
    if(g.stage===5)return ['发行结算','你这单拿到了 '+score(x).grade+' 级。投资者实缴 '+x.paid.toFixed(1)+' 万股，余下 '+x.take.toFixed(1)+' 万股由我们承接。'+feedback(x),'查看发行复盘']
    return ['项目安排','先找大厅的林总了解业务，再去路演室听机构和合规的意见。定好初价后，在我前方的工位核对订单、锁定配售，最后回来找我。','我明白了']
  }
  if(id!=='cfo'&&g.stage===1)return ['尚未承接项目','先在接待大厅找发行人林总，拿到尽调摘要后我们再谈。','返回']
  if(g.stage<4){
    if(id==='cfo')return ['发行人的目标','我们计划发行 2,500 万股，要求毛募资至少 8 亿元用于研发和扩产。上年净利润 2 亿，原股本 1 亿股。每股商业底线是 24 元，未完成募资任务需重拟。请你算算，达成募资目标要定多少钱？','收下尽调摘要']
    if(id==='fund')return ['询问机构意向','我是浦岸精选的负责人。我们最多报 30 元，意向 1,500 万股。按我们的态度系数 0.8 和当前市场折算，有效需求是 '+1500*.8*m+' 万股。高过限价，我们就退出。这是意向，并不保证最终配到这么多。','记录机构报价']
    return ['内部审核','本项目的模拟内控区间是 22 至 36 元，和发行人的 24 元商业底线是两回事。本轮要求实缴不少于发行量的 70%，公司包销授权为 2.5 亿元。两项都要核对。','记录内控要求']
  }
  if(id==='cfo')return ['回应最新报价',p+' 元'+(x.price<24?'低于我们的商业底线。':'符合我们的商业底线。')+'毛募资 '+(x.gross/1e8).toFixed(4)+' 亿元，'+(x.gross>=8e8?'达到目标。':'距目标还差 '+((8e8-x.gross)/1e4).toFixed(1)+' 万元。')+'再扣掉 '+x.cost/1e4+' 万元路演费，才是本次模拟净额。','记下反馈']
  if(id==='fund')return ['最新认购意向',p+' 元'+(x.price>30?'超过了 30 元上限。浦岸精选本轮退出，有效需求为 0 万股。':'在我的限价内。浦岸精选仍有 '+x.orders[1].demand+' 万股有效需求。')+'你还得看看别家的限价。','记下反馈']
  return ['复核最新方案',p+' 元'+(x.price<22||x.price>36?'超出本项目模拟内控区间，需重拟。':'在本项目模拟内控区间内。')+(x.price<24?'同时低于发行人商业底线。':'')+gate(x).status+'。'+feedback(x),'记下反馈']
}

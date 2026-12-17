import {spots} from '../interaction/npc.js'
import {venues} from './career.js'
export const districts={
 street:{
  entry:[0,3.45,'陆家嘴证券总部'],home:[-69,-3,'江畔公寓 · 家'],cafe:[-24,1,'梧桐咖啡'],food:[26,1,'弄堂本帮菜'],
  shop:[60,-3,'日夜便利'],suits:[-22,26,'江畔裁缝'],snack:[68,26,'南市点心'],
  metro:[-57,26,'陆家嘴站 · 地铁广场'],park:[5,38,'中心绿地'],dock:[-28,53,'滨江步道'],pier:[53,52,'轮渡码头'],garden:[-18,-32,'银杏花园'],east:[68,-32,'世纪书亭'],
  shopbench:[64.76,-1.09,'便利店外长椅'],westbench:[-6.42,6.46,'总部西长椅'],riverside:[15,53.48,'滨江长椅'],plaza:[6.42,6.46,'总部前长椅'],fruit:[53.8,.11,'时令鲜果摊'],vend:[56.98,-2.16,'自助售货机']
 },
 client:{down:[0,9.5,'电梯厅'],interview:[-5,1.4,'林经理 · 客户访谈'],archive:[5.2,-2.1,'资料室 · 调取原件']},
 control:{down:[0,9.5,'电梯厅'],quality:[0,-.1,'周老师 · 质控复核'],manual:[-8,-5,'案例阅览区']},
 boardroom:{down:[0,9.5,'电梯厅'],committee:[-3.7,1.8,'秦总 · 项目汇报'],suite:[8,-1,'项目经理室']},
 office:{...Object.fromEntries(Object.entries(spots).filter(([k])=>k!=='entry')),lift:[6.45,14,'总部电梯厅']},
 hub:{swap:[-6.4,9.12,'重组组 · 换股'],greenshoe:[6.4,9.12,'发行组 · 超额配售'],placement:[-6.4,-1.88,'配售组 · 先旧后新'],convert:[6.4,-1.88,'转债组 · 转股'],cashdeal:[-6.4,-13.88,'交割组 · 现金收购'],repurchase:[6.4,-13.88,'回购组 · 支出核验'],down:[0,20,'总部电梯厅'],board:[0,12,'项目委托台'],ma:[-11,9,'并购组 · 估值'],bond:[11,9,'债券组 · 询价'],abs:[-11,-2,'结构组 · ABS'],equity:[11,-2,'资本组 · 增发'],audit:[-11,-14,'财务组 · 尽调'],credit:[11,-14,'信用组 · 压力测试'],break:[0,-19,'休息区 · 茶水吧'],canteen:[11,18.15,'员工食堂 · 取餐口']},
 home:{leave:[0,7,'出门'],bed:[-4,-3.6,'卧室 · 睡到早上'],closet:[4,-4,'衣柜 · 换装'],sofa:[-4,2,'客厅 · 小憩'],fridge:[5,1.6,'餐吧 · 简餐']}
}
for(const [i,x] of [-76,-45,-28,-7,39,65,78].entries())districts.street['bench'+i]=[x,53.54,'江边座椅']
const service={cafe:[1.58,-1.9],food:[.87,3.29],shop:[-1.31,3.24],suits:[.25,-1.88],snack:[2.32,-1.86]}
for(const [k,[name]] of Object.entries(venues))districts[k]={leave:[0,k==='food'?8.52:7,'返回街区'],counter:[...service[k],name+' · 柜台']}
for(const [id,x,z,title] of [['cafe',2.43,.71,'窗边高脚椅'],['snack',3.39,3.1,'木凳'],['food',2.59,.11,'圆桌座位']])districts[id].chair=[x,z,title+' · 坐下']
export const levelsHQ={office:'1F　接待与发行中心',client:'12F　客户与资料中心',hub:'26F　投行业务中心',control:'31F　质量控制部',boardroom:'38F　汇报与项目办公室'}
export const locations={...levelsHQ,street:'陆家嘴街区',home:'江畔公寓',...Object.fromEntries(Object.entries(venues).map(([k,v])=>[k,v[0]]))}
export const buildingSites=['home','cafe','food','shop','suits','snack']
export const officeFor=to=>Object.keys(levelsHQ).find(f=>Object.hasOwn(districts[f],to))
export function nextStop(room,to){
 if(districts[room][to])return to
 const inside=!!officeFor(to)
 if(room!=='office'&&levelsHQ[room])return 'down'
 if(room==='office')return inside?'lift':'exit'
 if(room==='street')return inside?'entry':'home'
 return 'leave'
}

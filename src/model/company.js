// 虚构发行人。货币单位为元，股本单位为股，订单簿按万股展示。
export const company=Object.freeze({
  name:"陆家嘴示例科技股份有限公司", netProfit:2e8, preShares:1e8,newShares:2.5e7,
  targetProceeds:8e8,comparablePE:18,growthAdjustment:.10,
  minAcceptablePrice:24,complianceLow:22,complianceHigh:36
})
export const EPS=company.netProfit/(company.preShares+company.newShares)
export const fairValue=+(EPS*company.comparablePE*(1+company.growthAdjustment)).toFixed(2)
export const issueSizeWan=company.newShares/1e4
export const book=[
  ['青屿成长',32,2000,'积极'],['浦岸精选',30,1500,'中性'],['澄湾保险',28,3000,'积极'],
  ['远帆策略',26,1000,'谨慎'],['榆川价值',24,2500,'谨慎'],['长桥组合',22,1800,'中性']
].map(([name,limit,qty,attitude])=>({name,limit,qty,attitude}))
export const attitudeFactor={积极:1,中性:.8,谨慎:.6}
export const roadshows={
  low:{name:'基础',reach:2,retail:.85,cost:.002},
  mid:{name:'标准',reach:4,retail:1,cost:.005},
  high:{name:'密集',reach:6,retail:1.15,cost:.01}
}
export const markets={cautious:{name:'谨慎',s:.8},neutral:{name:'中性',s:1},optimistic:{name:'乐观',s:1.2}}
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))

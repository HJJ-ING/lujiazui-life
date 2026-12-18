import {book,company as C,roadshows,markets,attitudeFactor,issueSizeWan as size,clamp,fairValue as F} from './company.js'
export function validate({price,ratio,market,road,payRate=100}) {
  if(!Number.isInteger(payRate)||payRate<0||payRate>100)return '获配后缴款率请填 0 至 100 的整数。'
  if(!Number.isFinite(price)||price<10||price>50) return '发行价需在 10 至 50 元之间。'
  if(!Number.isFinite(ratio)||ratio<0||ratio>1) return '机构计划占比需在 0% 至 100% 之间。'
  if(!Object.hasOwn(markets,market)||!Object.hasOwn(roadshows,road)) return '请选择市场情景和路演投入。'
  return ''
}
export function place(inst,retail,ratio){
  // 两类投资者独立获配，未售额度只计入拟包销量，不跨类别回拨。
  const iq=size*ratio,rq=size-iq,I=Math.min(inst,iq),R=Math.min(retail,rq)
  const placed=I+R,take=Math.max(0,size-placed)
  return {iq,rq,I,R,placed,take,actual:placed>0?I/placed:0}
}
export function priceIPO(input){
  const error=validate(input)
  if(error) return {error}
  const {price:p,ratio,market,road}=input,{s}=markets[market],show=roadshows[road]
  // 限价边界包含相等，路演决定触达，态度与市场系数共同折算订单。
  const orders=book.map((o,i)=>{
    const reached=i<show.reach, affordable=p<=o.limit
    return {...o,reached,affordable,demand:reached&&affordable?o.qty*attitudeFactor[o.attitude]*s:0}
  })
  const inst=orders.reduce((a,o)=>a+o.demand,0)
  // 模拟散户对相对溢价的指数衰减反应，倍数统计配售前的需求。
  const retail=size*Math.exp(-2*(p/F-1))*s*show.retail, multiple=(inst+retail)/size
  const alloc=place(inst,retail,ratio)
  const payRate=input.payRate??100,paid=alloc.placed*payRate/100
  const abandoned=alloc.placed-paid,unplaced=alloc.take,take=unplaced+abandoned
  // 假设全额承接时的拟募资额，未过审不结算。金额按分结算，尾差留在投资者侧。
  const gross=p*C.newShares,funding=Math.round(p*take*1e6)/100
  const investor=gross-funding,cost=show.cost*C.targetProceeds,net=gross-cost
  // 首日模拟回报由相对折价、认购热度、市场情景三项组成，不是预测。
  const effects=[.45*(F-p)/F,.10*(multiple-3)/3,.03*(s-1)]
  const first=clamp(effects.reduce((x,y)=>x+y),-.30,.80)
  return {...input,...alloc,payRate,paid,abandoned,unplaced,take,orders,inst,retail,multiple,gross,funding,investor,cost,net,first,effects}
}

import {company as C,clamp} from './company.js'
import {priceIPO} from './pricing.js'
import {score} from './scoring.js'
export function compare({price,market,ratio,road,payRate=100}){
  return [0,-2,2].map(delta=>{
    const raw=+(price+delta).toFixed(2)
    const p=delta?clamp(raw,C.complianceLow,C.complianceHigh):price
    const result=priceIPO({market,ratio,road,payRate,price:p})
    return {delta,clipped:raw!==p,result,points:score(result)}
  })
}

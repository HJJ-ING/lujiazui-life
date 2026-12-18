import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {priceIPO} from '../../../src/model/pricing.js'
import {pay} from '../../../src/model/career.js'
import {score} from '../../../src/model/scoring.js'
import {issueSizeWan as size} from '../../../src/model/company.js'
const buf=fs.readFileSync(process.argv[2])
const {scenarios,filing:t}=JSON.parse(buf)
assert.ok(scenarios.length>0)
const eq=(x,y,k)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<1e-6,k)
const round=x=>Number(x.toFixed(4))
const runs=scenarios.map(q=>{
 const x=priceIPO(q)
 assert.ok(!x.error,x.error)
 const s=score(x)
 eq(x.I+x.R+x.unplaced,size,'shares')
 eq(x.funding,Math.round(x.take*10000*x.price*100)/100,'underwriting cash')
 eq(x.investor+x.funding,x.price*size*10000,'gross')
 eq(x.gross-x.cost,x.net,'net')
 eq(x.I,Math.min(size*x.ratio,x.inst),'institution')
 eq(x.R,Math.min(size*(1-x.ratio),x.retail),'retail')
 eq(s.values[3],s.base*x.paid/size,'allocation score')
 eq(x.paid+x.take,size,'payment conservation')
 eq(x.paid,(x.I+x.R)*x.payRate/100,'paid')
 eq(x.take,x.abandoned+x.unplaced,'separate shortages')
 const valid=x.price>=32&&x.price<=36&&x.paid>=1750-1e-8&&x.funding<=250000000
 assert.equal(s.eligible,valid)
 return {...q,status:s.status,reasons:s.reasons,paidWan:round(x.paid),abandonedWan:round(x.abandoned),unplacedWan:round(x.unplaced),riskPoints:round(s.values[5]),reward:valid?pay(1800,s.total):0,diagnostic:!valid,instWan:x.inst,retailWan:round(x.retail),multiple:round(x.multiple),Iwan:x.I,Rwan:round(x.R),takeWan:round(x.take),fundingYuan:x.funding,grossYuan:x.gross,netYuan:x.net,base:round(s.base),adjusted:round(s.values[3]),score:s.total}
})
for(const k of ['online','offline']){
 const z=t[k]
 for (const n of [z.paid,z.abandoned,z.assigned]) assert.ok(Number.isSafeInteger(n)&&n>=0)
 assert.equal(z.paid+z.abandoned,z.assigned,k+' settlement')
}
assert.equal(t.online.assigned+t.offline.assigned,t.shares,'issue size')
const shares=t.online.abandoned+t.offline.abandoned
assert.equal(shares,t.underwritten,'residual')
assert.equal(shares*t.priceFen,t.amountFen,'amount in fen')
// Full grid at 100% payment. The boundary checks above also exercise nonpayment.
const grid=[]
for(const market of ['cautious','neutral','optimistic']){
 let tested=0,accepted=0,mastered=0,excellent=0,best=-1,example=null
 for(let cent=1000;cent<=5000;cent++)for(const road of ['low','mid','high'])for(let pct=0;pct<=100;pct++){
   const x=priceIPO({market,road,price:cent/100,ratio:pct/100})
   const s=score(x)
   tested++
   assert.equal(s.eligible,cent>=3200&&cent<=3600&&x.paid>=1750-1e-8&&x.funding<=250000000)
   if(!s.eligible){assert.ok(s.total<=50);continue}
   accepted++
   if(s.total>=80)mastered++
   if(s.total>=90)excellent++
   if(s.total>best){best=s.total;example={price:x.price,road,instPct:pct}}
 }
 assert.ok(mastered>0,'No qualifying mandate in '+market)
 assert.ok(excellent>0)
 assert.equal(tested,4001*3*101)
 grid.push({market,tested,accepted,mastered,excellent,best,example})
}
let previous=Infinity
for(let p=0;p<=100;p++){
 const x=priceIPO({market:'neutral',price:32.01,road:'high',ratio:p/100})
 const risk=score(x).values[5]
 assert.ok(risk<previous,'Increasing commitment did not lower risk score')
 previous=risk
}
console.log(JSON.stringify({grid,strictlyDecreasingRiskSteps:100,inputSHA256:createHash('sha256').update(buf).digest('hex'),runs,settlement:{issuer:t.issuer,shares,amountYuan:t.amountFen/100,pct:round(shares/t.shares*100)},checks:'PASS'},null,2))

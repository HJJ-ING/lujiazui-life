import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {priceIPO} from '../../../src/model/pricing.js'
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
 eq(x.I+x.R+x.take,size,'shares')
 eq(x.funding,Math.round(x.take*10000*x.price*100)/100,'underwriting cash')
 eq(x.investor+x.funding,x.price*size*10000,'gross')
 eq(x.gross-x.cost,x.net,'net')
 eq(x.I,Math.min(size*x.ratio,x.inst),'institution')
 eq(x.R,Math.min(size*(1-x.ratio),x.retail),'retail')
 eq(s.values[3],s.base*(x.I+x.R)/size,'allocation score')
 return {...q,instWan:x.inst,retailWan:round(x.retail),multiple:round(x.multiple),Iwan:x.I,Rwan:round(x.R),takeWan:round(x.take),fundingYuan:x.funding,grossYuan:x.gross,netYuan:x.net,base:round(s.base),adjusted:round(s.values[3]),score:s.total}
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
console.log(JSON.stringify({inputSHA256:createHash('sha256').update(buf).digest('hex'),runs,settlement:{issuer:t.issuer,shares,amountYuan:t.amountFen/100,pct:round(shares/t.shares*100)},checks:'PASS'},null,2))

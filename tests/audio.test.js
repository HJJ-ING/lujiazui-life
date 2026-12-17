import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {levels,preferences,ground,nightAt,landscape,spatial} from '../src/audio/soundscape.js'
import {createLife,dine,meals} from '../src/model/career.js'
import {districts} from '../src/model/places.js'
const at=(room,x,z,t=600)=>landscape(room,{x,z},0,t)
test('首次开启、静音和损坏音量设置都不会越界',()=>{
 assert.deepEqual(preferences(null),levels)
 assert.deepEqual(preferences({world:-8,music:110,master:Infinity,steps:10.8,mute:true}),
   {...levels,world:0,music:100,steps:11,mute:true})
 assert.equal(preferences({mute:'false'}).mute,false)
})
test('白天与夜晚曲目及公园环境按游戏钟切换',()=>{
 assert.deepEqual([0,404,405,1079,1080,1439].map(nightAt),[true,true,false,false,true,true])
 const day=at('street',5,30,650).mix,night=at('street',5,30,1100).mix
 assert.ok(day.birds&&!day.insects&&night.insects&&!night.birds)
 assert.ok(day.roads.vol>night.roads.vol)
})
test('声源左、右随镜头反转，远离时衰减至零',()=>{
 const p={x:0,z:0}
 const left=spatial(p,0,-3,0,10),right=spatial(p,Math.PI,-3,0,10)
 assert.ok(left.pan<0&&right.pan>0&&left.gain===right.gain)
 assert.ok(left.gain>spatial(p,0,-8,0,10).gain)
 assert.equal(spatial(p,.1,13,10,10).gain,0)
})
test('从道路走到滨江，水声升高，喷泉只在绿地附近',()=>{
 const road=at('street',0,14).mix,water=at('street',-28,53).mix
 assert.ok(!road.water&&water.water.vol>.4&&water.roads.vol<road.roads.vol)
 assert.ok(at('street',5,30).mix.fountain&&!water.fountain)
})
test('四种脚步材质与地面对应',()=>{
 assert.equal(ground('street',{z:14}),'stone')
 assert.equal(ground('street',{z:53}),'wood')
 assert.equal(ground('office',{z:12}),'tile')
 assert.equal(ground('hub',{x:11,z:18}),'tile')
 assert.equal(ground('hub',{x:-11,z:9}),'soft')
 assert.equal(ground('home',{x:-3,z:2}),'soft')
})
test('工位有键盘声，员工食堂有餐具和烹饪声，公寓安静',()=>{
 const desk=at('hub',-11,9),lunch=at('hub',11,18),home=at('home',-4,-3)
 assert.ok(desk.sources.some(s=>s.clips.includes('keya')))
 assert.ok(!desk.mix.dining&&lunch.mix.dining&&lunch.mix.pan)
 assert.ok(lunch.sources.some(s=>s.clips.includes('tray')))
 assert.ok(!home.mix.dining&&!home.mix.office&&home.sources.length===0)
})
test('商店有各自的声音，餐厅在用餐高峰更热闹',()=>{
 for(const [room,clip] of Object.entries({cafe:'latte',food:'tray',snack:'tray',suits:'sew',shop:'till'}))
   assert.ok(at(room,0,-1.8).sources.some(s=>s.clips.includes(clip)))
 assert.ok(at('food',0,0,720).mix.dining.vol>at('food',0,0,900).mix.dining.vol)
})
test('各个目的地的音频和全部短提示均能找到，离线启动页内素材与源码相同',()=>{
 const folder=new URL('../audio/',import.meta.url)
 const names=new Set(['day','night','hint','take','confirm','reward','retry','checkout','door','page','lift','wake','stamp','bag','tray','sip','pour','till','dish','pass'])
 for(const [room,places] of Object.entries(districts))for(const [x,z] of Object.values(places))for(const t of [545,1170]){
   const {mix,sources}=at(room,x,z,t)
   for(const n of Object.keys(mix))names.add(n)
   for(const s of sources)for(const n of s.clips)names.add(n)
 }
 for(const k of ['stone','wood','tile','soft'])for(let i=0;i<3;i++)names.add(k+i)
 const files=readdirSync(folder).filter(x=>x.endsWith('.mp3'))
 const html=readFileSync(new URL('../启动游戏.html',import.meta.url),'utf8')
 const bank=JSON.parse(html.match(/const embedded=(\{[^\n]+\})/)[1])
 assert.equal(Object.keys(bank).length,files.length)
 for(const n of names)assert.ok(bank[n],n)
 for(const file of files)assert.equal(readFileSync(new URL(file,folder)).toString('base64')===bank[file.slice(0,-4)],true,file)
})
test('员工餐直接用餐，余额不足不扣款，跨日时间准确',()=>{
 for(const [k,[name,price]] of Object.entries(meals)){
   const l=createLife()
   l.time=1430;l.hunger=25;l.cash=price-1
   const before=structuredClone(l)
   assert.equal(dine(l,k),false)
   assert.deepEqual(l,before)
   l.cash=price
   assert.ok(dine(l,k))
   assert.ok(l.hunger>25&&l.hunger<=100&&l.cash===0)
   assert.equal(l.time,15);assert.equal(l.day,2)
   assert.ok(l.ledger[0].label.includes(name));assert.equal(l.earned,0)
 }
})

import {T,group,cyl,box,beam,ball,label} from './kit.js'
const glaze=0xf8f1e5,wood=0x774225,tan=0xddab63,tea=0x104638
const clamp=x=>Math.max(0,Math.min(1,x))
export function handProps(body){
 const root=group(body),groups={},targets=[]
 function item(id){return groups[id]=group(root)}
 const cup=item('coffee')
 cyl(cup,glaze,0,0,0,.037,.147,36,1.28);cyl(cup,tea,0,.002,0,.042,.064,32,1.11)
 cyl(cup,0x37251c,0,.077,0,.05,.014,36);cyl(cup,0x40332f,0,.085,0,.045,.01,36)
 const bottle=item('drink')
 cyl(bottle,0x88b5ba,0,0,0,.032,.16,32);cyl(bottle,0xefaa59,0,0,0,.0326,.087,32)
 cyl(bottle,0x689dac,0,.096,0,.032,.032,32,.45);cyl(bottle,tea,0,.117,0,.016,.016,24)
 const toast=item('toast')
 for(let i=0;i<6;i++)box(toast,[tan,glaze,0x698641,0xb84327,glaze,tan][i],0,(i-2.5)*.012,0,.102,.014,.09)
 const cake=item('chestnut')
 for(let i=0;i<5;i++)cyl(cake,[0xc28a54,glaze,0x814222,glaze,0xc68d55][i],0,.012*i-.024,0,.044,.014,24)
 ball(cake,0x783d1e,.012,.038,0,.011,1,2)
 const pastry=item('pastry')
 for(const s of [-1,1])for(let j=0;j<4;j++){
   const part=cyl(pastry,[0xd89950,0xa45324,0xeab16b,0x8d4823][j],s*.027,.005,0,.034-j*.006,.037+.001*j,22)
   part.rotation.x=Math.PI/2
 }
 const bun=item('bun')
 ball(bun,glaze,0,0,0,.05,.76,3)
 for(let i=0;i<10;i++){const a=i*.628;ball(bun,0xedd7b2,Math.sin(a)*.015,.03,Math.cos(a)*.015,.009,1.8,1)}
 const orange=item('orange')
 for(let k=0;k<3;k++){
   const piece=ball(orange,k===1?0xffb347:0xf08017,(k-1)*.014,0,0,.014,2,3)
   piece.scale.z*=2.6;piece.rotation.x=.35
 }
 const bowl=item('bowl')
 cyl(bowl,glaze,0,0,0,.056,.076,42,1.83);cyl(bowl,0xb07334,0,.037,0,.099,.006,32)
 const noodle=group(bowl),pieces=group(bowl),fruit=group(bowl)
 for(let i=0;i<14;i++){
   const loop=new T.Mesh(new T.TorusGeometry(.025+.004*(i%6),.0043,6,24),new T.MeshLambertMaterial({color:i%5===4?0x40672f:0xdfb564}))
   loop.rotation.set(1.5+.21*Math.sin(i),0,.71*i);loop.position.set(Math.sin(i)*.043,.047+.004*(i%3),Math.cos(i)*.043)
   noodle.add(loop)
 }
 for(let i=0;i<26;i++){
   const a=i*2.4,l=.017*Math.sqrt(i)
   ball(fruit,[0xe2482c,0xffb84a,0x8cc254,0xa9343d][i%4],l*Math.sin(a),.049,l*Math.cos(a),.02,.91,1)
   ball(pieces,[0xe7cf98,0x608539,0x873c26,0xf4ecd6][i%4],l*Math.sin(a),.044,l*Math.cos(a),.018,.7,1)
 }
 const chop=item('sticks')
 for(const s of [-1,1])beam(chop,wood,[s*.007-.172,.067,.009],[s*.001,.0,0],.0033)
 const morsel=ball(chop,0xd79e57,.001,0,0,.014,1,2)
 const book=item('book')
 for(const s of [-1,1]){
   const edge=group(book);edge.rotation.z=s*.19
   box(edge,0x264143,.084*s,0,0,.169,.008,.225)
   box(edge,glaze,.084*s,.009,0,.162,.014,.216)
   for(let i=0;i<16;i++){
    const w=i%6===0?.08:.128
    box(edge,i===0?tea:0x767677,.084*s,.017,.09-.0113*i,w,i===0?.0017:.001,i===0?.006:.0018)
   }
 }
 const leaf=group(book,0,.018,0);box(leaf,0xfff9e3,.079,0,0,.158,.002,.21)
 for(let i=0;i<14;i++)box(leaf,0x9c9487,.078,.0016,.086-.012*i,.124,.001,.0015)
 const bag=item('take')
 box(bag,0xba8956,0,0,0,.188,.203,.108)
 for(const s of [-1,1]){
   box(bag,0xd8aa73,0,.09,.051*s,.188,.038,.011)
   for(let j=-1;j<=1;j+=2)beam(bag,wood,[.048*j,.1,s*.036],[.048*j,.166,s*.011],.005)
   beam(bag,wood,[-.048,.166,.011*s],[.048,.166,.011*s],.005)
 }
 label(bag,'SHANGHAI',0,0,.055,.148,.034,'#454333','#e9cd9c')
 const can=item('can')
 cyl(can,0x1a6780,0,0,0,.113,.222,28);cyl(can,0x41bbae,0,.11,0,.124,.016,32)
 beam(can,0x1e7284,[0,-.061,.07],[0,.07,.364],.026)
 beam(can,tan,[0,.07,.364],[0,.088,.42],.043)
 for(let i=0;i<9;i++){
   const a=i*.349,b=(i+1)*.349
   beam(can,tea,[0,.09+.125*Math.sin(a),.098*Math.cos(a)],[0,.09+.125*Math.sin(b),.098*Math.cos(b)],.013)
 }
 const streams=Array.from({length:14},()=>ball(root,0x9fd9d9,0,0,0,.006,2.5))
 function show(action,w,dy){
  targets[0]=targets[1]=null
  root.visible=!!action&&w>.018&&action.kind!=='sit'
  if(!root.visible)return
  for(const p of Object.values(groups))p.visible=false
  for(const a of streams)a.visible=false
  const {u,kind,id}=action
  dy-=action.offset||0
  const lift=Math.sin(clamp((u-.15)/.7)*Math.PI)**1.18
  const put=(o,x,y,z,r=0)=>{o.visible=true;o.scale.setScalar(Math.min(1,w*1.41));o.position.set(x,y+dy,z);o.rotation.x=r}
  const hand=(i,x,y,z)=>{targets[i]=[x,y+dy,z,1]}
  if(kind==='drink'||kind==='bite'){
    const drink=kind==='drink',o=drink?['iced','oolong','water'].includes(id)?bottle:cup:id==='citrus'?orange:id==='bread'?pastry:id==='cake'?cake:['soup','bun'].includes(id)?bun:toast
    const x=-.196+.18*lift,y=1.012+lift*(drink?.529:.567),z=.316-(drink?.064:.116)*lift
    const r=drink?-lift*(o===bottle?1.1:.94):.1*lift
    put(o,x,y,z,r);hand(0,x-.056,y-.038,z-.084)
    if(!drink&&u>.53)o.scale.multiplyScalar(1-.26*clamp((u-.53)/.08))
  }else if(kind==='read'){
    const v=clamp((u-.43)/.205),move=Math.sin(v*Math.PI)
    put(book,0,1.174+.025*lift,.365,.57+.05*lift)
    leaf.rotation.z=.17+v*2.795
    hand(0,-.17+.245*move,1.137+.185*move,.251+.083*move)
    hand(1,.17,1.134,.255)
  }else if(kind==='meal'){
    const a=clamp((u-.165)/.686),s=Math.sin(Math.PI*a)**1.7
    noodle.visible=id==='noodle';fruit.visible=id==='fruitcup'
    pieces.visible=!noodle.visible&&!fruit.visible
    put(bowl,.053,1.233+.066*s,.332)
    hand(1,.136,1.211+.074*s,.229)
    const x=-.014+.037*(1-s),y=1.289+.287*s,z=.352-.143*s
    put(chop,x,y,z);chop.rotation.z=-.36+.89*s;morsel.visible=a<.53
    hand(0,x-.183,y+.079-.141*s,z-.073)
  }else if(kind==='take'){
    const arc=.155*Math.sin(u*6.28),reach=.244+arc
    put(bag,-.229,.894+.153*lift,reach)
    bag.rotation.x=.159*Math.sin(u*6.28-.47)*w
    bag.rotation.z=.051*Math.cos(u*6.28)
    hand(0,-.216,1.037+.153*lift,reach-.108+.026*Math.sin(u*6.28-.47))
  }else if(kind==='water'){
    const pitch=.39+.54*lift
    put(can,-.11,.928,.399,pitch)
    hand(0,-.135,.928+.202*Math.cos(pitch),.302+.202*Math.sin(pitch))
    hand(1,.006,.863,.316)
    for(const [i,o] of streams.entries()){
      const v=(u*7+i/14)%1;o.visible=lift>.34
      o.position.set(-.11+Math.sin(i)*.018,.919+.088*Math.cos(pitch)-.42*Math.sin(pitch)-.54*v*v,.403+.42*Math.cos(pitch)+.088*Math.sin(pitch)+.173*v+.027*Math.cos(i))
    }
  }
 }
 return {show,targets}
}

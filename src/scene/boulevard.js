import {T,box,cyl,beam,group,canvas,sign,noise,shadow,glow} from './kit.js'
import {air} from './horizon.js'
import {finish,slab} from './surface.js'

// The road samples a live, reduced-size mirror view. Ripples use world units
// to keep the pools stationary when the player pans or moves forward.
const mirror={value:null},proj={value:new T.Matrix4()},wet={value:0}
export function asphalt(g,x,y,z,w,d,u,v){
 const m=finish('asphalt_02',u,v,0xaaaeb4)
 if(!m.userData.road){
   m.userData.road=true
   m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{mirror,proj,wet,darkness:air.dark,amber:air.gold,sunDir:air.sun})
    shader.vertexShader='varying vec3 ground;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      ground=(modelMatrix*vec4(transformed,1.)).xyz;
      #ifdef USE_INSTANCING
        ground=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #endif`)
    shader.fragmentShader=`
    varying vec3 ground;
    uniform sampler2D mirror;
    uniform mat4 proj;
    uniform vec3 sunDir;
    uniform float wet,amber,darkness;
    float h2(vec2 p){
      vec3 a=fract(p.xyx*vec3(.113,.117,.136));a+=dot(a,a.yzx+24.41);
      return fract((a.x+a.y)*a.z);
    }
    float mottled(vec2 p){
     vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(h2(a),h2(a+vec2(1.,0.)),f.x),mix(h2(a+vec2(0.,1.)),h2(a+vec2(1.)),f.x),f.y);
    }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=ground.xz;
      vec3 ray=normalize(ground-cameraPosition);
      float grit=mottled(q*vec2(14.,28.))-.5;
      float pool=smoothstep(.25,.79,mottled(q*vec2(.41,.85))*.55+.27*mottled(q*3.)+.19*mottled(q*.25)+grit*.11);
      float fres=pow(clamp(1.+ray.y,0.,1.),3.);
      float laneDist=min(abs(q.y+21.),min(abs(q.y-14.),abs(q.y-45.)));
      float streak=abs(abs(laneDist-1.91)-.77);
      float stripe=1.-smoothstep(.05,.38,streak+grit*.12);
      outgoingLight*=.93-.18*stripe-.25*wet;
      if(wet>.001){
       vec4 mpos=proj*vec4(ground,1.);
       vec2 uv=.5+.5*mpos.xy/mpos.w;
       float edge=smoothstep(0.,.085,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
       float r=mix(.018,.004,pool);
       uv+=vec2(grit*.31,mottled(q*vec2(3.,20.))-.5)*r;
       vec3 reflection=texture2D(mirror,uv).rgb*.46+
         .27*(texture2D(mirror,uv+vec2(.0008,r)).rgb+texture2D(mirror,uv-vec2(.0008,r)).rgb);
       float a=wet*edge*(.081+.5*fres)*(.38+.84*pool+.19*stripe);
       outgoingLight=mix(outgoingLight,reflection,a);
      }
      float gleam=pow(max(0.,dot(reflect(ray,vec3(0.,1.,0.)),sunDir)),65.);
      outgoingLight+=vec3(1.,.49,.19)*gleam*(.085+.19*pool)*amber;
      #include <opaque_fragment>`)
   }
   m.customProgramCacheKey=()=> 'wet-avenue'
 }
 return slab(g,m,x,y,z,w,d)
}
export function roadMirror(renderer,scene,camera){
 const other=new T.PerspectiveCamera(),aim=new T.Vector3(),pv=proj.value
 const target=new T.WebGLRenderTarget(640,360,{depthBuffer:true,stencilBuffer:true})
 target.texture.name='Boulevard reflection'
 const plane=new T.Plane(),normal=new T.Vector3(0,1,0),clip=new T.Vector4(),q=new T.Vector4()
 let previous=-1
 return function reflect(intensity,t,force){
  wet.value=0
  if(intensity<=.01||camera.position.y<.3)return
  if(!force&&t-previous<.033&&t>=previous){wet.value=intensity;return}
  previous=t
  const w=Math.round(Math.min(848,Math.max(420,renderer.domElement.width*.52)))
  target.setSize(w,Math.max(210,Math.round(w/camera.aspect)))
  other.position.copy(camera.position);other.position.y=.04-camera.position.y
  camera.getWorldDirection(aim);aim.y=-aim.y
  other.up.set(0,-1,0);other.lookAt(aim.add(other.position))
  other.updateMatrixWorld()
  other.projectionMatrix.copy(camera.projectionMatrix)
  // Oblique near plane keeps the hidden side of the pavement out of the mirror.
  plane.set(normal,-.055).applyMatrix4(other.matrixWorldInverse)
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  const a=other.projectionMatrix.elements
  q.set((Math.sign(clip.x)+a[8])/a[0],(Math.sign(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14])
  clip.multiplyScalar(2/clip.dot(q))
  a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w
  pv.multiplyMatrices(other.projectionMatrix,other.matrixWorldInverse)
  mirror.value=null
  const last=renderer.getRenderTarget()
  try{renderer.setRenderTarget(target);renderer.render(scene,other)}
  finally{renderer.setRenderTarget(last);mirror.value=target.texture}
  wet.value=intensity
 }
}

const cache=new Map()
function lightPaint(key,tint){
 if(!cache.has(key)){
  const m=canvas(128,128,(c,w)=>{
    const a=c.createRadialGradient(64,64,0,64,64,64)
    for(const [at,v] of [[0,1],[.051,.6],[.13,.25],[.25,.092],[.51,.023],[1,0]])a.addColorStop(at,'rgba(255,255,255,'+v+')')
    c.fillStyle=a;c.fillRect(0,0,w,w)
  })
  m.alphaTest=0;m.blending=T.AdditiveBlending;m.depthWrite=false;m.color.setHex(tint);m.fog=false
  cache.set(key,m)
 }
 return cache.get(key)
}
export function lamp(g,x,z,side,points){
 const a=group(g,x,0,z);a.rotation.y=side>0?0:Math.PI
 const metal=0x343942
 cyl(a,metal,0,.325,0,.128,.64,16,.81)
 cyl(a,0x595854,0,.076,0,.182,.135,16)
 for(const y of [.24,.29,2.123,4.36])cyl(a,0x8c9294,0,y,0,y<.3?.135:.086,.023,16)
 beam(a,metal,[0,4.06,0],[0,4.749,1.28],.032)
 beam(a,metal,[0,4.57,0],[0,4.822,1.44],.057)
 box(a,metal,0,4.794,1.54,.352,.123,.931)
 box(a,glowPanel,0,4.723,1.57,.303,.05,.846)
 const origin=z+1.57*side
 points.push([x,origin])
 const halo=lightPaint('bulb',0xffdb9c)
 lampMat??=new T.SpriteMaterial({map:halo.map,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:0xffeacc})
 const flare=new T.Sprite(lampMat)
 flare.scale.set(2.36,2.36,1);flare.position.set(0,4.65,1.57);a.add(flare)
 slab(a,lightPaint('street',0xffdd9c),0,.054,1.57,15.5,14.3)
 slab(a,lightPaint('stripe',0xffd59b),0,.058,2.14,1.24,10.31)
}
let lampMat
const glowPanel=glow(0xffecc7)
export function beams(g,len){
 for(let s of [-1,1]){
   const x=len*.5
   slab(g,lightPaint('beam',0xd7e5ff),x+2.65,.058,.659*s,9.35,2.86)
   slab(g,lightPaint('rear',0xfe3122),-x-.436,.056,.585*s,2.71,1.06)
   for(let k of [1,-1])sign(g,k>0?lightPaint('lamp',0xe2eaff):lightPaint('red',0xff220d),k*(x+.038),.756,s*.58,1.41,.543,Math.PI/2)
 }
}
export function illuminated(night,amber,wetness){
 if(lampMat)lampMat.opacity=night*.61+amber*.171
 const gain=night+.31*amber
 for(const [key,m] of cache)m.opacity=({street:.194*gain,stripe:.076*gain*wetness,beam:.149*gain,rear:.33*gain,red:.5*gain+.071,lamp:.68*gain+.061})[key]||0
}
export function roadDetails(g,roads){
 const curb=finish('concrete_pavement',1,.24,0xd4cfc5,1.46)
 for(const z of roads)for(const s of [-1,1]){
   const b=z+s*4.108
   for(let i=-87;i<87;i++){
    if(Math.abs(Math.abs(i)-42)<5||[-69,-52,-25,0,25,52,69].some(a=>Math.abs(i-a)<3))continue
    box(g,curb,i,.026,b,.989,.105,.229)
    if((i+91)%9===0){
     box(g,0x181a19,i,.022,b-s*.322,.584,.029,.296)
     for(let j=-4;j<=4;j++)box(g,0x565855,i+j*.059,.043,b-s*.322,.027,.016,.31)
    }
   }
   for(let i=-83;i<84;i+=14){
     const a=i+.43*s
     cyl(g,0x373938,a,.018,z+s*.73,.34,.031,28)
     cyl(g,0x575859,a,.035,z+s*.73,.313,.012,28)
     for(let j=-3;j<=3;j++)box(g,0x343536,a,.043,z+s*.73+j*.068,.53-.048*Math.abs(j),.008,.019)
   }
 }
 for(const x of [-42,42])for(const z of [-21,14]){
   // Signal arms on opposite corners leave the existing crossing clear.
   for(const s of [-1,1]){
    const a=group(g,x+4.21*s,0,z+4.17*s);if(s===1)a.rotation.y=Math.PI
    cyl(a,0x505558,0,2.81,0,.084,5.62,12,.75)
    beam(a,0x505558,[0,5.43,0],[0,5.43,6.63],.074)
    beam(a,0x505558,[0,4.81,0],[0,5.43,2.06],.042)
    for(const k of [2.22,5.89]){
     box(a,0x181e22,0,4.996,k,.274,1.04,.374)
     for(const h of [-1,0,1])cyl(a,h===-1?mint:0x283539,.164,4.99+h*.315,k,.128,.092,14).rotation.z=1.57
    }
    box(a,0x195985,0,5.061,4.036,.12,.69,2.717)
    sign(a,panel(),.07,5.062,4.036,2.67,.667,1.57)
   }
 }
}
const mint=glow(0x5cf0ad)
let roadPlate
function panel(){
 return roadPlate??=canvas(768,192,(c,w,h)=>{
  c.fillStyle='#1b536e';c.fillRect(0,0,w,h)
  c.strokeStyle=c.fillStyle='#ecf5ff';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12)
  c.font='bold 92px Microsoft YaHei';c.fillText('↑    陆家嘴环路',53,104)
  c.font='44px Arial';c.fillText('LUJIAZUI   RING   ROAD',217,164)
 })
}

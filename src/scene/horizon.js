import * as T from '../../vendor/three.module.js'
import {photos} from './library.js'
export const air={sun:{value:new T.Vector3(.63,.7,.2).normalize()},gold:{value:0},wet:{value:.3},dark:{value:0}}
const dusk={value:0},clock={value:0},cache=new Map()
function sample(name){
 if(typeof window==='undefined')return null
 if(!cache.has(name)){
  const t=new T.TextureLoader().load(photos[name]||'texture/'+name+'.webp')
  t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=2
  cache.set(name,t)
 }
 return cache.get(name)
}
function uniforms(){
 return {dusk,clock,sol:air.sun,amber:air.gold,damp:air.wet,river:{value:sample('river')},city:{value:sample('bund')},clouds:{value:sample('clouds')}}
}
const panorama=`
 uniform sampler2D river,city,clouds;
 uniform float dusk,clock,damp,amber;
 uniform vec3 sol;
 vec2 sphere(vec3 d){return vec2(.5+atan(d.z,d.x)*.15915494,.5+asin(clamp(d.y,-1.,1.))*.31830989);}
 vec3 sceneView(vec3 d){
   vec2 uv=sphere(d);
   vec3 sun=texture2D(river,uv+vec2(.32,.0)).rgb;
   vec3 cloud=texture2D(clouds,uv).rgb;
   float a=smoothstep(.035,.17,d.y);
   vec3 color=mix(sun,cloud*vec3(.79,.93,1.06),a);
   vec3 night=texture2D(city,uv+vec2(.39,-.005)).rgb;
   float beam=max(0.,dot(normalize(d),sol));
   float edge=pow(max(0.,1.-abs(d.y)),4.);
   vec3 rain=vec3(.61,.684,.8)*(.24+.33*dot(color,vec3(.26,.62,.12)));
   color=mix(color,rain,damp*.65);
   vec3 warm=mix(vec3(.55,.325,.24),vec3(.18,.26,.39),smoothstep(.05,.67,d.y));
   color=mix(color,color*warm*.64+warm*(.38+.55*edge),amber);
   color+=vec3(1.,.54,.26)*amber*(.46*pow(beam,9.)+1.31*pow(beam,120.)+2.1*pow(beam,1300.));
   color+=vec3(1.,.89,.62)*(1.-damp)*smoothstep(.99975,.99991,beam)*4.;
   return mix(color,night*.74+vec3(.0038,.006,.016),dusk);
 }`
export function backdrop(){
 return new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:uniforms(),
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
   fragmentShader:panorama+`
   varying vec3 v;
   void main(){
     vec3 dir=normalize(v);
     dir.y=max(dir.y,-.009);
     gl_FragColor=vec4(sceneView(normalize(dir)),1.);
     #include <colorspace_fragment>
   }`
 })
}
const vtx=`
 varying vec3 p,n;
 void main(){
  vec4 local=vec4(position,1.);
  vec3 norm=normal;
  #ifdef USE_INSTANCING
   norm=mat3(instanceMatrix)*normal;
   local=instanceMatrix*local;
  #endif
  n=normalize(mat3(modelMatrix)*norm);
  vec4 world=modelMatrix*local;
  p=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
const glass=new Map()
export function curtain(k=0){
 k=Math.abs(k)%4
 if(glass.has(k))return glass.get(k)
 const m=new T.ShaderMaterial({uniforms:{...uniforms(),tint:{value:new T.Color([0x90b8d1,0xacc1be,0x628db4,0xbcb1a9][k])}},vertexShader:vtx,
 fragmentShader:panorama+`
   varying vec3 p,n;
   uniform vec3 tint;
   float rand(vec2 q){vec3 a=fract(q.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   void main(){
     vec3 normalDir=normalize(n),viewDir=normalize(p-cameraPosition);
     vec2 uv=vec2(abs(n.x)>.65?p.z:p.x,p.y)/vec2(1.32,2.72);
     vec2 c=floor(uv),f=fract(uv);
     float r=rand(c),b=rand(floor(c/vec2(3.,1.)));
     vec3 R=reflect(viewDir,normalDir);
     R.y=R.y*.53+.018*(r-.5);
     R.x+=.013*sin(f.y*3.14)+r*.012;
     vec3 image=sceneView(normalize(R));
     float fres=pow(1.-abs(dot(viewDir,normalDir)),3.);
     vec3 base=mix(tint*.15,image*mix(tint,vec3(1.),.27),.41+fres*.46+.18*b);
     base+=step(.54,b)*vec3(.069,.061,.051)*smoothstep(b-.31,b,f.y)*(.7+.3*sin(f.y*145.));
     base*=.78+.28*r;
     base*=mix(vec3(1.),vec3(.43,.54,.75),dusk);
     base+=vec3(.6,.29,.14)*pow(max(0.,dot(normalize(R),sol)),25.)*amber;
     float lit=step(.967-dusk*.48,b)*step(.29,r);
     vec3 inside=mix(vec3(.95,.61,.27),vec3(.87,.97,1.),r*r)*(.15+.33*r);
     base=mix(base,inside,lit*.72);
     base*=.59+.41*smoothstep(.15,.21,f.y);
     vec2 edge=min(f,1.-f),aa=clamp(fwidth(uv),.001,.23);
     vec2 lines=smoothstep(vec2(.014,.012)-aa*.65,vec2(.028,.025)+aa*.65,edge);
     base=mix(vec3(.044,.061,.068),base,lines.x*lines.y);
     base+=.124*(1.-smoothstep(.017,.032+aa.x,abs(f.x-.031)))*(.35+.65*step(.2,f.y));
     float haze=smoothstep(5.,170.,distance(cameraPosition,p))*(.36+.33*damp);
     gl_FragColor=vec4(mix(base,mix(mix(vec3(.5,.585,.67),vec3(.71,.39,.24),amber),vec3(.018,.029,.059),dusk),haze),1.);
     #include <colorspace_fragment>
   }`})
 glass.set(k,m);return m
}
export function waterSurface(){
 return new T.ShaderMaterial({uniforms:uniforms(),vertexShader:vtx,fragmentShader:panorama+`
 varying vec3 p,n;
 void main(){
  vec2 q=p.xz*.96;
  float t=clock;
  float r=sin(q.x*1.42+q.y*4.2+t*.93)+sin(q.y*8.1+sin(q.x*1.6+t)+t*1.65)+.63*sin(q.x*3.2-q.y*10.8+t*.91);
  float l=sin(q.y*14.+sin(q.x*3.1+t*.82)+r*.54+t);
  vec3 eye=normalize(p-cameraPosition);
  vec3 d=reflect(eye,normalize(vec3(.021*r,1.,.036*r+.024*l)));
  vec3 light=sceneView(normalize(vec3(d.x,abs(d.y),d.z)));
  vec3 deep=mix(vec3(.031,.113,.133),vec3(.005,.019,.038),dusk);
  vec3 c=mix(deep,light,.24+.33*pow(1.-abs(eye.y),5.));
  c+=max(r+l-2.74,0.)*.45*vec3(1.,.86,.58);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
}
const lacquers=new Map()
export function coachFinish(hue,windowPane=false){
 const key=windowPane?'tinted':hue
 if(lacquers.has(key))return lacquers.get(key)
 const m=new T.MeshPhongMaterial({color:windowPane?0x182632:hue,shininess:104,specular:0x928d81,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms())
  shader.fragmentShader=panorama+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ray=normalize(vec3(vec4(-vViewPosition,0.)*viewMatrix));
    vec3 norm=normalize(vec3(vec4(normal,0.)*viewMatrix));
    vec3 direction=reflect(ray,norm);
    float edge=pow(1.-max(0.,dot(norm,-ray)),3.);
    vec3 env=sceneView(normalize(vec3(direction.x,direction.y*.48+.034,direction.z)));
    env=mix(mix(vec3(.026,.031,.04),vec3(.008),dusk),env,smoothstep(-.12,.04,direction.y));
    float glint=pow(max(0.,dot(direction,sol)),280.);
    outgoingLight=outgoingLight*${windowPane?'.28':'.78'}+env*(${windowPane?'.31':'.083'}+.41*edge+.063*max(0.,norm.y));
    outgoingLight+=glint*vec3(1.,.8,.6)*.95*(1.-dusk);
    #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>windowPane?'tint6':'enamel6'
 lacquers.set(key,m)
 return m
}
export function riverTime(t){clock.value=t}

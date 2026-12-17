import {T} from './kit.js'
import {air} from './horizon.js'

// Depth-aware contact shading, a small reconstruction filter for thin edges
// and highlights. The interface is DOM content and never passes through this lens.
export function streetLens(renderer,camera){
 const available=renderer.capabilities.isWebGL2
 if(!available)return (s,c)=>renderer.render(s,c)
 const depth=new T.DepthTexture(1,1,T.UnsignedInt248Type)
 depth.format=T.DepthStencilFormat
 const half=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{
    depthTexture:depth,samples:Math.min(4,renderer.capabilities.maxSamples),stencilBuffer:true,depthBuffer:true,
    type:half?T.HalfFloatType:T.UnsignedByteType
 })
 const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={
   source:{value:target.texture},depthBuf:{value:depth},size:{value:new T.Vector2()},
   nearZ:{value:camera.near},farZ:{value:camera.far},projScale:{value:1},
   night:air.dark,gold:air.gold,damp:air.wet,focus:{value:0}
 }
 const material=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms,
  vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 at;
   uniform vec2 size;
   uniform sampler2D source,depthBuf;
   uniform float night,gold,damp,nearZ,farZ,projScale,focus;
   const vec3 L=vec3(.26,.65,.09);
   float distAt(vec2 uv){
     float z=texture2D(depthBuf,uv).x;
     return nearZ*farZ/(farZ-(farZ-nearZ)*z);
   }
   float rel(vec2 coord,float z,float r){
     float h=z-distAt(coord);
     return clamp(h/r,-1.,1.)*(1.-smoothstep(r,4.1*r,abs(h)));
   }
   vec3 tap(vec2 shift){return texture2D(source,at+shift).rgb;}
   vec3 bloom(vec3 col){return max(vec3(0.),min(col,vec3(2.1))-vec3(.53));}
   void main(){
    float z=distAt(at);
    vec2 pixel=1./size;
    vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
    vec3 m=tap(vec2(0.)),aa=tap(dx),bb=tap(-dx),cc=tap(dy),dd=tap(-dy);
    vec3 avg=(aa+bb+cc+dd)*.25;
    vec2 g=vec2(dot(aa-bb,L),dot(cc-dd,L));
    float e=smoothstep(.026,.23,length(g));
    vec2 across=vec2(-g.y,g.x)*pixel/(length(g)+.00001);
    vec3 col=mix(m,(tap(across*.681)+tap(across*-.681))*.5,.55*e);
    col=mix(col,avg,.043+.116*e);
    float ao=0.;
    vec3 spread=bloom(avg);
    vec3 blur=vec3(0.);
    float coc=focus*smoothstep(2.7,8.4,z);
    float angle=.29;
    vec2 u=vec2(cos(angle),sin(angle));
    for(int i=0;i<8;i++){
     float f=(float(i)+.5)*.125;
     float r=.011+f*f*min(.68,.074*z+.058);
     vec2 pos=u*pixel*max(1.1,min(39.,projScale*r/z));
     if(z<49.)ao+=max(0.,rel(at+pos,z,r)+rel(at-pos,z,r)-.092);
     vec2 offset=pixel*u*(2.+f*17.);
     spread+=.5*(bloom(tap(offset))+bloom(tap(-offset)));
     if(coc>.01)blur+=tap(u*pixel*(.68+f*3.17)*coc);
     u=mat2(-.7374,.6755,-.6755,-.7374)*u;
    }
    col*=1.-clamp(ao*.061,0.,.47)*(1.-smoothstep(19.,49.,z));
    col=mix(col,blur*.125,coc*.812);
    col+=spread*(.016+.022*gold+.026*night);
    vec2 q=at-.5;
    col*=1.-.412*dot(q,q);
    col=mix(vec3(dot(col,L)),col,.904-.081*damp+.033*gold);
    col=pow(max(col,vec3(.00002)),vec3(1.035))*(1.12+.042*damp+.23*night);
    col+=vec3(.0013,.0026,.0041);
    vec3 top=max(vec3(0.),col-.62);
    col=min(col,vec3(.62))+top/(1.+top*2.48);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 const v=new T.Vector2()
 let ready=true
 return (s,cam,high,close)=>{
  if(!high||!ready)return renderer.render(s,cam)
  renderer.getDrawingBufferSize(v)
  target.setSize(v.x,v.y)
  uniforms.size.value.copy(v)
  uniforms.projScale.value=cam.projectionMatrix.elements[5]*v.y*.5
  uniforms.focus.value=close
  renderer.setRenderTarget(target)
  const gl=renderer.getContext()
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
    renderer.setRenderTarget(null);ready=false
    return renderer.render(s,cam)
  }
  try{renderer.render(s,cam)}finally{renderer.setRenderTarget(null)}
  renderer.render(screen,flat)
 }
}

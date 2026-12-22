// Post-processing: Bloom + Speed Lines (จุดต่อเติม: Motion Blur)
import {renderer,pr,uT,scene,cam} from './renderer.js';
import {T} from './three.js';
import {W,H,P,running} from './state.js';
import {$,calm,clamp,damp} from './core.js';

/* ===== Post: Bloom + Speed Lines ===== */
const gl=renderer.getContext(),HF=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
const rt=(sm=0,z=false)=>new T.WebGLRenderTarget(4,4,{type:HF?T.HalfFloatType:T.UnsignedByteType,samples:sm,depthBuffer:z});
const main0=rt(pr>1.4?2:4,true),mips=[0,1,2].map(()=>[rt(),rt()]);
const fsG=new T.BufferGeometry();fsG.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const fsC=new T.Camera(),fsS=new T.Scene(),fsM=new T.Mesh(fsG);fsM.frustumCulled=false;fsS.add(fsM);
const fx=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:'precision highp float;varying vec2 v;\n'+f});
const brM=fx({a:{value:null},px:{value:new T.Vector2()},th:{value:HF?1.15:.82}},`uniform sampler2D a;uniform vec2 px;uniform float th;
  vec3 g(vec2 o){vec3 c=min(texture2D(a,v+o*px).rgb,vec3(8.));float m=max(c.r,max(c.g,c.b));return c*smoothstep(0.,.5,m-th)*(m-th*.6)/max(m,.001);}
  void main(){gl_FragColor=vec4((g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.)))*.25,1.);}`);
const blM=fx({a:{value:null},d:{value:new T.Vector2()}},`uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,v).rgb*.227;
  c+=(texture2D(a,v+d*1.385).rgb+texture2D(a,v-d*1.385).rgb)*.3162+(texture2D(a,v+d*3.231).rgb+texture2D(a,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
const coM=fx({a:{value:null},b0:{value:mips[0][0].texture},b1:{value:mips[1][0].texture},b2:{value:mips[2][0].texture},k:{value:1},sl:{value:0},t:uT},`uniform sampler2D a,b0,b1,b2;uniform float k,sl,t;
  float h(float n){return fract(sin(n*12.9898)*43758.5453);}
  void main(){vec3 c=texture2D(a,v).rgb;c+=(texture2D(b0,v).rgb*.34+texture2D(b1,v).rgb*.3+texture2D(b2,v).rgb*.32)*k;
   if(sl>.01){vec2 q=(v-.5)*2.;float r=length(q),g=atan(q.y,q.x)/6.2831853+.5,s=0.,f=floor(t*20.);
    for(int i=0;i<2;i++){float n=i==0?110.:190.,x=g*n,id=floor(x)+float(i)*400.,z=h(id+f*3.17),st=.62+h(id*1.7+f)*.45;
     s+=step(.7,z)*smoothstep(.0,.12,.46*smoothstep(st,st+.8,r)-abs(fract(x)-.5))*(z-.45);}
    c+=vec3(.82,.93,1.)*s*sl*.42;}
   vec3 o=min(c,vec3(.75))+(1.-exp(-max(c-.75,0.)*2.))*.25; // ม้วนไฮไลต์ ไม่ให้สีแตก
   o=mix(o*12.92,1.055*pow(max(o,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,o));gl_FragColor=vec4(o,1.);}`);
const pass=(m,to)=>{fsM.material=m;renderer.setRenderTarget(to);renderer.render(fsS,fsC)};
function sizeFx(){const w=Math.max(8,W*pr|0),h=Math.max(8,H*pr|0);main0.setSize(w,h);brM.uniforms.px.value.set(1/w,1/h);mips.forEach((m,i)=>{for(const x of m)x.setSize(Math.max(2,w>>i+2),Math.max(2,h>>i+2))})}
function draw(){
  renderer.setRenderTarget(main0);renderer.render(scene,cam);const on=$('blm').checked;
  if(on){brM.uniforms.a.value=main0.texture;pass(brM,mips[0][0]);
    mips.forEach(([a,b],i)=>{const d=blM.uniforms.d.value;blM.uniforms.a.value=i?mips[i-1][0].texture:a.texture;d.set(1/a.width,0);pass(blM,b);blM.uniforms.a.value=b.texture;d.set(0,1/a.height);pass(blM,a)})}
  coM.uniforms.k.value=on?1:0;coM.uniforms.a.value=main0.texture;pass(coM,null);
}
let sl=0;
function stepLines(dt){const q=P.vel.length(),w=!running||calm?0:P.dashT>0||P.lunge?1:clamp((q-34)/45,0,.5);sl=damp(sl,w,w>sl?26:6,dt);coM.uniforms.sl.value=sl}

export {sizeFx,stepLines,draw};

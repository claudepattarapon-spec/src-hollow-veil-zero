// Post-processing: RenderPass → UnrealBloom → Speed (blur + chromatic + speed lines + vignette) → Output (ACES)
import {T,EffectComposer,RenderPass,ShaderPass,UnrealBloomPass,OutputPass} from './three.js';
import {renderer,pr,uT,scene,cam} from './renderer.js';
import {W,H,P,running,view} from './state.js';
import {tune} from './config.js';
import {cutting} from './suit.js';
import {pilot} from './pilot/index.js';
import {$,calm,clamp,damp,angD,_a} from './core.js';
import {q} from './gfx.js';

const SpeedShader={
  defines:{SAMPLES:q().blur},
  uniforms:{tDiffuse:{value:null},uSpeedRatio:{value:0},uDashPulse:{value:0},uOver:{value:0},uBlur:{value:1},uTime:uT,uTurn:{value:new T.Vector2()},uFocus:{value:new T.Vector2(.5,.5)},uAspect:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform float uSpeedRatio,uDashPulse,uOver,uBlur,uTime,uAspect;uniform vec2 uTurn,uFocus;
  float h(float n){return fract(sin(n*12.9898)*43758.5453);}
  void main(){
   vec2 q=v-.5,d=v-uFocus;float r=length(q*vec2(uAspect,1.))/length(vec2(uAspect,1.)*.5);
   float keep=smoothstep(.10,.55,length(d*vec2(uAspect,1.)));                       // ตัวผู้เล่นคมชัดเสมอ
   vec2 blur=(d*(uSpeedRatio*uSpeedRatio*.07+uDashPulse*.11)+uTurn)*uBlur*keep;
   vec2 ca=q*r*r*(uDashPulse*.020+uSpeedRatio*uSpeedRatio*.007+uOver*.006);         // แยกสีเฉพาะขอบจอ
   vec3 c;
   if(dot(blur,blur)+dot(ca,ca)>1e-8){
    float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 s=vec3(0.),w=vec3(0.);
    for(int i=0;i<SAMPLES;i++){float k=(float(i)+j)/float(SAMPLES);
     vec3 m=vec3(smoothstep(.75,.15,k),1.-abs(k*2.-1.)*.85,smoothstep(.25,.85,k));   // น้ำหนักสเปกตรัม: แดงด้านนอก น้ำเงินด้านใน
     m=mix(vec3(1.),m,step(1e-9,dot(ca,ca)));
     s+=min(texture2D(tDiffuse,v-blur*k+ca*(1.-2.*k)).rgb,vec3(12.))*m;w+=m;}
    c=s/w;
   }else c=texture2D(tDiffuse,v).rgb;
   float sl=clamp(uDashPulse+smoothstep(.55,1.,uSpeedRatio)*.45,0.,1.);
   if(sl>.01){float R=length(q*2.),g=atan(q.y,q.x)/6.2831853+.5,s=0.,f=floor(uTime*22.);
    for(int i=0;i<2;i++){float n=i==0?120.:210.,x=g*n,id=floor(x)+float(i)*400.,z=h(id+f*3.17),st=.60+h(id*1.7+f)*.45;
     s+=step(.7,z)*smoothstep(0.,.12,.46*smoothstep(st,st+.8,R)-abs(fract(x)-.5))*(z-.45);}
    c+=mix(vec3(.75,.92,1.),vec3(1.,.72,.45),uOver)*s*sl*.75;}
   c=max(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.16),0.);                        // ชดเชยสีที่ ACES ทำให้จืด
   c*=1.-smoothstep(.55,1.15,r)*(.24+uDashPulse*.14);                                // vignette
   gl_FragColor=vec4(c,1.);}`};

/* กันพิกเซลเสีย: NaN/Infinity แม้จุดเดียวจะถูก bloom กระจายจนขาวทั้งจอ จึงตรวจบิตเลขชี้กำลังโดยตรง (GPU มือถือบางรุ่นตัด isnan ทิ้ง) */
const CleanShader={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;precision highp int;varying vec2 v;uniform highp sampler2D tDiffuse;
  bool bad(vec3 c){uvec3 e=floatBitsToUint(c)&uvec3(0x7f800000u);return e.x==0x7f800000u||e.y==0x7f800000u||e.z==0x7f800000u;}
  void main(){vec3 c=texture2D(tDiffuse,v).rgb;
   if(bad(c)){vec2 p=2./vec2(textureSize(tDiffuse,0));vec3 s=vec3(0.);float n=0.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(p.x,0.):i==1?vec2(-p.x,0.):i==2?vec2(0.,p.y):vec2(0.,-p.y);vec3 q=texture2D(tDiffuse,v+o).rgb;if(!bad(q)){s+=q;n+=1.;}}c=n>0.?s/n:vec3(0.);}  // เติมด้วยสีข้างเคียง
   gl_FragColor=vec4(clamp(c,0.,40.),1.);}`};

renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
let composer,bloom,speed;
function build(){
  composer?.dispose();bloom?.dispose();speed?.dispose();
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:q().msaa});
  composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,cam));composer.addPass(new ShaderPass(CleanShader));
  bloom=new UnrealBloomPass(new T.Vector2(4,4),.55,.4,.85);bloom.highPassUniforms.smoothWidth.value=.55; // เข่านุ่ม: ผิวขาวกลางแดดไม่ระเบิดเป็นแสง
  composer.addPass(bloom);
  const old=speed?.uniforms;SpeedShader.defines.SAMPLES=q().blur;speed=new ShaderPass(SpeedShader);speed.uniforms.uTime=uT;if(old)for(const k of['uSpeedRatio','uDashPulse','uOver'])speed.uniforms[k].value=old[k].value;
  composer.addPass(speed);composer.addPass(new OutputPass());
}
build();
function sizeFx(){composer.setPixelRatio(pr);composer.setSize(W,H);const k=q().bloom;if(k!==1)bloom.setSize(W*pr*k|0,H*pr*k|0)}
function draw(){bloom.enabled=$('blm').checked;composer.render()}

let py=0,pp=0,live=false;
const FX={speed:0,dash:0}; // ค่าที่กล้องและไอพ่นอ่านต่อ
function stepPost(dt){
  const u=speed.uniforms,on=running&&!calm&&!cutting(),k=tune.mblur,D=P.dashT>0||!!P.lunge||P.boostT>.3,v=P.vel.length();
  const s=on?clamp((v-14)/44,0,1):0;FX.speed=damp(FX.speed,s,s>FX.speed?6:4,dt);
  const p=on&&D?1:0;FX.dash=damp(FX.dash,p,p>FX.dash?26:5.5,dt);
  u.uSpeedRatio.value=FX.speed;u.uDashPulse.value=calm?0:Math.max(FX.dash,Math.min(1,pilot.S.ca*.85));u.uOver.value=on?pilot.S.od*(.35+.65*FX.speed):0;u.uBlur.value=k;
  const turn=on&&live&&dt>0,yr=turn?clamp(angD(py,view.yaw)/dt,-6,6):0,pt=turn?clamp((view.pitch-pp)/dt,-4,4):0;py=view.yaw;pp=view.pitch;live=on;
  u.uTurn.value.x=damp(u.uTurn.value.x,yr*.005,18,dt);u.uTurn.value.y=damp(u.uTurn.value.y,-pt*.005,18,dt);
  _a.copy(P.pos).setY(P.pos.y+3).project(cam);u.uFocus.value.set(clamp(_a.x*.5+.5,0,1),clamp(_a.y*.5+.5,0,1));u.uAspect.value=W/H;
}

export {sizeFx,stepPost,draw,FX,build};

// ท่าไม้ตาย ZERO SINGULARITY: เปิดตัว 1.5 วิ → ฟันมิติ 5 เส้น → ลำแสง Singularity → ระเบิดปิดฉาก (เวลาในโลกช้าลง 0.12 เท่า)
import {T} from './three.js';
import {scene,cam} from './renderer.js';
import {$,V,clamp,calm,rnd,angD} from './core.js';
import {P,W,H,running,ui,view,shake,mood,unlock,time} from './state.js';
import {pilot} from './pilot/index.js';
import {suited,cutting} from './suit.js';
import {foes,damage,nearest,hurt} from './combat.js';
import {solidAt,ground} from './collision.js';
import {CFG} from './config.js';
import {burst,C,sonicBoom,ribs,jets} from './fx.js';
import {camT} from './camera.js';
import {quest} from './quest.js';
import {A} from './audio.js';

const D={cut:1.5,step:.21,rise:2.62,beam:3.15,boom:4.45,end:5.35},ON=.12,RAD=62;
let g=0,t=-1,was=false,dmgT=0,n=0,title=0,edge=0;
const c=V(),f=V(),r=V(),p0=V(),q0=V(),a=V(),b=V(),d=V(),e=V(),muz=V(),cp=V(),cl=V(),UP=V(0,1,0),cuts=Array.from({length:5},()=>({a:V(),b:V()}));
const free=()=>quest.free,ready=()=>g>=100||free(),ultActive=()=>t>=0;
/* สะสมเกจ: เรียกจาก combat.js */
function ultGain(v){if(!suited()||t>=0||g>=100)return;g=Math.min(100,g+v);if(g>=100)A.ultReady()}

/* ===== VFX ===== */
const uT={value:0},mk=(geo,frag,u={},o={})=>{const m=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:uT,...u},vertexShader:'varying vec2 u;varying vec3 p,n,v;void main(){u=uv;p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:`precision highp float;varying vec2 u;varying vec3 p,n,v;uniform float t;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n${frag}`,...o}));m.visible=false;m.frustumCulled=false;scene.add(m);return m};
const PRE={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
// รอยฟันมิติ: แกนดำมืดในขอบแสง
const slashes=cuts.map((_,i)=>mk(new T.PlaneGeometry(1,1),`uniform float k,o,s;void main(){float x=u.x,y=abs(u.y-.5)*2.,w=pow(max(0.,sin(3.14159*clamp(x,0.,1.))),.55)*step(x,k)*(.55+.45*s),j=(ns(vec2(x*46.,t*9.+s*7.))-.5)*.10;y+=j*(1.-w*.5);
  float core=smoothstep(w*.46,w*.30,y),rim=exp(-pow((y-w*.42)*17.,2.))*step(.001,w),glow=smoothstep(w,w*.3,y)*w;vec3 c=mix(vec3(.25,.85,1.7),vec3(1.9,1.15,.30),${i%2}.);
  float star=step(.985,h(floor(vec2(x*150.,u.y*26.))))*core;gl_FragColor=vec4((c*(glow*.22+rim*1.05)+vec3(.55)*rim*rim+c*star*1.6)*o,core*.92*o);}`,{k:{value:0},o:{value:0},s:{value:0}},{...PRE,depthTest:false}));
// วงแหวนเวท 4 ชั้น
const rings=[[3.2,3.4],[5,6.6],[7.4,10.6],[10.2,15.4]].map(([R,z],i)=>{const m=mk(new T.CircleGeometry(1,96),`uniform float k,o;float rg(float r,float a,float w){return smoothstep(w,0.,abs(r-a));}float hx(vec2 q,float R){q=abs(q);return abs(max(dot(q,vec2(.8660254,.5)),q.y)-R);}
  void main(){float r=length(p.xy),a=atan(p.y,p.x)/6.28318+.5+t*${(i%2?-.10:.13)};float N=${(20+i*10)}.;vec2 q=mat2(cos(t*.7),sin(t*.7),-sin(t*.7),cos(t*.7))*p.xy;
   float gl=step(.35,h(vec2(floor(a*N*3.),floor(r*34.)+${i}.)))*step(.70,r)*step(r,.80)*step(.12,fract(a*N))*step(fract(a*N),.88);
   float s=rg(r,.97,.022)+rg(r,.84,.012)+rg(r,.68,.014)+gl*.75+smoothstep(.014,0.,hx(q,.52))+smoothstep(.014,0.,hx(q.yx,.52))+rg(r,.30,.012)+step(.93,r)*step(.5,fract(a*N*.5))*.4;
   float w=step(fract(a),k);vec3 c=${i%2?'vec3(.30,.95,1.7)':'vec3(1.7,1.,.28)'};gl_FragColor=vec4(c*(s*.85+.03)*w*o*step(r,1.),1.);}`,{k:{value:0},o:{value:0}});m.userData={R,z};return m});
// ลำแสง
const bg=new T.CylinderGeometry(1,1,1,40,1,true).rotateX(Math.PI/2).translate(0,0,.5);
const beam=mk(bg,`uniform float o;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.1),s=ns(vec2(u.x*14.+u.y*30.-t*9.,u.y*70.-t*46.)),l=pow(.5+.5*sin(u.x*25.13+u.y*120.-t*60.),6.);vec3 c=mix(vec3(.05,.34,1.05),vec3(1.15,.55,.08),smoothstep(.38,.72,s));gl_FragColor=vec4(c*(f*(.22+s*.62)+l*.40)*o,1.);}`,{o:{value:0}});
const core=mk(bg,`uniform float o;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),.8);gl_FragColor=vec4(mix(vec3(.10,.45,1.0),vec3(1.35,1.2,.95),f*f)*(.8+.2*sin(u.y*300.-t*90.))*o*f,1.);}`,{o:{value:0}});
const orb=mk(new T.SphereGeometry(1,40,28),`uniform float o;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float s=ns(p.xy*5.+t*3.)*ns(p.yz*5.-t*4.);gl_FragColor=vec4(mix(vec3(1.25,1.0,.62),vec3(.12,.42,1.0),clamp(f*1.4+s,0.,1.))*(.45+pow(max(f,0.),1.5)*.9)*o,o*(1.-f)*.6);}`,{o:{value:0}},PRE);
// ระเบิด: ลูกแก้วมิติ + จานคลื่น
const nova=mk(new T.SphereGeometry(1,64,40),`uniform float k;void main(){float f=pow(max(0.,1.-abs(dot(normalize(n),normalize(v)))),1.7),s=ns(p.xy*9.+t*2.)*.6+ns(p.yz*17.-t*3.)*.4;float q=max(0.,1.-k);vec3 c=mix(vec3(2.,1.15,.3),vec3(.2,.7,1.8),smoothstep(.3,.7,s+k*.3));gl_FragColor=vec4(c*(f*1.7+smoothstep(.62,.72,s)*.7*q)*q+vec3(1.1)*pow(q,7.),clamp(q*q*.5*(1.-f),0.,1.));}`,{k:{value:1}},PRE);
const disc=mk(new T.CircleGeometry(1,96),`uniform float k;void main(){float r=length(p.xy),a=atan(p.y,p.x),q=max(0.,1.-k);float w=exp(-pow((r-.90)*14.,2.)),s=.6+.4*sin(a*90.+h(vec2(floor(a*24.),1.))*6.);gl_FragColor=vec4((mix(vec3(1.9,1.1,.3),vec3(.25,.85,1.8),r)*w*s*1.6+vec3(1.)*w*w*.6)*q*smoothstep(1.,.95,r),1.);}`,{k:{value:1}});disc.rotation.x=-Math.PI/2;
const all=[...slashes,...rings,beam,core,orb,nova,disc];

/* ===== เริ่ม / จบ ===== */
function ult(){
  if(!running||t>=0||!suited()||cutting()||P.down>0||ui.modal||mood.vault||document.body.classList.contains('cine'))return;if(!ready()){A.deny();return}
  const q=P.lock||nearest();p0.copy(P.pos);if(q&&q.pos.distanceTo(P.pos)<150){c.copy(q.pos)}else{c.set(P.pos.x+Math.sin(view.yaw)*48,P.pos.y+8,P.pos.z+Math.cos(view.yaw)*48)}
  c.y=Math.max(c.y,ground(c.x,c.z,c.y+4)+9);f.subVectors(c,p0).setY(0);if(f.lengthSq()<1)f.set(Math.sin(P.yaw),0,Math.cos(P.yaw));f.normalize();r.set(-f.z,0,f.x);
  g=0;t=0;n=0;dmgT=0;was=q!==null;P.ult=true;P.lunge=null;P.dashT=P.boostT=P.strikeT=P.kbT=0;P.slashQ=0;P.pulse=P.charge=P.hold=0;P.fireTap=false;P.hot=0;P.en=100;P.yaw=Math.atan2(f.x,f.z);title=2;document.body.classList.add('ult');A.ultStart()}
function stop(){t=-1;P.ult=false;pilot.S.ult=0;pilot.S.up='';mood.dark=0;edge=0;title=0;for(const m of all)m.visible=false;document.body.classList.remove('ult')}
const cancelUlt=()=>{if(t>=0)stop()};
const area=(k,first)=>{for(const q of foes){if(q.hp<=0||q.pos.distanceTo(c)>RAD+(q.boss?20:0))continue;if(first&&q.sh>0)damage(q,q.sh+1,{ult:true,melee:true});damage(q,k,{ult:true,kind:'crit'})}};
const clearP=(o)=>{for(let i=0;i<8&&solidAt(o);i++)o.y+=9;o.y=Math.min(Math.max(o.y,CFG.sea+4),CFG.ceil+30);return o};
const io=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},out=x=>1-(1-clamp(x,0,1))**3;

/* rt = เวลาจริง แทนที่ stepPlayer ระหว่างใช้ท่า */
function stepUlt(rt){
  const o=t;t+=rt;const at=k=>o<k&&t>=k,S=pilot.S;P.inv=.6;P.dashAge=9;P.dashT=0;P.ground=false;P.flying=true;P.flyT=2;P.vel.set(0,0,0);P.aimT=0;P.lastHit=0;uT.value+=rt;
  mood.dark=t<D.boom?io(t/.45):1-io((t-D.boom)/.75);S.ult=t<D.boom?out(t/.9):1-io((t-D.boom)/.7);
  if(t<D.cut){ // เปิดตัว: ลอยขึ้น กางปีกแสงมหึมา
    S.up='spread';P.pos.y=p0.y+5*io(t/1.1);if(o===0){S.flash=.7;S.ca=.8}if(at(.55)){A.ultWing();S.flash=.8;S.ca=.8;shake(.8);a.copy(P.pos).setY(P.pos.y+3);sonicBoom(a,f,C.gold);sonicBoom(a,UP,C.ice);burst(a,70,C.gold,50,2,1.1);burst(a,50,C.ice,64,1.6,1)}
    if(at(1.38)){S.ca=1;sonicBoom(P.pos,f,C.ice)}}
  else if(t<D.rise){ // ฟันมิติ 5 เส้น
    S.up='dash';const i=Math.min(4,Math.floor((t-D.cut)/D.step)),u=(t-D.cut-i*D.step)/D.step;
    if(i>=n){n=i+1;const an=[.22,2.5,1.15,-.55,1.75][i],k=cuts[i],L=34;d.copy(r).multiplyScalar(Math.cos(an)*(i%2?-1:1)).addScaledVector(UP,Math.sin(an)*.8).addScaledVector(f,[.35,-.4,.5,.3,-.2][i]).normalize();k.a.copy(c).addScaledVector(d,-L);k.b.copy(c).addScaledVector(d,L);const lo=Math.min(k.a.y,k.b.y),gy=CFG.sea+3;if(lo<gy){k.a.y+=gy-lo;k.b.y+=gy-lo}
      const m=slashes[i];m.visible=true;m.material.uniforms.o.value=1;m.material.uniforms.k.value=0;m.material.uniforms.s.value=.55+rnd(0,.45);A.ultSlash(i);S.flash=.25;S.ca=.75;for(const q of[...ribs,...jets])q.reset(k.a);area(46,i===0)}
    const k=cuts[i];P.pos.lerpVectors(k.a,k.b,out(u*1.25));d.subVectors(k.b,k.a);P.yaw=Math.atan2(d.x,d.z);if(u>.35&&(o-D.cut-i*D.step)/D.step<=.35){burst(c,26,i%2?C.gold:C.ice,70,1.8,.6);shake(.55)}}
  else if(t<D.boom){ // ดีดตัวขึ้น เล็ง แล้วระดมยิง
    S.up='cannon';if(at(D.rise)){P.pos.copy(clearP(q0.copy(c).addScaledVector(f,-46).setY(c.y+26)));P.yaw=Math.atan2(f.x,f.z);for(const q of[...ribs,...jets])q.reset(P.pos);S.ca=.6;A.ultCharge()}
    a.copy(P.pos).setY(P.pos.y+3.6);S.upP=Math.atan2(c.y-a.y,Math.hypot(c.x-a.x,c.z-a.z));P.pos.y=q0.y+Math.sin(t*3)*.15;
    if(at(D.beam)){A.ultBeam();S.flash=.9;S.ca=1;shake(1);dmgT=0}
    if(t>D.beam){dmgT-=rt;shake(.42);if(dmgT<=0){dmgT=.11;area(30);burst(e.copy(c).add(V(rnd(-5,5),rnd(-5,5),rnd(-5,5))),14,Math.random()<.5?C.gold:C.ice,62,2.2,.6)}
      const kb=out((t-D.beam)*9)*.9;P.pos.addScaledVector(f,-kb*rt*2.4)}}
  if(at(D.boom)){A.ultBoom();S.up='spread';S.flash=1;S.ca=1;shake(1);edge=1;area(420);for(const m of slashes)m.visible=false;nova.position.copy(c);disc.position.copy(c);nova.visible=disc.visible=true;for(const q of[f,UP,r])sonicBoom(c,q,C.gold);burst(c,110,C.gold,95,4,1.6);burst(c,90,C.ice,120,3,1.4);burst(c,40,C.white,60,5,.8)}
  if(t>=D.end){const v=P.pos;view.yaw=Math.atan2(f.x,f.z);view.pitch=clamp(Math.atan2(c.y-v.y-5,Math.hypot(c.x-v.x,c.z-v.z))*.8,-.6,.3);camT.copy(v);P.inv=1.2;P.flying=false;stop()}
}
function stepUltFx(rt){
  // เกจและป้าย
  const B=$('bUlt'),k=free()?100:g;B.style.setProperty('--u',(k/100).toFixed(3));B.classList.toggle('ready',k>=100);const s=k>=100?'ULT':Math.floor(k)+'%';if(B.textContent!==s)B.textContent=s;
  title=Math.max(0,title-rt);$('ultT').style.opacity=calm?Math.min(1,title):clamp(Math.min(title*2.5,(2-title)*4),0,1);edge=Math.max(0,edge-rt*1.1);$('ultF').style.opacity=edge;
  if(t<0)return;pilot.muzzle(muz);
  slashes.forEach((m,i)=>{if(!m.visible)return;const q=cuts[i],u=m.material.uniforms;u.k.value=Math.min(1,u.k.value+rt*7);u.o.value=t>D.boom-.12?Math.max(0,u.o.value-rt*8):1;d.subVectors(q.b,q.a);const L=d.length()*1.5;d.normalize();a.addVectors(q.a,q.b).multiplyScalar(.5);b.subVectors(cam.position,a);b.addScaledVector(d,-b.dot(d)).normalize();e.crossVectors(b,d);m.matrixAutoUpdate=false;m.matrix.makeBasis(a.clone().copy(d).multiplyScalar(L),e.multiplyScalar(6.5+2.5*Math.sin(t*22+i)*.15),b).setPosition((q.a.x+q.b.x)/2,(q.a.y+q.b.y)/2,(q.a.z+q.b.z)/2);m.matrixWorldNeedsUpdate=true});
  const on=t>=D.rise&&t<D.boom+.25,fade=t>D.boom?1-(t-D.boom)/.25:1;d.subVectors(c,muz).normalize();
  rings.forEach((m,i)=>{m.visible=on;if(!on)return;const u=clamp((t-D.rise-.06-i*.10)/.26,0,1),fire=t>D.beam?1:0;m.position.copy(muz).addScaledVector(d,m.userData.z);m.lookAt(c);m.scale.setScalar(m.userData.R*(.35+.65*out(u))*(1+fire*.10*Math.sin(t*40+i)));m.material.uniforms.k.value=u;m.material.uniforms.o.value=fade*(.9+fire*.5)});
  const ch=clamp((t-D.rise-.1)/(D.beam-D.rise-.1),0,1);orb.visible=on;if(on){orb.position.copy(muz).addScaledVector(d,1.4);orb.scale.setScalar((.2+1.15*ch*ch+(t>D.beam?.45:0))*fade+.01);orb.material.uniforms.o.value=fade}
  const bo=t>=D.beam&&t<D.boom+.2;beam.visible=core.visible=bo;if(bo){const w=out((t-D.beam)*5)*(1+.08*Math.sin(t*70))*(t>D.boom?1-(t-D.boom)/.2:1),L=muz.distanceTo(c)*out((t-D.beam)*9)+ (t>D.beam+.12?46:0);for(const[m,q]of[[beam,4.4],[core,1.5]]){m.position.copy(muz);m.lookAt(c);m.scale.set(q*w+.01,q*w+.01,L);m.material.uniforms.o.value=w}}
  if(nova.visible){const u=clamp((t-D.boom)/.85,0,1);nova.scale.setScalar(4+72*out(u));nova.material.uniforms.k.value=u;disc.scale.setScalar(6+130*out(u*1.1));disc.material.uniforms.k.value=u}
}
/* ===== กล้อง ===== */
function ultCam(){
  if(t<0||calm)return;const y=P.pos.y,h=H>W?1.45:1;let fov=50;const head=a.copy(P.pos).setY(y+4.2);
  const pol=(o,ang,R,up)=>o.copy(f).multiplyScalar(Math.cos(ang)*R).addScaledVector(r,Math.sin(ang)*R).add(head).add(b.set(0,up,0));
  if(t<.55){const u=t/.55;pol(cp,.55-.25*u,(6.2-1.6*u)*h,-.4+.3*u);cl.copy(head);fov=40}
  else if(t<1.12){const u=out((t-.55)/.57);pol(cp,-.35-.12*u,(12+14*u)*h,-3.2);cl.copy(head).y+=1.5;fov=62}
  else if(t<D.cut){const u=(t-1.12)/.38;pol(cp,Math.PI-.42+.1*u,(9-1.5*u)*h,1.6);cl.copy(c).lerp(head,.35);fov=58+14*u}
  else if(t<D.rise){const u=(t-D.cut)/(D.rise-D.cut);cp.copy(c).addScaledVector(f,-(46-7*u)*h).addScaledVector(r,18-30*u).add(b.set(0,13+4*u,0));cl.copy(c);fov=60}
  else if(t<D.beam){const u=io((t-D.rise)/(D.beam-D.rise));pol(cp,1.15-.35*u,(19-3*u)*h,-2.5);cl.copy(head).addScaledVector(d.subVectors(c,head).normalize(),6);fov=58}
  else if(t<D.boom-.45){const u=(t-D.beam)/(D.boom-.45-D.beam);pol(cp,Math.PI-1.12-.10*u,(21+4*u)*h,4.5);cl.copy(head).addScaledVector(d.subVectors(c,head).normalize(),17);fov=62+6*u}
  else{const u=out((t-D.boom+.45)/1.2);cp.copy(c).addScaledVector(f,-(74+34*u)).addScaledVector(r,(46+12*u)).add(b.set(0,24+12*u,0));cl.copy(c).lerp(head,.18);fov=62+8*u}
  clearP(cp);const w=t>D.end-.3?1-io((t-D.end+.3)/.3):1,q=view.shake*view.shake*1.1;
  if(w<1){cam.getWorldDirection(d);cl.lerpVectors(e.copy(cam.position).addScaledVector(d,40),cl,w)}cam.position.lerp(cp,w);cam.position.x+=rnd(-q,q);cam.position.y+=rnd(-q,q);cam.lookAt(cl);cam.fov+=(fov+(H>W?12:0)-cam.fov)*w;cam.updateProjectionMatrix()
}

export {ult,ultGain,ultActive,cancelUlt,stepUlt,stepUltFx,ultCam,ON,D as ULT_T};

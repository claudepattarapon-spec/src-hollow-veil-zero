// AI บอส Hollow Sovereign 2 เฟส + ท่าพิเศษ (ลำพลาสมา, คลื่นดาบ, Veil Pillar, Crimson Barrage)
import {T} from './three.js';
import {scene} from './renderer.js';
import {V,_a,_b,_c,clamp,rnd,angD} from './core.js';
import {P,time,ui,shake} from './state.js';
import {BOSS} from './layout.js';
import {A} from './audio.js';
import {burst,C,sonicBoom} from './fx.js';
import {teleLine,nova} from './combatfx.js';
import {launch} from './missiles.js';
import {hurt,shootAt,spawnGuards,guards,boss} from './combat.js';
import {animBoss} from './boss.js';
import {radio} from './ui.js';
import {suited} from './suit.js';

const M=(f,u,o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:u,vertexShader:'varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;varying vec2 u;varying vec3 p;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}\n${f}`,...o}),tU={value:0};
/* ลำพลาสมา */
const bg=new T.CylinderGeometry(1,1,1,20,1,true).rotateX(Math.PI/2).translate(0,0,.5),beam=new T.Mesh(bg,M('uniform float t;void main(){float s=.6+.4*sin(u.x*25.+t*30.)+.5*h(vec2(floor(u.y*60.-t*40.),floor(u.x*8.)));gl_FragColor=vec4(vec3(1.35,.12,.30)*s,1.);}',{t:tU})),beamC=new T.Mesh(bg,new T.MeshBasicMaterial({color:new T.Color(2.8,1.9,2.1),fog:false}));
for(const m of[beam,beamC]){m.visible=false;m.frustumCulled=false;scene.add(m)}
/* คลื่นดาบ: ผนังโค้งแนวนอน */
const WR=30,waves=Array.from({length:6},()=>{const m=new T.Mesh(new T.CylinderGeometry(WR,WR,6.5,56,1,true,-1.05,2.1),M('uniform float t;void main(){float y=abs(u.y-.5)*2.,e=smoothstep(1.,.0,y),x=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x),n=.7+.5*h(vec2(floor(u.x*50.+t*20.),floor(u.y*8.)));gl_FragColor=vec4(vec3(2.1,.10,.16)*(pow(e,3.)*1.6+e*.4)*n*x+vec3(1.6,.9,.9)*smoothstep(.12,0.,y)*x,1.);}',{t:tU}));m.visible=false;m.frustumCulled=false;scene.add(m);return{m,p:V(),d:V(),l:0,hit:false}});
/* Veil Pillar */
const PH=120,pillars=Array.from({length:5},()=>{const u={t:tU,k:{value:0},b:{value:0}},G=new T.Group();
  const c=new T.Mesh(new T.CylinderGeometry(1,1,PH,40,1,true),M('uniform float t,k,b;void main(){float s=pow(fract(u.y*7.-t*(1.+b*5.)+h(vec2(floor(u.x*24.),1.))),3.),ln=step(.93,fract(u.x*20.));vec3 w=vec3(1.4,.10,.16)*(.05+.22*k*(ln+s*.4)),x=vec3(1.7,.22,.6)*(.7+s*1.8);gl_FragColor=vec4(mix(w,x,b),1.);}',u));c.position.y=PH/2;
  const r=new T.Mesh(new T.CircleGeometry(1,56),M('uniform float t,k,b;void main(){float r=length(p.xy);float rim=smoothstep(.04,.0,abs(r-.97)),in_=smoothstep(.03,0.,abs(r-k)),f=step(r,k)*.22;gl_FragColor=vec4(vec3(2.4,.18,.2)*(rim*1.4+in_+f+b*.8),1.);}',u));r.rotation.x=-Math.PI/2;r.position.y=.5;G.add(c,r);G.visible=false;scene.add(G);return{G,u,x:0,z:0,r:12,t:-1,hit:false}});
const pc=()=>_c.copy(P.pos).setY(P.pos.y+3),D=V(),E=V(),Q=V();
function clearHazards(){beam.visible=beamC.visible=false;for(const w of waves){w.l=0;w.m.visible=false}for(const p of pillars){p.t=-1;p.G.visible=false}}
function pillarAt(x,z,r,delay=0){const p=pillars.find(p=>p.t<0&&!p.G.visible);if(!p)return;p.x=x;p.z=z;p.r=r;p.t=-delay;p.live=true;p.hit=false;p.G.position.set(x,BOSS.y,z);p.G.scale.set(r,1,r);p.G.visible=true;p.u.b.value=0;p.u.k.value=0}
const WARN=1.25;
function stepHazards(dt){tU.value=time;
  for(const w of waves){if(w.l<=0){w.m.visible=false;continue}w.l-=dt;w.p.addScaledVector(w.d,62*dt);w.m.position.copy(w.p).addScaledVector(w.d,-WR);
    Q.subVectors(pc(),w.p);const al=Q.x*w.d.x+Q.z*w.d.z,la=Math.abs(Q.x*w.d.z-Q.z*w.d.x);if(!w.hit&&la<WR*.86&&Math.abs(al-(Math.sqrt(WR*WR-la*la)-WR))<2.8&&Math.abs(Q.y)<4.6){w.hit=true;hurt(20,w.p)}}
  for(const p of pillars){if(!p.G.visible)continue;p.t+=dt;const k=clamp(p.t/WARN,0,1);p.u.k.value=k;if(p.t>=WARN){const b=p.t-WARN;if(!p.boom){p.boom=true;A.bossPillar();shake(.55);burst(Q.set(p.x,BOSS.y+3,p.z),24,C.hot,50,3,.8)}p.u.b.value=Math.max(0,1-b/.75);
      if(!p.hit&&b<.4&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<p.r+.6){p.hit=true;hurt(26,Q.set(p.x,P.pos.y,p.z))}if(b>.75){p.G.visible=false;p.t=-1;p.boom=false}}}
}
/* การโจมตีที่จะโดนใน s วินาที */
function bossThreat(s){
  if(boss.hp>0){const d=boss.pos.distanceTo(pc());if(boss.mode==='dash'&&d<Math.max(12,100*s))return true;if((boss.mode==='wind'||boss.mode==='wind2')&&boss.mt<s*.7)return true;
    if(boss.mode==='sweep'){D.subVectors(pc(),boss.pos);const a=angD(boss.sa,Math.atan2(D.x,D.z))*boss.sd;if(a>-.12&&a<1.5*s+.1&&Math.abs(boss.sp-Math.asin(clamp(D.y/Math.max(D.length(),1),-1,1)))*D.length()<8)return true}}
  for(const w of waves)if(w.l>0){Q.subVectors(pc(),w.p);const al=Q.x*w.d.x+Q.z*w.d.z;if(al>-6&&al<62*s+3&&Math.abs(Q.y)<6)return true}
  for(const p of pillars)if(p.G.visible&&p.t>WARN-s&&p.t<WARN+.3&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<p.r+2)return true;
  return false}
const dirTo=(f,lead,o)=>o.copy(pc()).addScaledVector(P.vel,lead).sub(f.pos).normalize();
const P1=['sweep','lunge','volley','lunge'],P2=['barr','waves','lunge','pillar','sweep','waves','pillar','lunge'];
function begin(f,k){f.n=0;
  if(k==='sweep'){f.mode='sweepW';f.mt=.7;D.subVectors(pc(),f.pos);const a=Math.atan2(D.x,D.z);f.sd=Math.random()<.5?-1:1;f.sa=a-f.sd*.95;f.sp=Math.asin(clamp(D.y/D.length(),-1,1));A.bossSweepWarn()}
  else if(k==='lunge'){f.mode='wind';f.mt=f.rage?.5:.6;f.combo=f.rage?3:2;A.strikerWarn()}
  else if(k==='volley'){f.mode='volley';f.n=f.rage?5:3;f.mt=0}
  else if(k==='barr'){f.mode='barr';f.n=16;f.mt=0;A.bossBarrage()}
  else if(k==='waves'){f.mode='waves';f.n=3;f.mt=.55;A.bossWaveWarn()}
  else if(k==='pillar'){f.mode='';pillarAt(P.pos.x,P.pos.z,13);pillarAt(P.pos.x+P.vel.x*.9+rnd(-8,8),P.pos.z+P.vel.z*.9+rnd(-8,8),13,.35);pillarAt(BOSS.x,BOSS.z,24,.7);pillarAt(BOSS.x+rnd(-40,40),BOSS.z+rnd(-40,40),13,.9);A.bossPillarWarn()}}
function stepBoss(f,dt){
  f.wing+=((f.rage?1:0)-f.wing)*(1-Math.exp(-2.2*dt));animBoss(time,f.rage,f.wing);
  const on=Math.hypot(P.pos.x-BOSS.x,P.pos.z-BOSS.z)<BOSS.zone&&P.down<=0&&!ui.modal&&suited(),v=f.vel;f.mt-=dt;f.hc-=dt;beam.visible=beamC.visible=false;
  if(f.stag>0){v.multiplyScalar(Math.exp(-4*dt));v.y-=2*dt;f.mode='';f.cd=Math.max(f.cd,.9)}
  else if(!f.rage&&!f.tr&&f.hp<=f.max*.5){f.tr=true;f.mode='trans';f.mt=3.4;f.inv=true;f.bm=false;v.set(0,0,0);A.bossNovaCharge();radio('"มันปลดลิมิตแล้ว! เปิด OVERDRIVE เดี๋ยวนี้ อย่ากลั้นไว้!"');document.body.classList.add('hint-od')}
  if(f.mode==='trans'){v.set(0,f.mt>2.4?6:0,0);shake(.12);if(f.mt<2.3&&!f.bm){f.bm=true;nova(f.pos,110);sonicBoom(f.pos,_a.set(0,1,0),C.hot);sonicBoom(f.pos,_a.set(0,0,1),C.hot);burst(f.pos,80,C.hot,80,4,1.4);A.bossNova();A.bossWings();shake(1);f.rage=1;f.sh=f.shM;
      _b.subVectors(pc(),f.pos).setY(0);if(_b.lengthSq()<1)_b.set(0,0,-1);_b.normalize();P.lunge=null;P.dashT=0;P.vel.copy(_b).multiplyScalar(95);P.vel.y=22;P.kbT=.45}
    if(f.mt<=0){f.mode='';f.inv=false;f.cd=.8;f.at=0;f.gT=5}}
  else if(f.mode==='wind'||f.mode==='wind2'){v.multiplyScalar(Math.exp(-6*dt));dirTo(f,.16,D);if(f.mt>.12)f.aim.copy(D);teleLine(f.pos,E.copy(f.pos).addScaledVector(f.aim,95),.5+.8*(1-f.mt),.55);
    if(f.mt<=0){f.mode='dash';f.mt=.62;f.hitP=false;v.copy(f.aim).multiplyScalar(f.rage?125:105);A.strikerDash();sonicBoom(f.pos,f.aim,C.hot)}}
  else if(f.mode==='dash'){if(!f.hitP&&f.pos.distanceTo(pc())<9){f.hitP=true;hurt(22,f.pos)}if(f.mt<=0){if(--f.combo>0){f.mode='wind2';f.mt=.42;A.strikerWarn()}else f.mode=''}}
  else if(f.mode==='sweepW'||f.mode==='sweep'){v.multiplyScalar(Math.exp(-4*dt));const w=f.mode==='sweepW';if(!w)f.sa+=f.sd*1.45*dt;const cp=Math.cos(f.sp);D.set(Math.sin(f.sa)*cp,Math.sin(f.sp),Math.cos(f.sa)*cp);E.copy(f.pos).addScaledVector(D,190);
    if(w){teleLine(f.pos,E,.35,.8);const e=f.sa+f.sd*1.9;teleLine(f.pos,Q.set(Math.sin(e)*cp,Math.sin(f.sp),Math.cos(e)*cp).multiplyScalar(190).add(f.pos),.18,.4);if(f.mt<=0){f.mode='sweep';f.mt=1.32;A.bossSweep()}}
    else{const k=Math.min(1,f.mt*5,(1.32-f.mt)*8);for(const[m,r]of[[beam,2.6],[beamC,.9]]){m.visible=true;m.position.copy(f.pos);m.lookAt(E);m.scale.set(r*k,r*k,190)}shake(.10);
      _a.subVectors(pc(),f.pos);const al=_a.dot(D);if(al>0&&f.hc<=0&&_a.addScaledVector(D,-al).length()<3.7){f.hc=.7;hurt(18,_b.copy(f.pos).addScaledVector(D,al))}if(f.mt<=0)f.mode=''}}
  else if(ui.modal&&f.cd>3)v.set(0,-2.2,0); // ฉากเปิดตัว
  else{f.ph+=dt*(f.rage?.55:.38);const R=f.rage?34:30;_a.set(BOSS.x+Math.sin(f.ph)*R,BOSS.y+clamp(P.pos.y-BOSS.y+7,14,50)+Math.sin(time*1.1)*3,BOSS.z+Math.cos(f.ph)*R);_b.subVectors(_a,f.pos).multiplyScalar(1.1);const l=_b.length(),mx=f.rage?44:36;if(l>mx)_b.multiplyScalar(mx/l);v.lerp(_b,1-Math.exp(-2*dt));
    if(f.mode==='volley'){if(f.mt<=0){f.mt=.32;for(const a of f.rage?[-.34,-.17,0,.17,.34]:[-.2,0,.2])shootAt(f.pos,a,48,.35);A.orb();if(--f.n<=0)f.mode=''}}
    else if(f.mode==='barr'){if(f.mt<=0){f.mt=.07;const a=f.n*2.4,s=f.n%2?1:-1;_a.set(Math.cos(a)*s,.55+Math.sin(a)*.6,Math.sin(a)*.8).applyQuaternion(f.g.quaternion).multiplyScalar(44);launch(_b.copy(f.pos).addScaledVector(_a,.12),_a,1);if(--f.n<=0)f.mode=''}}
    else if(f.mode==='waves'){if(f.mt<=0){f.mt=.42;const w=waves.find(w=>w.l<=0);if(w){dirTo(f,.1,D);D.y=0;D.normalize();w.d.copy(D);w.p.copy(f.pos).addScaledVector(D,6);w.p.y=pc().y;w.l=3;w.hit=false;w.m.rotation.y=Math.atan2(D.x,D.z);w.m.position.copy(w.p).addScaledVector(D,-WR);w.m.visible=true;A.bossWave()}if(--f.n<=0)f.mode=''}else if(f.n===3)teleLine(f.pos,E.copy(pc()),.4,.6)}
    else if(on){f.gT-=dt;if(f.gT<=0&&!guards()){f.gT=22;spawnGuards(2);A.strikerWarn()}f.cd-=dt;if(f.cd<=0){const L=f.rage?P2:P1;begin(f,L[f.at++%L.length]);f.cd=f.rage?1.25:1.9}}}
  f.pos.addScaledVector(v,dt);f.pos.y=Math.max(f.pos.y,BOSS.y+9);f.g.position.copy(f.pos);f.g.lookAt(pc());if(f.mode==='dash')f.g.rotateX(.5);if(f.stag>0){f.g.rotateX(.45);f.g.rotateZ(Math.sin(time*18)*.06)}
  const w=f.mode==='wind'||f.mode==='wind2'||f.mode==='sweepW'?1:0;f.eg.scale.setScalar(8+w*16+f.flash*6);f.eye.material.color.setHex(f.flash>.3?0xffffff:f.stag>0?0x556070:0xff3a5c).multiplyScalar(2.2+w*3)}

export {stepBoss,stepHazards,clearHazards,bossThreat};

// ลำดับสวม/เก็บเกราะ
import {A} from '../audio.js';
import {THREE,rig,U,ss,lerp,clamp,PI} from './shared.js';
import {M,glove,pieces,brace,sword,P,hands,blade,flameM,flames} from './armor.js';
import {suitM,B} from './body.js';
import {V} from '../core.js';
import {flow,NF,sparks,flowU,boom,halo,hr} from './vfx.js';
import {v1,cur,POSE,Q} from './animation.js';

const S={mode:'pilot',t:0,od:0,odT:0,ex:0,exT:0,wing:0,blade:0,flame:0,hover:0,charge:0,flash:0,shake:0,want:null,sw:0,boost:0,ult:0,up:'',upP:0,vent:0,vfl:0,claw:0,holo:0,slo:0,ca:0};
const SFX=new Proxy({},{get:(_,k)=>(...a)=>A.sfx[k](...a)}),hooks={};
const lum=c=>.2126*c.r+.7152*c.g+.0722*c.b,hot=(o,c,k)=>o.copy(c).multiplyScalar(k/Math.max(.12,lum(c)));
const col={glow:new THREE.Color('#27c8ff'),tmp:new THREE.Color()};
const SET={main:'#f4f6fa',sub:'#1b3896',trim:'#f5c418',glow:'#27c8ff',od:'#ff7a1c'};
for(const k of['main','sub','trim'])M[k].color.set(SET[k]);
/* ผิวโลหะสะท้อน scene.environment (light.js) */
for(const[m,k]of[[M.main,.95],[M.sub,1.5],[M.trim,1.7],[M.vane,1.7],[M.gear,1.1],[M.mech,1],[M.band,.9],[suitM,.45],[glove,.6]])m.envMapIntensity=k;
let cutFired=new Set();const once=(k,t,f)=>{if(S.t>=t&&!cutFired.has(k)){cutFired.add(k);f()}};
/* wp = พิกัดภายใน rig */
const wp=(o,v=V())=>rig.worldToLocal(o.getWorldPosition(v));
function sampleArmor(){rig.updateMatrixWorld(true);const ms=[];for(const p of pieces)p.g.traverse(o=>{if(o.isMesh&&[M.main,M.sub,M.trim,M.vane].includes(o.material))ms.push([o,p])});const a=flow.geometry.attributes.position;
 for(let i=0;i<NF;i++){const[o]=ms[Math.random()*ms.length|0],g=o.geometry.attributes.position;v1.fromBufferAttribute(g,Math.random()*g.count|0).applyMatrix4(o.matrixWorld);rig.worldToLocal(v1);a.setXYZ(i,v1.x,v1.y,v1.z)}a.needsUpdate=true}
/* ===== DEPLOY 3.5 วิ (+สโลว์จังหวะประกบ ≈ 3.8 วิจริง) =====
   0 กำไล → .55 คลื่น+สแกนหกเหลี่ยม → 1.0 ขา → 1.45 อก → 1.85 แขน → 2.35 ปีก → 2.95 Hero */
const END=3.5,WHEN={bootL:1.10,bootR:1.10,shinL:1.18,jetL:1.18,shinR:1.32,jetR:1.32,thighL:1.40,thighR:1.44,belt:1.50,skirtL:1.54,skirtR:1.54,tailL:1.57,tailR:1.57,back:1.62,chest:1.70,core:1.80,collarL:1.76,collarR:1.76,spineplate:1.74,elbowR:1.88,gauntR:1.90,handR:1.94,handL:1.96,gauntL:2.04,shieldL:2.18,cannonL:2.30,hubL:2.40,hubR:2.40,sword:2.90};
const HEAVY={shinL:1,shinR:1,chest:1.2,gauntL:1.1,shieldL:1,cannonL:1.3},when=p=>p.wing?2.44+p.wing.i*.04:WHEN[p.name]??1.6;
function deploy(){S.mode='deploying';S.t=S.slo=0;cutFired.clear();for(const p of pieces){p.fly=0;p.lock=0}U.R.value=99;S.odT=0;S.od=0}
function deployTick(dt){const t=S.t;
 S.pose=t<.98?'raise':t<2.88?'burst':'hero';S.rate=t<.98?13:t<2.88?9:15;
 S.charge=t<.85?ss(t,.02,.5):1-ss(t,.85,1.25);
 once('ch',.02,SFX.chargeFast);once('pg',.55,()=>{SFX.ping();SFX.hex();S.flash=.45;S.shake=.7;S.ca=.5;const p=wp(brace);sparks(p,45,1.5);boom(2.4,p,.34,[.4,.5,0]);boom(1.4)});
 U.hex.value=t<.5?-1:lerp(0,1,clamp((t-.5)/1.15));
 once('fl',.72,()=>{const f=pieces.map(p=>p.fly);for(const p of pieces)if(!p.wing)p.fly=1;placePieces();sampleArmor();pieces.forEach((p,i)=>p.fly=f[i]);flow.visible=true});if(t>.72)flowU.uK.value=1-ss(t,.72,2.1)*.999;if(t>2.2)flow.visible=false;
 S.hover=.50*ss(t,.8,1.3);
 // เกราะพุ่งเข้าแบบเร่งความเร็ว แล้วกระแทกหยุดทันที
 for(const p of pieces){const T=when(p);if(p==sword){p.fly=ss(t,T-.06,T);if(p.fly>=1)p.lock=1;continue}const W=p.wing?.16:HEAVY[p.name]?.40:.30,f=clamp((t-(T-W))/W);p.fly=p.wing?ss(f,0,1):f*f*f;if(f>0&&p.fly<=0)p.fly=.001;
  if(f>=1&&!p.lock){p.lock=1;if(p.wing)continue;const h=HEAVY[p.name];rig.updateMatrixWorld(true);const q=rig.worldToLocal(p.g.localToWorld(v1.copy(p.anc)));sparks(q,h?46:12,h?1.7:1);
   if(h){S.slo=.05;S.flash=Math.max(S.flash,.22);S.shake=Math.max(S.shake,.75*h);S.ca=Math.max(S.ca,.22);SFX.slam(h);boom(2.6,q.clone(),.22*h,[.3,Math.random()*3,0])}else{S.flash=Math.max(S.flash,.06);S.shake=Math.max(S.shake,.20);SFX.lock(.75+.5*Math.random())}}}
 const wt=clamp((t-2.52)/.34);S.wing=t<2.52?.10*ss(t,2.44,2.52):Math.min(1.12,1-Math.pow(1-wt,4)+.12*Math.sin(wt*PI));S.vfl=t>2.55?1:0;S.holo=ss(t,2.54,2.66)*(1-ss(t,2.9,3.4));
 once('wg',2.52,()=>{SFX.wing();SFX.boom();S.flash=.7;S.shake=1.1;S.ca=.55;S.boost=1.3;S.slo=.10;const p=V(0,1.5,-.25);boom(1.5,p,1.1,[0,0,0]);boom(1.1,p,.8,[0,.6,0]);boom(1.2);sparks(V(.45,1.6,-.25),70,2.4);sparks(V(-.45,1.6,-.25),70,2.4)});
 S.flame=ss(t,2.50,2.62)*(1+1.1*(1-ss(t,2.7,3.3)));
 S.blade=ss(t,2.90,3.02);once('bl',2.90,SFX.blade);once('hr',2.96,()=>{S.flash=.6;S.ca=1;S.shake=.6;boom(1.3)});
 if(t>=END)finish()}
function finish(){S.mode='suit';S.t=0;for(const p of pieces){p.fly=1;p.lock=1}S.wing=S.blade=S.flame=1;S.charge=S.vfl=S.holo=S.slo=0;U.hex.value=-1;flow.visible=false;const w=S.want;S.want=null;hooks.done?.(w)}
function skip(){for(let i=0;i<cur.length;i++)cur[i]=POSE.hero[i];S.flash=.4;S.hover=.07;finish()}
/* กลับเป็นร่างนักบินทันที (โหลดองก์) */
function reset(){S.mode='pilot';S.t=S.odT=S.od=S.charge=S.wing=S.blade=S.flame=S.hover=S.flash=S.ult=S.ca=S.slo=S.vfl=S.holo=0;S.up='';S.want=null;cutFired.clear();for(const p of pieces){p.fly=0;p.lock=0}U.R.value=99;U.hex.value=-1;flow.visible=false}
function stow(){S.odT=0;S.want=null;S.mode='stowing';S.t=0;cutFired.clear()}
function stowTick(){const t=S.t;S.pose=t<2.75?'raise':'idle';S.rate=3.2;S.wing=1-ss(t,.1,.75);S.blade=1-ss(t,.05,.35);S.flame=1-ss(t,.2,.9);S.charge=ss(t,.5,2.2)*(1-ss(t,2.7,3.4));
 once('s',.3,SFX.stow);once('f',.75,()=>{sampleArmor();flow.visible=true});if(t>.75)flowU.uK.value=ss(t,.75,2.75);
 U.R.value=t<.75?99:lerp(2.5,-.1,ss(t,.75,2.45));S.hover=.07*(1-ss(t,1.0,2.6));
 once('e',2.65,()=>{SFX.ping();S.flash=.3;sparks(wp(brace),30,.7);for(const p of pieces)p.fly=0;U.R.value=99;flow.visible=false});if(t>2.65)U.R.value=99;
 if(t>=3.3){S.mode='pilot';S.t=0;S.charge=0;hooks.done?.()}}
const qa=Q(),q0_=Q();
function placePieces(){const e=S.ex;for(const p of pieces){const g=p.g;g.visible=p.fly>.0005;if(!g.visible)continue;const f=1-p.fly;g.position.copy(p.home).addScaledVector(p.ex,e*1.2).addScaledVector(p.from,Math.max(0,f));
  if(p.wing){const w=S.wing,o=S.od,k=clamp(w*1.25-p.wing.i*.08);qa.copy(p.fold).slerp(p.open,k).slerp(p.swift,S.sw*k*(1-o*.6)).slerp(p.wide,Math.max(o*(1-S.sw*.35),S.flare||0,S.ult));if(k>.99&&o<.99){const b=Math.sin(U.time.value*1.6+p.wing.i*.9)*(.022+.075*(S.idle||0))+Math.sin(U.time.value*23+p.wing.i*2.1)*.010*S.sw;qa.multiply(q0_.set(0,0,Math.sin(b*p.wing.s),Math.cos(b)))}g.quaternion.copy(qa);const s=lerp(.25,1,p.fly)*lerp(.72,1,k)*(1+.06*o);g.scale.setScalar(s);v1.set(p.wing.s,0,0).applyQuaternion(qa);g.position.addScaledVector(v1,.03*o+e*.30);p.wing.e.scale.y=.001+.30*o*(1+.06*Math.sin(U.time.value*9+p.wing.i));p.wing.e.visible=o>.01}
  else if(p==sword){g.scale.setScalar(Math.max(.01,p.fly))}
  else{g.rotation.set(f*p.spin,f*p.spin*1.6,f*p.spin*.7);g.scale.setScalar(lerp(.35,1,p.fly))}}
 const c=P.handL.fly;for(const n of['L','R']){const c=P['hand'+n].fly;for(const f of hands[n].fs){for(const m of[f.cl,f.c2]){m.visible=c>.6;m.scale.setScalar(Math.max(.01,ss(c,.6,1)))}}}
 blade.visible=S.blade>.01;blade.scale.set(Math.max(.01,S.blade),1,1);const fl=S.flame*(1+.5*S.od)*(1-.75*S.ex);flameM.uniforms.uI.value=clamp(fl*(.7+.55*(S.jet||1)),0,3.2);flameM.uniforms.uJ.value=(S.jet||1)-1;for(const f of flames){const vk=f.vn?clamp(S.vent*1.4-.25):1;f.visible=fl>.02&&vk>.02;f.scale.set(f.w*(.85+.25*S.od),f.l*fl*vk*(S.jet||1)*(1+.1*Math.sin(U.time.value*47+f.position.x*90)),f.w*(.85+.25*S.od))}
 halo.visible=S.od>.01;const hs=S.od*(1+.0*c);halo.scale.setScalar(Math.max(.01,lerp(.5,1,hs)));halo.position.z=-.48;hr.forEach((m,i)=>{m.rotation.z=U.time.value*[.7,-.35,.18][i];m.position.z=-i*.05});
}

export {END,reset,S,wp,deployTick,stowTick,placePieces,col,SET,hot,hooks,deploy,stow,skip};

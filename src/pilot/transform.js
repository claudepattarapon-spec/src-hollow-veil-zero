// ลำดับสวม/เก็บเกราะ
import {A} from '../audio.js';
import {THREE,rig,U,ss,lerp,clamp,PI} from './shared.js';
import {M,glove,pieces,brace,sword,P,hands,blade,flameM,flames} from './armor.js';
import {renderer} from '../renderer.js';
import {suitM,B} from './body.js';
import {V} from '../core.js';
import {flow,NF,sparks,flowU,boom,halo,hr} from './vfx.js';
import {v1,cur,POSE,Q} from './animation.js';

const S={mode:'pilot',t:0,od:0,odT:0,ex:0,exT:0,wing:0,blade:0,flame:0,hover:0,charge:0,flash:0,shake:0,want:null,sw:0,boost:0};
const SFX=new Proxy({},{get:(_,k)=>(...a)=>A.sfx[k](...a)}),hooks={};
const lum=c=>.2126*c.r+.7152*c.g+.0722*c.b,hot=(o,c,k)=>o.copy(c).multiplyScalar(k/Math.max(.12,lum(c)));
const col={glow:new THREE.Color('#27c8ff'),tmp:new THREE.Color()};
const SET={main:'#f4f6fa',sub:'#1b3896',trim:'#f5c418',glow:'#27c8ff',od:'#ff7a1c'};
for(const k of['main','sub','trim'])M[k].color.set(SET[k]);
/* สะท้อนสภาพแวดล้อมเฉพาะตัวนักบิน */
{const e=new THREE.Scene(),b=(c,i,p,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(...p);e.add(m)};e.background=new THREE.Color('#22384a');
 b('#dfefff',5,[0,6,2],[5,.1,3]);b('#bfe0ff',3,[-6,2,2],[.1,5,2]);b('#ffe6c8',3,[-4,3,-6],[2,4,.1]);b('#6fc8ff',3,[6,2,-3],[.1,5,1.5]);b('#3c5a6e',1,[0,-4,0],[14,.1,14]);
 const pm=new THREE.PMREMGenerator(renderer),env=pm.fromScene(e,.04).texture;pm.dispose();
 for(const m of[M.main,M.sub,M.trim,M.vane,M.gear,M.mech,M.band,suitM,glove]){m.envMap=env;m.envMapIntensity=.7}M.main.envMapIntensity=.55;suitM.envMapIntensity=.4}
let cutFired=new Set();const once=(k,t,f)=>{if(S.t>=t&&!cutFired.has(k)){cutFired.add(k);f()}};
/* wp = พิกัดภายใน rig */
const wp=(o,v=V())=>rig.worldToLocal(o.getWorldPosition(v));
function sampleArmor(){rig.updateMatrixWorld(true);const ms=[];for(const p of pieces)p.g.traverse(o=>{if(o.isMesh&&[M.main,M.sub,M.trim,M.vane].includes(o.material))ms.push([o,p])});const a=flow.geometry.attributes.position;
 for(let i=0;i<NF;i++){const[o]=ms[Math.random()*ms.length|0],g=o.geometry.attributes.position;v1.fromBufferAttribute(g,Math.random()*g.count|0).applyMatrix4(o.matrixWorld);rig.worldToLocal(v1);a.setXYZ(i,v1.x,v1.y,v1.z)}a.needsUpdate=true}
function deploy(){S.mode='deploying';S.t=0;cutFired.clear();for(const p of pieces){p.fly=0;p.lock=0}U.R.value=99;S.odT=0;S.od=0}
function deployTick(dt){const t=S.t;
 S.pose=t<2.35?'raise':t<6.35?'burst':'hero';S.rate=t<2.35?5.5:t<6.35?4.5:6;
 S.charge=t<2.2?ss(t,.5,2.1):1-ss(t,2.2,3.4);
 once('ch',.35,SFX.charge);once('pg',2.1,()=>{SFX.ping();S.flash=.75;S.shake=.5;sparks(wp(brace),50,1.2)});
 once('hx',2.35,SFX.hex);U.hex.value=t<2.2?-1:lerp(0,1,clamp((t-2.2)/2.5));
 once('fl',2.5,()=>{const f=pieces.map(p=>p.fly);for(const p of pieces)if(!p.wing){p.fly=1}placePieces();sampleArmor();pieces.forEach((p,i)=>p.fly=f[i]);flow.visible=true});if(t>2.5)flowU.uK.value=1-ss(t,2.5,5.3)*.999;if(t>5.4)flow.visible=false;
 S.hover=.52*ss(t,2.5,4.0);
 pieces.forEach((p,i)=>{if(p==sword){p.fly=ss(t,6.5,6.75);return}const f=clamp((t-(p.t-.62))/.62);p.fly=p.wing?ss(t,p.t-.25,p.t):f*f*(1.9*f-.9)*1;if(f>0&&p.fly<=0)p.fly=.001;
  if(f>=1&&!p.lock){p.lock=1;if(!p.wing){rig.updateMatrixWorld(true);sparks(rig.worldToLocal(p.g.localToWorld(v1.copy(p.anc))),9,.9);S.flash=Math.max(S.flash,.08);S.shake=Math.max(S.shake,.16);SFX.lock(.75+.5*Math.random())}}});
 S.wing=t<5.85?0:1+Math.sin(clamp((t-5.85)/.95)*PI)*.0-Math.pow(1-clamp((t-5.85)/.85),3);
 once('wg',5.85,()=>{SFX.wing();S.flash=.3;S.shake=.45});S.flame=ss(t,6.15,6.55)*(1+.9*(1-ss(t,6.6,7.6)));
 once('bm',6.45,()=>{SFX.boom();boom();S.flash=.45;S.shake=1});once('bm2',6.65,()=>boom(.8));
 S.blade=ss(t,6.95,7.35);once('bl',6.92,SFX.blade);once('sp',7.0,()=>sparks(wp(sword.g),26,1));
 if(t>=8.6)finish()}
function finish(){S.mode='suit';S.t=0;for(const p of pieces){p.fly=1;p.lock=1}S.wing=S.blade=S.flame=1;S.charge=0;U.hex.value=-1;flow.visible=false;const w=S.want;S.want=null;hooks.done?.(w)}
function skip(){for(let i=0;i<cur.length;i++)cur[i]=POSE.hero[i];S.flash=.4;S.hover=.07;finish()}
function stow(){S.odT=0;S.want=null;S.mode='stowing';S.t=0;cutFired.clear()}
function stowTick(){const t=S.t;S.pose=t<2.75?'raise':'idle';S.rate=3.2;S.wing=1-ss(t,.1,.75);S.blade=1-ss(t,.05,.35);S.flame=1-ss(t,.2,.9);S.charge=ss(t,.5,2.2)*(1-ss(t,2.7,3.4));
 once('s',.3,SFX.stow);once('f',.75,()=>{sampleArmor();flow.visible=true});if(t>.75)flowU.uK.value=ss(t,.75,2.75);
 U.R.value=t<.75?99:lerp(2.5,-.1,ss(t,.75,2.45));S.hover=.07*(1-ss(t,1.0,2.6));
 once('e',2.65,()=>{SFX.ping();S.flash=.3;sparks(wp(brace),30,.7);for(const p of pieces)p.fly=0;U.R.value=99;flow.visible=false});if(t>2.65)U.R.value=99;
 if(t>=3.3){S.mode='pilot';S.t=0;S.charge=0;hooks.done?.()}}
const qa=Q(),q0_=Q();
function placePieces(){const e=S.ex;for(const p of pieces){const g=p.g;g.visible=p.fly>.0005;if(!g.visible)continue;const f=1-p.fly;g.position.copy(p.home).addScaledVector(p.ex,e*1.2).addScaledVector(p.from,Math.max(0,f));
  if(p.wing){const w=S.wing,o=S.od,k=clamp(w*1.25-p.wing.i*.08);qa.copy(p.fold).slerp(p.open,k).slerp(p.swift,S.sw*k*(1-o*.6)).slerp(p.wide,Math.max(o*(1-S.sw*.35),S.flare||0));if(k>.99&&o<.99){const b=Math.sin(U.time.value*1.6+p.wing.i*.9)*.022;qa.multiply(q0_.set(0,0,Math.sin(b*p.wing.s),Math.cos(b)))}g.quaternion.copy(qa);const s=lerp(.25,1,p.fly)*lerp(.72,1,k)*(1+.06*o);g.scale.setScalar(s);v1.set(p.wing.s,0,0).applyQuaternion(qa);g.position.addScaledVector(v1,.03*o+e*.30);p.wing.e.scale.y=.001+.30*o*(1+.06*Math.sin(U.time.value*9+p.wing.i));p.wing.e.visible=o>.01}
  else if(p==sword){g.scale.setScalar(Math.max(.01,p.fly))}
  else{g.rotation.set(f*p.spin,f*p.spin*1.6,f*p.spin*.7);g.scale.setScalar(lerp(.35,1,p.fly))}}
 const c=P.handL.fly;for(const n of['L','R']){const c=P['hand'+n].fly;for(const f of hands[n].fs){for(const m of[f.cl,f.c2]){m.visible=c>.6;m.scale.setScalar(Math.max(.01,ss(c,.6,1)))}}}
 blade.visible=S.blade>.01;blade.scale.set(Math.max(.01,S.blade),1,1);const fl=S.flame*(1+.5*S.od)*(1-.75*S.ex);flameM.uniforms.uI.value=clamp(fl,0,1.6);for(const f of flames){f.visible=fl>.02;f.scale.set(f.w*(.85+.25*S.od),f.l*fl*(1+.1*Math.sin(U.time.value*47+f.position.x*90)),f.w*(.85+.25*S.od))}
 halo.visible=S.od>.01;const hs=S.od*(1+.0*c);halo.scale.setScalar(Math.max(.01,lerp(.5,1,hs)));halo.position.z=-.48;hr.forEach((m,i)=>{m.rotation.z=U.time.value*[.7,-.35,.18][i];m.position.z=-i*.05});
}

export {S,wp,deployTick,stowTick,placePieces,col,SET,hot,hooks,deploy,stow,skip};

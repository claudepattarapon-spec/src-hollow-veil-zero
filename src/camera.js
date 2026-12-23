// กล้องเกมและคัตซีน + Dynamic FOV
import {V,calm,rnd,$,_a,clamp,angD,damp,_b,_c} from './core.js';
import {cam} from './renderer.js';
import {T} from './three.js';
import {pilot} from './pilot/index.js';
import {W,H,view,running,time,P,right,inp,keys,ui,mood} from './state.js';
import {cutting} from './suit.js';
import {ground,solidAt} from './collision.js';
import {tune} from './config.js';

/* กล้องคัตซีน: ผสมจากกล้องเกมที่ stepCam คำนวณไว้ */
const csP=V(),csT=V();
function cutCam(){cam.updateMatrixWorld();csT.set(0,0,-12).applyMatrix4(cam.matrixWorld);csP.copy(cam.position);
  const c=pilot.shot(csP,csT,W/H);cam.position.lerpVectors(csP,c.p,c.w);csT.lerp(c.t,c.w);cam.lookAt(csT);cam.fov=cam.fov+((c.fov||(H>W?46:38))-cam.fov)*c.w;cam.updateProjectionMatrix()}
function stepFx(rt){const s=pilot.S;if(cutting()){view.shake=0;const k=s.shake*.06;if(!calm&&k>.001){cam.position.x+=rnd(-k,k);cam.position.y+=rnd(-k,k)}}
  $('flash').style.opacity=(calm?0:s.flash*.34).toFixed(3);$('flash').style.background='#'+pilot.glow.getHexString()}

/* ===== กล้อง ===== */
function stepCam(dt,rt){
  if(!running){view.yaw=Math.PI+.55+Math.sin(time*.12)*.35;view.pitch=.02;const y=view.yaw,d=H>W?12:9.5;cam.position.set(P.pos.x-Math.sin(y)*d,P.pos.y+2.6,P.pos.z-Math.cos(y)*d);right(_a);cam.lookAt(P.pos.x+_a.x*(H>W?0:-3),P.pos.y+(H>W?1.4:2.4),P.pos.z+_a.z*(H>W?0:-3));cam.fov=H>W?62:50;cam.updateProjectionMatrix();return}
  if(P.lock){const f=P.lock.pos,dx=f.x-P.pos.x,dz=f.z-P.pos.z,h=Math.hypot(dx,dz),k=clamp(h/12,.05,1);
    view.yaw+=angD(view.yaw,Math.atan2(dx,dz))*(1-Math.exp(-5*k*rt));view.pitch=damp(view.pitch,clamp(Math.atan2(f.y-P.pos.y-5,Math.max(h,8))*.8,-.75,.7),4,rt);inp.look[0]=inp.look[1]=0}
  else{const s=.0062;view.yaw-=inp.look[0]*s;view.pitch=clamp(view.pitch-inp.look[1]*s*.8,-1.1,.85);inp.look[0]=inp.look[1]=0;
    const kx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ky=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0);view.yaw-=kx*2.4*rt;view.pitch=clamp(view.pitch+ky*1.6*rt,-1.1,.85)}
  const hs=P.vel.length();view.dist=damp(view.dist,(H>W?16:12.5)+Math.min(hs*.03,2.2),5,rt);view.fov=damp(view.fov,0,5,rt);
  const cp=Math.cos(view.pitch),dir=_a.set(Math.sin(view.yaw)*cp,Math.sin(view.pitch),Math.cos(view.yaw)*cp);right(_b);
  follow(rt);
  cam.position.copy(camT).addScaledVector(dir,-view.dist).addScaledVector(_b,H>W?1.2:3.4);cam.position.y+=H>W?7:6.6;
  // กล้องไม่ทะลุตึก: ไล่จากตัวผู้เล่นออกไป เจอของแข็งก็หยุดก่อน
  _c.copy(camT);_c.y+=4;for(let i=1;i<=24;i++){_b.lerpVectors(_c,cam.position,i/24);if(solidAt(_b)){cam.position.lerpVectors(_c,cam.position,Math.max(i-1.5,mood.vault?2:6)/24);break}}
  cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z,cam.position.y)+1.1);
  view.shake=Math.max(view.shake-rt*2.2,0);const jit=!calm&&(P.flying||P.dashT>0)?.012+.035*clamp(hs/90,0,1):0,s=view.shake*view.shake*1.6+jit;cam.position.x+=rnd(-s,s);cam.position.y+=rnd(-s,s);
  _c.copy(cam.position).add(dir);cam.lookAt(_c);cam.rotateZ(clamp(P.lx,-1.4,1.4)*.028);
  // Dynamic FOV แนวนอน 62° → บินเร็ว 82° → แดช/Overdrive 102° (แนวตั้งเริ่ม 76°) ยืดเร็ว หุบช้า
  const base=H>W?76:62,D=P.dashT>0||P.lunge||P.boostT>.2,sr=clamp((hs-14)/32,0,1),od=pilot.S.od*sr;
  const wt=calm?0:(D?(H>W?28:40):Math.max(sr*(H>W?14:20),od*(H>W?26:38)))*tune.vfov;view.warp=damp(view.warp||0,wt,wt>(view.warp||0)?(D?11:3.2):2.6,rt);
  cam.fov=Math.min(base+view.fov*.25+view.warp,104);cam.updateProjectionMatrix();
}
const camT=P.pos.clone();
/* Camera Spring Lag: สปริงหน่วงตามเป้า ชดเชยความเร็วบางส่วน จึงเห็นตัวพุ่งนำกล้องตอนเร่งและหักเลี้ยว */
const cvel=V(),lastP=P.pos.clone(),pv=V();
function follow(rt){
  if(rt<=0)return;if(camT.distanceToSquared(P.pos)>1600||lastP.distanceToSquared(P.pos)>900){camT.copy(P.pos);cvel.set(0,0,0)}
  pv.subVectors(P.pos,lastP).divideScalar(rt);lastP.copy(P.pos);
  const n=3,h=rt/n,K=130,C=21,ff=calm?1:.72;
  for(let i=0;i<n;i++)for(const a of['x','y','z']){cvel[a]+=((P.pos[a]-camT[a])*K-(cvel[a]-pv[a]*ff)*C)*h;camT[a]+=cvel[a]*h}
  _c.subVectors(camT,P.pos);const l=_c.length(),max=5.2;if(l>max){camT.copy(P.pos).addScaledVector(_c,max/l);}
}

/* ===== คัตซีนเนื้อเรื่อง: keys = [เวลา 0..1, ตำแหน่ง, จุดมอง] แตะ/กดปุ่มเพื่อข้าม ===== */
let cine=null;const ciP=V(),ciT=V();
function playCine(keys,dur,done){if(calm){done?.();return}
  cine={p:new T.CatmullRomCurve3(keys.map(k=>V(...k[1]))),l:new T.CatmullRomCurve3(keys.map(k=>V(...k[2]))),dur,t:0,done,at:performance.now()};ui.modal=true;document.body.classList.add('cine')}
function cancelCine(){cine=null;document.body.classList.remove('cine')}
function endCine(){const d=cine.done;cine=null;ui.modal=false;document.body.classList.remove('cine');d?.()}
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function stepCine(rt){if(!cine)return;cine.t+=rt;const k=cine.t/cine.dur;if(k>=1){endCine();return}
  const u=smooth(k);cine.p.getPoint(u,ciP);cine.l.getPoint(u,ciT);
  const w=1-smooth((cine.t-cine.dur+1.3)/1.3);cam.updateMatrixWorld();csT.set(0,0,-40).applyMatrix4(cam.matrixWorld).lerp(ciT,w);cam.position.lerp(ciP,w);cam.lookAt(csT);cam.fov+=((H>W?60:44)-cam.fov)*w;cam.updateProjectionMatrix()}
for(const n of['pointerdown','keydown'])addEventListener(n,e=>{if(!cine||e.repeat)return;e.stopImmediatePropagation();e.preventDefault();if(performance.now()-cine.at>500)cine.t=Math.max(cine.t,cine.dur-1.3)},true);

/* ===== กล้องสนทนา: สลับมุมข้ามไหล่ / มุมกว้าง / รับหน้า พร้อมดันเข้าช้าๆ ===== */
const tk={on:false,p:V(),shot:0,t:0,w:0},tD=V(),tS=V(),tP=V(),tL=V(),cP=V(),cL=V();
function setTalk(p,next){if(!p){tk.on=false;return}if(!tk.on){tk.p.copy(p);tk.shot=0;tk.t=0;tk.cut=true}if(next){tk.shot++;tk.t=0;tk.cut=true}tk.on=true}
function stepTalkCam(rt){
  tk.w=tk.on?Math.min(1,tk.w+rt*2.2):Math.max(0,tk.w-rt*2.6);if(tk.w<=0)return;tk.t+=rt;
  const head=_c.copy(P.pos);head.y+=4.5;tD.subVectors(tk.p,head).setY(0);const L=Math.max(tD.length(),3);tD.normalize();tS.set(-tD.z,0,tD.x);const k=1-.10*(1-Math.exp(-tk.t*.35)),n=tk.shot%3;
  const su=pilot.S.mode==='suit';
  if(su){ // สวมเกราะ: ปีกกว้าง ใช้มุมไกลที่เห็นทั้งตัว
    if(n===1){tP.copy(head).addScaledVector(tD,10*k).addScaledVector(tS,7.5);tP.y+=1.6;tL.copy(head)}else{tP.lerpVectors(head,tk.p,.4).addScaledVector(tS,(n?-1:1)*(L*.5+12)*k).addScaledVector(tD,-3);tP.y+=2.4;tL.lerpVectors(head,tk.p,.45)}}
  else if(n===0){tP.copy(head).addScaledVector(tD,-4.4*k).addScaledVector(tS,2.3);tP.y+=.7;tL.copy(tk.p)}
  else if(n===1){tP.copy(tk.p).addScaledVector(tD,2.6*k).addScaledVector(tS,2.0);tP.y+=.35;tL.copy(head)}
  else{tP.lerpVectors(head,tk.p,.5).addScaledVector(tS,-(L*.55+5.5)*k);tP.y+=.9;tL.lerpVectors(head,tk.p,.5)}
  tL.y-=(su?2.6:L>9?.9:1.25)*(H>W?.9:1); // เผื่อที่ให้กล่องบทพูดด้านล่าง
  if(solidAt(tP)){tP.copy(head).addScaledVector(tD,-2.4).addScaledVector(tS,1.4);tP.y+=1;tL.copy(tk.p)}
  if(tk.cut||calm){cP.copy(tP);cL.copy(tL);tk.cut=false}else{const q=1-Math.exp(-6*rt);cP.lerp(tP,q);cL.lerp(tL,q)}
  const w=smooth(tk.w);cam.updateMatrixWorld();csT.set(0,0,-14).applyMatrix4(cam.matrixWorld).lerp(cL,w);cam.position.lerp(cP,w);cam.lookAt(csT);cam.fov+=((H>W?52:36)-cam.fov)*w;cam.updateProjectionMatrix()}

export {cancelCine,setTalk,stepTalkCam,playCine,stepCine,stepCam,cutCam,stepFx,camT};

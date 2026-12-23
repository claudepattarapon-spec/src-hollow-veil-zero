// ระบบต่อสู้: ล็อกเป้า คอมโบดาบ (แขนขวา) ปืนพัลส์+มิสไซล์ (แขนซ้าย) Just Dodge เกราะแตก และ AI Hollow
import {T} from './three.js';
import {P,running,right,fwd,view,hitStop,bulletTime,shake,time,ui} from './state.js';
import {$,_a,_b,_c,clamp,rnd,V,_d,_e} from './core.js';
import {A} from './audio.js';
import {cutting,armed,suited} from './suit.js';
import {CFG} from './config.js';
import {glow,scene,mat,hdr,cam} from './renderer.js';
import {burst,C,sprite,flash,sonicBoom} from './fx.js';
import {flashHurt,radio,flashHit,dmgNum,jdFlash} from './ui.js';
import {hexHit} from './barrier.js';
import {pilot} from './pilot/index.js';
import {blocked} from './collision.js';
import {ARENA,SAFE_R,BOSS} from './layout.js';
import {bossG,bossRing,bossEye,bossEg} from './boss.js';
import {slashArc,teleLine,makeShield,hexShatter,chargeGlow} from './combatfx.js';
import {launch,clearMissiles,incoming} from './missiles.js';
import {stepBoss,clearHazards,bossThreat} from './bossai.js';
import {useEN} from './player.js';
import {ultGain} from './ultimate.js';

function taper(w,h,d,tx=1,tz=1,sz=0,sx=0){
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*tx+sx);p.setZ(i,p.getZ(i)*tz+sz)}
  g.computeVertexNormals();return g;
}
/* ===== ล็อกเป้า ===== */
const alive=()=>foes.filter(f=>f.hp>0&&f.pos.distanceToSquared(P.pos)<220*220);
const nearest=()=>alive().sort((a,b)=>a.pos.distanceToSquared(P.pos)-b.pos.distanceToSquared(P.pos))[0]||null;
function setLock(f){P.lock=f;$('bLock').classList.toggle('act',!!f);if(f)A.lock()}
function toggleLock(){if(!running||cutting())return;if(P.lock){setLock(null);A.unlock()}else setLock(nearest())}
function cycle(d){const s=alive().filter(f=>f!==P.lock);if(!s.length)return;right(_a);s.sort((a,b)=>(_b.subVectors(a.pos,P.pos).normalize().dot(_a)-_c.subVectors(b.pos,P.pos).normalize().dot(_a))*d);setLock(s[s.length-1])}

/* ===== แขนขวา: ดาบ 3 จังหวะ ===== */
const chest=o=>o.copy(P.pos).setY(P.pos.y+3),DUR=[.30,.32,.50],DMG=[42,48,80];
const slashRange=()=>(P.lock?50:34)*(P.counterT>0?1.35:1);
function slash(){
  if(!running||P.down>0||!armed())return;
  if(P.strikeT>.07||P.lunge||P.slashCd>0){P.slashQ=.4;return} // กดล่วงหน้าได้ ต่อจังหวะถัดไปเอง
  const f=P.lock||nearest(),d=f?f.pos.distanceTo(chest(_a)):1e9;
  if(f&&P.hot<=0&&d<slashRange()&&d>f.reach+1.5){P.lunge={f,t:.62};A.dash();view.fov=10;_b.subVectors(f.pos,_a).normalize();sonicBoom(_a,_b,P.counterT>0?C.gold:C.ice);shake(.2)}
  else strike(f&&d<=f.reach+3.5?f:null);
}
function strike(f){
  const k=P.comboT>0?P.combo:0,ct=P.counterT>0;P.strikeKind=k;P.strikeD=P.strikeT=DUR[k];P.lunge=null;P.combo=(k+1)%3;P.comboT=P.strikeD+.75;if(k===2)P.slashCd=P.strikeD+.12;
  A.slashN(k);slashArc(k,DUR[k]*1.15,ct?1.3:1);if(k===1)P.vel.y=Math.max(P.vel.y,11);
  if(!f){fwd(_a,P.yaw);P.vel.addScaledVector(_a,16);return}
  _d.subVectors(f.pos,chest(_a)).normalize();damage(f,DMG[k]*(ct?1.5:1),{melee:true,kind:k===2||ct?'crit':'hit'});P.counterT=0;
  P.vel.multiplyScalar(.2);P.vel.y=Math.max(P.vel.y,k===1?11:5);hitStop(k===2?.075:.05);shake(k===2?.85:.5);view.fov=k===2?-22:-12;A.cut();
  burst(f.pos,k===2?34:20,k===2?C.gold:C.ice,k===2?46:34,1.5,.5);burst(f.pos,12,C.spark,52,.8,.5,22);
  if(!f.boss){if(k===1)f.vel.y+=20;if(k===2){f.vel.copy(_d).multiplyScalar(78).setY(12);f.kb=.5}}
  if(k===2){sonicBoom(f.pos,_d,C.gold);A.missileHit()}
}
/* ===== รับดาเมจ / Just Dodge ===== */
function hurt(n,from){
  if(P.down>0)return;if(P.inv>0){if(P.dashT>0||P.dashAge<.3)justDodge();return}
  P.sh=Math.max(P.sh-n,0);P.lastHit=0;flashHurt();A.hurt();shake(.55);hexHit(from);burst(from,12,C.ice,20,1.4,.4);P.inv=.12;
  if(P.sh<20&&!P.warned){P.warned=true;radio()}
  if(P.sh<=0){P.down=3;P.flying=false;P.lunge=null;P.dashT=0;setLock(null);A.boom();burst(chest(_a),26,C.hot,26,2.2,.8);for(const o of orbs)o.life=0;for(const b of bolts)b.life=0;clearMissiles()}
}
function justDodge(){
  if(P.jdCd>0)return;P.jdCd=.6;ultGain(15);bulletTime(.3);P.en=Math.min(100,P.en+40);P.hot=0;P.counterT=2;P.inv=Math.max(P.inv,.5);jdFlash();A.justDodge();chest(_a);sonicBoom(_a,P.dashDir,C.gold);burst(_a,26,C.gold,30,1.2,.6);
}
const WIN=.25;
/* มีการโจมตีที่จะถึงตัวภายใน 0.25 วิ ไหม (เรียกตอนกด DASH) */
function threat(){
  const c=chest(_a);
  for(const f of foes)if(f.hp>0&&!f.boss){const d=f.pos.distanceTo(c);if(f.mode==='dash'&&d<Math.max(9,f.vel.length()*WIN+5))return true;if(f.mode==='wind'&&f.mt<WIN*.7&&d<48)return true;if(f.mode==='aim'&&f.mt<WIN*.8)return true}
  for(const b of bolts)if(b.life>0&&b.p.distanceTo(c)<b.v.length()*WIN+6)return true;
  for(const o of orbs)if(o.life>0){_b.subVectors(c,o.m.position);const s=o.v.length(),l=_b.length(),al=_b.dot(o.v)/s;if(al>0&&al<s*WIN+4&&Math.sqrt(Math.max(0,l*l-al*al))<4.5)return true}
  return incoming(WIN)||bossThreat(WIN);
}
function tryDodge(){if(threat())justDodge()}

/* ===== ศัตรู ===== */
const foes=[],dBody=mat(0x1b222b,.4,.5),dArm=mat(0x4a5560,.5,.4),redL=hdr(0xff4a3d,2.4),vioL=hdr(0xb05aff,2.4);
for(let i=0;i<6;i++){
  const striker=i%2===0,g=new T.Group(),core=new T.Mesh(new T.OctahedronGeometry(1.25,0),dBody);core.scale.set(1,.85,1.25);g.add(core);
  const eye=new T.Mesh(new T.SphereGeometry(.5,12,8),new T.MeshBasicMaterial({color:0xff6a3d}));eye.position.z=1.05;g.add(eye);
  const eg=sprite(striker?0xff4a36:0xb05aff,3.4,.8);eg.position.z=1.3;g.add(eg);
  const ring=new T.Group();ring.add(new T.Mesh(new T.TorusGeometry(striker?1.7:2.1,.13,6,28),dArm));const L=striker?redL:vioL;
  for(let k=0;k<3;k++){const a=k*2.094,b=new T.Mesh(taper(.35,2.4,.6,.2,.3),dArm);b.position.set(Math.sin(a)*2.7,Math.cos(a)*2.7,0);b.rotation.z=-a;ring.add(b);const l=new T.Mesh(new T.BoxGeometry(.12,.9,.64),L);l.position.copy(b.position).multiplyScalar(.86);l.rotation.z=-a;ring.add(l)}
  if(striker){ring.scale.setScalar(.8);for(const s of[-1,1]){const w=new T.Mesh(taper(.5,5.2,.9,.05,.1,1.6),dArm),e=new T.Mesh(taper(.14,5,.95,.05,.1,1.6),L);for(const m of[w,e]){m.position.set(s*2.5,0,1.4);m.rotation.set(1.25,0,-s*.5)}e.position.z+=.18;g.add(w,e)}} // เคียวคู่
  else{const b=new T.Mesh(new T.CylinderGeometry(.22,.42,6.4,10).rotateX(Math.PI/2),dArm);b.position.set(0,-.9,2.8);const t=new T.Mesh(new T.TorusGeometry(.5,.09,6,20),L);t.position.set(0,-.9,5.7);const f=new T.Mesh(taper(4.6,.5,1.6,.6,.3),dBody);f.position.set(0,.9,-.6);g.add(b,t,f)} // ลำกล้องยาว
  g.add(ring);scene.add(g);
  const mk=document.createElementNS('http://www.w3.org/2000/svg','svg');mk.setAttribute('viewBox','-8 -8 16 16');mk.setAttribute('class','hud mk');mk.innerHTML=`<path d="M-5 6L0 -7L5 6L0 3Z" fill="${striker?'#ff5a36':'#b98aff'}" stroke="#0b1a24"/>`;$('mks').appendChild(mk);
  const bar=document.createElement('div');bar.className='hud eb';bar.innerHTML='<i><b></b></i><i><b></b></i>';$('mks').appendChild(bar);
  foes.push({g,ring,eye,eg,mk,bar,i,kind:striker?'striker':'sniper',pos:V(),vel:V(),aim:V(0,0,1),hp:100,max:100,sh:45,shM:45,shield:makeShield(3.7),r2:8.5,reach:5.5,ph:i*2.1,dir:i%4<2?1:-1,cd:2+i*.9,flash:0,shF:0,stag:0,kb:0,mode:'',mt:0,inv:false});
}
const mkB=foes[0].mk.cloneNode(true);$('mks').appendChild(mkB);
const boss={g:bossG,ring:bossRing,eye:bossEye,eg:bossEg,mk:mkB,bar:null,i:6,kind:'boss',pos:V(),vel:V(),aim:V(0,0,1),hp:0,max:3600,sh:0,shM:520,shield:makeShield(10.5),r2:40,reach:9.5,ph:0,dir:1,cd:3,flash:0,shF:0,stag:0,kb:0,boss:true,at:0,n:0,mode:'',mt:0,rage:0,wing:0,gT:9,hc:0,sa:0,sd:1,sp:0,inv:false,tr:false};foes.push(boss);
let field=ARENA; // สนามรบปัจจุบัน: ลานประลอง / น่านฟ้าสถาบัน / วิหาร
const revive=f=>{f.vel.set(0,0,0);f.hp=f.max;f.sh=f.shM;f.stag=f.kb=0;f.mode='';f.g.visible=true;f.shF=1};
function spawnWave(n=3,fl=ARENA){field=fl;let k=0;for(const f of foes){if(f.boss||f.hp>0||k>=n)continue;const a=k*2.1+rnd(0,1);k++;f.pos.set(field.x+Math.sin(a)*45,field.y+rnd(22,36),field.z+Math.cos(a)*45);revive(f);f.cd=1.6+k*.8}}
function spawnGuards(n){let k=0;for(const f of foes){if(f.boss||f.hp>0||k>=n)continue;k++;f.pos.copy(boss.pos).add(_a.set(k%2?9:-9,3,0));revive(f);f.cd=1.5+k;burst(f.pos,14,C.hot,24,2,.6)}}
const guards=()=>foes.some(f=>!f.boss&&f.hp>0);
function spawnBoss(){field=BOSS;const f=boss;f.pos.set(BOSS.x,BOSS.y+46,BOSS.z+20);revive(f);f.cd=3.4;f.rage=f.wing=f.at=0;f.tr=f.inv=false;f.gT=7;clearHazards();burst(f.pos,50,C.hot,50,3,1.2);A.boom();shake(.8)}
function clearFoes(){for(const f of foes){f.hp=0;f.g.visible=false;f.shield.m.visible=false}for(const o of orbs){o.life=0;o.m.visible=false}for(const b of bolts){b.life=0;b.m.visible=false}clearMissiles();clearHazards();document.body.classList.remove('hint-od');setLock(null)}
for(const f of foes){f.hp=0;f.g.visible=false}
/* o: melee, kind (สีตัวเลข), p (จุดโดน) */
function damage(f,n,o={}){
  if(f.hp<=0)return;const at=o.p||f.pos;if(f.inv){dmgNum(at,'BLOCK','shield');f.shF=1;return}
  if(!o.ult)ultGain(o.melee?4+n*.05:o.mis?2.2:.9);
  f.flash=1;flashHit();if(!o.melee)A.hit();
  if(f.sh>0){n=n*(o.melee?1.2:1);f.sh-=n;f.shF=1;dmgNum(at,Math.round(n),'shield');if(f.sh<=0){f.sh=0;f.stag=2.5;f.mode='';hexShatter(f.pos,f.boss?10:3.6,f.boss?80:34);A.shieldBreak();hitStop(.05);shake(.6);dmgNum(_e.copy(f.pos).setY(f.pos.y+(f.boss?9:3.5)),'BREAK','break');burst(f.pos,20,C.ice,40,1.4,.6)}return}
  if(f.stag>0)n*=1.5;n=Math.round(n);f.hp-=n;if(f.boss&&!f.rage&&f.hp<f.max*.5)f.hp=f.max*.5;dmgNum(at,n,o.kind==='crit'||f.stag>0?'crit':o.melee?'hit':'');
  if(f.hp<=0){f.g.visible=false;f.shield.m.visible=false;if(f.boss){for(const q of foes)if(q!==f&&q.hp>0){q.hp=0;q.g.visible=false;q.shield.m.visible=false}for(const o of orbs)o.life=0;for(const b of bolts)b.life=0;clearMissiles();clearHazards();document.body.classList.remove('hint-od');bulletTime(1.1);burst(f.pos,90,C.hot,70,4,1.6);burst(f.pos,60,C.white,40,2,1.8);sonicBoom(f.pos,_a.set(0,1,0),C.hot);shake(1)}
    P.kills++;A.boom();shake(.4);burst(f.pos,30,C.hot,48,2.6,.9);burst(f.pos,18,C.spark,55,1.5,.8,20);burst(f.pos,1,C.spark,2,7,.2);if(P.lock===f)setLock(nearest())}
}
/* ===== AI: Striker พุ่งฟัน / Sniper เล็งยิง ===== */
function stepFoe(f,dt){
  if(f.hp<=0)return;f.flash=Math.max(f.flash-dt*7,0);f.shF=Math.max(f.shF-dt*3.2,0);
  if(f.stag>0){f.stag-=dt;if(f.stag<=0){f.sh=f.shM*(f.boss?1:.6);f.shF=1;f.cd=Math.max(f.cd,.8)}}
  if(f.boss)stepBoss(f,dt);else stepDrone(f,dt);
  const s=f.shield;s.m.visible=f.sh>0&&f.g.visible;s.m.position.copy(f.pos);s.u.h.value=f.shF;
}
const busy=()=>{let n=0;for(const f of foes)if(!f.boss&&f.hp>0&&f.mode)n++;return n};
function stepDrone(f,dt){
  const Q=field,on=Math.hypot(P.pos.x-Q.x,P.pos.z-Q.z)<Q.zone,ready=on&&P.down<=0&&running&&suited()&&!ui.modal,str=f.kind==='striker';chest(_c);f.mt-=dt;f.kb-=dt;const L=f.pos.distanceTo(_c);
  if(f.stag>0){f.vel.multiplyScalar(Math.exp(-(f.kb>0?1.5:4)*dt));f.vel.y-=5*dt}
  else if(f.kb>0)f.vel.multiplyScalar(Math.exp(-1.5*dt));
  else if(f.mode==='wind'){f.vel.multiplyScalar(Math.exp(-7*dt));if(f.mt>.12)f.aim.copy(_c).addScaledVector(P.vel,.14).sub(f.pos).normalize();teleLine(f.pos,_a.copy(f.pos).addScaledVector(f.aim,Math.min(L+14,60)),.22+.4*(1-f.mt/.55),.6);
    if(f.mt<=0){f.mode='dash';f.mt=.55;f.hitP=false;f.vel.copy(f.aim).multiplyScalar(96);A.strikerDash()}}
  else if(f.mode==='dash'){if(!f.hitP&&L<5.6){f.hitP=true;hurt(15,f.pos)}if(f.mt<=0){f.mode='';f.cd=rnd(1.5,2.6)}}
  else{
    if(f.mode==='aim'){if(f.mt>.13)f.aim.copy(_c).addScaledVector(P.vel,L/300*.85).sub(f.pos).normalize();const k=1-f.mt/.65;teleLine(f.pos,_a.copy(f.pos).addScaledVector(f.aim,220),.10+.16*k,.45+.5*k,0xff2030,1.5+2*k);if(f.mt<=0){f.mode='';f.cd=rnd(2.2,3.4);bolt(f)}}
    f.ph+=dt*(str?.62:.26)*f.dir;const R=str?17+f.i*2:74+f.i*4,a=f.ph+f.i*2.1;
    if(on)_a.set(P.pos.x+Math.sin(a)*R,Math.max(P.pos.y+(str?5:15)+Math.sin(time*.9+f.i*2)*4,Q.y+8),P.pos.z+Math.cos(a)*R);else _a.set(Q.x+Math.sin(a)*34,Q.y+20+f.i*2,Q.z+Math.cos(a)*34);
    const ax=_a.x-Q.x,az=_a.z-Q.z,r=Math.hypot(ax,az),lim=Q.zone-20;if(r>lim){_a.x=Q.x+ax*lim/r;_a.z=Q.z+az*lim/r}
    _b.subVectors(_a,f.pos).multiplyScalar(1.2);const l=_b.length(),mx=(str?46:28)*(f.mode==='aim'?.25:1);if(l>mx)_b.multiplyScalar(mx/l);
    for(const q of foes)if(q!==f&&q.hp>0){_e.subVectors(f.pos,q.pos);const d=_e.length();if(d<9&&d>.1)_b.addScaledVector(_e,(9-d)*2.4/d)}
    f.vel.lerp(_b,1-Math.exp(-(str?3:2.2)*dt));
    if(ready)f.cd-=dt;if(f.cd<=0&&!f.mode&&ready){if(busy()>=2)f.cd=.35;else if(str){if(L<44){f.mode='wind';f.mt=.55;A.strikerWarn()}else f.cd=.2}else{f.mode='aim';f.mt=.65;A.snipeAim()}}}
  f.pos.addScaledVector(f.vel,dt);f.pos.y=Math.max(f.pos.y,Q.y-20);f.g.position.copy(f.pos);if(f.mode==='dash'||f.mode==='wind'||f.mode==='aim')f.g.lookAt(_a.copy(f.pos).add(f.aim));else f.g.lookAt(_c);
  if(f.stag>0){f.g.rotateX(.6);f.g.rotateZ(time*3+f.i)}f.ring.rotation.z+=dt*(f.mode?16:f.stag>0?.4:1.8);
  const w=f.mode==='wind'||f.mode==='aim'?1:0;f.eg.material.opacity=f.stag>0?.15:.8;f.eg.scale.setScalar(3.2+w*(5+Math.sin(time*40)*2)+f.flash*5);f.eye.scale.setScalar(1+w*.6);f.eye.material.color.setHex(f.flash>.3?0xffffff:f.stag>0?0x46525e:w?0xff1a1a:str?0xff5a3d:0xb05aff).multiplyScalar(2+w*3)}

/* ===== กระสุน ===== */
const orbG=new T.SphereGeometry(.6,10,8),orbMt=hdr(0xffd0b0,2.6,{fog:false});
const orbs=Array.from({length:56},()=>{const m=new T.Group();m.add(new T.Mesh(orbG,orbMt),sprite(0xff5a36,5,.95));m.visible=false;scene.add(m);return{m,v:V(),life:0}});
const shootAt=(from,ang,sp,lead=0)=>{const o=orbs.find(o=>o.life<=0);if(!o)return;o.life=6;o.dmg=11;o.m.visible=true;o.m.position.copy(from);_e.copy(P.pos);_e.y+=3;_e.addScaledVector(P.vel,lead);o.v.subVectors(_e,from).normalize();const c=Math.cos(ang),n=Math.sin(ang),x=o.v.x;o.v.x=x*c+o.v.z*n;o.v.z=o.v.z*c-x*n;o.v.multiplyScalar(sp)};
const boG=new T.CylinderGeometry(.28,.28,16,8).rotateX(Math.PI/2),boM=hdr(0xff3a4a,5,{fog:false}),boO=glow(0xff2030,.7);boO.color.multiplyScalar(2.4);
const bolts=Array.from({length:8},()=>{const m=new T.Group(),q=new T.Mesh(boG,boO);q.scale.set(3,3,1.1);m.add(new T.Mesh(boG,boM),q);m.visible=false;m.traverse(x=>x.frustumCulled=false);scene.add(m);return{m,p:m.position,v:V(),life:0}});
function bolt(f){const b=bolts.find(b=>b.life<=0);if(!b)return;b.p.copy(f.pos).addScaledVector(f.aim,6);b.v.copy(f.aim).multiplyScalar(300);b.m.lookAt(_a.copy(b.p).add(b.v));b.m.visible=true;b.life=1;f.vel.addScaledVector(f.aim,-14);A.snipeFire()}
const beG=new T.CylinderGeometry(.11,.17,7,6);beG.rotateX(Math.PI/2);const beO=new T.CylinderGeometry(.30,.44,8,6);beO.rotateX(Math.PI/2);
const beM=hdr(0xd8f4ff,4,{fog:false}),beOM=glow(0x3fb8ff,.8);beOM.color.multiplyScalar(3);
const beams=Array.from({length:24},()=>{const m=new T.Group();m.add(new T.Mesh(beG,beM),new T.Mesh(beO,beOM));m.visible=false;scene.add(m);return{m,v:V(),life:0,f:null}});
function aimPoint(o){
  let f=P.lock;
  if(!f){cam.getWorldDirection(_d);let best=.985;for(const q of alive()){_e.subVectors(q.pos,cam.position).normalize();const k=_e.dot(_d);if(k>best){best=k;f=q}}}
  if(f){const t=f.pos.distanceTo(P.pos)/CFG.beamSpd;o.copy(f.pos).addScaledVector(f.vel,t)}else o.copy(cam.position).addScaledVector(_d,160);
  return f;
}
/* ===== แขนซ้าย: พัลส์บีม + มิสไซล์ ===== */
const aimV=V(),muz=V(),HOLD=.35,MCOST=18;
function fire(){
  const b=beams.find(b=>b.life<=0);if(!b)return;b.f=aimPoint(aimV);pilot.muzzle(muz);
  if(_e.subVectors(aimV,muz).dot(_d.subVectors(aimV,P.pos))<0)muz.copy(P.pos).setY(P.pos.y+3.6);
  b.v.subVectors(aimV,muz).normalize();b.v.x+=rnd(-.006,.006);b.v.y+=rnd(-.006,.006);b.v.multiplyScalar(CFG.beamSpd);b.m.position.copy(muz);b.m.lookAt(aimV);b.m.visible=true;b.life=.85;
  flash.position.copy(muz);flash.material.opacity=1;A.pulse();shake(.05);P.recoil=Math.min(1,P.recoil+.45);
}
function volley(){
  if(P.hot>0||P.en<MCOST*.6){A.deny();return false}useEN(MCOST);const pool=P.lock?[P.lock]:alive().filter(f=>_a.subVectors(f.pos,P.pos).dot(cam.getWorldDirection(_b))>0).slice(0,3);
  P.aimT=.9;P.recoil=1.6;A.missile();shake(.4);view.fov=-8;fwd(_c,P.yaw);right(_d,P.yaw);
  for(let i=0;i<6;i++){const s=i%2?1:-1;if(i<4)pilot.tips[i%pilot.tips.length].getWorldPosition(_a);else pilot.muzzle(_a);
    _b.copy(_d).multiplyScalar(-s*rnd(.8,1.2)).addScaledVector(_c,rnd(-.1,.45));_b.y=rnd(.1,.95)*(i<2?1:i<4?.4:-.2);_b.normalize().multiplyScalar(rnd(46,62)).addScaledVector(P.vel,.5);launch(_a,_b,0,pool.length?pool[i%pool.length]:null)}
  return true}
/* เรียกทุกเฟรมจาก stepPlayer: held = กดปุ่ม FIRE อยู่ */
function stepGun(dt,held,auto){
  P.recoil*=Math.exp(-13*dt);if(P.fireTap){P.fireTap=false;P.pulse=6;P.hold=0;P.vol=false}
  if(held){P.hold+=dt;const need=P.vol?1.15:HOLD;P.charge=clamp((P.hold-(P.vol?.3:.10))/(need-(P.vol?.3:.10)),0,1);if(P.hold>=need){volley();P.vol=true;P.hold=0;P.pulse=0;P.charge=0}}else{P.hold=0;P.vol=false;P.charge=0}
  if(auto&&P.pulse<=0)P.pulse=1;
  if(P.pulse>0||P.charge>0)P.aimT=Math.max(P.aimT,.5);
  if(P.pulse>0&&P.fireT<=0&&P.strikeT<=0&&!P.lunge){P.pulse--;P.fireT=auto&&!held?.13:.07;fire()}
  if(P.charge>0)pilot.muzzle(muz);chargeGlow(P.charge,muz)}
function stepShots(dt){
  for(const b of beams){if(b.life<=0)continue;b.life-=dt;const p=b.m.position;let hit=false;
    for(const f of foes){if(f.hp<=0)continue;_a.subVectors(f.pos,p);const L=CFG.beamSpd*dt+5,u=clamp(_a.dot(_b.copy(b.v).normalize()),0,L);if(_a.addScaledVector(_b,-u).lengthSq()<f.r2){_e.copy(p).addScaledVector(_b,u);burst(_e,5,C.ice,22,1.1,.28);damage(f,CFG.beamDmg,{p:f.boss?_e:f.pos});hit=true;break}}
    p.addScaledVector(b.v,dt);if(!hit&&blocked(p)){burst(p,5,C.ice,14,1.2,.3);hit=true}
    if(hit)b.life=0;if(b.life<=0)b.m.visible=false}
  for(const b of bolts){if(b.life<=0){b.m.visible=false;continue}b.life-=dt;chest(_c);_a.subVectors(_c,b.p);_b.copy(b.v).normalize();const u=clamp(_a.dot(_b),0,b.v.length()*dt+4);if(_a.addScaledVector(_b,-u).lengthSq()<7.5){b.life=0;hurt(18,_e.copy(b.p).addScaledVector(_b,u))}b.p.addScaledVector(b.v,dt);if(blocked(b.p))b.life=0}
  for(const o of orbs){if(o.life<=0){o.m.visible=false;continue}
    o.life-=dt;const p=o.m.position;p.addScaledVector(o.v,dt);if(field===ARENA&&Math.hypot(p.x,p.z)<SAFE_R)o.life=0;o.m.children[1].scale.setScalar(5+Math.sin(time*22)*.7);
    _a.set(P.pos.x,clamp(p.y,P.pos.y+.8,P.pos.y+5),P.pos.z);
    if(p.distanceToSquared(_a)<3.4){hurt(o.dmg||11,p);o.life=0}else if(blocked(p)){burst(p,7,C.hot,12,1.6,.35);o.life=0}}
}

export {foes,boss,spawnBoss,spawnWave,spawnGuards,guards,clearFoes,damage,hurt,shootAt,orbs,beams,bolts,cycle,toggleLock,setLock,nearest,slash,strike,slashRange,stepGun,stepFoe,stepShots,tryDodge,justDodge};

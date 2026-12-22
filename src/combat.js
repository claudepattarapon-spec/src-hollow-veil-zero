// ล็อกเป้า ฟัน ยิง โดรน ความเสียหาย
import {T} from './three.js';
import {P,running,right,view,setSlow,shake,time,ui} from './state.js';
import {$,_a,_b,_c,clamp,rnd,V,_d,_e} from './core.js';
import {A} from './audio.js';
import {cutting,armed,suited} from './suit.js';
import {CFG} from './config.js';
import {glow,scene,mat,hdr,cam} from './renderer.js';
import {burst,C,sprite,flash} from './fx.js';
import {flashHurt,radio,flashHit} from './ui.js';
import {hexHit} from './barrier.js';
import {pilot} from './pilot/index.js';
import {blocked} from './collision.js';
import {ARENA,SAFE_R,BOSS} from './layout.js';
import {bossG,bossRing,bossEye,bossEg,animBoss} from './boss.js';

function taper(w,h,d,tx=1,tz=1,sz=0,sx=0){
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*tx+sx);p.setZ(i,p.getZ(i)*tz+sz)}
  g.computeVertexNormals();return g;
}
const alive=()=>foes.filter(f=>f.hp>0&&f.pos.distanceToSquared(P.pos)<220*220);
const nearest=()=>alive().sort((a,b)=>a.pos.distanceToSquared(P.pos)-b.pos.distanceToSquared(P.pos))[0]||null;
function setLock(f){P.lock=f;$('bLock').classList.toggle('act',!!f);if(f)A.lock()}
function toggleLock(){if(!running||cutting())return;if(P.lock){setLock(null);A.unlock()}else setLock(nearest())}
function cycle(d){const s=alive().filter(f=>f!==P.lock);if(!s.length)return;right(_a);s.sort((a,b)=>(_b.subVectors(a.pos,P.pos).normalize().dot(_a)-_c.subVectors(b.pos,P.pos).normalize().dot(_a))*d);setLock(s[s.length-1])}
function slash(){
  if(!running||P.down>0||P.slashCd>0||!armed())return;const f=P.lock||nearest();P.slashCd=.62;
  if(f&&f.pos.distanceTo(_a.copy(P.pos).setY(P.pos.y+3))<CFG.slashRange&&P.hot<=0){P.lunge={f,t:.5};A.dash();view.fov=8}else strike(null);
}
const arcM=glow(0xff7aa0,0);arcM.vertexColors=true;const arcG=new T.RingGeometry(3,6.6,30,2,-.35,2.6);
{const p=arcG.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=clamp((Math.atan2(p.getY(i),p.getX(i))+.35)/2.6,0,1),e=clamp((Math.hypot(p.getX(i),p.getY(i))-3)/3.6,0,1),v=k*k*e*1.5;c.push(v,v,v)}arcG.setAttribute('color',new T.Float32BufferAttribute(c,3))}
const arc=new T.Mesh(arcG,arcM);arc.rotation.order='YXZ';scene.add(arc);
function strike(f){
  P.strikeT=.32;P.lunge=null;A.slash();arcM.opacity=.95;arc.position.copy(P.pos);arc.position.y+=3.2;arc.rotation.set(-Math.PI/2+rnd(.28,.5)*(Math.random()<.5?-1:1),P.yaw+Math.PI,0);arc.scale.setScalar(1);
  if(f){damage(f,CFG.slashDmg,true);P.vel.multiplyScalar(.25);P.vel.y=Math.max(P.vel.y,6);setSlow(.09);shake(.7);A.cut();burst(f.pos,22,C.pink,34,1.7,.5)}
}
function hurt(n,from){
  if(P.inv>0||P.down>0)return;P.sh=Math.max(P.sh-n,0);P.lastHit=0;flashHurt();A.hurt();shake(.55);hexHit(from);burst(from,12,C.ice,20,1.4,.4);
  if(P.sh<20&&!P.warned){P.warned=true;radio()}
  if(P.sh<=0){P.down=3;P.flying=false;P.lunge=null;P.dashT=0;setLock(null);A.boom();burst(_a.copy(P.pos).setY(P.pos.y+3),26,C.hot,26,2.2,.8);for(const o of orbs)o.life=0}
}
/* ===== Hollow Drone ===== */
const foes=[],dBody=mat(0x1b222b,.4,.5),dArm=mat(0x4a5560,.5,.4);
for(let i=0;i<6;i++){
  const g=new T.Group(),core=new T.Mesh(new T.OctahedronGeometry(1.25,0),dBody);core.scale.set(1,.85,1.25);g.add(core);
  const eye=new T.Mesh(new T.SphereGeometry(.5,12,8),new T.MeshBasicMaterial({color:0xff6a3d}));eye.position.z=1.05;g.add(eye);
  const eg=sprite(0xff5a36,3.4,.8);eg.position.z=1.3;g.add(eg);
  const ring=new T.Group();ring.add(new T.Mesh(new T.TorusGeometry(2.1,.13,6,28),dArm));
  for(let k=0;k<3;k++){const a=k*2.094,b=new T.Mesh(taper(.35,2.4,.6,.2,.3),dArm);b.position.set(Math.sin(a)*2.7,Math.cos(a)*2.7,0);b.rotation.z=-a;ring.add(b);const l=new T.Mesh(new T.BoxGeometry(.12,.9,.64),hdr(0xff6a3d,2.2));l.position.copy(b.position).multiplyScalar(.86);l.rotation.z=-a;ring.add(l)}
  g.add(ring);scene.add(g);
  const mk=document.createElementNS('http://www.w3.org/2000/svg','svg');mk.setAttribute('viewBox','-8 -8 16 16');mk.setAttribute('class','hud mk');mk.innerHTML='<path d="M-5 6L0 -7L5 6L0 3Z" fill="#ff5a36" stroke="#0b1a24"/>';$('mks').appendChild(mk);
  foes.push({g,ring,eye,eg,mk,i,pos:V(),vel:V(),hp:100,max:100,r2:8.5,reach:5.5,ph:i*2.1,dir:i%2?1:-1,cd:2+i*.9,dead:0,flash:0});
}
/* ===== บอส Hollow Sovereign ใช้ระบบล็อก/ยิง/ฟันชุดเดียวกับโดรน ===== */
const mkB=foes[0].mk.cloneNode(true);$('mks').appendChild(mkB);
const boss={g:bossG,ring:bossRing,eye:bossEye,eg:bossEg,mk:mkB,i:6,pos:V(),vel:V(),hp:0,max:1800,r2:34,reach:9.5,ph:0,dir:1,cd:3,dead:0,flash:0,boss:true,atk:0,n:0,mode:'',mt:0,rage:0};foes.push(boss);
let field=ARENA; // สนามรบปัจจุบัน: ลานประลอง / น่านฟ้าสถาบัน / วิหาร
function spawnWave(n=3,fl=ARENA){field=fl;let k=0;for(const f of foes){if(f.boss||f.hp>0||k>=n)continue;const a=k*2.1+rnd(0,1);k++;f.pos.set(field.x+Math.sin(a)*45,field.y+rnd(22,36),field.z+Math.cos(a)*45);f.vel.set(0,0,0);f.hp=100;f.cd=2+k*.9;f.g.visible=true}}
function spawnBoss(){field=BOSS;const f=boss;f.pos.set(BOSS.x,BOSS.y+46,BOSS.z+20);f.vel.set(0,0,0);f.hp=f.max;f.cd=3.4;f.rage=0;f.mode='';f.atk=0;f.g.visible=true;burst(f.pos,50,C.hot,50,3,1.2);A.boom();shake(.8)}
const shootAt=(from,ang,sp,lead=0)=>{const o=orbs.find(o=>o.life<=0);if(!o)return;o.life=6;o.dmg=11;o.m.visible=true;o.m.position.copy(from);_e.copy(P.pos);_e.y+=3;_e.addScaledVector(P.vel,lead);o.v.subVectors(_e,from).normalize();const c=Math.cos(ang),n=Math.sin(ang),x=o.v.x;o.v.x=x*c+o.v.z*n;o.v.z=o.v.z*c-x*n;o.v.multiplyScalar(sp)};
function stepBoss(f,dt){
  animBoss(time,f.rage);const on=Math.hypot(P.pos.x-BOSS.x,P.pos.z-BOSS.z)<BOSS.zone&&P.down<=0&&!ui.modal&&suited();
  if(!f.rage&&f.hp<f.max*.5){f.rage=1;f.cd=2.4;f.mode='';spawnWave(2,BOSS);burst(f.pos,60,C.hot,60,3,1.2);A.boom();shake(.7);radio('"มันเริ่มจำได้แล้ว... ระวัง มันจะบ้ากว่านี้อีก!"')}
  _c.copy(P.pos);_c.y+=3;f.mt-=dt;f.flash=Math.max(f.flash-dt*7,0);
  if(f.mode==='wind'){f.vel.multiplyScalar(Math.exp(-5*dt));if(f.mt<=0){f.mode='dash';f.mt=.95;f.hitP=false;f.vel.subVectors(_a.copy(_c).addScaledVector(P.vel,.18),f.pos).normalize().multiplyScalar(f.rage?98:80);A.dash()}}
  else if(f.mode==='dash'){if(!f.hitP&&f.pos.distanceTo(_c)<8.5){f.hitP=true;hurt(24,f.pos)}if(f.mt<=0)f.mode=''}
  else if(ui.modal&&f.cd>3)f.vel.set(0,-2.2,0); // ฉากเปิดตัว: ลอยลงช้าๆ ให้กล้องจับ
  else{f.ph+=dt*(f.rage?.55:.36);const R=30;_a.set(BOSS.x+Math.sin(f.ph)*R,BOSS.y+clamp(P.pos.y-BOSS.y+7,14,46)+Math.sin(time*1.1)*3,BOSS.z+Math.cos(f.ph)*R);_b.subVectors(_a,f.pos).multiplyScalar(1.1);const l=_b.length();if(l>34)_b.multiplyScalar(34/l);f.vel.lerp(_b,1-Math.exp(-2*dt));
    if(f.n>0){f.mt2-=dt;if(f.mt2<=0){f.n--;f.mt2=f.rage?.26:.36;for(const a of f.rage?[-.34,-.17,0,.17,.34]:[-.2,0,.2])shootAt(f.pos,a,46,.35);A.orb()}}
    else if(on){f.cd-=dt;if(f.cd<=0){const k=f.atk++%3;f.cd=f.rage?1.7:2.6;if(k===0){f.n=f.rage?4:3;f.mt2=0}else if(k===1){for(let i=0;i<(f.rage?18:12);i++)shootAt(f.pos,i/(f.rage?18:12)*Math.PI*2,30);A.boom()}else{f.mode='wind';f.mt=f.rage?.62:.85;A.alarm()}}}}
  f.pos.addScaledVector(f.vel,dt);f.pos.y=Math.max(f.pos.y,BOSS.y+9);f.g.position.copy(f.pos);f.g.lookAt(_c);if(f.mode==='dash')f.g.rotateX(.5);
  const w=f.mode==='wind'?1:0;f.eg.scale.setScalar(8+w*14+f.flash*6);f.eye.material.color.setHex(f.flash>.3?0xffffff:0xff3a5c).multiplyScalar(2.2+w*3)}
function clearFoes(){for(const f of foes){f.hp=0;f.g.visible=false}for(const o of orbs){o.life=0;o.m.visible=false}setLock(null)}
for(const f of foes){f.hp=0;f.g.visible=false}
function damage(f,n,melee){
  if(f.hp<=0)return;f.hp-=n;f.flash=1;flashHit();if(!melee)A.hit();
  if(f.hp<=0){f.g.visible=false;if(f.boss){for(const q of foes)if(q!==f&&q.hp>0){q.hp=0;q.g.visible=false}for(const o of orbs)o.life=0;setSlow(.5);burst(f.pos,90,C.hot,70,4,1.6);burst(f.pos,60,C.white,40,2,1.8);shake(1)}P.kills++;A.boom();shake(.4);burst(f.pos,30,C.hot,48,2.6,.9);burst(f.pos,18,C.spark,55,1.5,.8,20);burst(f.pos,1,C.spark,2,7,.2);
    if(P.lock===f)setLock(nearest())}
}
function stepFoe(f,dt){
  if(f.hp<=0)return;if(f.boss){stepBoss(f,dt);return}
  const ARENA=field;
  // สู้เฉพาะเมื่อผู้เล่นอยู่ในเขตลานประลอง ไม่งั้นลอยเฝ้ากลางสนาม
  const engaged=Math.hypot(P.pos.x-ARENA.x,P.pos.z-ARENA.z)<ARENA.zone,cx=engaged?P.pos.x:ARENA.x,cy=engaged?P.pos.y:ARENA.y,cz=engaged?P.pos.z:ARENA.z;
  f.ph+=dt*.34*f.dir;const R=36+f.i*8+Math.sin(time*.4+f.i)*7;
  _a.set(cx+Math.sin(f.ph+f.i*2.1)*R,ARENA.y+Math.max((cy-ARENA.y)*.75+11+f.i*4+Math.sin(time*.9+f.i*2)*4,8),cz+Math.cos(f.ph+f.i*2.1)*R);
  const ax=_a.x-ARENA.x,az=_a.z-ARENA.z,r=Math.hypot(ax,az),lim=ARENA.zone-20;if(r>lim){_a.x=ARENA.x+ax*lim/r;_a.z=ARENA.z+az*lim/r}
  _b.subVectors(_a,f.pos).multiplyScalar(.9);const l=_b.length();if(l>24)_b.multiplyScalar(24/l);
  f.vel.lerp(_b,1-Math.exp(-2.2*dt));f.pos.addScaledVector(f.vel,dt);
  f.g.position.copy(f.pos);_c.copy(P.pos);_c.y+=3;f.g.lookAt(_c);f.ring.rotation.z+=dt*(f.cd<.6?9:1.6);
  f.flash=Math.max(f.flash-dt*7,0);const ch=f.cd<.6?1-f.cd/.6:0;f.eg.scale.setScalar(3.2+ch*4+f.flash*5);f.eye.scale.setScalar(1+ch*.5);f.eye.material.color.setHex(f.flash>.3?0xffffff:0xff6a3d).multiplyScalar(2+ch*3);
  if(P.down<=0&&running&&suited()&&engaged&&!ui.modal)f.cd-=dt;
  if(f.cd<=0){f.cd=rnd(2.2,3.5);const o=orbs.find(o=>o.life<=0);if(o){o.life=7;o.dmg=CFG.orbDmg;o.m.visible=true;o.m.position.copy(f.pos);const t=f.pos.distanceTo(_c)/CFG.orbSpd;_c.addScaledVector(P.vel,Math.min(t,.9)*.45);o.v.subVectors(_c,f.pos).normalize().multiplyScalar(CFG.orbSpd);A.orb()}}
}
const orbG=new T.SphereGeometry(.6,10,8),orbMt=hdr(0xffd0b0,2.6,{fog:false});
const orbs=Array.from({length:56},()=>{const m=new T.Group();m.add(new T.Mesh(orbG,orbMt),sprite(0xff5a36,5,.95));m.visible=false;scene.add(m);return{m,v:V(),life:0}});
const beG=new T.CylinderGeometry(.13,.2,9,6);beG.rotateX(Math.PI/2);const beO=new T.CylinderGeometry(.34,.5,10,6);beO.rotateX(Math.PI/2);
const beM=hdr(0xd8f4ff,4,{fog:false}),beOM=glow(0x3fb8ff,.8);beOM.color.multiplyScalar(3);
const beams=Array.from({length:14},()=>{const m=new T.Group();m.add(new T.Mesh(beG,beM),new T.Mesh(beO,beOM));m.visible=false;scene.add(m);return{m,v:V(),life:0,f:null}});
function aimPoint(o){
  let f=P.lock;
  if(!f){cam.getWorldDirection(_d);let best=.985;for(const q of alive()){_e.subVectors(q.pos,cam.position).normalize();const k=_e.dot(_d);if(k>best){best=k;f=q}}}
  if(f){const t=f.pos.distanceTo(P.pos)/CFG.beamSpd;o.copy(f.pos).addScaledVector(f.vel,t)}else o.copy(cam.position).addScaledVector(_d,160);
  return f;
}
const aimV=V(),muz=V();
function fire(){
  const b=beams.find(b=>b.life<=0);if(!b)return;b.f=aimPoint(aimV);pilot.muzzle(muz);
  if(_e.subVectors(aimV,muz).dot(_d.subVectors(aimV,P.pos))<0)muz.copy(P.pos).setY(P.pos.y+3.6);
  b.v.subVectors(aimV,muz).normalize().multiplyScalar(CFG.beamSpd);b.m.position.copy(muz);b.m.lookAt(aimV);b.m.visible=true;b.life=.95;
  flash.position.copy(muz);flash.material.opacity=1;A.beam();shake(.07);
}
function stepShots(dt){
  for(const b of beams){if(b.life<=0)continue;b.life-=dt;const p=b.m.position;let hit=false;
    for(const f of foes){if(f.hp<=0)continue;_a.subVectors(f.pos,p);const L=CFG.beamSpd*dt+5,u=clamp(_a.dot(_b.copy(b.v).normalize()),0,L);if(_a.addScaledVector(_b,-u).lengthSq()<f.r2){damage(f,CFG.beamDmg);burst(f.boss?p:f.pos,6,C.ice,22,1.3,.3);hit=true;break}}
    p.addScaledVector(b.v,dt);if(!hit&&blocked(p)){burst(p,5,C.ice,14,1.2,.3);hit=true}
    if(hit)b.life=0;if(b.life<=0)b.m.visible=false}
  for(const o of orbs){if(o.life<=0){o.m.visible=false;continue}
    o.life-=dt;const p=o.m.position;p.addScaledVector(o.v,dt);if(field===ARENA&&Math.hypot(p.x,p.z)<SAFE_R)o.life=0;o.m.children[1].scale.setScalar(5+Math.sin(time*22)*.7);
    _a.set(P.pos.x,clamp(p.y,P.pos.y+.8,P.pos.y+5),P.pos.z);
    if(p.distanceToSquared(_a)<3.4){if(P.inv<=0){hurt(o.dmg||CFG.orbDmg,p);o.life=0}}else if(blocked(p)){burst(p,7,C.hot,12,1.6,.35);o.life=0}}
}

export {spawnBoss,boss,spawnWave,clearFoes,orbs,beams,cycle,toggleLock,slash,strike,fire,foes,nearest,stepFoe,stepShots,arcM,arc,hurt,setLock};

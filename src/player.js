// การเคลื่อนที่และท่าทางผู้เล่น
import {P,running,inp,keys,fwd,right,view,shake,time,ui,mood} from './state.js';
import {tune,CFG} from './config.js';
import {armed,suited} from './suit.js';
import {A} from './audio.js';
import {sonicBoom,puff,C,energy,halo,ribs,jets,shadow} from './fx.js';
import {rnd,clamp,_a,_b,V,damp,$,angD,calm} from './core.js';
import {T} from './three.js';
import {strike,slash,stepGun,tryDodge} from './combat.js';
import {ground,moveBody} from './collision.js';
import {SPAWN} from './layout.js';
import {zoneOf} from './compass.js';
import {camT} from './camera.js';
import {radio} from './ui.js';
import {pilot} from './pilot/index.js';
import {raw} from './renderer.js';

function useEN(n){P.en-=n*tune.en;P.spent=0;if(P.en<=0&&tune.en>0){P.en=0;P.hot=CFG.overheat;P.alarmT=0;P.flying=false;P.dashT=Math.min(P.dashT,.12)}}
const onFoot=()=>pilot.S.mode==='pilot';
// ร่างนักบิน: ปุ่ม FLY = กระโดด
function jump(){if(!P.ground)return;P.vel.y=Math.sqrt(2*tune.grav*CFG.jump);P.ground=false;A.jump()}
function respawn(){P.pos.set(SPAWN.x,SPAWN.y,SPAWN.z);P.vel.set(0,0,0);P.ground=true;P.yaw=view.yaw=0;camT.copy(P.pos);for(const r of[...ribs,...jets])r.reset(P.pos);radio('ตกขอบเกาะแล้วนะ ระบบกู้ภัยพากลับลานกลาง ถ้าจะออกนอกเกาะให้สวมเกราะก่อน')}
function flyPress(){if(!running||P.down>0)return;if(onFoot()){jump();return}if(!armed())return;if(P.hot>0){A.deny();return}P.flying=true;P.flyT=0;A.jump();shake(.24);for(let i=0;i<10;i++)puff(P.pos.x+rnd(-1,1),P.pos.y+.4,P.pos.z+rnd(-1,1),rnd(-9,9),rnd(0,3),rnd(-9,9),C.spray,2.2,.5,.5)}
function wish(o){
  const x=clamp(inp.jx+(keys.KeyD?1:0)-(keys.KeyA?1:0),-1,1),y=clamp(inp.jy+(keys.KeyW?1:0)-(keys.KeyS?1:0),-1,1);
  fwd(_a);right(_b);o.set(0,0,0).addScaledVector(_a,y).addScaledVector(_b,x);const l=o.length();if(l>1)o.divideScalar(l);return Math.min(l,1);
}
function dash(){
  if(!running||P.down>0||P.dashCd>0||onFoot()||!armed())return;if(P.hot>0){A.deny();return}
  if(wish(P.dashDir)<.1)fwd(P.dashDir,P.lock?view.yaw:P.yaw);P.dashDir.normalize();
  P.dashT=CFG.dashTime;P.dashCd=CFG.dashTime+.1;P.dashAge=0;P.inv=.26;P.lunge=null;useEN(CFG.dashCost);tryDodge();A.dash();shake(.38);view.fov=11;_a.copy(P.pos);_a.y+=3;sonicBoom(_a,P.dashDir);
  const c=C.pink;for(let i=0;i<16;i++)puff(P.pos.x+rnd(-1,1),P.pos.y+rnd(1.5,5),P.pos.z+rnd(-1,1),-P.dashDir.x*rnd(10,40),rnd(-3,3),-P.dashDir.z*rnd(10,40),c,1.1,.4,.4);
}
/* ===== อัปเดตผู้เล่น ===== */
const W3=V(),tip=V(),st=new T.Color();
function stepPlayer(dt){
  P.dashCd-=dt;P.slashCd-=dt;P.fireT-=dt;P.aimT-=dt;P.inv-=dt;P.strikeT-=dt;P.lastHit+=dt;P.dashAge+=dt;P.jdCd-=dt;P.kbT-=dt;P.slashQ-=dt;P.counterT=Math.max(P.counterT-dt,0);P.comboT=Math.max(P.comboT-dt,0);if(P.comboT<=0)P.combo=0;
  if(P.slashQ>0&&P.strikeT<=.07&&P.slashCd<=0&&!P.lunge&&P.down<=0){P.slashQ=0;slash()}
  P.spent+=dt;
  if(P.down>0){P.down-=dt;if(P.down<=0){P.sh=100;P.en=100;P.hot=0;P.inv=1.5;P.warned=false;A.ready()}}
  if(P.hot>0){P.hot-=dt;P.alarmT-=dt;if(P.alarmT<=0&&P.down<=0){P.alarmT=.5;A.alarm()}P.en=(1-Math.max(P.hot,0)/CFG.overheat)*50;if(P.hot<=0){P.spent=9;A.ready()}}
  const can=P.down<=0&&running&&!ui.modal;let m=can?wish(W3):(W3.set(0,0,0),0);
  if(!inp.fly||!can)P.flying=false;
  if(inp.latch&&m<.1){inp.latch=inp.run=false}
  P.boostT=Math.max(P.boostT-dt,0);
  const v=P.vel;
  if(P.lunge){const L=P.lunge;L.t-=dt;_a.copy(L.f.pos);_a.y-=3;_a.sub(P.pos);const d=_a.length();P.yaw=Math.atan2(_a.x,_a.z);
    if(L.f.hp<=0)P.lunge=null;else if(d<L.f.reach||L.t<=0)strike(d<L.f.reach+3.5?L.f:null);else v.copy(_a.multiplyScalar(Math.min(165,(d-L.f.reach+1.5)/dt)/d))}
  else if(P.kbT>0)v.multiplyScalar(Math.exp(-2.2*dt));
  else if(P.boostT>0&&suited()&&P.down<=0){const s=tune.fly*(1.25+1.25*Math.min(P.boostT,1));v.x=damp(v.x,P.boostDir.x*s+W3.x*22,7,dt);v.z=damp(v.z,P.boostDir.z*s+W3.z*22,7,dt);v.y=damp(v.y,P.boostDir.y*s+Math.sin(view.pitch)*12,7,dt);P.flyT=2}
  else if(P.dashT>0){P.dashT-=dt;const s=tune.dash*(.45+.55*Math.max(P.dashT/CFG.dashTime,0));v.x=P.dashDir.x*s;v.z=P.dashDir.z*s;v.y=damp(v.y,0,14,dt)}
  else{
    const sp=!suited()?(inp.run?CFG.sprint:CFG.walk):P.hot>0?15:P.flying?tune.fly:P.ground?CFG.skate:tune.fly*.8,k=m>.05?(P.ground?5.5:4):(P.ground?3.2:1.6);
    v.x=damp(v.x,W3.x*sp,k,dt);v.z=damp(v.z,W3.z*sp,k,dt);
    if(P.flying){P.flyT+=dt;let ty=tune.fly*.72,c=1.35;
      if(P.flyT>.7){c=1;ty=0; // กดค้างต่อ = ลอยตัว ตามความสูงเป้าหรือมุมกล้อง
        if(P.lock)ty=clamp((P.lock.pos.y-3-P.pos.y)*1.4,-14,14);else if(m>.2){const q=view.pitch+.1;ty=Math.abs(q)<.14?0:Math.sin(q-Math.sign(q)*.14)*tune.fly*Math.max(W3.dot(fwd(_a)),0)}}
      if(P.pos.y>CFG.ceil)ty=Math.min(ty,(CFG.ceil-P.pos.y)*2);
      v.y=damp(v.y,ty,P.flyT<.7?9:5,dt);useEN(CFG.flyDrain*c*(zoneOf()==='combat'?1:.25)*dt); // นอกเขตรบกิน EN น้อยลง บินเที่ยวได้ไกล
    }else if(ui.modal&&suited())v.y=damp(v.y,0,10,dt); // ลอยนิ่งระหว่างเปิดหน้าต่าง
    else v.y=Math.max(v.y-tune.grav*(P.hot>0?1.7:1)*dt,-75);
  }
  const py=moveBody(P.pos,v,dt);
  const r=Math.hypot(P.pos.x,P.pos.z);if(r>CFG.edge&&!mood.vault){const nx=P.pos.x/r,nz=P.pos.z/r,o=v.x*nx+v.z*nz;P.pos.x=nx*CFG.edge;P.pos.z=nz*CFG.edge;if(o>0){v.x-=nx*o;v.z-=nz*o}}
  const gy=ground(P.pos.x,P.pos.z,Math.max(py,P.pos.y)),was=P.ground,rising=P.flying||P.lunge||v.y>1;
  if(P.pos.y<=gy||(was&&!rising&&P.pos.y-gy<1.2)){
    if(!was)P.landT=v.y<-14?.5:.28;
    if(!was&&v.y<-14){A.land();shake(Math.min(-v.y/85,.62)*(suited()?1:.45));for(let i=0;i<14;i++){const a=i*.45;puff(P.pos.x,gy+.3,P.pos.z,Math.sin(a)*22,rnd(1,5),Math.cos(a)*22,C.spray,suited()?2.8:1.2,.55,suited()?.5:.3)}}
    P.pos.y=gy;if(!P.flying)v.y=0;else v.y=Math.max(v.y,0);P.ground=!rising}else P.ground=false;
  if(P.hot<=0&&P.spent>.18)P.en=Math.min(P.en+(P.ground?CFG.groundRegen:CFG.airRegen)*dt,100);
  if(P.down<=0&&P.lastHit>CFG.regenDelay)P.sh=Math.min(P.sh+CFG.shieldRegen*dt,100);if(P.sh>45&&P.down<=0)P.warned=false;
  if(onFoot()&&P.pos.y<-25)respawn();
  // ยิง
  if(can&&inp.fire&&!suited())armed();if(suited())stepGun(dt,can&&inp.fire,can&&$('auto').checked&&!!P.lock);
  // หันตัว
  const hs=Math.hypot(v.x,v.z);let ty=P.yaw;
  if(P.lock)ty=Math.atan2(P.lock.pos.x-P.pos.x,P.lock.pos.z-P.pos.z);else if(P.aimT>0)ty=view.yaw;else if(hs>3&&P.down<=0)ty=Math.atan2(v.x,v.z);
  if(!P.lunge)P.yaw+=angD(P.yaw,ty)*(1-Math.exp(-11*dt));
}
let effT=0;
const hexC2=new T.Color(),tipW=V();
function pose(dt){
  const v=P.vel,hs=Math.hypot(v.x,v.z),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),D=P.dashT>0||!!P.lunge,suit=suited(),R=pilot.rig;
  // สปริงเอียงตัว: ทิศพุ่ง + อัตราเลี้ยว มีดีดกลับเล็กน้อย
  const yr=dt>0?clamp(angD(P.py??P.yaw,P.yaw)/dt,-6,6):0;P.py=P.yaw;P.yr=damp(P.yr||0,yr,10,dt);
  const bz=clamp((v.x*sy+v.z*cy)/45,-1.2,1.2)*(D?1.35:1),bx=clamp((v.x*cy-v.z*sy)/45,-1.2,1.2)*(D?1.35:1)+P.yr*clamp(hs/40,0,1)*.24;
  for(let i=0,h=dt/2;i<2;i++){P.vz=(P.vz||0)+((bz-P.lz)*150-(P.vz||0)*15)*h;P.lz+=P.vz*h;P.vx=(P.vx||0)+((bx-P.lx)*150-(P.vx||0)*15)*h;P.lx+=P.vx*h}
  const lz=clamp(P.lz,-1.9,1.9),lx=clamp(P.lx,-1.9,1.9);
  // ความเร่งตามแนวหน้า: ติดลบ = เบรก · ม้วนตัวเมื่อแดชข้างกลางอากาศ
  const fw=v.x*sy+v.z*cy,ac=dt>1e-4?clamp((fw-(P.pf??fw))/dt/90,-1.5,1.5):0;P.pf=fw;P.brake=damp(P.brake||0,suit&&!D&&P.dashCd<0?clamp(-ac,0,1):0,ac<-.15?9:4,dt);
  P.landT=Math.max((P.landT||0)-dt,0);
  if(P.dashT>0&&!P.wasDash&&!P.ground&&!calm){const sd=P.dashDir.x*cy-P.dashDir.z*sy;if(Math.abs(sd)>.6){P.rollT=.46;P.rollS=-Math.sign(sd)}}P.wasDash=P.dashT>0;
  P.rollT=Math.max((P.rollT||0)-dt,0);const rk=1-P.rollT/.46,roll=P.rollT>0?P.rollS*2*Math.PI*rk*rk*(3-2*rk):0;
  const air=pilot.air=damp(pilot.air||0,P.ground?0:1,suit?8:17,dt),mv=clamp(hs/(suit?30:12),0,1),dn=pilot.dn=damp(pilot.dn||0,P.down>0?1:P.hot>0?.35:0,7,dt);
  R.position.copy(P.pos);if(suit&&P.ground)R.position.y+=Math.sin(time*(3+mv*16))*.03;R.position.y-=dn*.5*(1-air);R.rotation.y=P.yaw;
  // สีและแรงไอพ่นตามสถานะ
  let glowHex=null,pw=.35+mv*.5;
  if(P.down>0){glowHex=0x3a1410;pw=0}else if(P.hot>0){glowHex=Math.sin(time*26)>.1?0xff2a10:0x3a0a06;pw=.05}else if(D){glowHex=0xff6d9c;pw=1.7}else if(P.en<25){glowHex=0xff9a2e;pw=P.flying?1.1:pw}else if(P.flying){pw=P.flyT<.7?1.5:.85+mv*.35}
  if(pilot.S.odT)pw*=1.25;
  if(!suit)glowHex=null;
  pilot.pw=damp(pilot.pw||0,pw,14,dt);const q=pilot.pw;
  const aim=suit&&P.aimT>0&&P.strikeT<=0&&!P.lunge,f=P.lock;
  const pitch=f?Math.atan2(f.pos.y-P.pos.y-3.6,Math.hypot(f.pos.x-P.pos.x,f.pos.z-P.pos.z)):view.pitch;
  // บินเร็วไปข้างหน้า = คว่ำตัวเกือบขนานพื้น (ลดลงขณะเล็ง) · เบรก = เอนหลัง
  const cr=P.cr=damp(P.cr||0,suit&&P.down<=0?air*clamp((fw-20)/24,0,1)*(aim?.3:1)*(1-P.brake):0,6,dt),up=clamp(v.y/34,-1,1);
  const leanX=suit?lz*(.26+air*.28)+cr*.26-up*(air*.18+cr*.34)-P.brake*air*.42+dn*.35*(1-air):0,leanZ=suit?-lx*(.34+air*.30+cr*.62)+roll:clamp(-P.yr*clamp(hs/22,0,1)*.075,-.34,.34); // ร่างคน: เอียงเข้าโค้ง
  pilot.update(dt,{v:hs/pilot.SC,yr:P.yr,cruise:cr,up,side:clamp(-lx,-1,1),brake:P.brake*air,take:suit&&P.flying&&P.flyT<.42?1-P.flyT/.42:0,land:clamp(P.landT/.4,0,1)*(1-air*.5),run:!suit&&inp.run,mv,air,down:P.down,aim,pitch:pitch+leanX,lunge:suit&&!!P.lunge,slash:suit&&P.strikeT>0?1-P.strikeT/P.strikeD:0,kind:P.strikeKind,recoil:P.recoil,charge:P.charge,leanX,leanZ,pw:q,glow:glowHex});
  energy.copy(pilot.glow);R.updateMatrixWorld(true);
  halo.position.set(P.pos.x-sy*1.3,P.pos.y+3.6,P.pos.z-cy*1.3);halo.material.color.copy(energy);halo.scale.setScalar(4+q*4);halo.material.opacity=suit?.02+q*.07+pilot.S.od*.12:0;
  const col=D?raw3:P.flying?energy:C.ice;
  ribs.forEach((r,i)=>{pilot.tips[i].getWorldPosition(tip);r.step(tip,D?.17:.11,!suit?0:D?1.5:pilot.S.odT?.7:hs>24&&P.hot<=0?1.3:0,pilot.S.odT?energy:col,dt)});
  jets.forEach((r,i)=>{pilot.jets[i].getWorldPosition(tip);r.step(tip,D?.32:.22,!suit?0:D?1:P.flying?.8:hs>30&&P.hot<=0?.4:0,energy,dt)});
  // ละอองน้ำ / ไอพ่น
  effT-=dt;if(effT<0&&dt>0){effT=.022;
    if(!suit&&pilot.human.step){pilot.human.step=0;A.step(hs);if(hs>9)for(let i=0;i<(hs>18?5:2);i++)puff(P.pos.x+rnd(-.5,.5),P.pos.y+.15,P.pos.z+rnd(-.5,.5),-v.x*.12+rnd(-2,2),rnd(.6,2.4),-v.z*.12+rnd(-2,2),C.spray,hs>18?1.3:.8,.42,.28)}
    if(suit&&P.ground&&hs>9){const wet=P.pos.y<CFG.sea+3;for(let i=0;i<(wet?3:1);i++)puff(P.pos.x+rnd(-.9,.9),P.pos.y+.2,P.pos.z+rnd(-.9,.9),-v.x*.2+rnd(-6,6),rnd(1,wet?9:3),-v.z*.2+rnd(-6,6),C.spray,wet?2.4:1.3,.5,wet?.6:.3,wet?14:0)}
    if(suit&&(P.flying||D)){pilot.jets[Math.random()<.5?0:1].getWorldPosition(tip);puff(tip.x,tip.y,tip.z,rnd(-2,2)-v.x*.1,-16,rnd(-2,2)-v.z*.1,energy,1.5,.35,.6)}
    if(P.hot>0||P.down>0)puff(P.pos.x+rnd(-.6,.6),P.pos.y+rnd(2,4.5),P.pos.z+rnd(-.6,.6),rnd(-5,5),rnd(2,7),rnd(-5,5),C.spark,.8,.4,1,16)}
  const gy=ground(P.pos.x,P.pos.z,P.pos.y+.1),al=P.pos.y-gy;shadow.position.set(P.pos.x,gy+.12,P.pos.z);shadow.scale.setScalar((suit?1:.6)+al*.03);shadow.material.opacity=Math.max(.34-al*.012,.0);
}
const raw3=raw(0xff3f7c);

export {useEN,flyPress,dash,stepPlayer,pose};

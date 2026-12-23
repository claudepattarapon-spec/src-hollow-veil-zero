// ประกอบนักบินเป็นวัตถุ pilot
import {U,damp,leanG,rig,clamp,PI,SC,ss} from './shared.js';
import {S,deployTick,stowTick,wp,placePieces,col,SET,hot,hooks,deploy,stow,skip,reset} from './transform.js';
import {target,cur,tg,applyPose,swordCut,swordRest,v1,v2,tipO,jetO,muzO} from './animation.js';
import {sword,M,bladeM,brace,P,ch,chM} from './armor.js';
import {root,B,hex} from './body.js';
import {haloM,flowU,waves,spk,NS,sv,flow} from './vfx.js';
import {skinM} from './head.js';
import {shot} from './cutscene.js';
import {H} from './human.js';
import {stepDetail,auraO} from './detail.js';
import {scene} from '../renderer.js';

/* c = สถานะจากเกม */
function update(dt,c){
  U.time.value+=dt;const Tm=U.time.value;S.slo-=dt;S.t+=dt*(S.mode=='deploying'&&S.slo>0?.2:1);S.ca=damp(S.ca,0,5.5,dt); // ไมโครสโลว์ตอนเกราะประกบ
  if(S.mode=='deploying')deployTick(dt);else if(S.mode=='stowing')stowTick();
  else if(S.mode=='suit')S.hover=damp(S.hover,.07+Math.sin(Tm*2.4)*.018*(1-c.mv),5,dt);
  else{S.hover=damp(S.hover,0,8,dt);S.wing=S.blade=S.flame=0}
  S.od=damp(S.od,S.odT,3.2,dt);U.od.value=S.od;
  c.dt=dt;const rate=target(c),k=1-Math.exp(-rate*dt);for(let i=0;i<cur.length;i++)cur[i]+=(tg[i]-cur[i])*k;
  applyPose(Tm);
  if(c.slash>0||c.lunge)sword.g.quaternion.slerp(swordCut,1-Math.exp(-30*dt));else sword.g.quaternion.slerp(swordRest,1-Math.exp(-10*dt));
  const free=S.mode=='pilot'||S.mode=='suit';
  leanG.rotation.x=free?c.leanX:damp(leanG.rotation.x,0,8,dt);leanG.rotation.z=free?c.leanZ:damp(leanG.rotation.z,0,8,dt);
  {const p=c.slash>0&&c.kind===2?ss(c.slash,.06,.82):0;leanG.rotation.y=p*Math.PI*2} // จังหวะ 3 หมุนรอบตัว
  leanG.rotation.order='ZXY'; // เอียงซ้ายขวารอบแกนการบิน แม้ตัวคว่ำอยู่
  S.drop=damp(S.drop||0,free?.17*Math.max(c.land*(S.mode=='suit'?1:.7),0):0,18,dt);root.position.y=S.hover+(S.idle||0)*(Math.sin(Tm*1.7)*.055+Math.sin(Tm*.9)*.02)-(S.mode=='suit'?S.drop:0);
  // ให้เท้าแตะพื้นพอดีตอนยังไม่ลอย
  if(S.hover<.06&&(!free||c.air<.5)){rig.updateMatrixWorld(true);const y=Math.min(wp(B.ftL,v1).y,wp(B.ftR,v2).y)-.088;root.position.y-=y*(1-S.hover/.06)*(free?1-c.air*2:1)}
  if(S.mode=='pilot')root.position.y+=H.bob;
  if(S.mode=='suit'){S.flame=clamp(c.pw*.46,0,.85)}
  // ปีกลู่ตามความเร็ว / ครีบทองเรืองตามแรงขับ
  {const suit=S.mode=='suit';S.sw=damp(S.sw,suit?clamp(c.lunge?1:c.mv*(.22+.78*c.air)):0,c.lunge?14:5,dt);S.flare=damp(S.flare||0,suit?Math.max(c.brake,c.take*.9,c.land*.6,c.air*Math.max(0,-c.up)*.55):0,10,dt);S.jet=damp(S.jet||1,suit?1+1.9*clamp((c.pw-1)/.6)+.55*c.cruise+.5*S.od:1,c.pw>1.3?18:5,dt);S.idle=damp(S.idle||0,suit?c.air*(1-clamp(c.mv*1.6)):0,4,dt);S.boost=damp(S.boost,suit?clamp((c.pw-.55)/.9):0,S.mode=='deploying'?2.2:8,dt)}
  placePieces();
  // สีพลังงาน
  col.glow.lerp(col.tmp.set(c.glow??(S.odT?SET.od:SET.glow)),1-Math.exp(-12*dt));
  S.flash=damp(S.flash,0,5,dt);S.shake=damp(S.shake,0,4,dt);const pu=.5+.5*Math.sin(Tm*(S.odT?7:2.2));
  hot(U.glow.value,col.glow,1.0);hot(M.glow.color,col.glow,1.1+.2*pu+S.od*.35+S.flash*1.1);hot(M.lamp.color,col.glow,1.3+.2*pu);hot(M.brace.color,col.glow,1.5+.35*pu+S.charge*1.3);hot(bladeM.color,col.glow,1.9);bladeM.color.addScalar(.55);
  M.vane.color.copy(M.trim.color);M.vane.emissive.copy(M.trim.color).multiplyScalar(.10+1.5*S.boost+1.1*S.od+.25*S.od*pu);
  hot(haloM.color,col.glow,.9*S.od);skinM.emissive.copy(U.glow.value).multiplyScalar(.04+.2*S.od+.2*S.charge);
  U.rim.value.set('#7fc6ff').lerp(col.glow,.35+.45*S.od).multiplyScalar(.55+.45*S.od);
  stepDetail(dt,c);
  brace.getWorldPosition(U.C.value);wp(brace,flowU.uC.value);
  U.wind.value=damp(U.wind.value,S.mode=='deploying'?3.2:S.odT?2.6:S.mode=='suit'?1.2+c.mv*1.6:1,2,dt);
  S.bs=damp(S.bs||1,P.gauntR.fly>.9?1.4:1,6,dt);brace.scale.setScalar(S.bs*(1+.05*S.charge));
  ch.forEach((m,i)=>{const q=clamp(S.charge*1.6-i*.18);m.visible=q>.01;const pulse=(Tm*.7+i*.25)%1;m.rotation.set(PI/2+Math.sin(Tm*2+i)*.25*(i%2?1:-1),Math.cos(Tm*1.6+i*2)*.25,Tm*(i%2?2.4:-1.8));m.scale.setScalar((.5+.6*q)*(1+.10*pulse))});hot(chM.color,col.glow,(S.mode=='deploying'?.55:1.1)*S.charge);
  hex.visible=U.hex.value>=0;waves.forEach(w=>{if(w.k<1){w.k=Math.min(1,w.k+dt*w.v);w.material.uniforms.uK.value=w.k;w.visible=w.k<1}});
  {const a=spk.geometry.attributes;let any=false;for(let i=0;i<NS;i++){const l=a.l.getX(i);if(l<=0)continue;any=true;sv[i].multiplyScalar(1-2.2*dt);sv[i].y-=1.1*dt;a.position.setXYZ(i,a.position.getX(i)+sv[i].x*dt,a.position.getY(i)+sv[i].y*dt,a.position.getZ(i)+sv[i].z*dt);a.l.setX(i,Math.max(0,l-dt*1.5))}spk.visible=any;if(any)a.position.needsUpdate=a.l.needsUpdate=true}
}
export const pilot={brace,reset,human:H,rig,S,hooks,deploy,stow,skip,update,shot,tips:tipO,jets:jetO,uPx:[flow,spk,auraO],glow:col.glow,muzzle:v=>muzO.getWorldPosition(v),SC};
pilot.rig.rotation.order='YXZ';pilot.rig.scale.setScalar(pilot.SC);scene.add(pilot.rig);

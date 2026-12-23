// ท่าทางและการขับอนิเมชัน + อนิเมชันบิน
import {THREE,clamp,lerp,ss,U} from './shared.js';
import {V} from '../core.js';
import {D,B,mount} from './body.js';
import {hands,wings,P,sword,quat} from './armor.js';
import {S} from './transform.js';
import {human} from './human.js';

const up=(b,f)=>new THREE.Quaternion().setFromUnitVectors(b,f);
function twist(f,b){f=V(...f).normalize();const z=V(0,0,1).applyQuaternion(up(D.faR,f)),t=V(...b).addScaledVector(f,-V(...b).dot(f)).normalize();return Math.atan2(z.clone().cross(t).dot(f),z.dot(t))}
/* [uaL,faL,uaR,faR,thL,shL,thR,shR] , tw=บิดแขน, ft=ปลายเท้า, sp/ch/hd=ลำตัว, c=กำมือ */
const POSE={
 idle:{d:[[.24,-.96,-.03],[.17,-.96,.2],[-.25,-.96,-.03],[-.19,-.95,.23],[.10,-.995,.05],[.05,-.995,-.05],[-.055,-.998,-.01],[-.035,-.998,-.05]],tw:[0,.25],ft:[0,0],yw:[.28,-.2],hp:[0,-.05,.015],sp:[.0,.03,-.02],ch:[-.02,.04,-.02],hd:[.02,-.03,.02],c:[.4,.35]},
 raise:{d:[[.26,-.95,-.10],[.2,-.95,.22],[-.42,-.74,.52],[.18,.74,.62],[.11,-.99,.03],[.07,-.99,-.08],[-.07,-.997,.04],[-.05,-.99,-.1]],tw:[0,.5],ft:[0,0],yw:[.3,-.22],hp:[0,.08,0],sp:[.02,.04,0],ch:[.02,.06,0],hd:[.16,-.30,-.04],c:[.6,1.0]},
 burst:{d:[[.74,-.66,-.10],[.62,-.72,.32],[-.74,-.66,-.10],[-.62,-.72,.32],[.15,-.97,.17],[.12,-.95,-.26],[-.15,-.97,.10],[-.12,-.95,-.24]],tw:[0,0],ft:[.45,.45],yw:[.1,-.1],hp:[-.04,0,0],sp:[-.07,0,0],ch:[-.12,0,0],hd:[-.12,0,0],c:[.15,.15]},
 hero:{d:[[.56,-.82,-.12],[.44,-.70,.56],[-.66,-.74,-.08],[-.62,-.60,.50],[.10,-.90,.42],[.08,-.90,-.42],[-.10,-.99,.02],[-.09,-.955,-.27]],tw:[.1,0],ft:[.12,.10],yw:[.08,-.08],hp:[.04,-.16,.02],sp:[-.03,-.06,-.02],ch:[-.05,-.10,-.02],hd:[.05,.12,.03],c:[.42,1.42]},
 over:{d:[[.80,-.58,-.18],[.74,-.40,.54],[-.84,-.52,-.12],[-.80,.10,.58],[.16,-.86,.48],[.12,-.88,-.46],[-.14,-.985,.06],[-.13,-.93,-.34]],tw:[.1,0],ft:[.45,.40],yw:[.05,-.05],hp:[.06,-.10,0],sp:[-.08,-.04,0],ch:[-.13,-.08,0],hd:[.12,.08,0],c:[.62,1.42]},
 spread:{d:[[.70,-.71,-.03],[.66,-.72,.22],[-.70,-.71,-.03],[-.66,-.72,.22],[.20,-.97,.06],[.19,-.97,-.14],[-.20,-.97,.06],[-.19,-.97,-.14]],tw:[0,0],ft:[1.05,1.05],yw:[.05,-.05],hp:[0,0,0],sp:[0,0,0],ch:[-.03,0,0],hd:[0,0,0],c:[.3,1.42]}};
POSE.hero.tw[1]=twist(POSE.hero.d[3],[-.45,-.80,.30]);POSE.over.tw[1]=twist(POSE.over.d[3],[-.35,1,.1]);POSE.spread.tw[1]=twist(POSE.spread.d[3],[-.2,-.3,1]);
const flat=p=>[...p.d.flat(),...p.tw,...p.ft,...p.yw,...p.hp,...p.sp,...p.ch,...p.hd,...p.c];for(const k in POSE)POSE[k]=flat(POSE[k]);
const cur=[...POSE.idle],LB=['uaL','faL','uaR','faR','thL','shL','thR','shR'],Q=()=>new THREE.Quaternion(),q0=Q(),q1=Q(),q2=Q(),v1=V(),v2=V(),eu=new THREE.Euler();
function applyPose(t){const br=Math.sin(t*1.5),a=cur;let par=null;
 for(let i=0;i<8;i++){const n=LB[i];v1.set(a[i*3],a[i*3+1]+(i<4?br*.008:0),a[i*3+2]).normalize();const q=up(D[n],v1);if(i==1||i==3){const tw=a[24+(i>>1)];q.premultiply(q0.setFromAxisAngle(v1,tw))}
  if(i%2==0){B[n].quaternion.copy(q);par=q}else{B[n].quaternion.copy(par).invert().multiply(q);if(i>3){const s=n[2],k=s=='L'?0:1;q1.setFromEuler(eu.set(a[26+k],a[28+k],0,'YXZ'));B['ft'+s].quaternion.copy(q).invert().multiply(q1)}}}
 ['hips','spine','chest','head'].forEach((n,i)=>B[n].quaternion.setFromEuler(eu.set(a[30+i*3]+(n=='chest'?br*-.008:0),a[31+i*3],a[32+i*3])));
 for(const n of['L','R']){const h=hands[n],c=a[n=='L'?42:43];h.fs.forEach((f,i)=>{const k=c*(1+i*.08);f.k.rotation.z=-h.s*k;f.j.rotation.z=-h.s*k*1.15});h.k.rotation.z=-h.s*(.25+c*.35);h.j.rotation.z=-h.s*c*.6;h.k.rotation.x=-.75+c*.28}}
/* ───────── ตัวขับท่าทางสำหรับเกม ───────── */
const tg=[...POSE.idle],tipO=[],jetO=[];
for(const w of wings)if(w.wing.i<2){const o=new THREE.Object3D();o.position.set(...w.wing.tip);w.g.add(o);tipO.push(o)}
for(const n of['L','R']){const o=new THREE.Object3D();o.position.set((n=='L'?1:-1)*.014,-.37,-.17);P['jet'+n].g.add(o);jetO.push(o)}
const muzO=new THREE.Object3D();muzO.position.set(.040,-.575,0);mount.faL.add(muzO);
const swordRest=sword.rot.clone(),swordCut=quat(V(0,-1,.45),V(1,0,0));
const dirA=(i,x,y,z,w=1)=>{v1.set(x,y,z).normalize();v2.set(tg[i*3],tg[i*3+1],tg[i*3+2]).lerp(v1,w).normalize();tg[i*3]=v2.x;tg[i*3+1]=v2.y;tg[i*3+2]=v2.z};
// ย่อตัว: ใช้ตอนลงจอดและก่อนพุ่งขึ้น (index.js ลดสะโพกตามให้เท้าไม่ลอย)
function crouch(k){dirA(4,.16,-.76,.64,k);dirA(5,.1,-.80,-.60,k);dirA(6,-.16,-.82,.56,k);dirA(7,-.1,-.80,-.60,k);dirA(0,.55,-.8,-.25,k);dirA(1,.4,-.85,.3,k);dirA(2,-.55,-.8,-.25,k);dirA(3,-.4,-.85,.3,k);tg[33]+=.16*k;tg[36]+=.14*k;tg[39]-=.2*k;tg[26]=tg[27]=lerp(tg[26],.05,k)}
function target(c){
  const mv=c.mv,air=c.air;let rate=S.rate||6;
  if(S.mode=='deploying'||S.mode=='stowing'){const p=POSE[S.pose];for(let i=0;i<tg.length;i++)tg[i]=p[i];return S.rate}
  const suit=S.mode=='suit',p=POSE[suit&&(S.odT)?'over':suit?'hero':'idle'];for(let i=0;i<tg.length;i++)tg[i]=p[i];
  rate=10;
  if(!suit)return human(c,tg,U.time.value);
  const sk=mv*(1-air);
  if(sk>.01){ // ไถลบนพื้น
    dirA(4,.14,-.88,.42,sk);dirA(5,.1,-.92,-.38,sk);dirA(6,-.12,-.99,-.06,sk);dirA(7,-.1,-.88,-.46,sk);dirA(0,.55,-.75,-.35,sk);dirA(2,-.6,-.7,-.3,sk)}
  if(air>.01){ // ลอย/บิน
    dirA(4,.1,-.97,.18-.5*mv,air);dirA(5,.08,-.9,-.3-.35*mv,air);dirA(6,-.11,-.99,-.02-.4*mv,air);dirA(7,-.09,-.85,-.5-.3*mv,air);
    dirA(0,.45,-.85,-.25*mv,air);dirA(1,.35,-.85,.2-.4*mv,air);dirA(2,-.5,-.82,-.25*mv,air);dirA(3,-.42,-.8,.3-.4*mv,air);
    tg[26]=tg[27]=lerp(tg[26],.80,air)}
  if(air>.01){
    const T=U.time.value,cr=c.cruise,hv=air*(1-clamp(mv*1.8))*(1-cr),sw=Math.sin(T*1.7),s2=Math.sin(T*1.7+1.1);
    if(hv>.01){ // ลอยนิ่ง: ขาซ้ายงอ แขนกางประคองตัว แกว่งช้าๆ
      dirA(4,.12,-.9,.34+.05*sw,hv);dirA(5,.08,-.86,-.46+.08*s2,hv);dirA(6,-.1,-.995,.02-.05*sw,hv);dirA(7,-.08,-.96,-.22-.06*s2,hv);
      dirA(0,.62,-.74,.08+.05*s2,hv);dirA(1,.5,-.7,.42,hv);dirA(2,-.62,-.74,.04+.05*sw,hv);dirA(3,-.55,-.7,.38,hv)}
    if(cr>.01){ // บินเร็ว: ตัวเหยียดตรง แขนลู่แนบ เงยหน้ามองทาง ขาตีสลับเบาๆ
      const fl=.045*Math.sin(T*7);dirA(4,.07,-1,.02+fl,cr);dirA(5,.05,-1,-.14+fl,cr);dirA(6,-.07,-1,-.04-fl,cr);dirA(7,-.05,-1,-.22-fl,cr);
      dirA(0,.42,-.88,-.30,cr);dirA(1,.30,-.94,-.16,cr);dirA(2,-.40,-.88,-.34,cr);dirA(3,-.28,-.94,-.20,cr);
      tg[36]=lerp(tg[36],-.16,cr);tg[39]=lerp(tg[39],-.62+c.up*.25,cr);tg[26]=tg[27]=lerp(tg[26],1.05,cr)}
    const u=Math.max(0,c.up)*air*(1-cr),d=Math.max(0,-c.up)*air*(1-cr);
    if(u>.05){dirA(4,.06,-1,.1,u);dirA(5,.05,-1,-.1,u);dirA(6,-.06,-1,-.02,u);dirA(7,-.05,-1,-.2,u);dirA(0,.34,-.92,-.22,u);dirA(1,.26,-.95,-.05,u);dirA(2,-.34,-.92,-.22,u);dirA(3,-.26,-.95,-.05,u);tg[39]-=.28*u} // ไต่ขึ้น
    if(d>.05){dirA(4,.14,-.82,.5,d);dirA(5,.1,-.9,-.34,d);dirA(6,-.13,-.92,.28,d);dirA(7,-.1,-.84,-.5,d);dirA(0,.86,-.4,.05,d);dirA(1,.8,-.3,.35,d);dirA(2,-.86,-.4,.05,d);dirA(3,-.8,-.3,.35,d);tg[39]+=.22*d} // ร่อนลง
    const b=clamp(Math.abs(c.side)*1.3-.15)*air; // เอียงเลี้ยว: แขนฝั่งนอกกาง ขาฝั่งในงอ
    if(b>.01){if(c.side>0){dirA(2,-.85,-.5,-.1,b*.7);dirA(3,-.8,-.55,.1,b*.7);dirA(5,.05,-.86,-.5,b*.6)}else{dirA(0,.85,-.5,-.1,b*.7);dirA(1,.8,-.55,.1,b*.7);dirA(7,-.05,-.86,-.5,b*.6)}tg[41]-=c.side*.22*b}
    if(c.brake>.03){const k=clamp(c.brake*1.2);dirA(4,.14,-.7,.7,k);dirA(5,.1,-.95,.25,k);dirA(6,-.14,-.8,.58,k);dirA(7,-.1,-.96,.12,k);dirA(0,.82,-.45,.3,k);dirA(1,.7,-.3,.62,k);dirA(2,-.82,-.45,.3,k);dirA(3,-.7,-.3,.62,k);tg[26]=tg[27]=lerp(tg[26],-.15,k);rate=14}} // เบรกกลางอากาศ
  if(c.take>0){const k=Math.sin(Math.min(1,c.take)*Math.PI);crouch(k*.8*(1-air*.5));rate=16}
  if(c.land>0){crouch(c.land);rate=28}
  if(c.down>0){dirA(0,.2,-1,.3);dirA(1,.05,-.8,.6);dirA(2,-.2,-1,.3);dirA(3,-.05,-.8,.6);tg[33]=.25;tg[36]=.3;tg[39]=.35;return 7}
  if(c.aim){const y=Math.sin(c.pitch),z=Math.cos(c.pitch);dirA(0,.1,y-.08,z);dirA(1,-.04,y,z);tg[24]=0;tg[37]=-.22;tg[42]=.2;rate=20;
    if(c.charge>0){tg[37]-=.12*c.charge;tg[36]+=.06*c.charge}
    if(c.recoil>.02){const r=Math.min(1.4,c.recoil);dirA(0,.16,y-.10+.34*r,z-.30*r);dirA(1,-.02,y+.26*r,z);tg[37]+=.20*r;tg[36]-=.10*r;rate=42}} // แรงถีบ: ศอกถอย ลำกล้องเงย ไหล่สะบัด
  if(c.lunge){dirA(2,-.8,.15,-.55);dirA(3,-.75,.3,-.4);tg[37]=-.6;rate=18}
  if(c.slash>0){const p=c.slash,k=ss(p,0,.62);tg[25]=0;tg[43]=1.4;rate=40;
    if(c.kind===1){ // เสยทแยงขึ้น: ขวาล่างหลัง → ซ้ายบนหน้า
      const x=lerp(-.85,.62,k),y=lerp(-.95,.98,k),z=lerp(-.35,.45,k)+.75*Math.sin(k*Math.PI);dirA(2,x,y,z);dirA(3,x*.9,y+.08,z);tg[37]=lerp(-.75,.55,k);tg[36]=lerp(.30,-.30,k);tg[39]=lerp(.15,-.25,k);dirA(4,.1,-.9,.45);dirA(5,.06,-.75,-.65)}
    else if(c.kind===2){ // หมุนตัวฟันหนัก: แขนเหยียดกวาดรอบตัว (ลำตัวหมุนใน index.js)
      const w=ss(p,0,.16);dirA(2,lerp(-.5,-1,w),lerp(.5,-.06,w),lerp(-.8,.35,w));dirA(3,lerp(-.3,-1,w),lerp(.6,-.08,w),lerp(-.7,.30,w));dirA(0,.9,-.2,-.3);dirA(1,.9,-.1,.1);tg[36]=.22;tg[37]=-.25;dirA(4,.35,-.85,.4);dirA(5,.3,-.8,-.5);dirA(6,-.4,-.9,-.2);dirA(7,-.35,-.8,-.55)}
    else{const a=lerp(-2.0,1.35,k),x=Math.sin(a),z=Math.cos(a);dirA(2,x,-.05,z);dirA(3,x*.95,-.12,z);tg[37]=lerp(-.8,.7,k);tg[34]+=lerp(-.25,.22,k)}}
  if(S.up){rate=S.up=='dash'?40:14;tg[25]=0;tg[43]=1.4;
    if(S.up=='spread'){dirA(0,.88,.30,.20);dirA(1,.80,.62,.10);dirA(2,-.88,.30,.20);dirA(3,-.80,.62,.10);dirA(4,.16,-.95,.12);dirA(5,.10,-.92,-.30);dirA(6,-.12,-.80,.42);dirA(7,-.10,-.90,-.36);tg[36]=-.20;tg[39]=-.18;tg[37]=0}
    else if(S.up=='dash'){dirA(2,-.75,.05,.75);dirA(3,-.55,.05,.85);dirA(0,.6,-.4,-.7);dirA(1,.4,-.5,-.75);dirA(4,.08,-.9,-.4);dirA(5,.06,-.75,-.65);dirA(6,-.1,-.75,.5);dirA(7,-.08,-.9,-.4);tg[37]=.45;tg[30]=.25}
    else{const y=Math.sin(S.upP),z=Math.cos(S.upP);dirA(0,.12,y-.05,z);dirA(1,-.02,y,z);dirA(2,-.75,-.35,-.25);dirA(3,-.35,-.55,.45);dirA(4,.22,-.88,.40);dirA(5,.16,-.92,-.30);dirA(6,-.30,-.90,-.25);dirA(7,-.22,-.80,-.55);tg[24]=0;tg[37]=-.35;tg[36]=.10;tg[42]=.2}}
  return rate}

export {v1,cur,POSE,Q,target,tg,applyPose,swordCut,swordRest,v2,tipO,jetO,muzO};

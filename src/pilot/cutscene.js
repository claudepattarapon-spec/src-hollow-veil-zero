// กล้องคัตซีนแปลงร่าง
import {V} from '../core.js';
import {THREE,rig,clamp,PI,ss} from './shared.js';
import {S,wp,END} from './transform.js';
import {brace} from './armor.js';

/* คัตซีนกล้อง: พิกัดภายใน rig, หัว-ท้ายต่อกับกล้องเกม */
const sph=(t,r,th,ph)=>({t,r,th,ph});
/* ช็อต DEPLOY ตัดฉับ: [เริ่ม, เป้า('w'=กำไล), เป้าปลาย, รัศมี, มุมรอบตัว, มุมก้ม, fov] ค่าเป็น [ต้น,ปลาย] */
const SHOTS=[
  [0,'w','w',[1.15,.50],[-.95,-.42],[1.30,1.42],38],
  [.60,[-.25,1.15,.05],[0,1.05,0],[1.35,2.75],[-.50,-.72],[1.40,1.50],44],
  [1.02,[.02,.18,0],[0,.42,0],[1.75,1.95],[.95,.62],[1.55,1.60],46],
  [1.47,[0,1.10,0],[0,1.30,0],[1.75,1.45],[-.55,-.20],[1.66,1.52],42],
  [1.86,[.18,1.22,.05],[.42,1.12,.05],[1.75,1.60],[1.25,.85],[1.42,1.55],44],
  [2.36,[0,1.55,-.15],[0,1.50,-.1],[2.0,4.1],[2.62,2.95],[1.40,1.56],54],
  [2.93,[0,1.45,0],[0,1.35,0],[1.55,3.1],[.42,.30],[1.72,1.66],50]];
const camP=V(),camT_=V(),Sp=new THREE.Spherical();
function shot(homeP,homeT,aspect){
  rig.updateMatrixWorld(true);
  const t=S.t,far=aspect<1?clamp(.62/aspect,1,1.5):1;
  const hp=rig.worldToLocal(homeP.clone()),ht=rig.worldToLocal(homeT.clone());Sp.setFromVector3(hp.sub(ht));
  const home=near=>{let th=Sp.theta;while(th-near>PI)th-=2*PI;while(th-near<-PI)th+=2*PI;return sph(ht.clone(),Sp.radius,th,Sp.phi)};
  let q,fov=0;
  if(S.mode=='stowing'){q=sph(V(0,1.0,0),3.3*far,-.42+t*.1,1.50)}
  else{
    let i=0;while(i<SHOTS.length-1&&t>=SHOTS[i+1][0])i++;
    const s=SHOTS[i],t1=SHOTS[i+1]?.[0]??3.22,u=clamp((t-s[0])/(t1-s[0])),e=i==5||i==6?1-Math.pow(1-u,3):u*u*(3-2*u)*.6+u*.4,m=a=>a[0]+(a[1]-a[0])*e,pt=a=>a=='w'?wp(brace):V(a[0],a[1]+S.hover*(i>1?1:.5),a[2]),fr=i==0?1:clamp(far,1,1.4);
    q=sph(pt(s[1]).lerp(pt(s[2]),e),m(s[3])*fr,m(s[4]),m(s[5]));fov=s[6];
    if(t>3.12){const k=ss(t,3.12,END),h=home(q.th);q.t.lerp(h.t,k);q.r+=(h.r-q.r)*k*k;q.th+=(h.th-q.th)*k;q.ph+=(h.ph-q.ph)*k} // ดึงถอยวนกลับไปหลังตัว ส่งต่อเกมเพลย์
  }
  camT_.copy(q.t);camP.setFromSphericalCoords(q.r,q.ph,q.th).add(q.t);
  if(camP.y<.1)camP.y=.1;
  const st=S.mode=='stowing',w=st?Math.min(ss(t,0,.7),1-ss(t,2.7,3.3)):Math.min(ss(t,0,.12),1-ss(t,END-.16,END));
  return{p:rig.localToWorld(camP),t:rig.localToWorld(camT_),w,fov:aspect<1&&fov?fov+10:fov}}

export {shot};

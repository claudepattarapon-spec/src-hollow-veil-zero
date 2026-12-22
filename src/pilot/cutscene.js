// กล้องคัตซีนแปลงร่าง
import {V} from '../core.js';
import {THREE,rig,clamp,PI,ss} from './shared.js';
import {S,wp} from './transform.js';
import {brace} from './armor.js';

/* คัตซีนกล้อง: พิกัดภายใน rig, หัว-ท้ายต่อกับกล้องเกม */
const sph=(t,r,th,ph)=>({t,r,th,ph});
const SHOT=[[0,null],[.95,'w',.62,-.62,1.42],[2.1,'w',.44,-.30,1.36],[2.75,[0,1.25,0],2.0,.15,1.52],[3.3,[-.12,1.62,0],1.75,-.35,1.62],[3.75,[.14,1.62,0],1.75,.55,1.66],[4.25,[0,.74,0],2.35,.70,1.50],[4.75,[0,1.35,0],2.1,1.75,1.50],[5.25,[0,1.6,-.1],1.9,2.75,1.36],[5.85,[0,1.65,-.15],2.6,3.35,1.42],[6.6,[0,1.6,-.1],3.7,3.95,1.62],[8.6,'h']];
const camP=V(),camT_=V(),Sp=new THREE.Spherical();
function shot(homeP,homeT,aspect){
  rig.updateMatrixWorld(true);
  const t=S.t,far=aspect<1?clamp(.62/aspect,1,1.5):1;
  const hp=rig.worldToLocal(homeP.clone()),ht=rig.worldToLocal(homeT.clone());Sp.setFromVector3(hp.sub(ht));
  const home=near=>{let th=Sp.theta;while(th-near>PI)th-=2*PI;while(th-near<-PI)th+=2*PI;return sph(ht.clone(),Sp.radius,th,Sp.phi)};
  let q;
  if(S.mode=='stowing'){q=sph(V(0,1.0,0),3.3*far,-.42+t*.1,1.50)}
  else{
    let i=0;while(i<SHOT.length-2&&t>SHOT[i+1][0])i++;
    const f=s=>{if(!s[1])return home(-.62);if(s[1]=='h')return home(3.95);const fr=s[1]=='w'?1:clamp(far,1,1.35);return sph(s[1]=='w'?wp(brace):V(...s[1]),s[2]*fr,s[3],s[4])};
    const pt=[SHOT[Math.max(0,i-1)],SHOT[i],SHOT[i+1],SHOT[Math.min(SHOT.length-1,i+2)]],s=pt.map(f),u=clamp((t-pt[1][0])/(pt[2][0]-pt[1][0]));
    const h=(a,b,c,d)=>{const Tn=pt.map(p=>p[0]),D=Tn[2]-Tn[1],m1=Tn[2]>Tn[0]?(c-a)/(Tn[2]-Tn[0])*D:0,m2=Tn[3]>Tn[1]?(d-b)/(Tn[3]-Tn[1])*D:0,x=i==0?0:m1,y=i==SHOT.length-2?0:m2,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b+(u3-2*u2+u)*x+(3*u2-2*u3)*c+(u3-u2)*y};
    q=sph(V(h(...s.map(q=>q.t.x)),h(...s.map(q=>q.t.y)),h(...s.map(q=>q.t.z))),0,h(...s.map(q=>q.th)),h(...s.map(q=>q.ph)));q.r=Math.max(.3,h(...s.map(q=>q.r)));
  }
  camT_.copy(q.t);camP.setFromSphericalCoords(q.r,q.ph,q.th).add(q.t);
  if(camP.y<.1)camP.y=.1;
  const end=S.mode=='stowing'?3.3:8.6,w=Math.min(ss(t,0,.7),1-ss(t,end-(S.mode=='stowing'?.6:1.1),end));
  return{p:rig.localToWorld(camP),t:rig.localToWorld(camT_),w}}

export {shot};

// การชนแบบเบา: กล่อง AABB และทรงกระบอกแนวตั้ง + ความสูงพื้น
import {CFG} from './config.js';

const RAD=1.1,TALL=4.6,STEP=1.5;
const solids=[];
const addBox=(x0,x1,y0,y1,z0,z1)=>solids.push({x0,x1,y0,y1,z0,z1});
const addCyl=(x,z,r,y0,y1)=>solids.push({x,z,r,y0,y1,x0:x-r,x1:x+r,z0:z-r,z1:z+r});
const inside=(s,x,z,pad=0)=>x>s.x0-pad&&x<s.x1+pad&&z>s.z0-pad&&z<s.z1+pad&&(s.r===undefined||(x-s.x)**2+(z-s.z)**2<(s.r+pad)**2);
// พื้นสูงสุดที่ยืนได้ ณ (x,z) สำหรับวัตถุที่เท้าอยู่ระดับ y
function ground(x,z,y=1e9){let g=CFG.sea;for(const s of solids)if(s.y1>g&&s.y1<=y+STEP&&inside(s,x,z))g=s.y1;return g}
const solidAt=p=>{for(const s of solids)if(p.y>s.y0&&p.y<s.y1&&inside(s,p.x,p.z))return true;return false};
const blocked=p=>p.y<CFG.sea||solidAt(p);
function pushOut(s,p,v){
  let nx,nz,d;
  if(s.r!==undefined){const dx=p.x-s.x,dz=p.z-s.z,l=Math.hypot(dx,dz)||.01;nx=dx/l;nz=dz/l;d=s.r+RAD-l}
  else{const a=p.x-(s.x0-RAD),b=s.x1+RAD-p.x,c=p.z-(s.z0-RAD),e=s.z1+RAD-p.z;d=Math.min(a,b,c,e);nx=d===a?-1:d===b?1:0;nz=nx?0:d===c?-1:1}
  p.x+=nx*d;p.z+=nz*d;const o=v.x*nx+v.z*nz;if(o<0){v.x-=nx*o;v.z-=nz*o}
}
// ขยับผู้เล่นทีละก้าวย่อย กันทะลุตอนแดช; คืนความสูงเท้าก่อนขยับก้าวสุดท้าย
function moveBody(p,v,dt){
  const n=Math.max(1,Math.ceil(v.length()*dt/1.2)),h=dt/n;let py=p.y;
  for(let i=0;i<n;i++){
    py=p.y;p.addScaledVector(v,h);
    for(const s of solids){
      if(!inside(s,p.x,p.z,RAD)||p.y+TALL<=s.y0||p.y>=s.y1)continue;
      if(py>=s.y1-STEP)continue;                                         // มาจากด้านบน/ก้าวขึ้นได้ ให้ ground() จัดการ
      if(py+TALL<=s.y0+.05){p.y=s.y0-TALL;if(v.y>0)v.y=0;continue}       // หัวชนเพดาน
      pushOut(s,p,v);
    }
    const g=ground(p.x,p.z,py);if(p.y<g){p.y=g;if(v.y<-14)break;if(v.y<0)v.y=0}
  }
  return py;
}

export {solids,addBox,addCyl,ground,blocked,solidAt,moveBody};

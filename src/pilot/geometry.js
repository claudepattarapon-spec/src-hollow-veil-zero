// ตัวสร้างเรขาคณิต
import {THREE,mergeGeometries} from './shared.js';
import {V} from '../core.js';

/* ───────── ตัวสร้างเรขาคณิต ───────── */
function geo(pos,idx,nor){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  if(nor)g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));else{g.computeVertexNormals();const a=g.attributes.normal;for(let i=0;i<a.count;i++)if(!(a.getX(i)||a.getY(i)||a.getZ(i)))a.setXYZ(i,0,0,1)}return g}
const strip=g=>{for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return g};
const merge=a=>a.length==1?a[0]:mergeGeometries(a.map(strip));
const M4=new THREE.Matrix4();
function xf(g,p=[0,0,0],r=[0,0,0],s=[1,1,1]){return strip(g).applyMatrix4(new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s)))}
function mir(g){g=g.clone();g.applyMatrix4(M4.makeScale(-1,1,1));const i=g.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}return g}
/* วางแกน +x ของชิ้นงานจาก a ไป b, ด้านแบนหันตาม n */
function aim(g,a,b,n=[0,0,1]){const X=V(...b).sub(V(...a)).normalize(),Z=V(...n);Z.addScaledVector(X,-Z.dot(X)).normalize();const Y=Z.clone().cross(X);
  return strip(g).applyMatrix4(new THREE.Matrix4().makeBasis(X,Y,Z).setPosition(...a))}
function rows(R,n){const w=Math.max(...R.map(r=>r.length));R=R.map(r=>Array.from({length:w},(_,i)=>r[i]??0));const o=[];
  for(let i=0;i<n;i++){const f=i/(n-1)*(R.length-1),k=Math.min(R.length-2,f|0),t=f-k,A=R[Math.max(0,k-1)],B=R[k],C=R[k+1],D=R[Math.min(R.length-1,k+2)];
    o.push(B.map((_,j)=>.5*(2*B[j]+(C[j]-A[j])*t+(2*A[j]-5*B[j]+4*C[j]-D[j])*t*t+(3*B[j]-A[j]-3*C[j]+D[j])*t*t*t)))}return o}
/* เปลือกเกราะโค้งห่ออวัยวะ: แถว = [y, rx, rz, ครึ่งมุม, cz, cx] */
function shell(R,{dir=0,seg=16,n=26,th=.007,ridge=0,rw=.3}={}){
  const Q=rows(R,n),P=[],I=[];
  const pt=(q,a,o)=>{const k=1+ridge*Math.exp(-((a/rw)**2)),A=dir+a;return[(q[5]||0)+Math.sin(A)*Math.max(.001,q[1]-o)*k,q[0],(q[4]||0)+Math.cos(A)*Math.max(.001,q[2]-o)*k]};
  const grid=(f,W,flip)=>{const b=P.length/3;for(let i=0;i<n;i++)for(let j=0;j<=W;j++)P.push(...f(i,j));
    for(let i=0;i<n-1;i++)for(let j=0;j<W;j++){const a=b+i*(W+1)+j,c=a+W+1;flip?I.push(a,a+1,c,a+1,c+1,c):I.push(a,c,a+1,a+1,c,c+1)}};
  const an=(q,j)=>Math.max(.02,q[3])*(j/seg*2-1),up=Q[0][0]<Q[n-1][0];
  grid((i,j)=>pt(Q[i],an(Q[i],j),0),seg,up);grid((i,j)=>pt(Q[i],an(Q[i],j),th),seg,!up);
  grid((i,j)=>pt(Q[i],an(Q[i],0),j?0:th),1,up);grid((i,j)=>pt(Q[i],an(Q[i],seg),j?th:0),1,up);
  for(const i of[0,n-1]){const b=P.length/3;for(let j=0;j<=seg;j++)P.push(...pt(Q[i],an(Q[i],j),0),...pt(Q[i],an(Q[i],j),th));
    for(let j=0;j<seg;j++){const a=b+j*2,f=(i==0)!=up;f?I.push(a,a+2,a+1,a+1,a+2,a+3):I.push(a,a+1,a+2,a+1,a+3,a+2)}}
  return geo(P,I)}
/* เส้นแสงวิ่งตามผิวเปลือก */
const seam=(R,at,w,o={})=>{const Q=rows(R,24).slice(o.a??0,o.b??24);return shell(Q.map(q=>{const k=1+(o.ridge||0)*Math.exp(-((at/(o.rw||.3))**2));return[q[0],q[1]*k+.0025,q[2]*k+.0025,w,q[4],q[5]]}),{dir:(o.dir||0)+at,seg:2,th:.004,n:22})};
/* ใบมีดหน้าตัดเพชร: แถว = [x, ขอบล่าง, ขอบบน, หนา, z] */
function fin(R,{n=20,a=.32,b=.28}={}){const Q=rows(R,n),P=[],I=[];
  const S=q=>{const w=q[2]-q[1],h=q[3]/2,z=q[4]||0;return[[q[1],z],[q[1]+w*a,z+h],[q[2]-w*b,z+h],[q[2],z],[q[2]-w*b,z-h],[q[1]+w*a,z-h]]};
  const L=Q.map(S);for(let j=0;j<6;j++){const o=P.length/3;for(let i=0;i<n;i++){const u=L[i][j],v=L[i][(j+1)%6];P.push(Q[i][0],...u,Q[i][0],...v)}
    for(let i=0;i<n-1;i++){const k=o+i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}}
  for(const i of[0,n-1]){const o=P.length/3;L[i].forEach(p=>P.push(Q[i][0],...p));for(let j=1;j<5;j++)i?I.push(o,o+j,o+j+1):I.push(o,o+j+1,o+j)}
  return geo(P,I)}
const edge=(R,top,w=.007,t=.007)=>fin(rows(R,14).map(q=>top?[q[0],q[2]-.002,q[2]+w,t,q[4]]:[q[0],q[1]-w,q[1]+.002,t,q[4]]),{n:16});
const lathe=(p,s=28)=>strip(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),s));
const torus=(r,t,a=8,b=64)=>strip(new THREE.TorusGeometry(r,t,a,b));
const ball=(r,s=[1,1,1],p=[0,0,0])=>xf(new THREE.SphereGeometry(r,24,16),p,[0,0,0],s);
const cap=(r,l)=>strip(new THREE.CapsuleGeometry(r,l,4,10));

/* ───────── ผิวโค้งมีปริมาตร (loft) สำหรับเกราะ ─────────
   แถว = [t, c1, c2, r1, r2]  ax 'x': ยาวตาม +x, หน้าตัด (y,z) · ax 'y': ยาวลงตาม -y, หน้าตัด (x,z)
   มุม 0 = ด้าน +z, 90° = ด้าน +y (ax x) หรือ +x (ax y) · e<1 = เหลี่ยมมน, e>1 = สันคม */
const sp=(v,e)=>Math.sign(v)*Math.abs(v)**e;
const onSkin=(q,a,o,ax,e)=>{const s=q[1]+sp(Math.sin(a),e)*Math.max(.0008,q[3]+o),c=q[2]+sp(Math.cos(a),e)*Math.max(.0008,q[4]+o);return ax=='x'?[q[0],s,c]:[s,-q[0],c]};
function loft(R,{ax='x',n=26,seg=24,e=1,cap=true}={}){n=Math.max(4,Math.round(n*.72));seg=Math.max(6,Math.round(seg*.78));const Q=rows(R,n),P=[],I=[];
  for(const q of Q)for(let j=0;j<seg;j++)P.push(...onSkin(q,j/seg*2*Math.PI,0,ax,e));
  for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;I.push(a,a+seg,b,b,a+seg,b+seg)}
  if(cap)for(const i of[0,n-1]){const o=P.length/3,q=Q[i];P.push(...(ax=='x'?[q[0],q[1],q[2]]:[q[1],-q[0],q[2]]));for(let j=0;j<seg;j++)P.push(...onSkin(q,j/seg*2*Math.PI,0,ax,e));
    for(let j=0;j<seg;j++){const a=o+1+j,b=o+1+(j+1)%seg;i?I.push(o,b,a):I.push(o,a,b)}}
  return geo(P,I)}
/* แผ่นเกราะนูนขอบมนบนผิว loft: ช่วง t0..t1 (สัดส่วนความยาว), at=มุมกลาง, w=ครึ่งมุม (ค่าหรือฟังก์ชันของ k) */
function plate(R,{ax='x',e=1,t0=0,t1=1,at=0,w=.4,off=.007,n=20,seg=10}={}){n=Math.max(3,Math.round(n*.65));seg=Math.max(2,Math.round(seg*.6));const Q=rows(R,81),P=[],I=[],f=(v,k)=>typeof v=='function'?v(k):v,W=seg+2;
  for(let i=-1;i<=n;i++){const k=clampK(i/(n-1)),q=lerpRow(Q,t0+(t1-t0)*k);for(let j=-1;j<=seg+1;j++){const rim=i<0||i==n||j<0||j>seg,u=clampK(j/seg)*2-1;P.push(...onSkin(q,f(at,k)+u*Math.max(.004,f(w,k)),rim?-.004:off,ax,e))}}
  const L=W+1;for(let i=0;i<n+1;i++)for(let j=0;j<W;j++){const a=i*L+j;I.push(a,a+L,a+1,a+1,a+L,a+L+1)}
  return geo(P,I)}
const clampK=k=>k<0?0:k>1?1:k,lerpRow=(Q,f)=>{const x=clampK(f)*(Q.length-1),i=Math.min(Q.length-2,x|0),t=x-i;return Q[i].map((v,j)=>v+(Q[i+1][j]-v)*t)};
/* เส้นขอบซุ้มโค้งแหลม: ความกว้างตามสัดส่วนความยาว — ลายเซ็นของเกราะชุดนี้ */
const lancet=(w,flip=false)=>k=>{k=flip?1-k:k;return w*(k<.08?.72+.28*k/.08:k<.55?1:Math.sqrt(Math.max(0,1-((k-.55)/.45)**1.6)))};
/* เข็มเรียวจาก a ไป b */
const spike=(a,b,r,n)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return aim(loft([[0,0,0,r*.55,r*.55],[l*.1,0,0,r,r],[l*.35,0,0,r*.85,r*.85],[l,0,0,.0006,.0006]],{n:9,seg:8}),a,b,n)};

export {loft,plate,lancet,spike,geo,merge,lathe,xf,fin,torus,strip,cap,mir,shell,seam,ball,aim,edge};

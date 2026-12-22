// โซน 4: เกาะลอยฟ้าย่อย + ห่วงเร่งความเร็ว
import {T} from './three.js';
import {scene,mat,hdr} from './renderer.js';
import {addCyl} from './collision.js';
import {ISLETS,RUNWAY,BOSS} from './layout.js';
import {later,flush,inst,mx,archFrame,light} from './decor.js';
import {crag} from './academy.js';
import {P,shake,view} from './state.js';
import {V} from './core.js';
import {A} from './audio.js';
import {sonicBoom} from './fx.js';
import {suited} from './suit.js';

const grass=mat(0x5a8a52,.95,0),rock=mat(0x70675c,.95,0),stone=mat(0x9aa4ae,.8,.05),glass=hdr(0x4fc2ff,1.45),trunk=mat(0x5a4332,.95,0),leaf=mat(0xffffff,.95,0);
const put=(g,m,x,y,z,rx=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=rx;return later(o)};
let sd=515;const r2=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r2();
{const tr=[],lf=[],lc=[],arch=[],rim=[],col=[0x4c8050,0xc98fa6,0x5b8a4c,0xd9b36a];
  ISLETS.forEach(([x,z,y,r],n)=>{
    put(new T.CylinderGeometry(r,r-2,3,36),grass,x,y-1.5,z);put(crag(new T.CylinderGeometry(r-2,r*.55,14,36,3,true),.16),rock,x,y-10,z);put(crag(new T.ConeGeometry(r*.55,34,28,5),.3),rock,x,y-34,z,Math.PI);
    addCyl(x,z,r,y-9,y);addCyl(x,z,r*.6,y-22,y-9);rim.push(mx(x,y+.1,z,0,r-.4,r-.4,r-.4,Math.PI/2));
    for(let i=0;i<9+r/4;i++){const a=rr(0,6.28),d=rr(r*.45,r-3),s=rr(.8,1.5),X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;tr.push(mx(X,y+1.2*s,Z,0,s));lf.push(mx(X,y+3.4*s,Z,i,s,s*1.25,s));lc.push(new T.Color(col[(i+n)%4]))}
    for(let k=0;k<5;k++){const a=k*Math.PI*2/5+n;arch.push(mx(x+Math.sin(a)*r*.34,y,z+Math.cos(a)*r*.34,a,k%2?.8:1,rr(.6,1.1),1,rr(-.06,.06),rr(-.05,.05)))}}); // วงซุ้มหินเก่า
  flush();inst(new T.CylinderGeometry(.3,.45,2.4,5),trunk,tr);inst(new T.IcosahedronGeometry(2.1,0),leaf,lf,lc);inst(archFrame(3,6,.7,1.2),stone,arch);inst(new T.TorusGeometry(1,.004,5,72),glass,rim)}

/* ===== Boost Rings: รันเวย์ → วนรอบเกาะย่อย → มุ่งสู่ The Veil ===== */
const node=[V(RUNWAY.x1+40,24,-90),...[3,2,1,0].map(i=>V(ISLETS[i][0],ISLETS[i][2]+16,ISLETS[i][1])),V(-150,40,470),V(BOSS.x,30,BOSS.z-90)],boosts=[];
for(let i=0;i<node.length-1;i++)for(const k of[.32,.68])boosts.push({p:node[i].clone().lerp(node[i+1],k),d:node[i+1].clone().sub(node[i]).normalize(),cd:0});
{const e=node[0],q=V(ISLETS[4][0],ISLETS[4][2]+16,ISLETS[4][1]);for(const k of[.35,.7])boosts.push({p:e.clone().lerp(q,k),d:q.clone().sub(e).normalize(),cd:0})}
const o=new T.Object3D(),ringL=boosts.map(b=>{o.position.copy(b.p);o.lookAt(b.p.clone().add(b.d));o.updateMatrix();return o.matrix.clone()});
inst(new T.TorusGeometry(10,.45,8,56),light(`float s=pow(fract(u.x*6.-t*1.1),4.);c=mix(vec3(1.4,.8,.25),vec3(.4,1.1,1.6),s)*(.55+s*1.3);`),ringL);
inst(new T.RingGeometry(6.4,9.6,48,1),light(`float r=length(lp.xy)/10.,an=atan(lp.y,lp.x);c=vec3(.9,.6,.2)*(.10+.35*pow(fract(r*3.-t*1.6),6.))*step(.35,fract(an*3.82+r));`),ringL);
const prev=V(),c=V(),d=V(),q=V();
function stepIsles(dt){
  c.copy(P.pos);c.y+=3;d.subVectors(c,prev);const l=d.lengthSq();
  for(const b of boosts){b.cd-=dt;if(b.cd>0||!suited()||l<1e-6||l>600)continue;
    const t=Math.min(1,Math.max(0,q.subVectors(b.p,prev).dot(d)/l));if(q.copy(prev).addScaledVector(d,t).distanceTo(b.p)<10.5){
      b.cd=1.2;P.boostT=1.35;P.boostDir.copy(b.d);if(d.dot(b.d)<0)P.boostDir.negate();P.en=Math.min(100,P.en+25);A.dash();shake(.4);view.fov=8;sonicBoom(b.p,P.boostDir)}}
  prev.copy(c)}

export {stepIsles,boosts};

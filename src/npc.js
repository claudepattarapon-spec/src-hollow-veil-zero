// ตัวละครประกอบ: นักเรียนและอาจารย์ (mesh เดียวต่อคน สีอยู่ใน vertex)
import {T} from './three.js';
import {scene} from './renderer.js';
import {P} from './state.js';
import {angD} from './core.js';

const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.05});mat.envMapIntensity=.6;
function build(parts){const P=[],N=[],C=[],c=new T.Color();
  for(const[g0,col,x=0,y=0,z=0,rx=0,rz=0,sx=1,sy=1,sz=1]of parts){const g=g0.index?g0.toNonIndexed():g0.clone(),m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(sx,sy,sz));g.applyMatrix4(m);
    P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);c.set(col);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b)}
  const g=new T.BufferGeometry();for(const[k,a]of[['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g}
const cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10),ball=r=>new T.SphereGeometry(r,16,12),lathe=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),18);
const list=[];
/* o: coat=เสื้อคลุม trim=ขลิบ hair=สีผม long=ผมยาว robe=ชายเสื้อยาว (อาจารย์) pose=ท่ายืน */
function npc(x,y,z,yaw,o={}){
  const{coat='#e8ecf2',trim='#1b3896',hair='#2a1d18',skin='#e9b795',leg='#1d243b',long=false,robe=false,h=1,pose=0}=o;
  const arm=(s,a,b)=>[[cap(.042,.20),coat,s*.205,1.24-.02*Math.abs(a),a*.10,-a,s*.16],[cap(.036,.18),coat,s*(.235-.05*b),1.02+.10*b,a*.2+.11*b,-a-b*1.35,s*.05],[ball(.042),skin,s*(.235-.09*b),.90+.24*b,a*.26+.22*b]];
  const p=[...[1,-1].flatMap(s=>[[cap(.066,.62),leg,s*.085,.47,0,0,s*.02],[ball(.075),'#14161c',s*.09,.055,.035,0,0,.9,.7,1.6]]),
    [lathe(robe?[[0,.36],[.25,.36],[.22,.7],[.155,1.0],[.17,1.2],[.175,1.32],[.09,1.42],[0,1.43]]:[[0,.80],[.185,.80],[.16,.95],[.15,1.05],[.17,1.22],[.172,1.33],[.09,1.42],[0,1.43]]),coat,0,0,0,0,0,1,1,.72],
    [new T.TorusGeometry(robe?.24:.182,.012,6,24),trim,0,robe?.38:.815,0,Math.PI/2,0,1,.72,1],[new T.BoxGeometry(.03,.44,.02),trim,0,1.14,.118],[new T.ConeGeometry(.05,.13,4),trim,0,1.32,.115,Math.PI,0,1,1,.4],
    ...arm(1,pose==1?.5:.08,pose==1?1:.12),...arm(-1,pose==2?.4:-.05,pose==2?.9:.12),
    [cap(.045,.06),skin,0,1.45,0],[ball(.105),skin,0,1.60,.004,0,0,.92,1.12,1],[ball(.013),'#16202c',.036,1.605,.098,0,0,1,1.7,.5],[ball(.013),'#16202c',-.036,1.605,.098,0,0,1,1.7,.5],
    [ball(.118),hair,0,1.635,-.016,0,0,.98,1.0,1.02],...[-.07,-.035,0,.035,.07].map((x,i)=>[new T.ConeGeometry(.032,.10,5),hair,x,1.668-Math.abs(x)*.25,.088-Math.abs(x)*.35,2.75,x*3]),
    ...(long?[[cap(.075,.30),hair,0,1.42,-.095,.08,0,1.2,1,.55]]:[[ball(.07),hair,0,1.56,-.075]])];
  const m=new T.Mesh(build(p),mat);m.position.set(x,y,z);m.rotation.y=yaw;m.scale.setScalar(2.8*h);scene.add(m);const n={m,yaw,h:2.8*h,id:list.length};list.push(n);return n}
function stepNPC(dt,t){for(const n of list){const dx=P.pos.x-n.m.position.x,dz=P.pos.z-n.m.position.z,near=dx*dx+dz*dz<130;
  n.m.rotation.y+=angD(n.m.rotation.y,near?Math.atan2(dx,dz):n.yaw+Math.sin(t*.3+n.id)*.22)*(1-Math.exp(-4*dt));n.m.scale.y=n.h*(1+Math.sin(t*1.5+n.id*2)*.004);n.m.rotation.z=Math.sin(t*.7+n.id)*.008}}

export {npc,stepNPC};

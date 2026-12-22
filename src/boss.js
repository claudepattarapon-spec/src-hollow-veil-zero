// โมเดล Hollow Sovereign: หน้ากากเหลี่ยม มงกุฎใบมีด วงแหวนซ้อน และชายผ้าเหล็ก
import {T} from './three.js';
import {scene,mat,hdr} from './renderer.js';
import {sprite} from './fx.js';
import {BOSS} from './layout.js';

const G=new T.Group(),body=mat(0x2a2d40,.35,.6),edge=mat(0x5a4a86,.4,.6),hot=hdr(0xff3a5c,2.4),vio=hdr(0x7a4dff,2.2);
const blade=(l,w)=>{const s=new T.Shape();s.moveTo(-w*.4,0);s.quadraticCurveTo(-w,l*.35,0,l);s.quadraticCurveTo(w*.7,l*.3,w*.4,0);const g=new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSize:.12,bevelThickness:.16,bevelSegments:2,curveSegments:8});g.translate(0,0,-.09);return g};
const add=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const core=add(new T.IcosahedronGeometry(3,1),body);core.scale.set(.9,1.25,.85);const mask=add(new T.ConeGeometry(2.1,5.2,5),edge,0,-.6,2.1);mask.rotation.x=Math.PI-.12;mask.scale.z=.42;
const eye=add(new T.SphereGeometry(.55,16,12),new T.MeshBasicMaterial({color:0xff3a5c}),0,.9,3);eye.scale.x=1.9;const eg=sprite(0xff3a5c,9,.85);eg.position.set(0,.9,3.6);G.add(eg);
const crown=new T.Group();G.add(crown);const cb=blade(7,1.1),cs=blade(5.4,.35);for(let i=0;i<9;i++){const a=(i-4)*.36,b=add(cb,body,Math.sin(a)*3,Math.cos(a)*3.4,-.6,crown),c=add(cs,vio,Math.sin(a)*3.4,Math.cos(a)*3.8,-.25,crown);b.rotation.z=c.rotation.z=-a;b.scale.y=c.scale.y=i%2?.72:1.05}
const ring=new T.Group();G.add(ring);for(const[r,rx]of[[6.6,.3],[8.4,-.42]]){const o=add(new T.TorusGeometry(r,.22,8,72),edge,0,0,0,ring);o.rotation.x=rx;const l=add(new T.TorusGeometry(r,.07,6,72),hot,0,.0,.24,ring);l.rotation.x=rx;for(let k=0;k<6;k++){const a=k*Math.PI/3,b=add(blade(2.6,.5),body,Math.cos(a)*r,Math.sin(a)*r*Math.cos(rx),Math.sin(a)*r*Math.sin(rx),ring);b.rotation.z=a-Math.PI/2}}
const cape=[];for(let i=0;i<9;i++){const a=(i-4)*.42,b=add(blade(9-Math.abs(i-4)*.7,1),i%2?edge:body,Math.sin(a)*2.4,-2.2,-Math.cos(a)*1.6);b.rotation.set(Math.PI,a,0);cape.push(b)}
G.position.set(BOSS.x,BOSS.y+18,BOSS.z);G.visible=false;scene.add(G);
function animBoss(t,rage){ring.rotation.z=t*(.5+rage*.9);crown.rotation.z=Math.sin(t*.8)*.06;crown.scale.setScalar(1+rage*.12);cape.forEach((b,i)=>{b.rotation.x=Math.PI+.12+Math.sin(t*1.7+i*.7)*.13});hot.color.setRGB(1,.05,.12).multiplyScalar(2+rage*1.2+Math.sin(t*5)*.4)}

export {G as bossG,ring as bossRing,eye as bossEye,eg as bossEg,animBoss};

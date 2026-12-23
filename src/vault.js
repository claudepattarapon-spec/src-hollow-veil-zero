// โซน 2: ห้องนิรภัยใต้หอคอย (พิกัดแยก) — ทางเดิน เสาพลังงาน และแท่น Unit Zero-00
import {T} from './three.js';
import {scene,mat,hdr} from './renderer.js';
import {addBox,addCyl} from './collision.js';
import {VAULT} from './layout.js';
import {later,flush,inst,mx,archFrame,light} from './decor.js';
import {mood} from './state.js';
import {V,rnd} from './core.js';
import {burst,C} from './fx.js';

const {x:X,core:CZ}=VAULT,dark=mat(0x39424f,.45,.55),wall=mat(0x5a6675,.5,.4),gold=mat(0xc79c45,.35,.7);
const box=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);later(o);addBox(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2)};
const L=78,HW=34; // ความยาวทางเดิน / ครึ่งกว้างโถง
box(X,-4,34,18,4,96,dark);box(X,12,34,18,3,96,dark);box(X-10,0,34,3,12,96,wall);box(X+10,0,34,3,12,96,wall);box(X,0,-14,22,12,3,wall);
box(X,-4,CZ,HW*2+4,4,HW*2,dark);box(X,34,CZ,HW*2+4,3,HW*2+4,dark);for(const s of[-1,1])box(X+s*(HW+1),0,CZ,3,34,HW*2+4,wall);box(X,0,CZ+HW+1,HW*2+4,34,3,wall);
for(const s of[-1,1])box(X+s*21.7,0,CZ-HW-1,26.6,34,3,wall);box(X,12,CZ-HW-1,18,22,3,wall);
/* แท่นและครอบแก้ว */
for(const[r,h]of[[13,.8],[10,1.6],[7,2.4]]){const o=new T.Mesh(new T.CylinderGeometry(r,r+.5,h,48),h===1.6?gold:dark);o.position.set(X,h/2,CZ);later(o);addCyl(X,CZ,r,0,h)}
addCyl(X,CZ,4.4,0,18);{const o=new T.Mesh(new T.CylinderGeometry(5.4,4.6,2,48),gold);o.position.set(X,16.4,CZ);later(o)}
flush();
const tint=new T.MeshBasicMaterial(),frames=[],glow=[],strip=[],cols=[];
for(let z=-8;z<L;z+=8.4){frames.push(mx(X,0,z,0));glow.push(mx(X,0,z+.2,0))}
for(const s of[-1,1]){strip.push(mx(X+s*8.2,.25,34,0,.16,.16,90),mx(X+s*8.2,10.6,34,0,.16,.16,90));for(const z of[-22,-7.5,7.5,22])cols.push([X+s*25,CZ+z]);strip.push(mx(X+s*32.2,.3,CZ,0,.2,.2,64),mx(X+s*32.2,30,CZ,0,.2,.2,64))}
inst(archFrame(7.6,3.2,.8,1.2),gold,frames);inst(archFrame(6.9,3.2,.16,.4),tint,glow);inst(new T.BoxGeometry(1,1,1),tint,strip);
inst(new T.CylinderGeometry(3,3.4,2.4,24),gold,cols.flatMap(([x,z])=>[mx(x,1.2,z),mx(x,32.6,z)]));cols.forEach(([x,z])=>addCyl(x,z,3.2,0,34));
inst(new T.TorusGeometry(2.5,.12,6,40),tint,cols.flatMap(([x,z])=>[4,16,28].map(y=>mx(x,y,z,0,1,1,1,Math.PI/2))));
const uC={value:new T.Color()};uC.glsl='uniform vec3 k;';
inst(new T.CylinderGeometry(1.7,1.7,30,24,1,true),light(`float s=pow(fract(u.y*3.-t*.55+u.x),5.),w=.5+.5*sin(u.x*38.+u.y*24.+t*3.);c=k*(.35+s*1.5+w*.35);`,{k:uC}),cols.map(([x,z])=>mx(x,16.6,z)));
{const m=new T.Mesh(new T.RingGeometry(14,31,64,1),light(`float r=length(lp.xy),an=atan(lp.y,lp.x)/6.2832;c=k*(smoothstep(.2,.05,abs(r-15.))+smoothstep(.2,.05,abs(r-30.))+step(.6,h1(vec2(floor(an*60.),floor(r))))*.25*step(.2,fract(r)))*.7;`,{k:uC}));m.rotation.x=-Math.PI/2;m.position.set(X,.05,CZ);scene.add(m)}
const glass=new T.Mesh(new T.CylinderGeometry(4,4,13,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:uC,crack:{value:0}},
  vertexShader:'varying vec3 n,v;varying vec2 u;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:`varying vec3 n,v;varying vec2 u;uniform vec3 k;uniform float crack;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
   void main(){float f=pow(max(0.,1.-abs(dot(normalize(n),normalize(v)))),2.5);vec2 g=u*vec2(14.,8.),i=floor(g);float d=9.,e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y)),c=o+vec2(h(i+o),h(i+o+7.))-fract(g);float q=length(c);if(q<d){e=d;d=q;}else e=min(e,q);}
   float cr=smoothstep(.055,.0,e-d)*step(h(i+3.),crack*1.3)*crack;gl_FragColor=vec4(k*(f*.9+.06)+vec3(1.6)*cr,f*.5+.07+cr*.8);}`}));glass.position.set(X,8.9,CZ);scene.add(glass);
/* Core Unit Zero-00 */
const core=new T.Group(),cm=hdr(0x59c8ff,2.4),inner=new T.Mesh(new T.OctahedronGeometry(.9,0),cm);inner.scale.y=1.5;core.add(inner);
const cage=new T.Mesh(new T.IcosahedronGeometry(1.6,1),new T.MeshBasicMaterial({color:0x2f8fc4,wireframe:true,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));core.add(cage);
const rings=[0,1,2].map(i=>{const r=new T.Mesh(new T.TorusGeometry(2.1+i*.42,.045,6,64),cm);r.rotation.set(i*1.1,i*.7,0);core.add(r);return r});
const HOME=V(X,8.6,CZ);core.position.copy(HOME);scene.add(core);
const lamp=new T.PointLight(0x7fd0ff,0,120,1.4);lamp.position.set(X,9,CZ);scene.add(lamp);
/* เศษแก้ว */
const SN=70,sh=new T.InstancedMesh(new T.TetrahedronGeometry(.42,0),new T.MeshBasicMaterial({color:0xaee6ff,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}),SN),sp=Array.from({length:SN},()=>({p:V(),v:V(),r:0}));sh.visible=false;sh.frustumCulled=false;scene.add(sh);
let shT=0;const st={broken:false,taken:false};const o=new T.Object3D(),cyan=new T.Color(.35,.95,1.5),red=new T.Color(1.9,.12,.08);
const setCrack=v=>{glass.material.uniforms.crack.value=v};
function shatter(){st.broken=true;glass.visible=false;sh.visible=true;shT=0;for(const s of sp){const a=rnd(0,6.283),y=rnd(3,15);s.p.set(X+Math.sin(a)*4,y,CZ+Math.cos(a)*4);s.v.set(Math.sin(a)*rnd(6,20),rnd(-2,12),Math.cos(a)*rnd(6,20));s.r=rnd(0,6)}burst(HOME,60,C.ice,40,1.6,1.1);burst(HOME,40,C.white,24,1,1.4)}
function resetVault(taken){st.broken=st.taken=taken;glass.visible=!taken;core.visible=!taken;core.position.copy(HOME);core.scale.setScalar(1);sh.visible=false;setCrack(0)}
function stepVault(dt,t){
  if(!mood.vault){lamp.intensity=0;return}
  tint.color.copy(cyan).lerp(red,mood.vred).multiplyScalar(mood.lit*(mood.vred>.5?.55+.45*Math.sin(t*4.2):1));uC.value.copy(tint.color);
  lamp.color.setRGB(.5,.82,1).lerp(o_.setRGB(1,.18,.12),mood.vred);lamp.intensity=(core.visible?420:180)*Math.max(mood.lit,.12);
  inner.rotation.y=t*.8;cage.rotation.set(t*.3,t*.5,0);rings.forEach((r,i)=>{r.rotation.x+=dt*(.5+i*.3);r.rotation.y+=dt*(.7-i*.2)});if(!st.broken)core.position.y=HOME.y+Math.sin(t*1.2)*.35;
  if(sh.visible){shT+=dt;sp.forEach((s,i)=>{s.v.y-=13*dt;s.v.multiplyScalar(1-.6*dt);s.p.addScaledVector(s.v,dt);if(s.p.y<.2){s.p.y=.2;s.v.set(0,0,0)}o.position.copy(s.p);o.rotation.set(s.r+shT*4,shT*3,0);o.scale.setScalar(Math.max(0,1.2-shT*.18));o.updateMatrix();sh.setMatrixAt(i,o.matrix)});sh.instanceMatrix.needsUpdate=true;if(shT>6)sh.visible=false}
}
const o_=new T.Color();

export {stepVault,shatter,resetVault,setCrack,core,HOME,st as vaultState};

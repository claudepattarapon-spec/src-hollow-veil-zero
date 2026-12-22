// แสง: เงาเรียลไทม์ตามผู้เล่น และ HDR environment ที่สร้างจากท้องฟ้าของฉาก
import {T} from './three.js';
import {renderer,scene,sun,LIN} from './renderer.js';
import {V,clamp} from './core.js';
import {P,view,mood} from './state.js';
import {q} from './gfx.js';
import {skyU} from './world.js';

/* ===== เงา: กรอบเงาเลื่อนตามผู้เล่นและล็อกเข้ากริดเทกเซล ขอบเงาจึงไม่สั่น ===== */
const dir=sun.position.clone().normalize(),SX=V().crossVectors(V(0,1,0),dir).normalize(),SY=V().crossVectors(dir,SX),c=V(),HALF=[62,100,150];
let lv=-1,ready=false;
function initShadow(){
  ready=true;
  scene.traverse(o=>{if(!o.isMesh||o.userData.noShadow)return;const m=o.material,ok=(m.isMeshStandardMaterial||m.isMeshToonMaterial)&&!m.transparent;o.castShadow=ok;o.receiveShadow=ok&&!m.isMeshToonMaterial});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.09;sun.shadow.camera.near=10;sun.shadow.camera.far=620;scene.add(sun.target)}
function resetShadow(){lv=-1;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
function stepShadow(){
  if(!ready)initShadow();
  // ยิ่งบินสูงยิ่งเห็นไกล จึงขยายกรอบเป็นขั้น (มีช่วงหน่วงกันสลับไปมา)
  const y=P.pos.y,n=y>(lv===2?62:72)?2:y>(lv>=1?20:27)?1:0;
  if(n!==lv){lv=n;const s=sun.shadow.camera,h=HALF[n];s.left=s.bottom=-h;s.right=s.top=h;s.updateProjectionMatrix();const z=q().shadow;if(sun.shadow.mapSize.x!==z){sun.shadow.mapSize.set(z,z)}}
  const h=HALF[lv],tx=2*h/sun.shadow.mapSize.x;
  c.set(P.pos.x+Math.sin(view.yaw)*h*.45,P.pos.y*.5,P.pos.z+Math.cos(view.yaw)*h*.45);
  const a=c.dot(SX),b=c.dot(SY);c.addScaledVector(SX,Math.round(a/tx)*tx-a).addScaledVector(SY,Math.round(b/tx)*tx-b);
  sun.target.position.copy(c);sun.position.copy(c).addScaledVector(dir,300)}

/* ===== HDR environment: ฟ้า + ดวงอาทิตย์ + แสงสะท้อนทะเล + แผงไฟขอบแบบอนิเมะ → PMREM ===== */
const envU={a:skyU.a,b:skyU.b,s:{value:dir},k:skyU.k},envS=new T.Scene(),pm=new T.PMREMGenerator(renderer);
envS.add(new T.Mesh(new T.SphereGeometry(10,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:envU,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`${LIN}varying vec3 d;uniform vec3 a,b,s;uniform float k;void main(){vec3 n=normalize(d);float h=n.y;
   vec3 c=lin(mix(a,b,pow(max(h,0.),.5)))*1.15;
   float band=smoothstep(.16,.0,abs(h-.04));c+=mix(vec3(.55,.62,.70),vec3(.10,.10,.24),k)*band;                 // ขอบฟ้าสว่างเป็นเส้นคมบนผิวมุก
   if(h<0.){vec2 g=normalize(n.xz),sg=normalize(s.xz);float gl=pow(max(dot(g,sg),0.),24.);
    c=mix(mix(vec3(.05,.17,.24),vec3(.012,.02,.05),k),vec3(.16,.17,.18),smoothstep(-.35,-.9,h));c+=vec3(1.6,1.25,.85)*gl*smoothstep(-.75,-.02,h)*(1.-k*.8);} // ทางแดดบนทะเล / พื้นลานใต้ตัว
   float m=max(dot(n,s),0.);c+=(vec3(1.,.86,.66)*(smoothstep(.985,.993,m)*30.+pow(m,40.)*1.0+pow(m,6.)*.2))*(1.-k*.75);
   vec3 r=normalize(vec3(.72,.34,.62));float st=smoothstep(.10,.03,abs(dot(n,normalize(cross(r,vec3(0.,1.,0.)))) ))*smoothstep(.55,.8,dot(n,r));
   c+=mix(vec3(1.5,2.4,3.2),vec3(1.3,1.,3.),k)*st;                                                             // แผงไฟ rim ฝั่งตรงข้ามดวงอาทิตย์
   gl_FragColor=vec4(c*.40,1.);}`})));
let env=null,envK=-9;
function stepEnv(force){const k=skyU.k.value+skyU.k2+mood.alert*.7;if(!force&&Math.abs(k-envK)<.18)return;envK=k;const o=env;env=pm.fromScene(envS,.012,.1,40);scene.environment=env.texture;o?.dispose()}

export {stepShadow,resetShadow,stepEnv};

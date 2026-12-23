// กลไกและแสงของ Unit Zero-00: แผงระบายความร้อน, กรงเล็บปืน, กำไลกางออก, ปีกโฮโลแกรม, ออร่า และหางแสงดาบ
import {THREE,U,PI,clamp,damp,rig} from './shared.js';
import {P,M,quat,wings,LEN,brace,blade} from './armor.js';
import {loft,merge,aim,xf,torus} from './geometry.js';
import {add} from './head.js';
import {S} from './transform.js';
import {scene} from '../renderer.js';
import {V} from '../core.js';

/* ───────── แผงระบายความร้อน: บานพับจริง กางตามความเร็ว เห็นแกนเรืองข้างใน ───────── */
const flapG=k=>loft([[0,0,0,.030*k,.0045*k],[.022*k,0,.003*k,.035*k,.0065*k],[.052*k,0,.001*k,.028*k,.005*k],[.068*k,0,0,.011*k,.002*k]],{n:9,seg:14}),coreG=k=>loft([[.004*k,0,-.004*k,.024*k,.003*k],[.05*k,0,-.004*k,.021*k,.003*k]],{n:4,seg:10}),flaps=[];
function flap(par,p,X,Z,k,i,mt=M.main){const g=new THREE.Group();g.position.set(...p);g.quaternion.copy(quat(V(...X),V(...Z)));par.add(g);const h=new THREE.Group();g.add(h);add(h,flapG(k),mt);add(g,coreG(k),M.psy,false);flaps.push({h,i})}
for(const[s,n]of[[1,'L'],[-1,'R']])for(let i=0;i<4;i++){const a=2.02,y=-.07-i*.062,r=[.118,.127,.129,.122][i];flap(P['shin'+n].g,[s*(.016+Math.sin(a)*r),y,-.016+Math.cos(a)*r*1.1],[0,-1,-.12],[s*Math.sin(a),0,Math.cos(a)],1.05,i,i%2?M.sub:M.main)}
const TOP=[[.128,.140,.132],[.092,.096,.088],[.142,.150,.148]];
for(const w of wings){const{s,i}=w.wing;for(let k=0;k<3;k++)flap(w.g,[s*(.24+k*.115),TOP[i][k],-.012],[s,-.05,-.1],[0,1,0],1.45,k,k%2?M.sub:M.main)}

/* ───────── กรงเล็บปืนแขนซ้าย: 3 ก้าม กางเปิดปากกระบอกตอนชาร์จ ───────── */
const claws=[],clawG=merge([loft([[0,0,0,.021,.013],[.07,0,.010,.024,.015],[.17,0,.008,.016,.011],[.262,0,-.010,.001,.001]],{ax:'x',n:18,seg:14})]);
clawG.applyMatrix4(new THREE.Matrix4().makeBasis(V(0,-1,0),V(1,0,0),V(0,0,1)));
const clawL=loft([[.03,0,.026,.003,.002],[.20,0,.015,.002,.002]],{n:5,seg:6}).applyMatrix4(new THREE.Matrix4().makeBasis(V(0,-1,0),V(1,0,0),V(0,0,1)));
for(const a of[0,PI,PI/2]){const g=new THREE.Group();g.position.set(.040,-.338,0);g.rotation.y=a;const h=new THREE.Group();h.position.z=.046;g.add(h);add(h,clawG,M.sub);add(h,clawL,M.psy,false);P.cannonL.g.add(g);claws.push(h)}
const irisM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:U.time,uG:U.glow,k:{value:0}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 p;uniform float uT,k;uniform vec3 uG;void main(){float r=length(p)/.085,a=atan(p.y,p.x);float g=smoothstep(.08,0.,abs(r-.86))+smoothstep(.06,0.,abs(r-.58))*step(.3,fract(a*1.909+uT*2.))+smoothstep(.09,0.,abs(r-.30));float s=pow(max(0.,1.-r),2.)*2.2;gl_FragColor=vec4((uG*g*1.2+mix(uG,vec3(1.),.6)*s)*k*step(r,1.),1.);}'});
const iris=[-.60,-.66].map((y,i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.085,40),irisM);m.position.set(.040,y,0);m.rotation.x=PI/2;m.scale.setScalar(1+i*.45);P.cannonL.g.add(m);return m});

/* ───────── กำไลกลีบทอง 6 แฉก กางออกตอน DEPLOY ───────── */
const petals=[];for(let i=0;i<6;i++){const g=new THREE.Group();g.rotation.y=i*PI/3;brace.add(g);for(const s of[1,-1]){const h=new THREE.Group();h.position.set(0,s*.010,.037);g.add(h);add(h,aim(loft([[0,0,0,.011,.0028],[.018,0,.002,.014,.004],[.046,0,0,.001,.001]],{n:7,seg:10}),[0,0,0],[0,s*.046,0],[0,0,1]),s>0?M.vane:M.trim);petals.push({h,s})}}
const orbit=[.060,.074].map((r,i)=>{const m=new THREE.Mesh(merge([torus(r,.0016,6,56),...[0,1,2].map(k=>xf(new THREE.BoxGeometry(.012,.006,.004),[Math.cos(k*2.094)*r,Math.sin(k*2.094)*r,0],[0,0,k*2.094]))]),M.trim);brace.add(m);return m});

/* ───────── ปีกโฮโลแกรม: ซ้อนหลังปีกจริงทั้ง 3 แฉก ───────── */
const holoM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:U.time,k:{value:0},b:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform float uT,k,b;float hx(vec2 q){q=abs(q);return max(dot(q,vec2(.5,.8660254)),q.x);}float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
 void main(){float x=p.x,w=abs(p.y)/max(.001,p.z*-1.);vec2 q=p.xy*15.,s=vec2(1.,1.7320508),A=mod(q,s)-s*.5,B=mod(q-s*.5,s)-s*.5,g=dot(A,A)<dot(B,B)?A:B;float e=smoothstep(.40,.48,hx(g)),n=h(q-g);
  float edge=smoothstep(.72,1.,w),rib=smoothstep(.05,.0,abs(fract(x*3.2+w*.55)-.5)-.0),run=pow(fract(x*.75-uT*.9+w*.2),7.),scan=.8+.2*sin(x*90.-uT*20.);
  vec3 c=mix(vec3(1.,.47,.07),vec3(.08,.46,1.15),clamp(b*(.25+x*.55),0.,1.));
  float a=(edge*.50+rib*.22+e*.13+step(.86,n)*.18*(.5+.5*sin(uT*6.+n*50.))+.05+run*.55)*scan*smoothstep(0.,.18,x);gl_FragColor=vec4(c*a*k,1.);}`});
const feather=(L,W)=>{const N=26,p=[],ix=[];for(let i=0;i<=N;i++){const u=i/N,w=W*Math.max(.004,Math.sin(Math.min(1,u*1.55+.10)*PI/2)*Math.pow(1-u,.62));for(const s of[-1,0,1])p.push(u*L,s*w+L*.05*u*u,-w)}for(let i=0;i<N;i++)for(let j=0;j<2;j++){const a=i*3+j;ix.push(a,a+3,a+1,a+1,a+3,a+4)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
// z ใช้ส่งความกว้างให้เชดเดอร์ จึงบีบแกน z ของ mesh ให้แบน
const holos=[];for(const w of wings){const{s,i}=w.wing;for(let k=0;k<3;k++){const g=new THREE.Group();g.scale.x=s;g.position.z=-.10-k*.03;w.g.add(g);const m=new THREE.Mesh(feather(LEN[i]*[1.75,1.4,1.1][k],[.20,.16,.12][k]),holoM);m.scale.z=.02;m.rotation.z=[0,.20,-.20][k];m.frustumCulled=false;g.add(m);holos.push({g,k,i})}}

/* ───────── ออร่าละอองพลังงานรอบตัว (GPU) ───────── */
const AN=620,ag=new THREE.BufferGeometry();{const p=new Float32Array(AN*3),s=new Float32Array(AN*4).map(()=>Math.random());ag.setAttribute('position',new THREE.BufferAttribute(p,3));ag.setAttribute('s',new THREE.BufferAttribute(s,4))}
const auraP=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:U.time,k:{value:0},uPx:{value:1}},
 vertexShader:`attribute vec4 s;uniform float uT,k,uPx;varying vec4 c;void main(){float t=fract(s.x+uT*(.22+.30*s.y)),a=s.z*6.283+uT*(.8+1.6*s.w)+t*3.,r=(.30+.95*s.y)*(1.+k*.35)*(1.-.35*t);vec3 p=vec3(cos(a)*r,-.15+t*2.6,sin(a)*r-.12);
  vec4 m=modelViewMatrix*vec4(p,1.);c=vec4(mix(vec3(1.2,.72,.20),vec3(.25,.85,1.35),step(.62,s.w)),smoothstep(0.,.15,t)*smoothstep(1.,.6,t)*k);gl_PointSize=min(uPx*(4.+13.*s.z*s.z)/max(.1,-m.z),46.);gl_Position=projectionMatrix*m;}`,
 fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*c.a*pow(max(0.,1.-d),2.)*1.5,1.);}'});
const auraO=new THREE.Points(ag,auraP);auraO.frustumCulled=false;auraO.visible=false;rig.add(auraO);

/* ───────── หางแสงดาบ: ผิวระหว่างโคนกับปลายดาบ เกลี่ยด้วย Catmull-Rom ───────── */
const tipB=new THREE.Object3D(),rootB=new THREE.Object3D();tipB.position.set(1.49,.062,0);rootB.position.set(.30,.004,0);blade.add(tipB,rootB);
const HN=11,SUB=4,TN=(HN-1)*SUB+1,his=Array.from({length:HN},()=>({a:V(),b:V(),k:0})),tp=new Float32Array(TN*6),ta=new Float32Array(TN*4),tg_=new THREE.BufferGeometry();
{const ix=[];for(let i=0;i<TN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}tg_.setIndex(ix);tg_.setAttribute('position',new THREE.BufferAttribute(tp,3));tg_.setAttribute('u',new THREE.BufferAttribute(ta,2))}
const trM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uG:U.glow,g:{value:0}},vertexShader:'attribute vec2 u;varying vec2 v;void main(){v=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform vec3 uG;uniform float g;void main(){float e=smoothstep(.80,.97,v.y),b=pow(max(v.y,0.),2.);vec3 c=mix(uG,vec3(1.5,.95,.30),g);gl_FragColor=vec4((c*(b*.55+.05)+(c*.6+.7)*e*1.1)*v.x*v.x,1.);}'});
const trail=new THREE.Mesh(tg_,trM);trail.frustumCulled=false;trail.visible=false;scene.add(trail);
const cr=(p,q,r,s,t,o)=>{const t2=t*t,t3=t2*t;for(const k of['x','y','z'])o[k]=.5*(2*q[k]+(r[k]-p[k])*t+(2*p[k]-5*q[k]+4*r[k]-s[k])*t2+(3*q[k]-p[k]-3*r[k]+s[k])*t3);return o},va=V(),vb=V();
function stepTrail(on,gold){
  const h=his.pop();his.unshift(h);tipB.getWorldPosition(h.a);rootB.getWorldPosition(h.b);h.k=on;
  if(h.a.distanceToSquared(his[1].a)>400)for(const q of his){q.a.copy(h.a);q.b.copy(h.b);q.k=0}                    // วาร์ป: ไม่ลากเส้นข้ามฉาก
  trail.visible=his.some(q=>q.k>.02);if(!trail.visible)return;trM.uniforms.g.value=gold;
  for(let i=0;i<TN;i++){const f=Math.min(HN-1.001,i/SUB),j=f|0,t=f-j,A=his[Math.max(0,j-1)],B=his[j],C=his[j+1],D=his[Math.min(HN-1,j+2)];cr(A.a,B.a,C.a,D.a,t,va);cr(A.b,B.b,C.b,D.b,t,vb);
    tp.set([vb.x,vb.y,vb.z,va.x,va.y,va.z],i*6);const k=(B.k+(C.k-B.k)*t)*(1-i/(TN-1));ta.set([k,0,k,1],i*4)}
  tg_.attributes.position.needsUpdate=tg_.attributes.u.needsUpdate=true}

const cy=new THREE.Color(.22,.85,1.5),go=new THREE.Color(1.6,.95,.22),pc=new THREE.Color();
function stepDetail(dt,c){
  const suit=S.mode=='suit',dep=S.mode=='deploying',T=U.time.value,u=S.ult;
  S.vent=damp(S.vent,suit?clamp(Math.max(S.boost*1.25,c.cruise,S.od*.75,u)):dep?S.vfl:0,dep?16:8,dt);
  S.claw=damp(S.claw,suit?clamp(Math.max(c.charge*1.1,c.recoil*.9,c.aim?.18:0,S.up=='cannon'?1:0)):0,c.recoil>.3?30:12,dt);
  for(const f of flaps){const k=clamp(S.vent*1.5-f.i*.14);f.h.rotation.y=-k*(.95+.05*Math.sin(T*60+f.i*2)*S.boost)}
  for(const h of claws)h.rotation.x=.05-S.claw*.62;
  irisM.uniforms.k.value=S.claw*(.5+1.1*clamp(c.charge||0)+(S.up=='cannon'?1.2:0));for(const[i,m]of iris.entries()){m.visible=S.claw>.03;m.rotation.z=T*(i?-3:4)}
  const pk=dep?S.charge:0;for(const p of petals){p.h.visible=pk>.01;p.h.rotation.x=p.s*pk*1.25;p.h.scale.setScalar(Math.max(.01,Math.min(1,pk*1.6)))}orbit.forEach((m,i)=>{m.visible=pk>.01;m.scale.setScalar(.6+pk*(1+i*.5));m.rotation.set(PI/2+Math.sin(T*3+i*2)*.7*pk,T*(i?-7:9),0)});
  // Psycho-Frame: จางตอนปกติ วาบทอง-ฟ้าตอนบูสต์/Overdrive
  const e=clamp(Math.max(S.boost,S.od,u,S.flash*1.2)),w=.5+.5*Math.sin(T*5.5);pc.copy(cy).lerp(go,clamp(.25*e+.75*w*Math.max(S.od,u)+.45*S.boost*w));M.psy.color.copy(pc).multiplyScalar(.42+.12*Math.sin(T*1.8)+2.0*e);
  const H=Math.max(S.od*(.62+.05*Math.sin(T*7)),u*.62,dep?S.holo:0);holoM.uniforms.k.value=Math.min(1.3,H);holoM.uniforms.b.value=u;
  for(const h of holos){h.g.visible=H>.01;const q=(.35+.65*Math.min(1,H*1.6))*(1+u*(2.1+h.k*.35));h.g.scale.set(Math.sign(h.g.scale.x)*q,q*(1+u*.35),q)}
  const ak=Math.max(S.od,S.boost*.35,u*1.4);auraO.visible=ak>.03;auraP.uniforms.k.value=ak;
  stepTrail(S.blade>.5&&(c.slash>0||c.lunge||S.up=='dash')?1:Math.max(0,(suit?S.od*.35:0)),c.slash>0&&c.kind===2||u>.5?1:0)}

export {stepDetail,auraO};

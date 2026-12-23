// เอฟเฟกต์การปะทะ: เส้นดาบ 3 แบบ เส้นเตือน โล่หกเหลี่ยม เศษโล่ และคลื่น Nova
import {T} from './three.js';
import {scene} from './renderer.js';
import {V,rnd,damp} from './core.js';
import {P,time} from './state.js';
import {sprite,energy} from './fx.js';

const add=(b,u={},o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:u,
  vertexShader:'varying vec3 p,n,v;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'precision highp float;varying vec3 p,n,v;\n'+b,...o});
/* ===== Slash Arc: [เอียง, เต็มวง, สีขอบ, สีใน, ขนาด] ===== */
const KIND=[[.14,0,[1.1,1.7,2.1],[.25,.75,1.3],1],[.92,0,[.5,1.6,2.6],[.05,.5,1.6],1.08],[.10,1,[2.4,1.6,.45],[.2,.85,1.7],1.35]];
const arcs=KIND.map(([roll,full,a,b,s])=>{const u={k:{value:1},f:{value:full},a:{value:new T.Color(...a)},b:{value:new T.Color(...b)}};
  const m=new T.Mesh(new T.RingGeometry(2.2,7.6,96,1),add(`uniform float k,f;uniform vec3 a,b;void main(){float r=(length(p.xy)-2.2)/5.4,an=atan(p.y,p.x);if(an>.5)an-=6.2832;float s=mix((an+3.6)/4.,fract((an+5.78)/6.2832),f);if(s<0.||s>1.)discard;
    float h=k*1.35,w=smoothstep(h-.62,h,s)*step(s,h)*mix(smoothstep(1.,.80,s)*smoothstep(0.,.22,s),1.,f),e=smoothstep(1.,.9,r);float ed=pow(max(r,0.),2.2)*e,ln=smoothstep(.10,.0,abs(r-.86)),tip=smoothstep(.12,0.,h-s)*step(s,h);
    float st=.7+.3*sin(r*70.+s*9.);vec3 c=mix(b,a,ed)*(ed*1.3+.10)*st+a*ln*1.1+vec3(1.2)*ln*tip;gl_FragColor=vec4(c*w*pow(max(0.,1.-k),.55),1.);}`,u));
  m.visible=false;m.frustumCulled=false;scene.add(m);return{m,u,roll,s,k:1,d:.3}});
const q1=new T.Quaternion(),q2=new T.Quaternion(),AY=V(0,1,0),AZ=V(0,0,1),AX=V(1,0,0);
function slashArc(i,d,boost=1){const a=arcs[i];a.k=0;a.d=d;a.m.quaternion.setFromAxisAngle(AY,P.yaw).multiply(q1.setFromAxisAngle(AZ,a.roll)).multiply(q2.setFromAxisAngle(AX,-Math.PI/2));a.m.scale.setScalar(a.s*boost);a.m.visible=true}
/* ===== เส้นเตือน (วาดใหม่ทุกเฟรมที่เรียก) ===== */
const LN=14,lines=Array.from({length:LN},()=>{const g=new T.BoxGeometry(1,1,1);g.translate(0,0,.5);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.visible=false;m.frustumCulled=false;scene.add(m);return m});let ln=0;
function teleLine(a,b,w,op,col=0xff2030,gain=2){const m=lines[ln++%LN];m.position.copy(a);m.lookAt(b);m.scale.set(w,w,a.distanceTo(b));m.material.color.setHex(col).multiplyScalar(gain);m.material.opacity=op;m.visible=true;m.used=true}
/* ===== โล่ศัตรู ===== */
const shG=new T.SphereGeometry(1,28,20);
function makeShield(r){const u={h:{value:0},c:{value:new T.Color(.25,.8,1.6)}},m=new T.Mesh(shG,add(`uniform float h;uniform vec3 c;float hx(vec2 q){q=abs(q);return max(dot(q,vec2(.5,.8660254)),q.x);}
   void main(){vec3 a=abs(p);vec2 q=(a.y>a.x&&a.y>a.z?p.xz:a.z>a.x?p.xy:p.zy)*5.,s=vec2(1.,1.7320508),A=mod(q,s)-s*.5,B=mod(q-s*.5,s)-s*.5,g=dot(A,A)<dot(B,B)?A:B;
    float e=smoothstep(.40,.48,hx(g)),f=pow(max(0.,1.-abs(dot(normalize(n),normalize(v)))),2.6);gl_FragColor=vec4(c*(f*(.28+h)+e*(f*.35+h*.6)+h*.05),1.);}`,u));m.scale.set(r,r*1.05,r);m.visible=false;scene.add(m);return{m,u}}
/* ===== เศษโล่หกเหลี่ยมแตกกระจาย ===== */
const HN=160,hs=Array.from({length:HN},()=>({p:V(),v:V(),l:0,s:1,r:0})),hm=new T.InstancedMesh(new T.CircleGeometry(.62,6),new T.MeshBasicMaterial({color:new T.Color(.6,1.7,2.8),transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),HN);hm.frustumCulled=false;hm.visible=false;scene.add(hm);let hi=0;const o=new T.Object3D();
function hexShatter(c,r,n=34){for(let i=0;i<n;i++){const s=hs[hi++%HN],a=rnd(0,6.283),b=rnd(-1,1),k=Math.sqrt(1-b*b);s.v.set(Math.cos(a)*k,b,Math.sin(a)*k);s.p.copy(c).addScaledVector(s.v,r);s.v.multiplyScalar(rnd(12,34));s.l=rnd(.6,1.1);s.s=rnd(.5,1.3)*Math.max(1,r*.28);s.r=rnd(0,6)}hm.visible=true}
/* ===== Nova: คลื่นแดงดำของบอส ===== */
const novaM=new T.Mesh(new T.SphereGeometry(1,40,28),add(`uniform float k;float h3(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);}void main(){float f=pow(max(0.,1.-abs(dot(normalize(n),normalize(v)))),1.6),g=h3(floor(p*38.));
   vec3 c=vec3(1.9,.06,.12)*(f*1.6+step(.93,g)*.6);float a=clamp(.55*(1.-k)+f*.5,0.,1.)*(1.-k);gl_FragColor=vec4(c*(1.-k),a);}`,{k:{value:1}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));novaM.visible=false;novaM.frustumCulled=false;scene.add(novaM);let nk=1,nr=80;
function nova(p,r=80){novaM.position.copy(p);nk=0;nr=r;novaM.visible=true}
/* ===== แสงชาร์จที่ปากกระบอกแขนซ้าย ===== */
const chS=sprite(0x9fe4ff,1,0);scene.add(chS);
function chargeGlow(k,p){chS.material.opacity=k>0?.35+.65*k:0;if(k>0){chS.position.copy(p);chS.material.color.copy(energy).lerp(chS.w,.4*k);chS.scale.setScalar(1+k*4.5+Math.sin(time*50)*.4*k)}}
chS.w=new T.Color(1.4,1.4,1.4);
function stepCombatFx(dt,rt){
  for(const a of arcs){if(a.k>=1){a.m.visible=false;continue}a.k=Math.min(1,a.k+dt/a.d*.8);a.u.k.value=a.k;a.m.position.copy(P.pos);a.m.position.y+=3.3}
  if(hm.visible){let any=false;hs.forEach((s,i)=>{if(s.l>0){any=true;s.l-=dt;s.v.multiplyScalar(Math.exp(-1.6*dt));s.v.y-=16*dt;s.p.addScaledVector(s.v,dt)}o.position.copy(s.p);o.rotation.set(s.r+s.l*7,s.r*2+s.l*5,0);o.scale.setScalar(s.l>0?s.s*Math.min(1,s.l*2.4):0);o.updateMatrix();hm.setMatrixAt(i,o.matrix)});hm.instanceMatrix.needsUpdate=true;hm.visible=any}
  if(nk<1){nk=Math.min(1,nk+dt/.95);novaM.scale.setScalar(Math.max(.1,nr*(1-(1-nk)**2.4)));novaM.material.uniforms.k.value=nk}else novaM.visible=false}
const beginLines=()=>{for(const m of lines)m.visible=false;ln=0};

export {slashArc,teleLine,beginLines,makeShield,hexShatter,nova,chargeGlow,stepCombatFx};

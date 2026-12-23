// ฉากโลก: ท้องฟ้า มหาสมุทร ม่านหมอก ลานประลองลอยฟ้า ซากเสาโบราณ เส้นไฟนำทาง
import {T} from './three.js';
import {raw,HOR,scene,uT,NOISE,mat,hdr,sun} from './renderer.js';
import {uMarch} from './gfx.js';
import {V,rnd,clamp} from './core.js';
import {mood} from './state.js';
import {CFG} from './config.js';
import {ARENA,RUINS,RUNWAY} from './layout.js';
import {addCyl,ground,blocked} from './collision.js';
import {inst,mx} from './decor.js';

// k = ความมืดของ The Veil (0 = เหนือสถาบัน, 1 = กลางม่านหมอก), g = ทิศกลับไปหาสถาบัน
const SUN=sun.position.clone().normalize();
const skyU={a:{value:raw(HOR)},b:{value:raw(0x1d3444)},s:{value:SUN},k:{value:0},g:{value:V(0,0,1)},t:uT};
const sky=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}`,
  fragmentShader:`precision highp float;${NOISE}varying vec3 d;uniform vec3 a,b,s,g;uniform float k,t;
  float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.7)*.27+ns(p*4.3+9.1)*.15+ns(p*8.9)*.08;}
  void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.),m=max(dot(n,s),0.);
   vec3 c=lin(mix(a,b,pow(h,.5)));c+=mix(vec3(.30,.26,.18),vec3(.02,.02,.07),k)*pow(1.-h,9.)*(.35+.65*pow(m,3.));     // ขอบฟ้าอุ่นฝั่งแดด
   float disc=smoothstep(.99915,.99945,m),day=1.-k;
   c+=vec3(1.,.84,.60)*(pow(m,420.)*1.5+pow(m,48.)*.34+pow(m,7.)*.13)*(1.-k*.85);                                         // รัศมีแสง
   c+=vec3(.9,.95,1.)*exp(-pow((acos(clamp(m,0.,1.))-.38)/.012,2.))*.05*day;                                                     // วงทรงกลด
   if(h>.008){vec2 p=n.xz/(h+.14)*1.15+vec2(t*.007,t*.0035);float w=fb(p),w2=fb(p+normalize(s.xz)*.22/(h+.3));
    float cl=smoothstep(.44,.66,w)*smoothstep(.01,.16,h),lit=clamp((w-w2)*3.2+.62,0.,1.);
    vec3 cc=mix(mix(vec3(.34,.45,.62),vec3(.74,.73,.71),lit),mix(vec3(.010,.012,.035),vec3(.055,.06,.12),lit),k);
    cc+=vec3(1.,.8,.55)*pow(m,10.)*(1.-smoothstep(.55,.75,w))*.8*day;                                                      // ขอบเมฆย้อนแสง
    c=mix(c,cc,cl*mix(.92,.7,k));
    float ci=smoothstep(.52,.8,ns(vec2(p.x*.7+p.y*.3,p.y*3.4)*1.6))*smoothstep(.12,.5,h);c+=vec3(.16,.18,.2)*ci*day*(1.-cl);disc*=1.-cl*.9;}
   if(k>.01){c+=k*vec3(.16,.42,.80)*pow(max(dot(n,g),0.),10.)*.4*smoothstep(.75,0.,h);
    c+=k*vec3(.09,.03,.26)*pow(ns(vec2(abs(atan(n.x,n.z))*5.+t*.05,h*2.-t*.02)),3.)*smoothstep(.02,.25,h)*smoothstep(.8,.3,h);}
   gl_FragColor=vec4(c+vec3(14.,11.,7.5)*disc*day,1.);}`}));
sky.renderOrder=9; // วาดหลังวัตถุทึบทั้งหมดที่ระยะไกลสุด: พิกเซลที่ถูกบังไม่ต้องคำนวณ
sky.frustumCulled=false;scene.add(sky);

/* ===== มหาสมุทร: ตาข่ายวงแหวนตามกล้อง + คลื่น sine 6 ชั้น + FBM ละเอียด ===== */
const seaPos={value:V()},fogC={value:raw(HOR)},veilC={value:raw(0x1c2740)};
const WAVES=`uniform float t;
  // คืน (ความสูง, d/dx, d/dz)
  vec3 waves(vec2 p){vec3 r=vec3(0.);vec2 d;float k,w,a,q;
   d=vec2(.80,.60);k=.050;a=.62;q=dot(d,p)*k+t*.72;r+=vec3(a*sin(q),a*k*d*cos(q));
   d=vec2(-.45,.89);k=.083;a=.40;q=dot(d,p)*k+t*.93;r+=vec3(a*sin(q),a*k*d*cos(q));
   d=vec2(.97,-.24);k=.142;a=.24;q=dot(d,p)*k+t*1.25+r.x*.8;r+=vec3(a*sin(q),a*k*d*cos(q));
   d=vec2(-.71,-.70);k=.231;a=.15;q=dot(d,p)*k+t*1.6+r.x*.7;r+=vec3(a*sin(q),a*k*d*cos(q));
   d=vec2(.31,.95);k=.41;a=.085;q=dot(d,p)*k+t*2.1;r+=vec3(a*sin(q),a*k*d*cos(q));
   d=vec2(-.95,.31);k=.73;a=.045;q=dot(d,p)*k+t*2.8;r+=vec3(a*sin(q),a*k*d*cos(q));
   return r;}
`;
const seaG=(()=>{const N=120,S=168,p=[],ix=[];for(let i=0;i<=N;i++){const r=i?1.2*Math.exp(i/N*7.15):0;for(let j=0;j<S;j++){const a=j/S*Math.PI*2;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}}
  for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g})();
const sea=new T.Mesh(seaG,new T.ShaderMaterial({side:T.DoubleSide,
  uniforms:{t:uT,fogC,P:seaPos,L:{value:CFG.sea},V:veilC,a:skyU.a,b:skyU.b,s:skyU.s,k:skyU.k,R:{value:RUINS.map(([x,z,,r])=>new T.Vector3(x,z,r))}},
  vertexShader:`${WAVES}uniform vec3 P;uniform float L;varying vec3 w;varying float wh;void main(){vec4 p=modelMatrix*vec4(position,1.);float D=length(position.xz);
   float calmR=mix(1.,smoothstep(3.,26.,distance(p.xz,P.xz)),smoothstep(16.,4.,P.y-L));                                      // ผิวน้ำราบรอบเท้าผู้เล่น
   wh=waves(p.xz).x*calmR;p.y+=wh*smoothstep(560.,80.,D);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`precision highp float;varying vec3 w;varying float wh;uniform float L,k;uniform vec3 fogC,P,V,a,b,s,R[${RUINS.length}];${NOISE}${WAVES}
  float fb(vec2 p){return ns(p+vec2(t*.5,t*.22))*.55+ns(p*2.13-vec2(t*.42,-t*.6))*.3+ns(p*4.4+vec2(-t*.9,t*.5))*.15;}
  void main(){vec2 p=w.xz;float rr=length(p);if(rr>1088.)discard;
   float D=distance(w,cameraPosition),near=smoothstep(260.,20.,D),dk=max(smoothstep(430.,760.,rr)*.6,k);
   vec3 W=waves(p);vec2 g=W.yz;float e=.22+D*.004,f0=fb(p*.42);
   g+=vec2(fb((p+vec2(e,0.))*.42)-f0,fb((p+vec2(0.,e))*.42)-f0)/e*mix(.25,.62,near);
   vec3 n=normalize(vec3(-g.x,1.,-g.y));n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(60.,650.,D)*.72));
   vec3 v=normalize(cameraPosition-w);float nv=max(dot(n,v),0.),F=.02+.98*pow(max(0.,1.-nv),5.);F=min(F,mix(.62,.86,near));
   vec3 r=reflect(-v,n);r.y=abs(r.y);
   vec3 sk=lin(mix(a,b,pow(r.y,.5)));float cl=smoothstep(.46,.72,ns(r.xz/(r.y+.2)*1.4+t*.01));sk=mix(sk,mix(vec3(.75,.78,.82),vec3(.03,.035,.07),k),cl*.5);
   vec3 deep=mix(vec3(.004,.050,.095),vec3(.002,.006,.018),dk),sss=mix(vec3(.02,.30,.34),vec3(.02,.04,.12),dk);
   float up=clamp(W.x*.55+.35,0.,1.);
   vec3 c=deep+sss*up*(.16+.55*pow(max(dot(v.xz,-s.xz),0.),2.));                                                             // แสงลอดยอดคลื่น
   c=mix(c,sk,F);
   float rs=max(dot(r,s),0.),sunK=1.-dk*.9;                                                                                    // ทางแดด + ประกาย
   c+=vec3(1.,.80,.52)*(pow(rs,900.)*12.*near+pow(rs,mix(60.,190.,near))*1.1+pow(rs,14.)*.10)*sunK;
   float fo=ns(p*1.7+t*.4)*.6+ns(p*4.1-t*.7)*.4;
   float foam=smoothstep(.62,1.25,W.x+fo*.5)*smoothstep(.45,.7,fo)*.55*near;
   float sh=smoothstep(13.,0.,abs(rr-150.-sin(atan(p.y,p.x)*9.)*2.5))*smoothstep(.30,.62,fo+.14*sin(rr*.8-t*1.7));                 // ฟองรอบหินใต้เกาะ
   for(int i=0;i<${RUINS.length};i++){float q=distance(p,R[i].xy)-R[i].z*1.08;sh=max(sh,smoothstep(9.,0.,abs(q))*smoothstep(.32,.62,fo+.16*sin(q*1.3-t*2.)));}
   foam=max(foam,sh*.85);c=mix(c,mix(vec3(.78,.86,.88),vec3(.16,.19,.32),dk),foam);
   float q=distance(p,P.xz),nr=smoothstep(7.,0.,P.y-L);c+=vec3(.35,.5,.55)*nr*smoothstep(1.2,0.,abs(q-3.-ns(p+t*4.)*1.6))*.8;
   c=mix(mix(lin(fogC),c,exp(-D*D*.0000016)),lin(V),smoothstep(860.,1060.,rr));gl_FragColor=vec4(c,1.);}`}));
sea.position.y=CFG.sea;sea.renderOrder=8;sea.frustumCulled=false;scene.add(sea);

/* ===== ม่านหมอก The Veil: เดินรังสีผ่านชั้นหมอกหลายชั้น ให้มีความลึกจริงเมื่อบินผ่าน ===== */
{
  const m=new T.Mesh(new T.CylinderGeometry(1085,1070,380,96,1,true),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{t:uT,N:uMarch,K:skyU.k},
    vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`precision highp float;varying vec3 w;uniform float t,K;uniform int N;${NOISE}
    void main(){vec3 rd=normalize(cameraPosition-w);float stp=96./float(N),T=1.;vec3 C=vec3(0.);
     for(int i=0;i<8;i++){if(i>=N||T<.03)break;vec3 p=w+rd*stp*(float(i)+.5);float h=(p.y+50.)/320.,an=abs(atan(p.x,p.z))*700.; // สมมาตร จึงไม่มีรอยต่อที่ ±π
     
      vec2 q=vec2(an,p.y*1.7)*.011+float(i)*.37;float n=ns(q+vec2(t*.045,-t*.03))*.6+ns(q*2.4-vec2(t*.07,t*.045))*.4;
      float d=smoothstep(.86,.02,h+(n-.5)*1.05)*smoothstep(.0,.25,1.-float(i)/float(N)+.1);d=1.-exp(-d*stp*.05);
      float vn=pow(max(0.,1.-abs(ns(q*1.6+vec2(t*.03,t*.05))-.5)*10.),3.)*smoothstep(.6,.15,h);
      vec3 c=mix(vec3(.008,.014,.040),vec3(.10,.14,.27),n*n*1.5)+vec3(.05,.07,.12)*smoothstep(.25,.9,h)+vec3(.16,.07,.62)*vn*(.7+.5*sin(t*.6+an*.01));
      C+=T*d*c;T*=1.-d;}
     gl_FragColor=vec4(C/max(1.-T,.001),1.-T);}`}));
  m.position.y=CFG.sea+150;m.renderOrder=-5;scene.add(m);
}
/* ===== ชั้นเมฆรอบเกาะ: impostor ปุยเมฆรับแสงแดด หมุนวนช้าๆ เว้นระดับเส้นทางบินไปลานประลอง ===== */
{
  let sd=88;const r2=()=>(sd=sd*16807%2147483647)/2147483647,rr=(x,y)=>x+(y-x)*r2(),L=[];
  for(let i=0;i<64;i++){const lo=i%3,a=i*2.4+rr(-.3,.3),R=lo===0?rr(300,420):rr(380,860),y=lo===0?rr(-31,-14):lo===1?rr(-30,-8):rr(110,210),s=lo===2?rr(70,140):rr(44,90);L.push(mx(Math.sin(a)*R,y,Math.cos(a)*R,0,s,s*rr(.34,.5),s))}
  const m=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:uT,s:skyU.s,k:skyU.k,a:skyU.a},
    vertexShader:`varying vec2 p,ld;varying float id,fd;uniform float t;uniform vec3 s;void main(){p=position.xy;id=instanceMatrix[3].x*.13+instanceMatrix[3].z*.07;
     float a=t*.0035,c=cos(a),z=sin(a);vec3 o=instanceMatrix[3].xyz;o.xz=mat2(c,z,-z,c)*o.xz;vec4 m=viewMatrix*vec4(o,1.);m.xy+=p*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
     ld=normalize((viewMatrix*vec4(s,0.)).xy+1e-4)*.22;fd=smoothstep(14.,70.,-m.z)*exp(-dot(m.xyz,m.xyz)*1.1e-6);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`precision highp float;varying vec2 p,ld;varying float id,fd;uniform float t,k;uniform vec3 a;${NOISE}
     float fb(vec2 q){return ns(q)*.52+ns(q*2.2+5.)*.28+ns(q*4.7)*.14+ns(q*9.6)*.06;}
     float den(vec2 q){float r=length(q*vec2(1.,q.y<0.?1.55:1.08));return 1.-r+(fb(q*vec2(2.6,1.7)+id+t*.012)-.5)*1.25;}
     void main(){float d=den(p),al=smoothstep(.10,.62,d)*smoothstep(1.,.8,max(abs(p.x),abs(p.y)));if(al*fd<.004)discard;
      float l=clamp(.60+(d-den(p+ld))*1.7+p.y*.22,0.,1.);
      vec3 c=mix(mix(vec3(.36,.47,.63),vec3(.76,.74,.71),l),mix(vec3(.012,.015,.040),vec3(.07,.075,.15),l),k);c+=vec3(.35,.28,.18)*(1.-smoothstep(.1,.5,d))*l*(1.-k);
      gl_FragColor=vec4(mix(lin(a),c,.35+.65*fd),al*.88*fd);}`}),L.length);
  L.forEach((q,i)=>m.setMatrixAt(i,q));m.frustumCulled=false;m.renderOrder=-4;scene.add(m);
}
// ไล่เฉดสามช่วง: สถาบันสว่าง → ฟ้าหม่น (ลานประลอง) → The Veil มืด
const MOOD=[[0x8cc0ea,0x1c5fb4],[0x86a3b6,0x213b4e],[0x2b3658,0x0a0f22]].map(([a,b])=>({a:raw(a),b:raw(b),f:new T.Color(a)})),DENS=[.0010,.0013,.0024];
const DARK=[raw(0x141c3c),raw(0x03050e),new T.Color(0x0b1024)];
const RED=[raw(0xc4685a),raw(0x4a1a2c),new T.Color(0xb06a62),new T.Color(.05,.004,.004)];
const lamps=scene.children.filter(q=>q.isLight).map(q=>[q,q.intensity]),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function tintSky(x,z){
  const d=Math.hypot(x,z),k=sm((d-350)/200),arena=1-sm((Math.hypot(x-ARENA.x,z-ARENA.z)-ARENA.zone)/110),v=sm((d-520)/170)*(1-arena);
  const mix3=(o,p)=>o.copy(MOOD[0][p]).lerp(MOOD[1][p],k).lerp(MOOD[2][p],v);
  mix3(skyU.a.value,'a');mix3(skyU.b.value,'b');mix3(scene.fog.color,'f');fogC.value.copy(skyU.a.value);
  scene.fog.density=DENS[0]+(DENS[1]-DENS[0])*k+(DENS[2]-DENS[1])*v;skyU.k.value=v;skyU.k2=k*.5;sea.position.x=x;sea.position.z=z;skyU.g.value.set(-x,0,-z).normalize();
  const al=mood.alert;if(al>0){skyU.a.value.lerp(RED[0],al*.72*(1-v));skyU.b.value.lerp(RED[1],al*.75*(1-v));scene.fog.color.lerp(RED[2],al*.6*(1-v))} // ไซเรน: ท้องฟ้าแดงฉุกเฉิน
  if(mood.vault){scene.fog.color.setRGB(.012,.02,.035).lerp(RED[3],mood.vred*.8);scene.fog.density=.0085;skyU.k.value=1}
  skyU.kE=skyU.k.value;const dk=mood.dark;if(dk>0){skyU.a.value.lerp(DARK[0],dk*.93);skyU.b.value.lerp(DARK[1],dk*.95);scene.fog.color.lerp(DARK[2],dk*.92);skyU.k.value=Math.max(skyU.k.value,dk)} // ท่าไม้ตาย: ท้องฟ้ามืดลงชั่วคราว
  for(const[l,i]of lamps)l.intensity=(1-.78*dk)*(mood.vault?(l.isHemisphereLight?i*(.35+.75*mood.lit):0):i*(1-.5*v)*(1-.12*k)*(1-.3*al*(1-v)));
}

let rune,stoneMat;
let erode;
/* ===== ลานประลองลอยฟ้า ===== */
const pillars=[];
{
  const G=new T.Group();G.position.set(ARENA.x,ARENA.y,ARENA.z);scene.add(G);
  const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
  g.fillStyle='#4b5d68';g.fillRect(0,0,1024,1024);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const v=rnd(-9,9)|0;g.fillStyle=`rgb(${74+v},${92+v},${103+v})`;g.fillRect(x*64+1.5,y*64+1.5,61,61)}
  g.translate(512,512);
  const ring=(r,w,s)=>{g.beginPath();g.arc(0,0,r,0,7);g.lineWidth=w;g.strokeStyle=s;g.stroke()};
  ring(496,14,'#ff5a36');ring(330,3,'#dce9ee');ring(200,8,'#dce9ee');ring(182,2,'#dce9ee');
  for(let i=0;i<48;i++){g.save();g.rotate(i*Math.PI/24);g.fillStyle='#dce9ee';g.fillRect(340,-1.5,i%4?14:44,3);g.restore()}
  for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.fillStyle='#ff5a36';g.beginPath();g.moveTo(236,-26);g.lineTo(290,0);g.lineTo(236,26);g.lineTo(250,0);g.fill();g.restore()}
  g.fillStyle='#dce9ee';g.font='700 150px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('00',0,8);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const R=CFG.arenaR,top=new T.Mesh(new T.CircleGeometry(R,64),new T.MeshStandardMaterial({map:tx,roughness:.7,metalness:.2}));
  top.rotation.x=-Math.PI/2;G.add(top);
  const skirt=new T.Mesh(new T.CylinderGeometry(R,R*.55,14,64,1,true),mat(0x3a4d59,.8));skirt.position.y=-7;G.add(skirt);
  const core=new T.Mesh(new T.ConeGeometry(R*.55,26,32),mat(0x2a3b46,.7));core.rotation.x=Math.PI;core.position.y=-27;G.add(core);
  addCyl(ARENA.x,ARENA.z,R,ARENA.y-12,ARENA.y);
  const im=new T.InstancedMesh(new T.BoxGeometry(1.1,.5,.35),hdr(0xff8a66,2.2),48),o=new T.Object3D();
  for(let i=0;i<48;i++){const a=i*Math.PI/24;o.position.set(Math.sin(a)*(R-.4),.2,Math.cos(a)*(R-.4));o.rotation.y=a;o.updateMatrix();im.setMatrixAt(i,o.matrix)}
  G.add(im);
  const a=mat(0x5d717d,.75),b=mat(0x2a3b46,.7),l=hdr(0x7fdcff,2.4);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3+.3,x=Math.sin(t)*44,z=Math.cos(t)*44,h=i%2?17:25,P=new T.Group();
    const m=(ge,ma,y,s)=>{const q=new T.Mesh(ge,ma);q.position.y=y;if(s)q.position.z=s;P.add(q)};
    m(new T.CylinderGeometry(1.9,2.8,h,6),a,h/2);m(new T.CylinderGeometry(3.3,3.8,1.6,6),b,.8);m(new T.CylinderGeometry(2.5,2.1,1.2,6),b,h);
    m(new T.BoxGeometry(.35,h*.6,.2),l,h*.5,2.25);
    P.position.set(x,0,z);P.rotation.y=t+Math.PI;G.add(P);pillars.push({x:ARENA.x+x,z:ARENA.z+z,h,r:3});
    addCyl(ARENA.x+x,ARENA.z+z,3,ARENA.y,ARENA.y+h);
  }
}
/* ===== ซากเสาโบราณกลางหมอก: ผุกร่อน มีรอยแตกเรืองแสง เศษหินลอย ละอองแสง · ตัวชนชุดเดิม ===== */
{
  const stone=float=>{const m=mat(0x4a5663,.92);m.onBeforeCompile=s=>{s.uniforms.uT=uT;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;uniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+(float?'transformed.y+=sin(uT*.5+instanceMatrix[3].x*3.)*1.1/length(instanceMatrix[1].xyz);':''))
      .replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 wP;uniform float uT;${NOISE}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     vec2 q=vec2(wP.x+wP.z*.8,wP.y*.8)*.16;float n=ns(q)*.6+ns(q*3.1)*.4,wet=smoothstep(-22.,-40.,wP.y);
     diffuseColor.rgb*=(.45+n*.9)*mix(vec3(1.),vec3(.42,.55,.5),max(wet,smoothstep(.55,.75,ns(q*1.7+9.))*.7));  // คราบน้ำ + ตะไคร่
     float cr=pow(max(0.,1.-abs(ns(q*1.25+3.)-.5)*16.),2.)*smoothstep(.42,.62,ns(q*.6+20.));
     totalEmissiveRadiance+=vec3(.36,.30,1.35)*cr*(1.1+.7*sin(uT*.9+wP.y*.18));`)};
    m.customProgramCacheKey=()=>'ruin'+float;return m};
  // บิดผิวด้วยค่าจากตำแหน่ง เพื่อให้ตะเข็บตรงกัน
  const hash=(x,y,z)=>{const v=Math.sin(Math.round(x*50)*12.98+Math.round(y*50)*78.23+Math.round(z*50)*37.72)*43758.5;return v-Math.floor(v)};
  erode=(g,k,bite)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.hypot(x,z);if(l<.3)continue;const n=hash(x,y,z),q=1-k*n-(n>.8?bite:0);p.setX(i,x*q);p.setZ(i,z*q)}g.computeVertexNormals();return g};
  const shaft=[],cap=[],band=[],stub=[],debris=[],mist=[];let sd=4242;const r2=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r2();
  RUINS.forEach(([x,z,top,r],i)=>{const h=top-CFG.sea;
    shaft.push(mx(x,CFG.sea+h/2,z,i*1.3,r,h,r));cap.push(mx(x,top-1.5,z,i*.9,r*1.25,3,r*1.25));
    for(let k=0;k<3;k++)band.push(mx(x,top-9-k*13,z,rr(0,6),r*1.03,r*1.03,r*1.03,Math.PI/2));
    for(let k=0;k<7;k++){const a=k*.9+rr(-.2,.2),H=rr(2,k%3?5:10);stub.push(mx(x+Math.sin(a)*r*1.06,top+H/2-.4,z+Math.cos(a)*r*1.06,a,r*.13,H,r*.13,rr(-.14,.14),rr(-.14,.14)))} // เสาหักรอบขอบ เหลือกลางยอดไว้ยืน
    for(let k=0;k<5;k++){const a=rr(0,6.28),d=r*rr(1.25,1.7);stub.push(mx(x+Math.sin(a)*d,CFG.sea+rr(-1,2),z+Math.cos(a)*d,a,rr(1.6,3),rr(8,16),rr(1.6,3),rr(.7,1.4),rr(-.4,.4)))}
    for(let k=0;k<16;k++){const a=rr(0,6.28),d=r*rr(1.5,2.7),s=rr(.4,1.9);debris.push(mx(x+Math.sin(a)*d,top-rr(-14,h*.6),z+Math.cos(a)*d,a,s,s*rr(.6,1.5),s,rr(0,3),rr(0,3)))}
    mist.push(mx(x,CFG.sea+1.6,z,i,r*5,r*5,1,-Math.PI/2));mist.push(mx(x,CFG.sea+7,z,i+2,r*3.4,r*3.4,1,-Math.PI/2));
    addCyl(x,z,r*.95,CFG.sea,top-3);addCyl(x,z,r*1.25,top-3,top)});
  const still=stoneMat=stone(false);
  inst(erode(new T.CylinderGeometry(.9,1.17,1,18,14),.14,.12),still,shaft);inst(erode(new T.CylinderGeometry(1,.94,1,20,2),.07,.03),still,cap);
  inst(erode(new T.CylinderGeometry(.8,1,1,7,3),.2,.1),still,stub);inst(new T.DodecahedronGeometry(1,0),stone(true),debris);
  rune=new T.MeshBasicMaterial();inst(new T.TorusGeometry(1,.022,5,40,4.1),rune,band);
  inst(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:uT},vertexShader:'varying vec2 p,w;void main(){p=position.xy;vec4 q=instanceMatrix*vec4(position,1.);w=q.xz;gl_Position=projectionMatrix*modelViewMatrix*q;}',
    fragmentShader:`precision highp float;varying vec2 p,w;uniform float t;${NOISE}void main(){float n=ns(w*.05+t*.06)*.6+ns(w*.13-t*.09)*.4;gl_FragColor=vec4(lin(vec3(.36,.38,.62)),smoothstep(1.,.15,length(p))*smoothstep(.25,.8,n)*.5);}`}),mist);
  // ละอองแสง: วนลอยขึ้นรอบเสา (คำนวณใน GPU ทั้งหมด) + ละอองทองบางๆ ในสถาบัน
  const N=RUINS.length*140+520,c0=new Float32Array(N*3),sA=new Float32Array(N*4),cA=new Float32Array(N*3);
  for(let i=0;i<N;i++){const q=RUINS[i/140|0],tw=!q&&i%4>0; // tw = ละอองพลังงานวนรอบหอคอย
    if(q)c0.set([q[0],CFG.sea,q[1]],i*3);else c0.set(tw?[0,4,34]:[0,1,-14],i*3);
    sA.set(q?[q[3]*rr(1.15,2.6),r2()*6.283,r2(),q[2]-CFG.sea+16]:tw?[rr(11,30),r2()*6.283,r2(),112]:[rr(8,95),r2()*6.283,r2(),26],i*4);cA.set(q?(r2()<.3?[.35,.95,1.3]:[.85,.55,1.7]):tw&&i%3?[.4,1.1,1.6]:[1.5,1.05,.45],i*3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(c0,3));g.setAttribute('s',new T.BufferAttribute(sA,4));g.setAttribute('col',new T.BufferAttribute(cA,3));
  const H={value:600},vp=new T.Vector2(),motes=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:uT,H},
    vertexShader:`attribute vec4 s;attribute vec3 col;varying vec4 c;uniform float t,H;void main(){float k=fract(s.z+t*(.012+.02*fract(s.y))),a=s.y+t*(.05+.08*s.z);
     vec3 p=position+vec3(sin(a)*s.x,k*s.w,cos(a)*s.x)+vec3(sin(t*.7+s.y*9.),sin(t*.9+s.z*40.),cos(t*.6+s.y*7.))*.8;vec4 m=modelViewMatrix*vec4(p,1.);
     c=vec4(col,smoothstep(0.,.12,k)*smoothstep(1.,.75,k)*(.55+.45*sin(t*2.+s.y*20.)));gl_PointSize=clamp((.7+.9*fract(s.z*7.))*H/-m.z,1.5,40.);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*c.a*pow(max(0.,1.-d),2.),1.);}`}));
  motes.frustumCulled=false;motes.onBeforeRender=r=>{H.value=r.getDrawingBufferSize(vp).y*.85};scene.add(motes);
}
/* ===== เส้นไฟนำทาง: ปลายรันเวย์ → ลานประลอง ===== */
const guideN=34,guide=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),guideN);
{
  const o=new T.Object3D(),a=V(RUNWAY.x1+6,1,-35),b=V(ARENA.x-ARENA.zone*.55,ARENA.y+1,ARENA.z),p=V(),c=new T.Color();
  for(let i=0;i<guideN;i++){p.lerpVectors(a,b,i/(guideN-1));o.position.copy(p);o.updateMatrix();guide.setMatrixAt(i,o.matrix);guide.setColorAt(i,c.setRGB(1,1,1))}
  guide.computeBoundingSphere();scene.add(guide);
}
const gc=new T.Color();
function stepWorld(t){for(let i=0;i<guideN;i++){const k=.25+Math.max(0,Math.sin(t*4-i*.6))**6*2.6;guide.setColorAt(i,gc.setRGB(.35*k,.8*k,k))}guide.instanceColor.needsUpdate=true;
  const p=.55+.45*Math.sin(t*.9);rune.color.setRGB(.55*p+.15,.4*p+.12,1.9*p+.3)}

export {stoneMat,erode,skyU,blocked,pillars,ground,seaPos,sky,tintSky,stepWorld};

// ฉากโลก: ท้องฟ้า มหาสมุทร ม่านหมอก ลานประลองลอยฟ้า ซากเสาโบราณ เส้นไฟนำทาง
import {T} from './three.js';
import {raw,HOR,LIN,scene,uT,NOISE,mat,hdr} from './renderer.js';
import {V,rnd,clamp} from './core.js';
import {CFG} from './config.js';
import {ARENA,RUINS,ISLAND} from './layout.js';
import {addCyl,ground,blocked} from './collision.js';
import {inst,mx} from './decor.js';

// k = ความมืดของ The Veil (0 = เหนือสถาบัน, 1 = กลางม่านหมอก), g = ทิศกลับไปหาสถาบัน
const skyU={a:{value:raw(HOR)},b:{value:raw(0x1d3444)},s:{value:V(-60,34,-90).normalize()},k:{value:0},g:{value:V(0,0,1)},t:uT};
const sky=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}`,
  fragmentShader:`precision highp float;${NOISE}varying vec3 d;uniform vec3 a,b,s,g;uniform float k,t;void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(a,b,pow(h,.55));
   float m=max(dot(n,s),0.);
   if(h>.01){vec2 p=n.xz/(h+.16)*1.25+vec2(t*.006,t*.003);float w=ns(p)*.55+ns(p*2.3+4.)*.3+ns(p*5.1)*.15;
   float cl=smoothstep(.47,.74,w)*smoothstep(.015,.2,h);                                        // เมฆ: ขาวสว่าง ↔ เงาดำม่วง
   c=mix(c,mix(mix(vec3(.80,.88,.95),vec3(1.),smoothstep(.55,.8,w)),vec3(.10,.11,.20),k),cl*mix(.8,.55,k));}
   c+=vec3(1.,.9,.76)*(smoothstep(.9985,.9992,m)*.55+pow(m,60.)*.28+pow(m,8.)*.14)*(1.-k*.85);
   if(k>.01){c+=k*vec3(.42,.70,.95)*pow(max(dot(n,g),0.),10.)*.55*smoothstep(.75,0.,h);                   // แสงสถาบันเรืองอยู่ไกลๆ
   c+=k*vec3(.30,.16,.55)*pow(ns(vec2(atan(n.x,n.z)*5.+t*.05,h*2.-t*.02)),3.)*smoothstep(.02,.25,h)*smoothstep(.8,.3,h);}  // ม่านแสงม่วงจาง
   gl_FragColor=vec4(lin(c)+vec3(1.6,1.3,1.)*smoothstep(.9985,.9992,m)*(1.-k),1.);}`}));
sky.renderOrder=9; // วาดหลังวัตถุทึบทั้งหมดที่ระยะไกลสุด: พิกเซลที่ถูกบังไม่ต้องคำนวณ
sky.frustumCulled=false;scene.add(sky);
// มหาสมุทร
const seaPos={value:V()},fogC={value:raw(HOR)},veilC={value:raw(0x1c2740)}; // สีฐานของกำแพงหมอก
const sea=new T.Mesh(new T.CircleGeometry(732,96),new T.ShaderMaterial({
  uniforms:{t:uT,fogC,P:seaPos,L:{value:CFG.sea},V:veilC},
  vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`precision highp float;varying vec3 w;uniform float t,L;uniform vec3 fogC,P,V;${NOISE}
  float hh(vec2 p){return ns(p*.09+t*.12)*1.6+ns(p*.23-vec2(t*.3,t*.16))*.7+ns(p*.7+vec2(t*.5,-t*.3))*.22;}
  void main(){vec2 p=w.xz;float D=distance(w,cameraPosition),e=.35+D*.006,h=hh(p);
   vec3 n=normalize(vec3(h-hh(p+vec2(e,0)),e*1.7,h-hh(p+vec2(0,e))));
   vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),4.);
   float rr=length(p),dk=smoothstep(200.,470.,rr);
   vec3 c=mix(mix(vec3(.03,.20,.30),vec3(.012,.030,.060),dk),mix(vec3(.42,.66,.82),vec3(.16,.20,.32),dk),f*.85); // ฟ้าครามรอบเกาะ → น้ำดำ
   vec3 r=reflect(-v,n);c+=vec3(1.,.88,.72)*pow(max(dot(r,normalize(vec3(-60.,34.,-90.))),0.),90.)*.8*(1.-dk*.8);
   c+=vec3(.16,.24,.28)*smoothstep(1.75,2.2,h)*.5;
   float q=distance(p,P.xz);float near=smoothstep(7.,0.,P.y-L);c+=vec3(.45,.6,.66)*near*smoothstep(1.2,0.,abs(q-3.-ns(p+t*4.)*1.6))*.5;
   c=mix(mix(fogC,c,exp(-D*D*.000006)),V,smoothstep(520.,690.,rr));gl_FragColor=vec4(lin(c),1.);}`}));
sea.rotation.x=-Math.PI/2;sea.position.y=CFG.sea;sea.renderOrder=8;scene.add(sea);
// ม่านหมอก The Veil
for(const [R,o] of [[690,.7],[725,.95]]){
  const m=new T.Mesh(new T.CylinderGeometry(R,R*.97,320,64,1,true),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,
    uniforms:{t:uT,o:{value:o}},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp float;varying vec3 p;uniform float t,o;${NOISE}
    void main(){float h=(p.y+160.)/320.;vec2 q=vec2(p.x+p.z*.7,p.y*1.9)*.012;
     float n=ns(q+vec2(t*.05,-t*.035))*.55+ns(q*2.3-vec2(t*.07,t*.05))*.3+ns(q*5.+t*.09)*.15;
     float a=smoothstep(.92,.1,h+(n-.5)*.95)*o;
     vec3 c=mix(vec3(.07,.10,.18),vec3(.30,.37,.55),n*n*1.7)+vec3(.12,.16,.22)*smoothstep(.3,.9,h);
     float vein=pow(max(0.,1.-abs(ns(q*1.7+vec2(t*.03,t*.05))-.5)*9.),3.)*smoothstep(.62,.2,h);c+=vec3(.32,.20,.70)*vein*(.35+.3*sin(t*.6+p.x*.02)); // เส้นพลังงานม่วงในหมอก
     gl_FragColor=vec4(lin(c),clamp(a*(.6+n*.6),0.,1.));}`}));
  m.position.y=CFG.sea+150;m.renderOrder=R>700?-5:-4;scene.add(m);
}
// ไล่เฉดสามช่วง: สถาบันสว่าง → ฟ้าหม่น (ลานประลอง) → The Veil มืด
const MOOD=[[0x8fc3ee,0x1f63ad],[HOR,0x1d3444],[0x27324e,0x070b18]].map(([a,b])=>({a:raw(a),b:raw(b),f:new T.Color(a)})),DENS=[.0015,.0021,.0034];
const lamps=scene.children.filter(q=>q.isLight).map(q=>[q,q.intensity]),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function tintSky(x,z){
  const d=Math.hypot(x,z),k=sm((d-170)/160),arena=1-sm((Math.hypot(x-ARENA.x,z-ARENA.z)-ARENA.zone)/110),v=sm((d-290)/150)*(1-arena);
  const mix3=(o,p)=>o.copy(MOOD[0][p]).lerp(MOOD[1][p],k).lerp(MOOD[2][p],v);
  mix3(skyU.a.value,'a');mix3(skyU.b.value,'b');mix3(scene.fog.color,'f');fogC.value.copy(skyU.a.value);
  scene.fog.density=DENS[0]+(DENS[1]-DENS[0])*k+(DENS[2]-DENS[1])*v;skyU.k.value=v;skyU.g.value.set(-x,0,-z).normalize();
  for(const[l,i]of lamps)l.intensity=i*(1-.45*v);
}

let rune;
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
  const erode=(g,k,bite)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.hypot(x,z);if(l<.3)continue;const n=hash(x,y,z),q=1-k*n-(n>.8?bite:0);p.setX(i,x*q);p.setZ(i,z*q)}g.computeVertexNormals();return g};
  const shaft=[],cap=[],band=[],stub=[],debris=[],mist=[];let sd=4242;const r2=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r2();
  RUINS.forEach(([x,z,top,r],i)=>{const h=top-CFG.sea;
    shaft.push(mx(x,CFG.sea+h/2,z,i*1.3,r,h,r));cap.push(mx(x,top-1.5,z,i*.9,r*1.25,3,r*1.25));
    for(let k=0;k<3;k++)band.push(mx(x,top-9-k*13,z,rr(0,6),r*1.03,r*1.03,r*1.03,Math.PI/2));
    for(let k=0;k<7;k++){const a=k*.9+rr(-.2,.2),H=rr(2,k%3?5:10);stub.push(mx(x+Math.sin(a)*r*1.06,top+H/2-.4,z+Math.cos(a)*r*1.06,a,r*.13,H,r*.13,rr(-.14,.14),rr(-.14,.14)))} // เสาหักรอบขอบ เหลือกลางยอดไว้ยืน
    for(let k=0;k<5;k++){const a=rr(0,6.28),d=r*rr(1.25,1.7);stub.push(mx(x+Math.sin(a)*d,CFG.sea+rr(-1,2),z+Math.cos(a)*d,a,rr(1.6,3),rr(8,16),rr(1.6,3),rr(.7,1.4),rr(-.4,.4)))}
    for(let k=0;k<16;k++){const a=rr(0,6.28),d=r*rr(1.5,2.7),s=rr(.4,1.9);debris.push(mx(x+Math.sin(a)*d,top-rr(-14,h*.6),z+Math.cos(a)*d,a,s,s*rr(.6,1.5),s,rr(0,3),rr(0,3)))}
    mist.push(mx(x,CFG.sea+1.6,z,i,r*5,r*5,1,-Math.PI/2));mist.push(mx(x,CFG.sea+7,z,i+2,r*3.4,r*3.4,1,-Math.PI/2));
    addCyl(x,z,r*.95,CFG.sea,top-3);addCyl(x,z,r*1.25,top-3,top)});
  const still=stone(false);
  inst(erode(new T.CylinderGeometry(.9,1.17,1,18,14),.14,.12),still,shaft);inst(erode(new T.CylinderGeometry(1,.94,1,20,2),.07,.03),still,cap);
  inst(erode(new T.CylinderGeometry(.8,1,1,7,3),.2,.1),still,stub);inst(new T.DodecahedronGeometry(1,0),stone(true),debris);
  rune=new T.MeshBasicMaterial();inst(new T.TorusGeometry(1,.022,5,40,4.1),rune,band);
  inst(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:uT},vertexShader:'varying vec2 p,w;void main(){p=position.xy;vec4 q=instanceMatrix*vec4(position,1.);w=q.xz;gl_Position=projectionMatrix*modelViewMatrix*q;}',
    fragmentShader:`precision highp float;varying vec2 p,w;uniform float t;${NOISE}void main(){float n=ns(w*.05+t*.06)*.6+ns(w*.13-t*.09)*.4;gl_FragColor=vec4(lin(vec3(.36,.38,.62)),smoothstep(1.,.15,length(p))*smoothstep(.25,.8,n)*.5);}`}),mist);
  // ละอองแสง: วนลอยขึ้นรอบเสา (คำนวณใน GPU ทั้งหมด) + ละอองทองบางๆ ในสถาบัน
  const N=RUINS.length*90+110,c0=new Float32Array(N*3),sA=new Float32Array(N*4),cA=new Float32Array(N*3);
  for(let i=0;i<N;i++){const q=RUINS[i/90|0];if(q)c0.set([q[0],CFG.sea,q[1]],i*3);else c0.set([0,1,-14],i*3);
    sA.set(q?[q[3]*rr(1.15,2.6),r2()*6.283,r2(),q[2]-CFG.sea+16]:[rr(8,95),r2()*6.283,r2(),26],i*4);cA.set(q?(r2()<.3?[.35,.95,1.3]:[.85,.55,1.7]):[1.1,.8,.4],i*3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(c0,3));g.setAttribute('s',new T.BufferAttribute(sA,4));g.setAttribute('col',new T.BufferAttribute(cA,3));
  const H={value:600},vp=new T.Vector2(),motes=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:uT,H},
    vertexShader:`attribute vec4 s;attribute vec3 col;varying vec4 c;uniform float t,H;void main(){float k=fract(s.z+t*(.012+.02*fract(s.y))),a=s.y+t*(.05+.08*s.z);
     vec3 p=position+vec3(sin(a)*s.x,k*s.w,cos(a)*s.x)+vec3(sin(t*.7+s.y*9.),sin(t*.9+s.z*40.),cos(t*.6+s.y*7.))*.8;vec4 m=modelViewMatrix*vec4(p,1.);
     c=vec4(col,smoothstep(0.,.12,k)*smoothstep(1.,.75,k)*(.55+.45*sin(t*2.+s.y*20.)));gl_PointSize=clamp((.7+.9*fract(s.z*7.))*H/-m.z,1.5,40.);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*c.a*pow(max(0.,1.-d),2.),1.);}`}));
  motes.frustumCulled=false;motes.onBeforeRender=r=>{H.value=r.getDrawingBufferSize(vp).y*.85};scene.add(motes);
}
/* ===== เส้นไฟนำทาง: ปลายรันเวย์ → ลานประลอง ===== */
const guideN=28,guide=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),guideN);
{
  const o=new T.Object3D(),a=V(178,1,-35),b=V(ARENA.x-ARENA.zone*.55,ARENA.y+1,ARENA.z),p=V(),c=new T.Color();
  for(let i=0;i<guideN;i++){p.lerpVectors(a,b,i/(guideN-1));o.position.copy(p);o.updateMatrix();guide.setMatrixAt(i,o.matrix);guide.setColorAt(i,c.setRGB(1,1,1))}
  guide.computeBoundingSphere();scene.add(guide);
}
const gc=new T.Color();
function stepWorld(t){for(let i=0;i<guideN;i++){const k=.25+Math.max(0,Math.sin(t*4-i*.6))**6*2.6;guide.setColorAt(i,gc.setRGB(.35*k,.8*k,k))}guide.instanceColor.needsUpdate=true;
  const p=.55+.45*Math.sin(t*.9);rune.color.setRGB(.55*p+.15,.4*p+.12,1.9*p+.3)}

export {blocked,pillars,ground,seaPos,sky,tintSky,stepWorld};

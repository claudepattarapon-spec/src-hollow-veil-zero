// ฉากโลก: ท้องฟ้า มหาสมุทร ม่านหมอก ลานประลองลอยฟ้า ซากเสาโบราณ เส้นไฟนำทาง
import {T} from './three.js';
import {raw,HOR,LIN,scene,uT,NOISE,mat,hdr} from './renderer.js';
import {V,rnd,clamp} from './core.js';
import {CFG} from './config.js';
import {ARENA,RUINS,ISLAND} from './layout.js';
import {addCyl,ground,blocked} from './collision.js';

const skyU={a:{value:raw(HOR)},b:{value:raw(0x1d3444)},s:{value:V(-60,34,-90).normalize()}};
const sky=new T.Mesh(new T.SphereGeometry(700,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:LIN+`varying vec3 d;uniform vec3 a,b,s;void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(a,b,pow(h,.55));
   float k=max(dot(n,s),0.);c+=vec3(1.,.9,.76)*(smoothstep(.9985,.9992,k)*.55+pow(k,60.)*.28+pow(k,8.)*.14);gl_FragColor=vec4(lin(c)+vec3(1.6,1.3,1.)*smoothstep(.9985,.9992,k),1.);}`}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
// มหาสมุทร
const seaPos={value:V()},fogC={value:raw(HOR)};
const sea=new T.Mesh(new T.PlaneGeometry(3200,3200),new T.ShaderMaterial({
  uniforms:{t:uT,fogC,P:seaPos,L:{value:CFG.sea}},
  vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`precision highp float;varying vec3 w;uniform float t,L;uniform vec3 fogC,P;${NOISE}
  float hh(vec2 p){return ns(p*.09+t*.12)*1.6+ns(p*.23-vec2(t*.3,t*.16))*.7+ns(p*.7+vec2(t*.5,-t*.3))*.22;}
  void main(){vec2 p=w.xz;float D=distance(w,cameraPosition),e=.35+D*.006,h=hh(p);
   vec3 n=normalize(vec3(h-hh(p+vec2(e,0)),e*1.7,h-hh(p+vec2(0,e))));
   vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),4.);
   vec3 c=mix(vec3(.022,.072,.105),vec3(.30,.44,.53),f*.85);
   vec3 r=reflect(-v,n);c+=vec3(1.,.88,.72)*pow(max(dot(r,normalize(vec3(-60.,34.,-90.))),0.),90.)*.8;
   c+=vec3(.16,.24,.28)*smoothstep(1.75,2.2,h)*.5;
   float rr=length(p);
   float q=distance(p,P.xz);float near=smoothstep(7.,0.,P.y-L);c+=vec3(.45,.6,.66)*near*smoothstep(1.2,0.,abs(q-3.-ns(p+t*4.)*1.6))*.5;
   c=mix(mix(fogC,c,exp(-D*D*.000006)),vec3(.47,.60,.68),smoothstep(580.,700.,rr));gl_FragColor=vec4(lin(c),1.);}`}));
sea.rotation.x=-Math.PI/2;sea.position.y=CFG.sea;scene.add(sea);
// ม่านหมอก The Veil
for(const [R,o] of [[690,.7],[725,.95]]){
  const m=new T.Mesh(new T.CylinderGeometry(R,R*.97,320,64,1,true),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,
    uniforms:{t:uT,o:{value:o}},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp float;varying vec3 p;uniform float t,o;${NOISE}
    void main(){float h=(p.y+160.)/320.;vec2 q=vec2(p.x+p.z*.7,p.y*1.9)*.012;
     float n=ns(q+vec2(t*.05,-t*.035))*.55+ns(q*2.3-vec2(t*.07,t*.05))*.3+ns(q*5.+t*.09)*.15;
     float a=smoothstep(1.,.12,h+(n-.5)*.95)*o;vec3 c=mix(vec3(.36,.49,.58),vec3(.66,.78,.85),n*1.15);gl_FragColor=vec4(lin(c),a*(.55+n*.6));}`}));
  m.position.y=CFG.sea+150;m.renderOrder=R>700?-5:-4;scene.add(m);
}
// ท้องฟ้าและหมอก: สดใสเหนือสถาบัน หม่นลงเมื่อออกสู่ The Veil
const calmSky={a:raw(0x9cc8ec),b:raw(0x2f6fae)},veilSky={a:raw(HOR),b:raw(0x1d3444)},fogA=new T.Color(0x9cc8ec),fogB=new T.Color(HOR);
function tintSky(x,z){const k=clamp((Math.hypot(x,z)-SKY_IN)/(SKY_OUT-SKY_IN),0,1);
  skyU.a.value.copy(calmSky.a).lerp(veilSky.a,k);skyU.b.value.copy(calmSky.b).lerp(veilSky.b,k);fogC.value.copy(skyU.a.value);scene.fog.color.copy(fogA).lerp(fogB,k)}
const SKY_IN=170,SKY_OUT=330;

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
/* ===== ซากเสาโบราณกลางหมอก ===== */
{
  const stone=mat(0x3b4a55,.85),rune=hdr(0x7fdcff,2.2),shaft=new T.InstancedMesh(new T.CylinderGeometry(.82,1.15,1,8),stone,RUINS.length),
    cap=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),stone,RUINS.length),band=new T.InstancedMesh(new T.TorusGeometry(1,.035,6,24),rune,RUINS.length*2),o=new T.Object3D();
  const put=(m,i,x,y,z,sx,sy,sz,rx=0)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
  RUINS.forEach(([x,z,top,r],i)=>{const h=top-CFG.sea;
    put(shaft,i,x,CFG.sea+h/2,z,r,h,r);put(cap,i,x,top-1.5,z,r*1.25,3,r*1.25);
    for(let k=0;k<2;k++)put(band,i*2+k,x,top-12-k*14,z,r*1.02,r*1.02,r*1.02,Math.PI/2);
    addCyl(x,z,r*.95,CFG.sea,top-3);addCyl(x,z,r*1.25,top-3,top)});
  for(const m of[shaft,cap,band])m.computeBoundingSphere();
  scene.add(shaft,cap,band);
}
/* ===== เส้นไฟนำทาง: ปลายรันเวย์ → ลานประลอง ===== */
const guideN=28,guide=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),guideN);
{
  const o=new T.Object3D(),a=V(178,1,-35),b=V(ARENA.x-ARENA.zone*.55,ARENA.y+1,ARENA.z),p=V(),c=new T.Color();
  for(let i=0;i<guideN;i++){p.lerpVectors(a,b,i/(guideN-1));o.position.copy(p);o.updateMatrix();guide.setMatrixAt(i,o.matrix);guide.setColorAt(i,c.setRGB(1,1,1))}
  guide.computeBoundingSphere();scene.add(guide);
}
const gc=new T.Color();
function stepWorld(t){for(let i=0;i<guideN;i++){const k=.25+Math.max(0,Math.sin(t*4-i*.6))**6*2.6;guide.setColorAt(i,gc.setRGB(.35*k,.8*k,k))}guide.instanceColor.needsUpdate=true}

export {blocked,pillars,ground,seaPos,sky,tintSky,stepWorld};

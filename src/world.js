// ฉากโลก: ท้องฟ้า ทะเล ม่านหมอก ลาน เสา (จุดต่อเติม: เมืองสถาบันลอยฟ้า)
import {T} from './three.js';
import {raw,HOR,LIN,scene,uT,NOISE,mat,hdr} from './renderer.js';
import {V,rnd} from './core.js';
import {CFG} from './config.js';

const sky=new T.Mesh(new T.SphereGeometry(700,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{a:{value:raw(HOR)},b:{value:raw(0x1d3444)},s:{value:V(-60,34,-90).normalize()}},
  vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:LIN+`varying vec3 d;uniform vec3 a,b,s;void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(a,b,pow(h,.55));
   float k=max(dot(n,s),0.);c+=vec3(1.,.9,.76)*(smoothstep(.9985,.9992,k)*.55+pow(k,60.)*.28+pow(k,8.)*.14);gl_FragColor=vec4(lin(c)+vec3(1.6,1.3,1.)*smoothstep(.9985,.9992,k),1.);}`}));
sky.renderOrder=-10;scene.add(sky);
// มหาสมุทร
const seaPos={value:V()};
const sea=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.ShaderMaterial({
  uniforms:{t:uT,fogC:{value:raw(HOR)},P:seaPos},
  vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`precision highp float;varying vec3 w;uniform float t;uniform vec3 fogC,P;${NOISE}
  float hh(vec2 p){return ns(p*.09+t*.12)*1.6+ns(p*.23-vec2(t*.3,t*.16))*.7+ns(p*.7+vec2(t*.5,-t*.3))*.22;}
  void main(){vec2 p=w.xz;float D=distance(w,cameraPosition),e=.35+D*.006,h=hh(p);
   vec3 n=normalize(vec3(h-hh(p+vec2(e,0)),e*1.7,h-hh(p+vec2(0,e))));
   vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),4.);
   vec3 c=mix(vec3(.022,.072,.105),vec3(.30,.44,.53),f*.85);
   vec3 r=reflect(-v,n);c+=vec3(1.,.88,.72)*pow(max(dot(r,normalize(vec3(-60.,34.,-90.))),0.),90.)*.8;
   c+=vec3(.16,.24,.28)*smoothstep(1.75,2.2,h)*.5;
   float rr=length(p);float foam=smoothstep(82.,75.,rr)*smoothstep(.45,.85,ns(p*.6+t*.6));c=mix(c,vec3(.62,.75,.8),foam*.55);
   float q=distance(p,P.xz);float near=smoothstep(7.,0.,P.y+4.);c+=vec3(.45,.6,.66)*near*smoothstep(1.2,0.,abs(q-3.-ns(p+t*4.)*1.6))*.5;
   c=mix(mix(fogC,c,exp(-D*D*.000027)),vec3(.47,.60,.68),smoothstep(165.,226.,rr));gl_FragColor=vec4(lin(c),1.);}`}));
sea.rotation.x=-Math.PI/2;sea.position.y=CFG.sea;scene.add(sea);
// ม่านหมอก The Veil
const veils=[];
for(const [R,o] of [[228,.62],[252,.95]]){
  const m=new T.Mesh(new T.CylinderGeometry(R,R*.97,150,48,1,true),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,
    uniforms:{t:uT,o:{value:o},R:{value:R}},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp float;varying vec3 p;uniform float t,o,R;${NOISE}
    void main(){float h=(p.y+75.)/150.;vec2 q=abs(normalize(p.xz))*0.+vec2(p.x+p.z*.7,p.y*1.9)*.022;
     float n=ns(q+vec2(t*.05,-t*.035))*.55+ns(q*2.3-vec2(t*.07,t*.05))*.3+ns(q*5.+t*.09)*.15;
     float a=smoothstep(1.,.12,h+(n-.5)*.95)*o;vec3 c=mix(vec3(.36,.49,.58),vec3(.66,.78,.85),n*1.15);gl_FragColor=vec4(lin(c),a*(.55+n*.6));}`}));
  m.position.y=66;m.renderOrder=R>240?-5:-4;scene.add(m);veils.push(m);
}
// ลานประลอง
{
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
  top.rotation.x=-Math.PI/2;scene.add(top);
  const skirt=new T.Mesh(new T.CylinderGeometry(R,R+14,-CFG.sea+.6,64,1,true),mat(0x3a4d59,.8));skirt.position.y=CFG.sea/2-.3;scene.add(skirt);
  const im=new T.InstancedMesh(new T.BoxGeometry(1.1,.5,.35),hdr(0xff8a66,2.2),48),o=new T.Object3D();
  for(let i=0;i<48;i++){const a=i*Math.PI/24;o.position.set(Math.sin(a)*(R-.4),.2,Math.cos(a)*(R-.4));o.rotation.y=a;o.updateMatrix();im.setMatrixAt(i,o.matrix)}
  scene.add(im);
}
// เสากำบัง + ซากกลางทะเล
const pillars=[];
{
  const a=mat(0x5d717d,.75),b=mat(0x2a3b46,.7),l=hdr(0x7fdcff,2.4);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3+.3,x=Math.sin(t)*44,z=Math.cos(t)*44,h=i%2?17:25,G=new T.Group();
    const m=(ge,ma,y,s)=>{const q=new T.Mesh(ge,ma);q.position.y=y;if(s)q.position.z=s;G.add(q)};
    m(new T.CylinderGeometry(1.9,2.8,h,6),a,h/2);m(new T.CylinderGeometry(3.3,3.8,1.6,6),b,.8);m(new T.CylinderGeometry(2.5,2.1,1.2,6),b,h);
    m(new T.BoxGeometry(.35,h*.6,.2),l,h*.5,2.25);
    G.position.set(x,0,z);G.rotation.y=t+Math.PI;scene.add(G);pillars.push({x,z,h,r:3});
  }
  for(let i=0;i<16;i++){
    const t=i*2.4,r=rnd(108,190),h=rnd(9,42),m=new T.Mesh(new T.CylinderGeometry(rnd(1,3),rnd(3,6),h,5),b);
    m.position.set(Math.sin(t)*r,CFG.sea+h*.32,Math.cos(t)*r);m.rotation.set(rnd(-.35,.35),rnd(0,6),rnd(-.35,.35));scene.add(m);
  }
}
const ground=(x,z)=>{const r=Math.hypot(x,z);return r<CFG.arenaR?0:r<CFG.arenaR+14?CFG.sea*(r-CFG.arenaR)/14:CFG.sea};
// กระสุน
const blocked=p=>{for(const q of pillars)if(p.y<q.h&&(p.x-q.x)**2+(p.z-q.z)**2<q.r*q.r)return true;return p.y<ground(p.x,p.z)};

export {blocked,pillars,ground,seaPos,sky};

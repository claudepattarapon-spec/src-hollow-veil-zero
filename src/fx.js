// สไปรต์ อนุภาค ริบบิ้น
import {T} from './three.js';
import {scene,raw,cam} from './renderer.js';
import {V,rnd,damp,_a,_b} from './core.js';
import {pilot} from './pilot/index.js';

const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ffffffa0');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const sprite=(c,s,o=1)=>{const p=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,transparent:true,opacity:o,depthWrite:false,fog:false}));p.scale.setScalar(s);return p};
const energy=new T.Color(0x66d9ff);
const halo=sprite(0x66d9ff,6,0);scene.add(halo);
const flash=sprite(0xffe0c0,3,0);scene.add(flash);
const shadow=new T.Mesh(new T.CircleGeometry(2.4,24),new T.MeshBasicMaterial({map:glowTex,color:0,transparent:true,opacity:.6,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);

/* ===== อนุภาค ===== */
const PN=520,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pa=new Float32Array(PN*2),pd=Array.from({length:PN},()=>({v:V(),life:0,max:1,s:1,g:0,o:1}));
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('col',new T.BufferAttribute(pc,3));pg.setAttribute('sa',new T.BufferAttribute(pa,2));
const uH={value:600};
const pts=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{H:uH},
  vertexShader:`attribute vec3 col;attribute vec2 sa;varying vec3 c;varying float a;uniform float H;void main(){c=col;a=sa.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sa.x*H/max(-m.z,1.),220.);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*c*1.5,a*pow(max(1.-d,0.),1.6));}`}));
pts.frustumCulled=false;scene.add(pts);let pi=0;
function puff(x,y,z,vx,vy,vz,c,s,life,o=1,g=0){
  const i=pi++%PN,d=pd[i];pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;d.v.set(vx,vy,vz);d.life=d.max=life;d.s=s;d.g=g;d.o=o;pc[i*3]=c.r;pc[i*3+1]=c.g;pc[i*3+2]=c.b;
}
const C={spray:raw(0x9fc0cf),spark:raw(0xffb070),hot:raw(0xff5a36),ice:raw(0x8fe3ff),pink:raw(0xff7aa0),white:raw(0xffffff),gold:raw(0xffc94a)};
const burst=(p,n,c,sp,s,l,g=0)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),b=rnd(-1,1),q=Math.sqrt(1-b*b),k=rnd(.3,1)*sp;puff(p.x,p.y,p.z,Math.cos(a)*q*k,b*k,Math.sin(a)*q*k,c,s*rnd(.5,1.2),l*rnd(.5,1),1,g)}};
/* ===== Sonic Boom: วงแหวนคลื่นกระแทกตั้งฉากทิศแดช ===== */
const booms=Array.from({length:6},()=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:1},c:{value:new T.Color()}},
  vertexShader:'varying vec2 p;varying float nr;void main(){p=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);nr=smoothstep(7.,24.,-(modelViewMatrix*vec4(0.,0.,0.,1.)).z);gl_Position=projectionMatrix*m;}',
  fragmentShader:`varying vec2 p;varying float nr;uniform float k;uniform vec3 c;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
   void main(){float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float w=mix(.12,.03,k),e=exp(-pow((r-.88)/w,2.)),i=smoothstep(.3,.88,r)*step(r,.9)*.05;
   float s=.65+.35*sin(a*26.+h(vec2(floor(a*9.),1.))*6.);gl_FragColor=vec4((c*(e*s*.75+i)+vec3(1.)*pow(e,8.)*.22)*nr*pow(max(0.,1.-k),1.3)*smoothstep(1.,.96,r),1.);}`}));
  m.visible=false;m.frustumCulled=false;scene.add(m);return{m,k:1,d:0,r:1,sp:1}});
let bi=0;
function sonicBoom(p,dir,col=C.ice){[[0,15,2.6],[.07,9.5,3.1],[.13,5.5,3.6]].forEach(([d,r,sp],i)=>{const b=booms[bi++%6];b.k=0;b.d=d;b.r=r;b.sp=sp;b.m.position.copy(p).addScaledVector(dir,5-i*4);b.m.lookAt(_a.copy(b.m.position).add(dir));b.m.material.uniforms.c.value.copy(col)})}
function stepBooms(dt){for(const b of booms){if(b.k>=1){b.m.visible=false;continue}if(b.d>0){b.d-=dt;b.m.visible=false;continue}b.k=Math.min(1,b.k+dt*b.sp);b.m.visible=true;b.m.scale.setScalar(b.r*(.12+.88*(1-(1-b.k)**2.6)));b.m.material.uniforms.k.value=b.k}}
function stepParts(dt){
  stepBooms(dt);
  for(let i=0;i<PN;i++){const d=pd[i];if(d.life<=0){pa[i*2+1]=0;continue}
    d.life-=dt;const k=Math.max(d.life/d.max,0),dr=Math.exp(-2.2*dt);d.v.multiplyScalar(dr);d.v.y-=d.g*dt;
    pp[i*3]+=d.v.x*dt;pp[i*3+1]+=d.v.y*dt;pp[i*3+2]+=d.v.z*dt;pa[i*2]=d.s*(1.5-k*.5);pa[i*2+1]=k*d.o}
  pg.attributes.position.needsUpdate=pg.attributes.col.needsUpdate=pg.attributes.sa.needsUpdate=true;
}
// ริบบิ้นเส้นแสงจากปลายปีก
class Ribbon{
  constructor(n=20){this.n=n;this.h=Array.from({length:n},()=>V());this.p=new Float32Array(n*6);this.c=new Float32Array(n*6);
    const g=this.g=new T.BufferGeometry(),ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('color',new T.BufferAttribute(this.c,3));
    this.m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));this.m.frustumCulled=false;scene.add(this.m);this.a=0;this.acc=0}
  reset(p){for(const h of this.h)h.copy(p)}
  step(p,w,a,col,dt){
    this.a=damp(this.a,a,a>this.a?30:5,dt);this.acc+=dt;
    if(this.acc>.014){this.acc=0;const l=this.h.pop();this.h.unshift(l)}
    this.h[0].copy(p);
    for(let i=0;i<this.n;i++){const q=this.h[i],r=this.h[Math.min(i+1,this.n-1)],b=this.h[Math.max(i-1,0)],k=1-i/(this.n-1);
      _a.subVectors(b,r);_b.subVectors(cam.position,q);_a.cross(_b);const L=_a.length();_a.multiplyScalar(L>1e-5?w*k/L:0);
      const j=i*6;this.p[j]=q.x+_a.x;this.p[j+1]=q.y+_a.y;this.p[j+2]=q.z+_a.z;this.p[j+3]=q.x-_a.x;this.p[j+4]=q.y-_a.y;this.p[j+5]=q.z-_a.z;
      const f=k*k*this.a;for(let e=0;e<6;e+=3){this.c[j+e]=col.r*f;this.c[j+e+1]=col.g*f;this.c[j+e+2]=col.b*f}}
    this.g.attributes.position.needsUpdate=this.g.attributes.color.needsUpdate=true;
  }
}
const ribs=pilot.tips.map(()=>new Ribbon(26)),jets=pilot.jets.map(()=>new Ribbon(30));

export {sonicBoom,burst,C,sprite,flash,puff,energy,halo,ribs,jets,shadow,uH,stepParts};

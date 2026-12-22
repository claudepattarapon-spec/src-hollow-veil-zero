// ร่างนักบิน (SDF), โครงกระดูก, บอดี้สูท
import {clamp,PI,THREE,off,ss,patch,U} from './shared.js';
import {geo} from './geometry.js';
import {V} from '../core.js';

/* ───────── ร่างนักบิน: ปั้นด้วยสนามระยะ (SDF) แล้วแปลงเป็นผิวเรียบ ───────── */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const E=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const u=x/a,v=y/b,w=z/c,k0=Math.sqrt(u*u+v*v+w*w),p=u/a,q=v/b,r=w/c,k1=Math.sqrt(p*p+q*q+r*r)||1e-6;return k0*(k0-1)/k1};
const K=(x,y,z,ax,ay,az,bx,by,bz,r,s)=>{const ex=bx-ax,ey=by-ay,ez=bz-az;x-=ax;y-=ay;z-=az;const t=clamp((x*ex+y*ey+z*ez)/(ex*ex+ey*ey+ez*ez));x-=ex*t;y-=ey*t;z-=ez*t;return Math.sqrt(x*x+y*y+z*z)-(r+(s-r)*t)};
const AA=38*PI/180,AS=Math.sin(AA),AC=Math.cos(AA),SH=[.158,1.408,-.012],UA=.272,FA=.246;
let dT,dA,dL,au;
function bodyF(x,y,z){x=Math.abs(x);
  let t=E(x,y,z,0,1.285,-.004,.122,.165,.088);
  t=smin(t,E(x,y,z,.050,1.345,.022,.074,.062,.050),.06);
  t=smin(t,E(x,y,z,0,1.115,.002,.091,.14,.070),.07);
  t=smin(t,E(x,y,z,.016,.965,0,.098,.085,.080),.07);
  t=smin(t,E(x,y,z,.052,.918,-.036,.060,.064,.056),.05);
  t=smin(t,K(x,y,z,.02,1.455,-.022,.155,1.420,-.016,.038,.042),.05);
  t=smin(t,K(x,y,z,0,1.42,-.02,0,1.52,-.012,.050,.046),.04);
  const ax=x-SH[0],ay=y-SH[1],u=ax*AS-ay*AC,v=ax*AC+ay*AS,zz=z-SH[2];au=u;
  let a=K(v,u,zz,0,0,0,0,UA,0,.040,.031);
  a=smin(a,E(v,u,zz,.010,.03,0,.045,.07,.047),.03);
  a=smin(a,E(v,u,zz,-.002,.135,.008,.034,.08,.035),.03);
  a=smin(a,K(v,u,zz,0,UA,0,0,UA+FA,0,.031,.0205),.02);
  a=smin(a,E(v,u,zz,.002,.335,0,.033,.08,.035),.03);
  a=smin(a,E(v,u,zz,0,.567,.002,.0155,.052,.035),.022);
  let l=K(x,y,z,.084,.9,0,.099,.5,.012,.069,.045);
  l=smin(l,E(x,y,z,.09,.74,.016,.063,.18,.067),.04);
  l=smin(l,E(x,y,z,.1,.5,.022,.040,.05,.040),.03);
  l=smin(l,K(x,y,z,.099,.5,.008,.104,.088,-.018,.040,.026),.03);
  l=smin(l,E(x,y,z,.105,.385,-.026,.042,.115,.043),.035);
  l=smin(l,E(x,y,z,.104,.036,-.036,.027,.038,.032),.03);
  l=smin(l,K(x,y,z,.105,.055,.0,.114,.022,.108,.031,.019),.03);
  dT=t;dA=a;dL=l;
  let d=smin(smin(t,a,.045),l,.05);
  return Math.max(d,y-1.507-z*.25,.001-y)}
const HC=[0,1.655,-.012],HR=[.0775,.0925,.0945];
function headF(x,y,z){x=Math.abs(x);
  let d=E(x,y,z,...HC,...HR);
  d=smin(d,K(x,y,z,.010,1.603,.034,.0,1.5505,.060,.045,.0185),.05);
  d=smin(d,E(x,y,z,.028,1.606,.032,.034,.036,.036),.03);
  d=-smin(-d,E(x,y,z,.034,1.63,.112,.023,.018,.024),.02);
  d=smin(d,K(x,y,z,0,1.628,.083,0,1.6045,.0945,.0035,.0042),.013);
  d=smin(d,E(x,y,z,0,1.576,.079,.014,.006,.006),.012);
  d=smin(d,K(x,y,z,0,1.46,-.022,0,1.56,-.01,0.0365,.034),.02);
  return d}
const capF=(x,y,z)=>Math.max(E(x,y,z,HC[0],HC[1],HC[2],HR[0]+.008,HR[1]+.008,HR[2]+.01),z-.012-(y-1.642)*.9,1.565-y);
/* Surface nets + ดึงจุดกลับเข้าผิวจริง */
function nets(f,b,h){const nx=2*Math.round(b[0]/h)+1,ny=Math.ceil((b[2]-b[1])/h)+1,nz=Math.ceil((b[4]-b[3])/h)+1,mid=(nx-1)/2,F=new Float32Array(nx*ny*nz),X=i=>(i-mid)*h,Y=j=>b[1]+j*h,Z=k=>b[3]+k*h,id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=mid;i<nx;i++)F[id(i,j,k)]=F[id(nx-1-i,j,k)]=f(X(i),Y(j),Z(k));
  const P=[],N=[],I=[],at=new Int32Array(nx*ny*nz).fill(-1);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++)if(F[id(i+(c&1),j+(c>>1&1),k+(c>>2))]<0)m|=1<<c;if(!m||m==255)continue;
    let sx=0,sy=0,sz=0,n=0;for(let c=0;c<8;c++)for(const e of[1,2,4]){if(c&e)continue;const d=c|e;if((m>>c&1)==(m>>d&1))continue;const A=F[id(i+(c&1),j+(c>>1&1),k+(c>>2))],B=F[id(i+(d&1),j+(d>>1&1),k+(d>>2))],t=A/(A-B);
      sx+=(c&1)+(e==1?t:0);sy+=(c>>1&1)+(e==2?t:0);sz+=(c>>2)+(e==4?t:0);n++}
    at[id(i,j,k)]=P.length/3;P.push(X(i)+sx/n*h,Y(j)+sy/n*h,Z(k)+sz/n*h)}
  const q=(a,b,c,d,s)=>s?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=F[id(i,j,k)]<0;
    if(a!=F[id(i+1,j,k)]<0)q(at[id(i,j-1,k-1)],at[id(i,j,k-1)],at[id(i,j,k)],at[id(i,j-1,k)],a);
    if(a!=F[id(i,j+1,k)]<0)q(at[id(i-1,j,k-1)],at[id(i-1,j,k)],at[id(i,j,k)],at[id(i,j,k-1)],a);
    if(a!=F[id(i,j,k+1)]<0)q(at[id(i-1,j-1,k)],at[id(i,j-1,k)],at[id(i,j,k)],at[id(i-1,j,k)],a)}
  const e=.0012;for(let v=0;v<P.length;v+=3){let gx,gy,gz;for(let r=0;r<3;r++){const x=P[v],y=P[v+1],z=P[v+2];gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(r<2){const d=clamp(f(x,y,z),-h*.5,h*.5);P[v]-=gx*d;P[v+1]-=gy*d;P[v+2]-=gz*d}}N.push(gx,gy,gz)}
  return geo(P,I,N)}

/* โครงกระดูก (bind pose หมุนศูนย์ทุกข้อ) */
const root=new THREE.Group();off.add(root);
const B={},BL=[];function bone(n,p,par){const b=new THREE.Bone();b.name=n;b.bind=V(...p);b.position.copy(b.bind);if(par)b.position.sub(B[par].bind);(par?B[par]:root).add(b);B[n]=b;b.i=BL.push(b)-1}
bone('hips',[0,.95,0]);bone('spine',[0,1.06,0],'hips');bone('chest',[0,1.22,0],'spine');bone('neck',[0,1.47,-.018],'chest');bone('head',[0,1.555,-.008],'neck');
const D={};for(const[s,n]of[[1,'L'],[-1,'R']]){const d=V(s*AS,-AC,0),S=V(s*SH[0],SH[1],SH[2]),el=S.clone().addScaledVector(d,UA),w=el.clone().addScaledVector(d,FA);
  bone('ua'+n,S.toArray(),'chest');bone('fa'+n,el.toArray(),'ua'+n);bone('ha'+n,w.toArray(),'fa'+n);D['ua'+n]=D['fa'+n]=d;
  const h=V(s*.086,.92,0),k=V(s*.099,.5,.012),a=V(s*.104,.088,-.018);bone('th'+n,h.toArray(),'hips');bone('sh'+n,k.toArray(),'th'+n);bone('ft'+n,a.toArray(),'sh'+n);
  D['th'+n]=k.clone().sub(h).normalize();D['sh'+n]=a.clone().sub(k).normalize()}
/* จุดยึด: ลำตัวใช้พิกัดโลกตอน bind, แขนขาใช้แกน -y ตามกระดูก */
const mount={};for(const n of['hips','spine','chest','head']){const g=new THREE.Group();g.position.copy(B[n].bind).negate();B[n].add(g);mount[n]=g}
for(const n of['L','R']){for(const b of['fa','ha','th','sh','ft']){const g=new THREE.Group();if(b!='ft')g.quaternion.setFromUnitVectors(V(0,-1,0),b[1]=='h'?D[b+n]:D['fa'+n]);B[b+n].add(g);mount[b+n]=g}}
root.updateMatrixWorld(true);

const bodyG=nets(bodyF,[.58,-.02,1.56,-.13,.15],.0105);

{const p=bodyG.attributes.position,I=[],W=[];const sw=(x,c,w)=>ss(x,c-w,c+w);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),S=x>=0?'L':'R';bodyF(x,y,z);
  let a=ss(dT-dA,-.028,.034),l=(1-a)*ss(dT-dL,-.03,.05),t=1-a-l;const w=[];
  const h1=1-sw(y,1.02,.07),h2=sw(y,1.19,.07),h3=sw(y,1.47,.03);w.push(['hips',t*h1],['spine',t*(1-h1)*(1-h2)],['chest',t*h2*(1-h3)],['neck',t*h3]);
  const u1=sw(au,UA,.04),u2=sw(au,UA+FA,.02);w.push(['ua'+S,a*(1-u1)],['fa'+S,a*u1*(1-u2)],['ha'+S,a*u2]);
  const l1=1-sw(y,.5,.045),l2=1-sw(y,.1,.03);w.push(['th'+S,l*(1-l1)],['sh'+S,l*l1*(1-l2)],['ft'+S,l*l2]);
  w.sort((a,b)=>b[1]-a[1]);let s=w[0][1]+w[1][1]+w[2][1]+w[3][1];for(let k=0;k<4;k++){I.push(B[w[k][0]].i);W.push(w[k][1]/s)}}
 bodyG.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));bodyG.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4))}
/* ลายบอดี้สูทคำนวณในเชดเดอร์จากพิกัด bind */
const suitM=patch(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.4,metalness:.18}),{rim:.55,head:`
float ln(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}vec3 suitE;`,body:`
{vec3 q=vB;float X=abs(q.x),u=(X-.158)*${AS.toFixed(4)}-(q.y-1.408)*${AC.toFixed(4)};bool arm=u>.040&&X>.165;bool leg=q.y<.9&&!arm;
float g=0.,e=0.,k=0.;
float skin=0.;
if(arm){skin=step(.056,u)*step(u,.232);k=ln(u-.056,.003)+ln(u-.232,.003)+ln(u-.465,.0025);g=step(.232,u)*step(0.,q.z+.004);e=(ln(u-.240,.0022)+ln(u-.048,.002));} // แขนกุด: โชว์ต้นแขนถึงเหนือศอก
else if(leg){float s=X-.098+.02*sin((q.y-.5)*7.);g=smoothstep(.0,.002,s-.012);k=ln(s-.012,.0025)+ln(q.y-.62-.06*q.z,.0028)+ln(q.y-.40+.15*q.z,.0028);e=ln(q.y-.61-.06*q.z,.0022)*step(.02,s);
 if(q.y<.10){g=0.;}k+=ln(q.y-.10,.003);}
else{float c=.040+(q.y-1.05)*.17;float s=X-c;g=smoothstep(0.,.002,s)*step(q.y,1.40);k=ln(s,.0025)*step(q.y,1.42)*step(1.02,q.y)+ln(q.y-1.42+X*.35,.0028);
 e=ln(q.y-1.485-q.z*.25,.0022)+ln(s-.006,.0018)*step(q.y,1.40)*step(1.05,q.y);}
vec3 base=mix(vec3(.0123,.0176,.0437),vec3(.024,.034,.082),g);diffuseColor.rgb=mix(mix(base,vec3(.002),clamp(k,0.,1.)),vec3(1.15,.66,.45),skin*(1.-clamp(k,0.,1.)));suitE=uG*clamp(e,0.,1.)*.45+skin*vec3(.20,.095,.055);}`});
{const f=suitM.onBeforeCompile;suitM.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=suitE;')}}
const skel=new THREE.Skeleton(BL);
const body=new THREE.SkinnedMesh(bodyG,suitM);body.castShadow=body.receiveShadow=true;body.frustumCulled=false;root.add(body);body.bind(skel);
/* ผิวหกเหลี่ยมคลุมร่าง */
const hexM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uG:U.glow,uH:U.hex,uT:U.time},
 vertexShader:`#include <common>
#include <skinning_pars_vertex>
varying vec3 b,n;void main(){b=position;n=normal;
#include <skinbase_vertex>
vec3 transformed=position+normal*.007;
#include <skinning_vertex>
gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}`,
 fragmentShader:`varying vec3 b,n;uniform vec3 uG;uniform float uH,uT;
float hx(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
void main(){vec3 a=abs(n);vec2 p=(a.z>a.x?b.xy:b.zy)*26.;vec2 r=vec2(1.,1.7320508),h=r*.5,A=mod(p,r)-h,B=mod(p-h,r)-h;vec2 g=dot(A,A)<dot(B,B)?A:B;float e=smoothstep(.40,.485,hx(g));vec2 id=p-g;
float s=uH*2.3-distance(b,vec3(-.47,1.02,0.))*1.05;float rn=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5);
float on=smoothstep(0.,.12,s-rn*.2)*(1.-smoothstep(.55,1.15,s+rn*.25));float front=exp(-pow((s-.06)*9.,2.));
float v=on*(e*.75+.05+.16*step(.8,rn))+front*.9;if(v<.01)discard;gl_FragColor=vec4(uG*v*.75,v);}`});
const hex=new THREE.SkinnedMesh(bodyG,hexM);hex.frustumCulled=false;hex.visible=false;root.add(hex);hex.bind(skel);

export {nets,headF,mount,HC,HR,capF,D,B,suitM,root,hex};

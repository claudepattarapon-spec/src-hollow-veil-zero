// วงแหวน Echo, ละออง, ประกายไฟ, คลื่นกระแทก
import {THREE,PI,U,rnd,rig} from './shared.js';
import {mount} from './body.js';
import {addM} from './armor.js';
import {torus,xf,fin,merge} from './geometry.js';
import {V} from '../core.js';

const halo=new THREE.Group();halo.position.set(0,1.36,-.40);mount.chest.add(halo);const haloM=addM(),hr=[];
for(const[r,n,l]of[[.44,24,.02],[.60,8,.12],[.70,60,.012]]){const g=[torus(r,.0022,5,110)];for(let k=0;k<n;k++){const a=k/n*2*PI;g.push(n==8?xf(fin([[0,-.006,.006,.004],[.05,-.012,.012,.006],[l,-.001,.001,.001]],{n:6}),[Math.cos(a)*(r+.01),Math.sin(a)*(r+.01),0],[0,0,a]):xf(new THREE.BoxGeometry(l,.0045,.002),[Math.cos(a)*(r+l*.8),Math.sin(a)*(r+l*.8),0],[0,0,a]))}
 const m=new THREE.Mesh(merge(g),haloM);halo.add(m);hr.push(m)}
/* ละอองเกราะ · ประกายไฟ · คลื่นกระแทก */
const pM=(vs,sz,uni={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:U.time,uG:U.glow,uPx:{value:1},...uni},vertexShader:`attribute vec4 s;uniform float uT,uPx;varying float a;${vs}`,fragmentShader:'uniform vec3 uG;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uG*a*pow(max(0.,1.-d*2.),2.2),1.);}'});
const pts=(n,m,f)=>{const g=new THREE.BufferGeometry(),p=[],s=[];for(let i=0;i<n;i++){const q=f(i);p.push(q[0],q[1],q[2]);s.push(rnd(),rnd(),rnd(),rnd())}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('s',new THREE.Float32BufferAttribute(s,4));const o=new THREE.Points(g,m);o.frustumCulled=false;rig.add(o);return o};
const flowU={uK:{value:0},uC:{value:V()}},NF=2200,flow=pts(NF,pM('uniform float uK;uniform vec3 uC;void main(){float t=clamp(uK*1.9-s.x*.9,0.,1.);float e=t*t*(3.-2.*t);vec3 p=mix(position,uC,e);float w=sin(e*3.14159);float an=s.y*6.283+uT*3.+e*5.;p+=vec3(cos(an),sin(an*1.3)+.35,sin(an))*w*(.08+.26*s.z);a=smoothstep(0.,.06,t)*(1.-smoothstep(.93,1.,t))*(.5+s.w);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=uPx*(8.+13.*s.w)/-m.z;gl_Position=projectionMatrix*m;}',0,flowU),()=>[0,0,0]);flow.visible=false;
const NS=700,spk=pts(NS,pM('attribute float l;void main(){a=l*1.3;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=uPx*(5.+15.*s.x)*l/-m.z;gl_Position=projectionMatrix*m;}'),()=>[0,-9,0]);spk.geometry.setAttribute('l',new THREE.Float32BufferAttribute(new Float32Array(NS),1));const sv=Array.from({length:NS},()=>V());let si=0;
function sparks(p,n=16,v=1){const a=spk.geometry.attributes;for(let i=0;i<n;i++){si=(si+1)%NS;a.position.setXYZ(si,p.x,p.y,p.z);a.l.setX(si,1);sv[si].set(Math.random()-.5,Math.random()-.3,Math.random()-.5).normalize().multiplyScalar((.4+Math.random()*1.3)*v)}}
/* คลื่นกระแทก */
const waves=[0,1,2,3,4,5].map(i=>{const m=((g,mt,p,r)=>{const o=new THREE.Mesh(g,mt);o.position.set(...p);o.rotation.set(...r);o.frustumCulled=false;rig.add(o);return o})(new THREE.PlaneGeometry(9,9),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uG:U.glow,uK:{value:1}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform vec3 uG;uniform float uK;void main(){float r=length(p),R=uK*4.3;float a=exp(-pow((r-R)*(9.-5.*uK),2.))+.25*exp(-pow((r-R*.78)*7.,2.));a*=pow(max(0.,1.-uK),1.3)*(.75+.25*sin(atan(p.y,p.x)*36.));gl_FragColor=vec4(uG*a*1.3,1.);}'}),[0,.02+i*.004,0],[-PI/2,0,0]);m.k=1;m.v=1;m.visible=false;return m});
/* p = ตำแหน่งใน rig, s = ขนาด, q = มุมหมุน */
const boom=(v=1.1,p=null,s=1,q=[-PI/2,0,0])=>{const w=waves.find(w=>w.k>=1)||waves[0];w.k=0;w.v=v;w.visible=true;p?w.position.copy(p):w.position.set(0,.02,0);w.scale.setScalar(s);w.rotation.set(...q)};

export {flow,NF,sparks,flowU,boom,halo,hr,haloM,waves,spk,NS,sv};

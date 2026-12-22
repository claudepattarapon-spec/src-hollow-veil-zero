// ค่ากลางของโมเดลนักบิน: rig, uniform, patch เชดเดอร์
import {T} from '../three.js';
import {V} from '../core.js';

const THREE=T,PI=Math.PI,SC=2.8;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};
const damp=(a,b,r,dt)=>lerp(a,b,1-Math.exp(-r*dt));
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd();
function mergeGeometries(list){const P=[],N=[],I=[];let o=0;
  for(const g of list){const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(const i of g.index.array)I.push(i+o);o+=p.length/3}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g}
/* rig > leanG (หมุนรอบสะโพก) > off > root */
const rig=new THREE.Group(),leanG=new THREE.Group(),off=new THREE.Group();leanG.position.y=.95;off.position.y=-.95;rig.add(leanG);leanG.add(off);

/* สีเรืองแสงร่วมทั้งฉาก + uniform สลายเกราะ */
const U={time:{value:0},glow:{value:new THREE.Color()},rim:{value:new THREE.Color()},C:{value:V()},R:{value:99},hex:{value:-1},wind:{value:1},od:{value:0}};
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function patch(m,{rim=0,dis=false,warm=0,head='',body='',vhead='',vbody=''}={}){
  m.onBeforeCompile=s=>{
    s.uniforms.uT=U.time;s.uniforms.uG=U.glow;s.uniforms.uRim=U.rim;s.uniforms.uC=U.C;s.uniforms.uR=U.R;s.uniforms.uW=U.wind;s.uniforms.uS={value:SC};
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uT,uW;varying vec3 vWP,vB;${vhead}`).replace('#include <begin_vertex>',`#include <begin_vertex>
vB=position;${vbody}`).replace('#include <project_vertex>',`#include <project_vertex>
vWP=(modelMatrix*vec4(transformed,1.)).xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uG,uRim,uC;uniform float uR,uT,uS;varying vec3 vWP,vB;${NOISE}${head}`).replace('#include <map_fragment>',`#include <map_fragment>
${body}`).replace('#include <dithering_fragment>',`#include <dithering_fragment>
${warm?`float lw=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,lw*vec3(1.56,1.03,.80),${warm.toFixed(2)}*smoothstep(-.02,.06,diffuseColor.r-diffuseColor.b));`:''}
${rim?`float fr=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);fr+=smoothstep(.62,.80,1.-abs(dot(normal,normalize(vViewPosition))))*.55*smoothstep(-.2,.6,normal.y+normal.x*.5);gl_FragColor.rgb+=uRim*fr*${rim.toFixed(2)};`:''}
${dis?`if(uR<50.){float dd=distance(vWP,uC)/uS+n3(vB*38.)*.3;if(dd>uR)discard;gl_FragColor.rgb+=uG*smoothstep(uR-.14,uR,dd)*2.;}`:''}`)};
  m.customProgramCacheKey=()=>m.type+rim+dis+warm+body+vbody;return m}

export {THREE,mergeGeometries,clamp,PI,off,ss,patch,U,lerp,rr,NOISE,rnd,rig,damp,leanG,SC};

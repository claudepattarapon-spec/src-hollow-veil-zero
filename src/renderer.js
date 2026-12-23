// renderer, ฉาก, กล้อง, แสง, วัสดุกลาง
import {T} from './three.js';
import {$} from './core.js';
import {q} from './gfx.js';

/* flat shading ของ three ใช้ normalize(cross(dFdx,dFdy)) ซึ่งเป็น NaN เมื่อสามเหลี่ยมบางจนผลคูณเป็นศูนย์ จึงสำรองด้วยทิศมองกล้อง */
T.ShaderChunk.normal_fragment_begin=T.ShaderChunk.normal_fragment_begin.replace('vec3 normal = normalize( cross( fdx, fdy ) );',
  'vec3 normal = cross( fdx, fdy ); float nM = max( max( abs( normal.x ), abs( normal.y ) ), abs( normal.z ) ); normal = nM > 1e-18 ? normalize( normal / nM ) : normalize( vViewPosition );');

/* ===== ฉาก ===== */
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
let pr=Math.min(devicePixelRatio||1,q().pr);
renderer.setPixelRatio(pr);$('stage').appendChild(renderer.domElement);
const scene=new T.Scene(),HOR=0x7f9db0;
scene.fog=new T.FogExp2(HOR,.0022);
const cam=new T.PerspectiveCamera(62,1,.3,2600);
scene.add(new T.HemisphereLight(0xc4dcea,0x23404e,.42));
const sun=new T.DirectionalLight(0xffe6c4,2.15);sun.position.set(-60,58,-90);scene.add(sun);
const fill=new T.DirectionalLight(0x9cc8e6,.22);fill.position.set(50,30,80);scene.add(fill);

const raw=h=>new T.Color().setHex(h,T.LinearSRGBColorSpace);
const uT={value:0};
const LIN=`vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
`;
const NOISE=LIN+`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
// ท้องฟ้า
// วัสดุ
const mat=(c,r=.55,m=.15,e=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e?c:0,emissiveIntensity:e,flatShading:true});
const glow=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
const hdr=(c,k,o={})=>{const m=new T.MeshBasicMaterial({color:c,...o});m.color.multiplyScalar(k);return m}; // สีสว่างเกิน 1 = เรืองใน Bloom
export const setPr=v=>{pr=v};

export {sun,raw,HOR,LIN,scene,uT,NOISE,mat,hdr,renderer,cam,glow,pr};

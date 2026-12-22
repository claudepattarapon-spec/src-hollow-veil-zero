// บาเรียหกเหลี่ยม
import {T} from './three.js';
import {scene} from './renderer.js';
import {_c,_d} from './core.js';
import {P} from './state.js';

/* ===== บาเรียหกเหลี่ยม ===== */
const hexHits=Array.from({length:4},()=>new T.Vector4(0,0,1,9)),hexC={value:new T.Color()};let hi=0;
const shell=new T.Mesh(new T.SphereGeometry(1,40,28),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{hit:{value:hexHits},col:hexC},
  vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`precision highp float;varying vec3 d;uniform vec4 hit[4];uniform vec3 col;
  vec4 hx(vec2 p){vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,.8660254))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-vec2(.5,.8660254)-c.zw*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy):vec4(h.zw,c.zw+17.3);}
  void main(){vec3 n=normalize(d);float I=0.;
   for(int i=0;i<4;i++){float t=hit[i].w;if(t>=1.)continue;vec3 h=hit[i].xyz;
    float a=acos(clamp(dot(n,h),-1.,1.));vec3 u=normalize(cross(h,abs(h.y)<.9?vec3(0,1,0):vec3(1,0,0))),w=cross(h,u);
    vec2 q=vec2(dot(n,u),dot(n,w));vec4 x=hx(q/max(length(q),1e-4)*a*5.);vec2 b=abs(x.xy);
    float e=max(dot(b,vec2(.5,.8660254)),b.x),ln=smoothstep(.40,.47,e),rn=fract(sin(dot(x.zw,vec2(12.98,78.23)))*43758.5);
    float ring=exp(-pow((a-t*2.4)*3.2,2.))*(1.-t),core=exp(-a*a*3.2)*pow(1.-t,2.)*1.8;
    I+=(ln*1.5+.16+rn*.3)*(ring+core);}
   gl_FragColor=vec4(col*I*1.7,1.);}`}));
shell.scale.set(3.9,4.7,3.9);shell.visible=false;scene.add(shell);
function hexHit(p){const h=hexHits[hi++%4];_c.copy(p).sub(_d.copy(P.pos).setY(P.pos.y+3.3));if(_c.lengthSq()<.01)_c.set(0,0,1);_c.normalize();h.set(_c.x,_c.y,_c.z,0);hexC.value.setHex(P.sh<20?0xff4a28:0x59ccff)}
function stepHex(dt){let on=false;for(const h of hexHits)if(h.w<1){h.w+=dt/.75;on=true}shell.visible=on;shell.position.copy(P.pos);shell.position.y+=3.3}

export {hexHit,stepHex};

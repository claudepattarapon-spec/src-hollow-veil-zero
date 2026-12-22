// เครื่องมืองานภาพ: รวม mesh นิ่งตามวัสดุ, InstancedMesh, ซุ้มโค้งแหลม, เชดเดอร์โฮโลแกรม (ไม่เกี่ยวกับการชน)
import {T} from './three.js';
import {scene,uT} from './renderer.js';

/* ===== รวม mesh นิ่งที่ใช้วัสดุเดียวกันเป็นก้อนเดียว ลด draw call ===== */
const batch=new Map();
const later=m=>{if(!batch.has(m.material))batch.set(m.material,[]);batch.get(m.material).push(m);return m};
function merge(list){
  const parts=list.map(o=>{o.updateMatrix();return(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix)});
  const n=parts.reduce((s,g)=>s+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3);let k=0;
  for(const g of parts){P.set(g.attributes.position.array,k);N.set(g.attributes.normal.array,k);k+=g.attributes.position.count*3}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));return g;
}
const lit=m=>!!m.isMeshStandardMaterial;
const mark=(o,on)=>{o.userData.world=true;o.castShadow=o.receiveShadow=on;return o};
function flush(){for(const[m,l]of batch)scene.add(mark(new T.Mesh(merge(l),m),lit(m)));batch.clear()}

/* ===== InstancedMesh จากรายการเมทริกซ์ ===== */
const o=new T.Object3D();o.rotation.order='YXZ';
const mx=(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();return o.matrix.clone()};
function inst(geo,m,list,colors){
  const im=new T.InstancedMesh(geo,m,list.length);list.forEach((q,i)=>{im.setMatrixAt(i,q);if(colors)im.setColorAt(i,colors[i])});
  im.computeBoundingSphere();scene.add(mark(im,lit(m)));return im;
}
/* คานจากจุด a ไป b (กล่องหน่วย แกน y ตามคาน ด้านหน้าหัน out) */
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3();
function beam(a,b,w,d,out=[0,0,1]){
  Y.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=Y.length();Y.divideScalar(l);Z.set(...out).addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);
  return new T.Matrix4().makeBasis(X.multiplyScalar(w),Y.multiplyScalar(l),Z.multiplyScalar(d)).setPosition((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
}
const BOX=new T.BoxGeometry(1,1,1);

/* ===== ซุ้มโค้งแหลมแบบกอธิค: w=ครึ่งกว้าง h=ความสูงส่วนตรง (ยอดสูงเพิ่ม 1.73w) ===== */
const arch=(w,h,n=6)=>{const p=[[-w,0],[-w,h]];
  for(let i=1;i<=n;i++){const a=Math.PI-i/n*Math.PI/3;p.push([w+2*w*Math.cos(a),h+2*w*Math.sin(a)])}
  for(let i=n-1;i>=0;i--){const a=i/n*Math.PI/3;p.push([-w+2*w*Math.cos(a),h+2*w*Math.sin(a)])}
  p.push([w,0]);return p.map(q=>new T.Vector2(q[0],q[1]))};
const archFrame=(w,h,t,d)=>{const g=new T.ExtrudeGeometry(new T.Shape([...arch(w,h),...arch(w-t,h).reverse()]),{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
const archPane=(w,h)=>new T.ShapeGeometry(new T.Shape(arch(w,h)));

/* ===== เชดเดอร์แสงแบบบวก ใช้ได้ทั้ง Mesh และ InstancedMesh ===== */
const VS=`varying vec2 u;varying vec3 lp;varying float far;void main(){u=uv;lp=position;vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
vec4 m=modelViewMatrix*p;far=exp(-dot(m.xyz,m.xyz)*1.3e-6);gl_Position=projectionMatrix*m;}`;
const light=(body,uniforms={},opt={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:uT,...uniforms},vertexShader:VS,
  fragmentShader:`precision highp float;varying vec2 u;varying vec3 lp;varying float far;uniform float t;${Object.keys(uniforms).map(k=>uniforms[k].glsl).join('')}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec3 c=vec3(0.);float a=1.;${body} gl_FragColor=vec4(c*far,a);}`,...opt});

export {later,flush,inst,mx,beam,BOX,arch,archFrame,archPane,light,mark};

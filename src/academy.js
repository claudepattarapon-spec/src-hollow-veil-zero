// เกาะสถาบันลอยฟ้า: พื้นเกาะ หอคอย ตึก ต้นไม้ สะพาน ซุ้มโค้ง โรงเก็บหุ่น รันเวย์
import {T} from './three.js';
import {scene,mat,hdr,uT} from './renderer.js';
import {addBox,addCyl} from './collision.js';
import {ISLAND} from './layout.js';

let seed=20261;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const M={grass:mat(0x4f6e4c,.95,0),rock:mat(0x6b6256,.95,0),stone:mat(0x8b949e,.8,.05),white:mat(0xaab4c0,.55,.15),gold:mat(0xd2a84e,.35,.7),
  dark:mat(0x2b3946,.7,.2),glass:hdr(0x8fd8ff,1.6),lamp:hdr(0xffd08a,2.2)};
const add=(geo,m,x,y,z,ry=0,p=scene)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o};
const box=(x,y,z,w,h,d,m,solid=true)=>{add(new T.BoxGeometry(w,h,d),m,x,y+h/2,z);if(solid)addBox(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2)};
const cyl=(x,y,z,r0,r1,h,m,seg=10,solid=true)=>{add(new T.CylinderGeometry(r1,r0,h,seg),m,x,y+h/2,z);if(solid)addCyl(x,z,Math.max(r0,r1),y,y+h)};
const R=ISLAND.r;
/* ฐานเกาะ: ผิวหญ้า หน้าผา และหินใต้เกาะ */
add(new T.CylinderGeometry(R,R-4,4,64),M.grass,0,-2,0);
add(new T.CylinderGeometry(R-4,R*.62,24,24,1,true),M.rock,0,-16,0);
{const m=add(new T.ConeGeometry(R*.62,48,18),M.rock,0,-52,0);m.rotation.x=Math.PI}
addCyl(0,0,R,-14,0);addCyl(0,0,R*.6,-30,-14);
/* ลานหน้าหอคอย + ทางเดิน */
add(new T.CircleGeometry(36,48),M.stone,0,.04,-14).rotation.x=-Math.PI/2;
add(new T.TorusGeometry(24,.35,6,64),M.gold,0,.1,-14).rotation.x=Math.PI/2;
for(const[x,z,w,d]of[[30,-35,34,12],[0,-66,12,70],[-52,-14,46,10],[0,78,12,50]]){const p=add(new T.PlaneGeometry(w,d),M.stone,x,.03,z);p.rotation.x=-Math.PI/2}
/* หอคอยสถาบัน: ขาวตัดทอง */
{const x=0,z=34;
  cyl(x,0,z,15,14,5,M.white,8);cyl(x,5,z,11,8.5,34,M.white,8);cyl(x,39,z,11,11,2.5,M.gold,8);cyl(x,41.5,z,7.5,5.5,30,M.white,8);
  cyl(x,71.5,z,8,8,1.8,M.gold,8);cyl(x,73.3,z,4.5,3,18,M.white,8);
  add(new T.ConeGeometry(3.4,24,8),M.gold,x,103,z);addCyl(x,z,3,91,103);
  for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,sx=Math.sin(a),sz=Math.cos(a);
    add(new T.BoxGeometry(.7,30,.5),M.glass,x+sx*9.3,22,z+sz*9.3,a);
    add(new T.BoxGeometry(1,44,3.4),M.gold,x+sx*11.8,20,z+sz*11.8,a);
    add(new T.ConeGeometry(1.3,9,4),M.gold,x+sx*11.8,46,z+sz*11.8,a)}
  for(const[y,r]of[[58,12],[86,7]])add(new T.TorusGeometry(r,.3,6,48),M.glass,x,y,z).rotation.x=Math.PI/2}
/* เนินต่างระดับ + บันได (ขั้นละ 1.2 เดินขึ้นได้) */
const TERR=[[-74,44,24,6],[72,48,24,4.8],[-62,-66,20,3.6]];
for(const[x,z,r,h]of TERR){cyl(x,0,z,r,r,h,M.stone,20);add(new T.CircleGeometry(r-1.5,20),M.grass,x,h+.04,z).rotation.x=-Math.PI/2;
  const l=Math.hypot(x,z),ux=-x/l,uz=-z/l,n=Math.round(h/1.2);
  for(let i=1;i<n;i++){const d=r+(n-i)*2.2-.6;cyl(x+ux*d,0,z+uz*d,3.4,3.4,i*1.2,M.stone,8)}}
/* ตึกเรียน / หอพัก (InstancedMesh + หน้าต่างเรืองแสง) */
const winMat=c=>{const m=mat(c,.6,.1);m.onBeforeCompile=s=>{s.uniforms.uT=uT;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 q=modelMatrix*instanceMatrix*vec4(transformed,1.);wP=q.xyz;wN=normalize(mat3(modelMatrix*instanceMatrix)*objectNormal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;uniform float uT;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  if(abs(wN.y)<.5){vec2 g=vec2(abs(wN.x)>abs(wN.z)?wP.z:wP.x,wP.y)/vec2(2.6,3.2),f=fract(g),id=floor(g);
   float w=step(.22,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.74),n=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5);
   totalEmissiveRadiance+=w*mix(vec3(.02,.05,.09),n>.86?vec3(1.6,1.1,.55):vec3(.35,.8,1.15),step(.58,n));}`)};
  m.customProgramCacheKey=()=>'win';return m};
const bld=[];
{const free=(x,z,w)=>Math.hypot(x,z)<R-10-w&&!(Math.hypot(x,z+14)<42+w)&&!(Math.hypot(x,z-34)<24+w)&&!(x>30-w&&z>-58-w&&z<-12+w)
    &&!(Math.abs(x)<9+w)&&!(Math.abs(x)<58&&z>46-w&&z<92+w)&&!(x<-25&&Math.abs(z+14)<8+w)&&!TERR.some(t=>Math.hypot(x-t[0],z-t[1])<t[2]+w+8)&&!bld.some(b=>Math.abs(x-b.x)<w+b.w/2+4&&Math.abs(z-b.z)<w+b.d/2+4);
  for(const[tx,tz,tr,th]of TERR)for(const[dx,dz]of[[-7,6],[8,-5]])bld.push({x:tx+dx,z:tz+dz,y:th,w:rr(8,11),d:rr(8,11),h:rr(9,20)});
  for(let i=0;i<900&&bld.length<36;i++){const a=rr(0,6.283),r=rr(45,R-16),x=Math.sin(a)*r,z=Math.cos(a)*r,w=rr(9,16),d=rr(9,14);
    if(free(x,z,Math.max(w,d)/2))bld.push({x,z,y:0,w,d,h:rr(8,28)})}
  const g=new T.BoxGeometry(1,1,1),body=new T.InstancedMesh(g,winMat(0xa3adb9),bld.length),roof=new T.InstancedMesh(g,M.dark,bld.length),trim=new T.InstancedMesh(g,M.gold,bld.length),o=new T.Object3D();
  bld.forEach((b,i)=>{const put=(m,y,w,h,d)=>{o.position.set(b.x,y,b.z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
    put(body,b.y+b.h/2,b.w,b.h,b.d);put(trim,b.y+b.h+.25,b.w+.5,.5,b.d+.5);put(roof,b.y+b.h+.75,b.w-1.2,.5,b.d-1.2);
    addBox(b.x-b.w/2,b.x+b.w/2,b.y,b.y+b.h+1,b.z-b.d/2,b.z+b.d/2)});
  for(const m of[body,roof,trim])m.computeBoundingSphere();
  scene.add(body,roof,trim)}
const buildings=bld.length;
/* โดมหอประชุมทรงเปลือกคู่ */
for(const s of[-1,1]){const x=-44+s*11,z=78;cyl(x,0,z,10,10,6,M.white,16);
  const d=add(new T.SphereGeometry(11,20,8,0,6.283,0,Math.PI/2),M.white,x,6,z);d.scale.set(1,.55,1.25);
  add(new T.TorusGeometry(11,.35,6,32,Math.PI),M.gold,x,6,z,Math.PI/2).scale.set(1.25,.58,1);addCyl(x,z,9,6,11)}
/* ต้นไม้ */
{const n=170,tr=new T.InstancedMesh(new T.CylinderGeometry(.3,.45,2.4,5),mat(0x5a4332,.95,0),n),lf=new T.InstancedMesh(new T.IcosahedronGeometry(2.1,0),mat(0x3f6a45,.95,0),n),o=new T.Object3D();let k=0;
  const put=(x,y,z,s)=>{o.position.set(x,y+1.2*s,z);o.scale.setScalar(s);o.updateMatrix();tr.setMatrixAt(k,o.matrix);o.position.y=y+3.4*s;o.scale.set(s,s*1.25,s);o.rotation.y=k;o.updateMatrix();lf.setMatrixAt(k++,o.matrix)};
  for(let i=0;i<3000&&k<n;i++){const a=rr(0,6.283),r=rr(38,R-4),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(!(x>28&&z>-60&&z<-10)&&Math.abs(x)>9&&Math.hypot(x,z+14)>40&&!(x<-25&&Math.abs(z+14)<8)&&Math.hypot(x,z-34)>22&&!(Math.abs(x+44)<26&&Math.abs(z-78)<18)&&!TERR.some(t=>Math.hypot(x-t[0],z-t[1])<t[2]+14)&&!bld.some(b=>Math.abs(x-b.x)<b.w/2+2.5&&Math.abs(z-b.z)<b.d/2+2.5))put(x,0,z,rr(.8,1.35))}
  tr.count=lf.count=k;for(const m of[tr,lf])m.computeBoundingSphere();scene.add(tr,lf)}
/* สะพานลอยฟ้า: เชื่อมเนินสองฝั่งเหนือหอคอยด้านหลัง บินลอดได้ */
{const y=19,z=58;
  box(-1,y,z,110,1.6,7,M.white);for(const s of[-1,1])box(-1,y+1.6,z+s*3.3,110,.6,.4,M.gold,false);
  for(const x of[-55,53])box(x,0,z,4,y,6,M.white);
  const a=add(new T.TorusGeometry(30,1.1,8,48,Math.PI),M.gold,-1,0,z);a.scale.y=.6}
/* ซุ้มประตูโค้งทางเข้าลาน */
for(const[x,z,ry,r]of[[0,-78,0,16],[-74,-14,Math.PI/2,13],[148,-35,Math.PI/2,19]]){
  const y=x>ISLAND.r?.4:0;add(new T.TorusGeometry(r,1.5,8,40,Math.PI),M.white,x,y,z,ry);add(new T.TorusGeometry(r-1.8,.3,6,40,Math.PI),M.glass,x,y,z,ry);
  for(const s of[-1,1])addCyl(x+Math.cos(ry)*r*s,z-Math.sin(ry)*r*s,1.6,-2,y+4)}
/* โรงเก็บหุ่น (เปิดด้าน +x ออกรันเวย์) */
box(47,0,-35,2,14,30,M.dark);box(59,0,-49,22,14,2,M.white);box(59,0,-21,22,14,2,M.white);box(59,14,-35,26,1.6,32,M.white);
for(const z of[-49,-21])box(70.2,0,z,.6,15.6,2.4,M.gold,false);
for(const z of[-44,-35,-26])box(59,13.7,z,20,.25,1,M.glass,false);
for(const z of[-45,-25])for(const x of[52,62])box(x,0,z,3,1.2,3,M.gold);
/* รันเวย์ปล่อยตัว + ไฟวิ่ง */
box(124,-2,-35,108,2.4,16,M.dark);box(124,.4,-35,108,.04,.6,M.white,false);
const runN=34,run=new T.InstancedMesh(new T.BoxGeometry(1.6,.3,.7),new T.MeshBasicMaterial(),runN),rc=new T.Color();
{const o=new T.Object3D();for(let i=0;i<runN;i++){o.position.set(72+(i>>1)*6.6,.55,-35+(i&1?7:-7));o.updateMatrix();run.setMatrixAt(i,o.matrix);run.setColorAt(i,rc.setRGB(1,1,1))}
  run.computeBoundingSphere();scene.add(run)}
function stepAcademy(t){for(let i=0;i<runN;i++){const k=.2+Math.max(0,Math.sin(t*6-(i>>1)*.7))**8*3;run.setColorAt(i,rc.setRGB(k,k*.62,k*.25))}run.instanceColor.needsUpdate=true}

export {stepAcademy,buildings};

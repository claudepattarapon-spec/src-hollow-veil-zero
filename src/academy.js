// เกาะสถาบันลอยฟ้า: พื้นเกาะ หอคอย ตึก ต้นไม้ สะพาน ซุ้มโค้ง โรงเก็บหุ่น รันเวย์
import {T} from './three.js';
import {scene,mat,hdr,uT} from './renderer.js';
import {addBox,addCyl} from './collision.js';
import {ISLAND,DORM,FOUNTAIN,TRAIN,RUNWAY} from './layout.js';
import {later,flush,inst,mx,beam,BOX,archFrame,archPane,light,mark} from './decor.js';

let seed=20261;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const M={grass:mat(0x4d7a4a,.95,0),rock:mat(0x6b6256,.95,0),stone:mat(0x8b949e,.8,.05),white:mat(0xaab4c0,.55,.15),gold:mat(0xd2a84e,.35,.7),
  dark:mat(0x2b3946,.7,.2),glass:hdr(0x4fc2ff,1.45),lamp:hdr(0xffb860,1.6),
  // กระจกซุ้ม: ไล่เฉดฟ้า มีลายตะกั่วทแยงและแสงวิ่งขึ้นช้าๆ
  pane:light(`vec2 q=vec2(lp.x+lp.z,lp.y),g=abs(fract(vec2(q.x+q.y*.5,q.x-q.y*.5)*.8)-.5);float ln=smoothstep(.40,.47,max(g.x,g.y)),v=h1(floor(vec2(q.x+q.y*.5,q.x-q.y*.5)*.8+.5));
    c=mix(vec3(.05,.24,.46),vec3(.22,.72,1.05),.25+.5*v+.25*sin(q.y*.35-t*.8));c=mix(c,v>.86?vec3(1.3,.85,.35):c,.8);c=mix(c,vec3(.02,.05,.09),ln);`,{},{blending:T.NormalBlending,transparent:false,depthWrite:true}),white2:mat(0xc3ccd6,.5,.15)};
const add=(geo,m,x,y,z,ry=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;return later(o)};
const box=(x,y,z,w,h,d,m,solid=true)=>{add(new T.BoxGeometry(w,h,d),m,x,y+h/2,z);if(solid)addBox(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2)};
const cyl=(x,y,z,r0,r1,h,m,seg=10,solid=true)=>{add(new T.CylinderGeometry(r1,r0,h,seg),m,x,y+h/2,z);if(solid)addCyl(x,z,Math.max(r0,r1),y,y+h)};
const R=ISLAND.r;
/* ฐานเกาะ: ผิวหญ้า หน้าผา และหินใต้เกาะ */
add(new T.CylinderGeometry(R,R-4,4,64),M.grass,0,-2,0);
// หินใต้เกาะ: บิดจุดยอดตามตำแหน่ง (จุดซ้ำที่ตะเข็บได้ค่าเดียวกัน) ให้เป็นผาขรุขระ
const crag=(g,k)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.hypot(x,z);if(l<1)continue;
  const a=Math.atan2(x,z),n=Math.abs(Math.sin(a*5+y*.31)*Math.sin(a*11-y*.17)),q=1-k*n;p.setXYZ(i,x*q,y+(Math.sin(a*7)*k*14)*(Math.abs(y)<11?1:0),z*q)}g.computeVertexNormals();return g};
add(crag(new T.CylinderGeometry(R-4,R*.62,24,56,3,true),.13),M.rock,0,-16,0);
{const m=add(crag(new T.ConeGeometry(R*.62,90,48,7),.28),M.rock,0,-73,0);m.rotation.x=Math.PI}
add(new T.TorusGeometry(R-.6,.18,5,128),M.glass,0,.12,0).rotation.x=Math.PI/2;
addCyl(0,0,R,-14,0);addCyl(0,0,R*.6,-30,-14);addCyl(0,0,R*.5,-46,-30);
/* ลานหน้าหอคอย + ทางเดิน */
{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),K=1024/72;g.fillStyle='#8d97a2';g.fillRect(0,0,1024,1024);g.translate(512,512);
  for(let r=0;r<12;r++)for(let i=0,n=12+r*8;i<n;i++){const v=(r*31+i*17)%13-6;g.fillStyle=`rgb(${146+v},${156+v},${168+v})`;g.beginPath();g.arc(0,0,(r+1)*3*K-1.5,i/n*6.283+.006,(i+1)/n*6.283-.006);g.arc(0,0,r*3*K+1.5,(i+1)/n*6.283-.006,i/n*6.283+.006,true);g.fill()}
  const ring=(r,w,s)=>{g.beginPath();g.arc(0,0,r*K,0,7);g.lineWidth=w*K;g.strokeStyle=s;g.stroke()};
  ring(33,.5,'#c79c45');ring(15,.35,'#c79c45');ring(14,.18,'#5fc4f0');ring(5,.3,'#c79c45');
  for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);g.fillStyle=i%2?'#5d6b79':'#c79c45';g.beginPath();g.moveTo(0,-(i%2?11:14)*K);g.lineTo(1.7*K,-5*K);g.lineTo(-1.7*K,-5*K);g.fill();g.restore()}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const m=new T.Mesh(new T.CircleGeometry(36,64),new T.MeshStandardMaterial({map:tx,roughness:.55,metalness:.15}));m.rotation.x=-Math.PI/2;m.position.set(0,.05,-14);scene.add(mark(m,true))}
add(new T.TorusGeometry(24,.3,6,72),M.gold,0,.1,-14).rotation.x=Math.PI/2;add(new T.TorusGeometry(35.6,.12,5,96),M.glass,0,.1,-14).rotation.x=Math.PI/2;
for(const[x,z,w,d]of[[34,-35,30,12],[0,-154,12,208],[-90,-14,116,12],[0,150,12,190],[150,-35,16,30],[60,-92,8,60]]){const p=add(new T.PlaneGeometry(w,d),M.stone,x,.03,z);p.rotation.x=-Math.PI/2}
/* ลานย่อย: หอพัก สวนน้ำพุ ลานฝึก */
for(const[x,z,r]of[[DORM.x,DORM.z,34],[FOUNTAIN.x,FOUNTAIN.z,21],[TRAIN.x,TRAIN.z,31]]){add(new T.CircleGeometry(r,56),M.stone,x,.045,z).rotation.x=-Math.PI/2;add(new T.TorusGeometry(r-.4,.12,5,80),M.glass,x,.1,z).rotation.x=Math.PI/2;add(new T.TorusGeometry(r*.72,.2,5,64),M.gold,x,.08,z).rotation.x=Math.PI/2}
{const{x,z}=FOUNTAIN;cyl(x,0,z,6.4,6.4,1.1,M.white,24);add(new T.CylinderGeometry(5.8,5.8,.1,24),M.glass,x,1.12,z);cyl(x,1.1,z,1.2,.8,3.4,M.white,10);add(new T.CylinderGeometry(3,1.1,.7,20),M.white,x,4.7,z);add(new T.TorusGeometry(3,.12,5,32),M.gold,x,5.05,z).rotation.x=Math.PI/2;
  const w=new T.Mesh(new T.CylinderGeometry(2.9,4.8,4,32,1,true),light(`float s=fract(u.x*40.)*.5+.5*sin(u.x*90.);c=vec3(.45,.8,1.)*pow(fract(u.y*1.5+t*1.1+s*.4),2.)*(.35+.4*s);`));w.position.set(x,3.1,z);scene.add(w);
  const j=new T.Mesh(new T.ConeGeometry(.9,5,16,1,true),light(`c=vec3(.6,.9,1.1)*(.25+.5*fract(u.y*2.-t*2.))*(1.-u.y);`));j.position.set(x,7.4,z);scene.add(j)}
{const{x,z}=TRAIN;for(let i=0;i<6;i++){const a=i*Math.PI/3+.5,X=x+Math.sin(a)*21,Z=z+Math.cos(a)*21;cyl(X,0,Z,.5,.4,4.4,M.dark,8);add(new T.TorusGeometry(1.3,.14,6,24),M.lamp,X,5.4,Z,a);add(new T.TorusGeometry(.6,.12,6,20),M.glass,X,5.4,Z,a)}}
/* หอคอยสถาบัน: ไฮเทค-กอธิค ขาวตัดทอง-ฟ้า · ตัวชนเป็นทรงกระบอกชุดเดิม รายละเอียดเป็นงานภาพล้วน */
const TW={x:0,z:34},spin=[];
{const {x,z}=TW,E=Math.PI/8,dir=a=>[Math.sin(a),Math.cos(a)];
  const tier=(y,r0,r1,h,m)=>{add(new T.CylinderGeometry(r1,r0,h,8),m,x,y+h/2,z,E);addCyl(x,z,Math.max(r0,r1),y,y+h)};
  tier(0,15,14,5,M.white);tier(5,11,8.5,34,M.white);tier(39,11,11,2.5,M.gold);tier(41.5,7.5,5.5,30,M.white);tier(71.5,8,8,1.8,M.gold);tier(73.3,4.5,3,18,M.white);
  add(new T.ConeGeometry(3.4,24,8),M.gold,x,103,z,E);addCyl(x,z,3,91,103);
  // เส้นขอบทอง + เส้นไฟฟ้าตามสันทั้งแปด
  const gold=[],neon=[];
  for(const[y0,y1,r0,r1,w]of[[5,39,11,8.5,.7],[41.5,71.5,7.5,5.5,.5],[73.3,91.3,4.5,3,.34]])for(let i=0;i<8;i++){const[sx,sz]=dir(E+i*Math.PI/4),at=(r,y,k)=>[x+sx*(r+k),y,z+sz*(r+k)];
    gold.push(beam(at(r0,y0,.05),at(r1,y1,.05),w,w,[sx,0,sz]));neon.push(beam(at(r0,y0+.5,w*.62),at(r1,y1-.5,w*.62),w*.26,.1,[sx,0,sz]))}
  // ซุ้มโค้งแหลมทุกด้าน: [y, ครึ่งกว้าง, สูงส่วนตรง, รัศมีล่าง/บนของช่วง, y ล่าง/บน, ความหนากรอบ]
  const C=Math.cos(E);
  const row=(y,w,h,r0,r1,y0,y1,t,d,fm=M.gold)=>{const f=[],p=[],lean=Math.atan((r0-r1)*C/(y1-y0));for(let i=0;i<8;i++){const a=i*Math.PI/4,[sx,sz]=dir(a),r=(r0+(r1-r0)*(y-y0)/(y1-y0))*C;
    f.push(mx(x+sx*(r+.1),y,z+sz*(r+.1),a,1,1,1,-lean));p.push(mx(x+sx*(r+.12),y,z+sz*(r+.12),a,1,1,1,-lean))}
    inst(archFrame(w,h,t,d),fm,f);inst(archPane(w-t,h),M.pane,p)};
  row(9,2.7,11.5,11,8.5,5,39,.45,.9);row(46,1.6,14,7.5,5.5,41.5,71.5,.28,.6);row(76,.85,8,4.5,3,73.3,91.3,.18,.4);
  // มงกุฎซุ้มโปร่งบนระเบียงทั้งสองชั้น
  for(const[y,r,w,h]of[[41.5,10.4,3.2,2.4],[73.3,7.6,2.3,1.6]]){const l=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,[sx,sz]=dir(a);l.push(mx(x+sx*r*C,y,z+sz*r*C,a))}inst(archFrame(w,h,.4,.5),M.white2,l)}
  // ค้ำยันลอย + ยอดแหลม
  const pier=[],cap=[],fly=[],tip=[];
  for(let i=0;i<8;i++){const a=E+i*Math.PI/4,[sx,sz]=dir(a),r=12.8;
    pier.push(mx(x+sx*r,15,z+sz*r,a,1.5,20,2.2));pier.push(mx(x+sx*r,7,z+sz*r,a,2,4,2.8));cap.push(mx(x+sx*r,25.4,z+sz*r,a,1.9,.8,2.6));cap.push(mx(x+sx*r,17,z+sz*r,a,1.7,.35,2.4));
    neon.push(beam([x+sx*(r+1.15),9.5,z+sz*(r+1.15)],[x+sx*(r+1.15),24.5,z+sz*(r+1.15)],.3,.1,[sx,0,sz]));
    tip.push(mx(x+sx*r,30.3,z+sz*r,a+E*2,1.1,9,1.1));tip.push(mx(x+sx*10.5,45.5,z+sz*10.5,a+E*2,.7,8,.7));tip.push(mx(x+sx*7.7,76,z+sz*7.7,a+E*2,.5,5.4,.5));
    fly.push(mx(x,0,z,a-Math.PI/2))}
  const s=new T.Shape();s.moveTo(13.4,24.8);s.lineTo(8.6,35.5);s.lineTo(8.6,31.5);s.quadraticCurveTo(11.4,28.6,12,22.5);s.lineTo(13.4,22.5);
  const fg=new T.ExtrudeGeometry(s,{depth:.8,bevelEnabled:false,curveSegments:6});fg.translate(0,0,-.4);
  inst(BOX,M.white2,pier);inst(BOX,M.gold,[...cap,...gold]);inst(fg,M.white2,fly);inst(new T.ConeGeometry(1,1,4),M.gold,tip);inst(BOX,M.glass,neon);
  // ซุ้มประตูใหญ่หันหาลาน + หน้าต่างกุหลาบ
  const pz=z-14.2;add(archFrame(3.9,6.2,.8,1.8),M.gold,x,0,pz);add(archFrame(3.1,6.2,.5,2.2),M.white2,x,0,pz);add(archPane(2.6,6.2),M.pane,x,0,pz-.3,Math.PI);
  {const f=[],p=[];for(let i=0;i<8;i++){const a=i*Math.PI/4;if(i===4)continue;const[sx,sz]=dir(a);for(const k of[-1,0,1]){const q=k*3.3,X=x+sx*13.6+sz*q,Z=z+sz*13.6-sx*q;f.push(mx(X,.2,Z,a));p.push(mx(X+sx*.05,.2,Z+sz*.05,a))}}
    inst(archFrame(1.3,1.8,.22,.9),M.gold,f);inst(archPane(1.1,1.8),M.lamp,p)}
  {const fr=[],sp=[],pn=[];for(let i=0;i<4;i++){const a=i*Math.PI/2,[sx,sz]=dir(a),r=8.75*C+.15,y=33.2;const c=[x+sx*r,y,z+sz*r];fr.push(mx(...c,a));pn.push(mx(...c,a));
    for(let k=0;k<4;k++)sp.push(mx(x+sx*(r+.1),y,z+sz*(r+.1),a,.16,3.9,.16,0,k*Math.PI/4))}
    inst(new T.TorusGeometry(2.1,.26,6,28),M.gold,fr);inst(new T.CircleGeometry(2,24),M.pane,pn);inst(BOX,M.gold,sp)}
  // วงแหวนพลังงานหมุนช้ารอบยอด + ผลึก + ลำแสง
  const band=light(`float s=u.x*56.,f=fract(s),n=h1(vec2(floor(s),3.));float edge=smoothstep(.12,0.,u.y)+smoothstep(.88,1.,u.y);
    float glyph=step(.12,f)*step(f,.88)*step(.25,u.y)*step(u.y,.75)*step(.35,h1(vec2(floor(s*4.),floor(u.y*4.))));
    float run=pow(fract(u.x*2.-t*.12),5.);c=mix(vec3(.25,.75,1.),vec3(1.,.74,.32),step(.78,n))*(edge*1.1+glyph*(.35+.5*n)+run*.5)*1.5;`);
  for(const[y,r,h,tx,tz,v]of[[98,9,1.5,.18,.1,.16],[102,13,1.1,-.3,.16,-.11],[106,17.5,1.8,.12,-.26,.07],[60,12,1,0,0,-.08],[87.5,7.5,.8,0,0,.12]]){
    const tilt=new T.Group();tilt.position.set(x,y,z);tilt.rotation.set(tx,0,tz);const q=new T.Mesh(new T.CylinderGeometry(r,r,h,72,1,true),band);tilt.add(q);scene.add(tilt);spin.push([q,v])}
  const cr=new T.Mesh(new T.OctahedronGeometry(1.7,0),M.glass);cr.scale.y=2;cr.position.set(x,119.5,z);scene.add(cr);spin.push([cr,.5]);
  const ray=new T.Mesh(new T.CylinderGeometry(1.1,1.1,170,12,1,true),light(`float e=pow(max(0.,1.-u.y),1.6);c=vec3(.35,.8,1.)*e*(.42+.2*sin(u.y*60.-t*3.));`));ray.position.set(x,206,z);scene.add(ray)}

/* เนินต่างระดับ + บันได (ขั้นละ 1.2 เดินขึ้นได้) */
const TERR=[[-74,44,24,6],[72,48,24,4.8],[-62,-66,20,3.6],[-150,135,30,6],[150,125,30,4.8],[-120,-165,28,4.8],[165,-165,28,6]];
const CIRC=[[DORM.x,DORM.z,40],[FOUNTAIN.x,FOUNTAIN.z,24],[TRAIN.x,TRAIN.z,34]],clear=(x,z,w)=>!CIRC.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+w)&&!(Math.abs(x-60)<6+w&&z>-124&&z<-58);
for(const[x,z,r,h]of TERR){cyl(x,0,z,r,r,h,M.stone,20);add(new T.CircleGeometry(r-1.5,20),M.grass,x,h+.04,z).rotation.x=-Math.PI/2;
  const l=Math.hypot(x,z),ux=-x/l,uz=-z/l,n=Math.round(h/1.2);
  for(let i=1;i<n;i++){const d=r+(n-i)*2.2-.6;cyl(x+ux*d,0,z+uz*d,3.4,3.4,i*1.2,M.stone,8)}}
/* ตึกเรียน / หอพัก (InstancedMesh + หน้าต่างเรืองแสง) */
const winMat=c=>{const m=mat(c,.6,.1);m.onBeforeCompile=s=>{s.uniforms.uT=uT;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 q=modelMatrix*instanceMatrix*vec4(transformed,1.);wP=q.xyz;wN=normalize(mat3(modelMatrix*instanceMatrix)*objectNormal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;uniform float uT;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  if(abs(wN.y)<.5){vec2 g=vec2(abs(wN.x)>abs(wN.z)?wP.z:wP.x,wP.y)/vec2(2.6,3.2),f=fract(g),id=floor(g);
   float w=step(.22,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.74),n=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5);
   float slab=smoothstep(.1,.04,abs(f.y-.03)),fr=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);
   diffuseColor.rgb*=mix(1.,.28,w)*(1.+slab*.35);                     // กระจกเข้ม + แนวคานชั้น
   totalEmissiveRadiance+=w*mix(vec3(.02,.06,.11)+vec3(.16,.32,.45)*fr,n>.86?vec3(1.6,1.05,.5):vec3(.3,.78,1.15),step(.62,n));
   roughnessFactor=mix(roughnessFactor,.06,w);metalnessFactor=mix(metalnessFactor,.75,w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.55,.66),w*.8);}`)}; // กระจกสะท้อน environment
  m.envMapIntensity=1.1;m.customProgramCacheKey=()=>'win';return m};
const bld=[];
{const free=(x,z,w)=>Math.hypot(x,z)<R-10-w&&!(Math.hypot(x,z+14)<42+w)&&!(Math.hypot(x,z-34)<24+w)&&!(x>30-w&&z>-58-w&&z<-12+w)
    &&!(Math.abs(x)<9+w)&&clear(x,z,w)&&!(Math.abs(x)<58&&z>46-w&&z<92+w)&&!(x<-25&&Math.abs(z+14)<8+w)&&!TERR.some(t=>Math.hypot(x-t[0],z-t[1])<t[2]+w+8)&&!bld.some(b=>Math.abs(x-b.x)<w+b.w/2+4&&Math.abs(z-b.z)<w+b.d/2+4);
  bld.push({x:DORM.x-46,z:DORM.z,y:0,w:14,d:50,h:24},{x:DORM.x,z:DORM.z+49,y:0,w:48,d:13,h:19},{x:DORM.x,z:DORM.z-49,y:0,w:48,d:13,h:19}); // หอพัก
  for(const[tx,tz,tr,th]of TERR)for(const[dx,dz]of[[-7,6],[8,-5]])bld.push({x:tx+dx,z:tz+dz,y:th,w:rr(8,11),d:rr(8,11),h:rr(9,20)});
  for(let i=0;i<6000&&bld.length<92;i++){const a=rr(0,6.283),r=Math.sqrt(rr(45*45,(R-16)**2)),x=Math.sin(a)*r,z=Math.cos(a)*r,w=rr(9,16),d=rr(9,14);
    if(free(x,z,Math.max(w,d)/2))bld.push({x,z,y:0,w,d,h:rr(0,1)<.14?rr(32,46):rr(9,27)})}
  const g=new T.BoxGeometry(1,1,1),body=new T.InstancedMesh(g,winMat(0xa2adba),bld.length),roof=new T.InstancedMesh(g,M.dark,bld.length),trim=new T.InstancedMesh(g,M.gold,bld.length),o=new T.Object3D();
  bld.forEach((b,i)=>{const put=(m,y,w,h,d)=>{o.position.set(b.x,y,b.z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
    put(body,b.y+b.h/2,b.w,b.h,b.d);put(trim,b.y+b.h+.25,b.w+.5,.5,b.d+.5);put(roof,b.y+b.h+.75,b.w-1.2,.5,b.d-1.2);
    addBox(b.x-b.w/2,b.x+b.w/2,b.y,b.y+b.h+1,b.z-b.d/2,b.z+b.d/2)});
  for(const m of[body,roof,trim]){m.computeBoundingSphere();mark(m,true)}
  scene.add(body,roof,trim)}
const buildings=bld.length;
/* โดมหอประชุมทรงเปลือกคู่ */
for(const s of[-1,1]){const x=-44+s*11,z=78;cyl(x,0,z,10,10,6,M.white,16);
  const d=add(new T.SphereGeometry(11,20,8,0,6.283,0,Math.PI/2),M.white,x,6,z);d.scale.set(1,.55,1.25);
  add(new T.TorusGeometry(11,.35,6,32,Math.PI),M.gold,x,6,z,Math.PI/2).scale.set(1.25,.58,1);addCyl(x,z,9,6,11)}
/* ต้นไม้ */
{const n=520,tr=new T.InstancedMesh(new T.CylinderGeometry(.3,.45,2.4,5),mat(0x5a4332,.95,0),n),lf=new T.InstancedMesh(new T.IcosahedronGeometry(2.1,0),mat(0xffffff,.95,0),n),o=new T.Object3D();let k=0;
  const put=(x,y,z,s)=>{o.position.set(x,y+1.2*s,z);o.scale.setScalar(s);o.updateMatrix();tr.setMatrixAt(k,o.matrix);o.position.y=y+3.4*s;o.scale.set(s,s*1.25,s);o.rotation.y=k;o.updateMatrix();lf.setMatrixAt(k,o.matrix);lf.setColorAt(k,leaf.setHex(LEAF[k*7%11]));k++};
  const leaf=new T.Color(),LEAF=[0x3f6f45,0x4c8050,0x35603f,0x5b8a4c,0x3f6f45,0xc98fa6,0x4c8050,0x35603f,0xd9b36a,0x47784a,0x3a6844];
  for(let i=0;i<9000&&k<n;i++){const a=rr(0,6.283),r=Math.sqrt(rr(38*38,(R-4)**2)),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(!(x>28&&z>-60&&z<-10)&&Math.abs(x)>9&&clear(x,z,-1)&&Math.hypot(x,z+14)>40&&!(x<-25&&Math.abs(z+14)<8)&&Math.hypot(x,z-34)>22&&!(Math.abs(x+44)<26&&Math.abs(z-78)<18)&&!TERR.some(t=>Math.hypot(x-t[0],z-t[1])<t[2]+14)&&!bld.some(b=>Math.abs(x-b.x)<b.w/2+2.5&&Math.abs(z-b.z)<b.d/2+2.5))put(x,0,z,rr(.8,1.35))}
  tr.count=lf.count=k;for(const m of[tr,lf]){m.computeBoundingSphere();mark(m,true)}scene.add(tr,lf)}
/* สะพานลอยฟ้า: เชื่อมเนินสองฝั่งเหนือหอคอยด้านหลัง บินลอดได้ */
{const y=19,z=58;
  addBox(-56,54,y,y+1.6,z-3.5,z+3.5);for(const s of[-1,1]){box(-1,y+1.6,z+s*3.3,110,.35,.4,M.gold,false);box(-1,y-.2,z+s*3.3,110,.5,.6,M.white2,false);box(-1,y+.5,z+s*3.56,110,.22,.1,M.glass,false)}
  for(const x of[-55,53])box(x,0,z,4,y,6,M.white);
  const a=add(new T.TorusGeometry(30,1.1,8,48,Math.PI),M.gold,-1,0,z);a.scale.y=.6;
  // พื้นกระจกเรืองแสง (ตัวชนกล่องเดิม) + ซุ้มแหลมตลอดแนว
  const deck=new T.Mesh(new T.BoxGeometry(110,1.6,7),light(`vec2 g=vec2(lp.x/2.5,lp.z/2.33),f=abs(fract(g)-.5);float ln=smoothstep(.44,.5,max(f.x,f.y));
    float p=pow(fract(lp.x/36.-t*.35),7.)+pow(fract(-lp.x/36.-t*.35+.5),7.);
    c=mix(vec3(.05,.17,.26),vec3(.45,.85,1.),ln*.75+p*.55)*(1.+p*.8);a=.62;`,{},{blending:T.NormalBlending}));deck.position.set(-1,y+.8,z);scene.add(deck);
  const rib=[],glo=[];for(let x=-51;x<=49;x+=10){rib.push(mx(x,y+1.6,z,Math.PI/2));glo.push(mx(x,y+1.6,z,Math.PI/2))}
  inst(archFrame(3.5,3.6,.4,.6),M.white2,rib);inst(archFrame(3.08,3.6,.12,.3),M.glass,glo);
  add(new T.TorusGeometry(28.6,.22,6,48,Math.PI),M.glass,-1,0,z).scale.y=.6}
/* ซุ้มประตูโค้งทางเข้าลาน */
for(const[x,z,ry,r]of[[0,-78,0,16],[-74,-14,Math.PI/2,13],[RUNWAY.x1-4,-35,Math.PI/2,21],[0,-236,0,18],[DORM.x+40,-14,Math.PI/2,13]]){
  const y=x>ISLAND.r?.4:0;add(new T.TorusGeometry(r,1.5,8,40,Math.PI),M.white,x,y,z,ry);add(new T.TorusGeometry(r-1.8,.3,6,40,Math.PI),M.glass,x,y,z,ry);
  for(const s of[-1,1])addCyl(x+Math.cos(ry)*r*s,z-Math.sin(ry)*r*s,1.6,-2,y+4)}
/* Grand Sky-Bridge: บันไดขั้นละ 1.2 → สะพานสูง 12 ม. → โรงเก็บหุ่น */
{const z=-35,w=11,N=10,T0=2.4;for(let i=1;i<=N;i++){box(37+i*T0-T0/2,0,z,T0,i*1.2,w,i%2?M.white:M.stone);box(151-i*T0+T0/2,0,z,T0,i*1.2,w,i%2?M.white:M.stone)}
  const x0=37+N*T0,x1=151-N*T0,cx=(x0+x1)/2,L=x1-x0;addBox(x0,x1,10.6,12,z-w/2,z+w/2);
  for(const s of[-1,1]){box(cx,10.4,z+s*(w/2-.2),L,1.9,.5,M.white2,false);box(cx,12.3,z+s*(w/2-.2),L,.18,.3,M.gold,false);box(cx,11.2,z+s*(w/2+.1),L,.25,.12,M.glass,false)}
  const deck=new T.Mesh(new T.BoxGeometry(L,1.3,w-1),light(`vec2 g=vec2(lp.x/3.,lp.z/2.5),f=abs(fract(g)-.5);float ln=smoothstep(.45,.5,max(f.x,f.y)),p=pow(fract(lp.x/42.-t*.5),6.);
    c=mix(vec3(.05,.16,.25),vec3(.45,.85,1.),ln*.7+p*.6)*(1.+p*1.2);a=.7;`,{},{blending:T.NormalBlending}));deck.position.set(cx,11.35,z);scene.add(deck);
  const rib=[],glo=[],pil=[];for(let x=x0+5;x<x1;x+=11){rib.push(mx(x,12,z,Math.PI/2));glo.push(mx(x,12,z,Math.PI/2));for(const s of[-1,1])pil.push(beam([x,0,z+s*8.5],[x,11,z+s*4.6],.9,1.3,[1,0,0]))}
  inst(archFrame(5.4,4.4,.5,.7),M.white2,rib);inst(archFrame(4.85,4.4,.14,.35),M.glass,glo);inst(BOX,M.white,pil)}
/* โรงเก็บหุ่น: ประตูหลังรับสะพาน เปิดด้าน +x ออกรันเวย์ */
for(const s of[-1,1])box(157,0,-35+s*11,2,18,8,M.dark);box(157,12,-35,2,6,14,M.dark);box(169,0,-51,22,18,2,M.white);box(169,0,-19,22,18,2,M.white);box(169,18,-35,26,1.8,36,M.white);
for(const z of[-51,-19])box(180.2,0,z,.6,19.8,2.4,M.gold,false);
for(const z of[-46,-35,-24])box(169,17.7,z,20,.25,1,M.glass,false);
for(const z of[-47,-23])for(const x of[162,172])box(x,0,z,3,1.2,3,M.gold);
/* รันเวย์ยักษ์ + ไฟวิ่งเป็นคลื่น */
const RX=(RUNWAY.x0+RUNWAY.x1)/2,RL=RUNWAY.x1-RUNWAY.x0;
box(RX,-2,-35,RL,2.4,24,M.dark);const runN=54,run=new T.InstancedMesh(new T.BoxGeometry(2,.3,.9),new T.MeshBasicMaterial(),runN),rc=new T.Color();
{const o=new T.Object3D();for(let i=0;i<runN;i++){o.position.set(183+(i>>1)*6.3,.55,-35+(i&1?11:-11));o.updateMatrix();run.setMatrixAt(i,o.matrix);run.setColorAt(i,rc.setRGB(1,1,1))}
  run.computeBoundingSphere();scene.add(run)}
let tipM;
/* ===== ดาดฟ้าและเปลือกตึก (งานภาพล้วน วางชิดมุม เหลือกลางดาดฟ้าไว้ลงจอด) ===== */
{let sd=977;const r2=()=>(sd=sd*16807%2147483647)/2147483647;
  const wh=[],dk=[],gd=[],strip=[],stripC=[],sun=[],mast=[],tips=[],doorF=[],doorP=[],pad=[],shrub=[],sign=[],cy=new T.Color(.5,1.25,1.7),am=new T.Color(1.9,1.25,.55);
  bld.forEach((b,i)=>{const{x,y,z,w,d,h}=b,top=y+h+1,L=w/2,D=d/2,col=i%3?cy:am;
    for(const sx of[-1,1])for(const sz of[-1,1])wh.push(mx(x+sx*L,y+h/2,z+sz*D,0,.7,h,.7));           // เสามุม
    for(const s of[-1,1]){strip.push(mx(x,y+h+.3,z+s*(D+.28),0,w+.6,.14,.08));strip.push(mx(x+s*(L+.28),y+h+.3,z,0,.08,.14,d+.6));stripC.push(col,col)}
    if(h>14)for(const s of[-1,1]){gd.push(mx(x,y+h*.5,z+s*(D+.12),0,.35,h*.96,.3));gd.push(mx(x+s*(L+.12),y+h*.5,z,0,.3,h*.96,.35))}
    const a=r2()<.5?-1:1,c=r2()<.5?-1:1;
    dk.push(mx(x+a*(L-1.9),top+.7,z+c*(D-1.9),0,2.2,1.4,1.7));wh.push(mx(x+a*(L-1.9),top+1.5,z+c*(D-1.9),0,1.5,.25,1.1));dk.push(mx(x+a*(L-4.1),top+.45,z+c*(D-1.6),0,1.2,.9,1.2));
    if(i%2){for(let k=0;k<2;k++)sun.push(mx(x-a*(L-2.1),top+.65,z-c*(D-1.5-k*1.9),0,2.8,.1,1.5,.42));}
    else for(let k=0;k<4;k++)shrub.push(mx(x-a*(L-1.3-k*1.1),top+.35,z-c*(D-1.2),k,.75+r2()*.3));
    if(h>12){const H=4+r2()*5,mx0=x+a*(L-.9),mz=z-c*(D-.9);mast.push(mx(mx0,top+H/2,mz,0,.14,H,.14));mast.push(mx(mx0,top+H*.7,mz,.6,1.3,.09,.09));tips.push(mx(mx0,top+H+.15,mz,0,.24))}
    if(i%4===0)pad.push(mx(x,top+.04,z,0,1,1,1,-Math.PI/2));
    // ประตูซุ้มแหลมหันเข้าหาลาน
    const ex=-x,ez=-14-z,onX=Math.abs(ex)>Math.abs(ez),s=Math.sign(onX?ex:ez)||1,ry=onX?s*Math.PI/2:s>0?0:Math.PI,px=onX?x+s*(L+.1):x,pz=onX?z:z+s*(D+.1);doorF.push(mx(px,y,pz,ry));doorP.push(mx(px+(onX?s*.05:0),y,pz+(onX?0:s*.05),ry));
    if(h>18){sign.push(mx(px+(onX?s*1.1:s*L*.6),y+h*.62,pz+(onX?L*0+D*.6:s*1.1),ry,2.2,h*.42,1))}});
  inst(BOX,M.white2,wh);inst(BOX,M.dark,dk);inst(BOX,M.gold,gd);inst(BOX,new T.MeshBasicMaterial(),strip,stripC);
  inst(BOX,mat(0x17305a,.25,.6),sun);inst(BOX,M.dark,mast);inst(new T.IcosahedronGeometry(1,0),mat(0x4c8050,.95,0),shrub);
  inst(archFrame(1.5,1.9,.28,.8),M.gold,doorF);inst(archPane(1.25,1.9),M.lamp,doorP);inst(new T.RingGeometry(1.9,2.2,28),M.glass,pad);
  inst(new T.PlaneGeometry(1,1),light(`vec2 g=u*vec2(6.,22.);float n=h1(floor(g)+floor(t*.7+g.x*.1));float e=step(.97,u.x)+step(u.x,.03)+step(.985,u.y)+step(u.y,.015);
    c=vec3(.25,.75,1.)*(step(.55,n)*step(.2,fract(g.y))*.55+e*1.1+.07+pow(fract(u.y+t*.15),10.)*.7);`),sign);
  tipM=new T.MeshBasicMaterial();inst(new T.OctahedronGeometry(1,0),tipM,tips)}
/* โคมไฟทางเดิน */
{const post=[],head=[];const put=(x,z)=>{post.push(mx(x,2,z,0,.18,4,.18));post.push(mx(x,4.05,z,0,.7,.12,.7));head.push(mx(x,4.5,z,0,.32,.45,.32))};
  for(let i=0;i<20;i++){const a=i*Math.PI/10+.157,x=Math.sin(a)*34.4,z=-14+Math.cos(a)*34.4;if(Math.hypot(x,z-34)>17&&!(x>28&&z<-24))put(x,z)}
  for(let z=-54;z>-232;z-=13)for(const s of[-1,1])put(s*6.8,z);for(let z=74;z<240;z+=14)for(const s of[-1,1])put(s*6.8,z);
  for(let x=-42;x>-140;x-=12)if(Math.abs(x-FOUNTAIN.x)>20)for(const s of[-1,1])put(x,-14+s*6.8);
  for(const[cx,cz,r]of[[DORM.x,DORM.z,33],[FOUNTAIN.x,FOUNTAIN.z,20],[TRAIN.x,TRAIN.z,30]])for(let i=0;i<10;i++){const a=i*Math.PI/5+.31;put(cx+Math.sin(a)*r,cz+Math.cos(a)*r)}
  inst(BOX,M.dark,post);inst(new T.OctahedronGeometry(1,0),M.lamp,head)}
/* ===== โฮโลแกรมกลางลาน ===== */
{const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.anisotropy=4;
    const go=()=>{g.clearRect(0,0,w,h);g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.strokeStyle='#fff';g.textBaseline='middle';draw(g,w,h);tx.needsUpdate=true};go();document.fonts?.load?.('700 90px "Chakra Petch"').then(go).catch(()=>{});return{value:tx,glsl:'uniform sampler2D m;'}};
  const F=n=>`700 ${n}px "Chakra Petch","Noto Sans Thai",sans-serif`,cx=0,cz=-14;
  const scan='float sc=.72+.28*sin(gl_FragCoord.y*1.6-t*5.);';
  const ring=new T.Mesh(new T.CylinderGeometry(8,8,2.9,72,1,true),light(`${scan}vec2 q=vec2(gl_FrontFacing?u.x:1.-u.x,u.y);float k=texture2D(m,q).r,e=smoothstep(.07,0.,u.y)+smoothstep(.93,1.,u.y);
    c=(vec3(.4,.88,1.)*k*1.5+vec3(1.,.74,.32)*e*.8+vec3(.05,.14,.2))*sc*(gl_FrontFacing?1.:.3);`,
    {m:tex(2048,128,(g,w,h)=>{g.font=F(84);g.textAlign='center';for(let i=0;i<2;i++){g.fillText('FLOATING ACADEMY',w*(.25+i*.5)-40,h/2+4,w*.42);g.fillText('◆',w*(.5+i*.5)-40,h/2)}})}));
  ring.position.set(cx,15,cz);scene.add(ring);spin.push([ring,-.14]);
  const core=new T.Group(),wire=(g,c)=>new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:c,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));
  core.add(wire(new T.OctahedronGeometry(2.6,0),0x8fe3ff),wire(new T.IcosahedronGeometry(4,1),0x2f7fa8));core.children[0].scale.y=1.5;core.position.set(cx,15,cz);scene.add(core);spin.push([core,.35]);
  const cone=new T.Mesh(new T.CylinderGeometry(7.4,2.2,13,40,1,true),light(`c=vec3(.25,.7,1.)*pow(max(0.,1.-u.y),2.)*(.1+.06*sin(u.x*62.8+t*.8));`));cone.position.set(cx,6.6,cz);scene.add(cone);
  add(new T.CylinderGeometry(2.6,3,.16,24),M.dark,cx,.14,cz);add(new T.TorusGeometry(2.4,.09,5,40),M.glass,cx,.26,cz).rotation.x=Math.PI/2;
  // ป้ายบอกทาง (ด้านหน้าหันหาจุดเกิด)
  const panel=(x,z,ry,l1,l2,col)=>{const p=new T.Mesh(new T.PlaneGeometry(8.4,3.4),light(`${scan}float k=texture2D(m,u).r*float(gl_FrontFacing),e=step(.985,u.x)+step(u.x,.015)+step(.965,u.y)+step(u.y,.035);
      c=vec3(${col})*(k*1.5+e+.1+.35*pow(fract(u.y-t*.2),12.))*sc;`,{m:tex(768,310,(g,w)=>{g.textAlign='center';g.font=F(104);g.fillText(l1,w/2,120,w*.9);g.font=F(56);g.fillText(l2,w/2,226,w*.9)})}));p.position.set(x,8.2,z);p.rotation.y=ry;scene.add(p);
    add(new T.CylinderGeometry(.5,.7,.5,8),M.dark,x,.25,z);const r=new T.Mesh(new T.CylinderGeometry(.9,.12,6,10,1,true),light(`c=vec3(${col})*(1.-u.y)*.3;`));r.position.set(x,3.5,z);scene.add(r)};
  panel(20,-14,Math.PI-.35,'◀ HANGAR','RUNWAY · ARENA','.35,.85,1.');panel(-21,-14,Math.PI+.35,'THE VEIL ▲','RESTRICTED AIRSPACE','.75,.55,1.')}
/* ===== รันเวย์: ลูกศรวิ่ง + ซุ้มปล่อยตัว จังหวะเดียวกับไฟข้างทาง ===== */
const COMET=54,BEAT=.75;
{const m=new T.Mesh(new T.PlaneGeometry(RL,24),light(`float x=u.x*170.,y=abs(u.y-.5)*24.,q=pow(fract(x/54.-t*.75),5.);
    float ch=step(.62,fract((x+y*1.1)/6.))*step(y,4.4)*(.1+q*1.5),ed=smoothstep(.16,.06,abs(y-9.8))*(.35+q*1.2),mid=smoothstep(.12,.04,y)*step(.5,fract(x/4.))*.3;
    c=mix(vec3(1.,.6,.22),vec3(.45,.88,1.),smoothstep(95.,165.,x))*(ch+ed+mid);`,{},{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.x=-Math.PI/2;m.position.set(RX,.47,-35);scene.add(m)}
const GX=[200,222,244,266,288,310],fr=[],gl=[];for(const x of GX){fr.push(mx(x,-1,-35,Math.PI/2));gl.push(mx(x,-1,-35,Math.PI/2))}
inst(archFrame(13.4,5,.8,1.2),M.white2,fr);const gate=inst(archFrame(12.5,5,.26,.6),new T.MeshBasicMaterial(),gl,GX.map(()=>new T.Color()));
flush();

const gc=new T.Color();
function stepAcademy(t){
  const at=x=>.12+((((x-RUNWAY.x0)/COMET-t*BEAT)%1+1)%1)**5*3; // หัวขบวนไฟวิ่งออกไปทางขอบเกาะ
  for(let i=0;i<runN;i++){const x=183+(i>>1)*6.3,k=at(x),w=Math.min(Math.max((x-275)/70,0),1);run.setColorAt(i,rc.setRGB(k*(1-.55*w),k*(.6+.28*w),k*(.22+.78*w)))}run.instanceColor.needsUpdate=true;
  GX.forEach((x,i)=>{const k=.25+at(x)*.8;gate.setColorAt(i,gc.setRGB(.35*k,.8*k,k))});gate.instanceColor.needsUpdate=true;
  for(const[m,v]of spin)m.rotation.y=t*v;
  const b=.25+Math.max(0,Math.sin(t*2.4))**6*2.6;tipM.color.setRGB(b,b*.22,b*.14);
}

export {stepAcademy,buildings,bld,crag};

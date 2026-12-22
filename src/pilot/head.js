// ใบหน้าและผม
import {THREE,clamp,patch,PI,lerp,rr,ss} from './shared.js';
import {nets,headF,mount,HC,HR,capF} from './body.js';
import {V} from '../core.js';
import {geo} from './geometry.js';

/* ใบหน้าอนิเมะ (วาดบน canvas ในหน้า) */
function face(glowOnly){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),S=1024/.2,X=x=>(x+.1)*S,Y=y=>(1.735-y)*S;
 g.fillStyle=glowOnly?'#000':'#f2bf9f';g.fillRect(0,0,1024,1024);
 for(const s of[-1,1]){g.save();g.translate(X(s*.0345),Y(1.6265));g.scale(s*S/1000*1.08,S/1000*1.0); // หน่วย: มิลลิเมตร, +x = หางตา
  const eye=()=>{g.beginPath();g.moveTo(-15,3);g.bezierCurveTo(-13,-6,-5,-12,4,-11.5);g.bezierCurveTo(11,-11,16,-6,17.5,-1.5);g.bezierCurveTo(15,6,9,10.5,1,10.5);g.bezierCurveTo(-7,10.5,-12,8,-15,3);g.closePath()};
  if(!glowOnly){const sh=g.createRadialGradient(0,0,4,0,0,26);sh.addColorStop(0,'rgba(190,110,95,.5)');sh.addColorStop(1,'rgba(190,110,95,0)');g.fillStyle=sh;g.fillRect(-30,-30,60,60);
   g.fillStyle='#f4f7fa';eye();g.fill()}
  g.save();eye();g.clip();const ig=g.createLinearGradient(0,-13,0,12);if(glowOnly){ig.addColorStop(0,'#111');ig.addColorStop(.5,'#555');ig.addColorStop(1,'#ddd')}else{ig.addColorStop(0,'#0c2422');ig.addColorStop(.45,'#1f6e66');ig.addColorStop(1,'#8fe0b8')}
  g.fillStyle=ig;g.beginPath();g.ellipse(.6,-.6,8.6,11.6,0,0,7);g.fill();
  g.strokeStyle=glowOnly?'#000':'#071226';g.lineWidth=1.5;g.stroke();
  g.fillStyle=glowOnly?'#000':'#050a14';g.beginPath();g.ellipse(.6,-1,3.4,5.2,0,0,7);g.fill();
  if(!glowOnly){g.fillStyle='rgba(20,28,48,.42)';g.fillRect(-20,-14,42,6.5);g.fillStyle='#fff';g.beginPath();g.ellipse(-2.6*s,-5.4,2.5,3.1,0,0,7);g.fill();g.beginPath();g.ellipse(3.6*s,5,1.3,1.6,0,0,7);g.fill()}g.restore();
  if(!glowOnly){g.fillStyle='#120f16';g.beginPath();g.moveTo(-16.5,4);g.bezierCurveTo(-14,-7,-6,-14.6,4,-14.4);g.bezierCurveTo(12,-14.2,18,-9,23,-6);g.bezierCurveTo(20,-4,19,-2,18,1);g.bezierCurveTo(15,-6,10,-10.6,4,-10.8);g.bezierCurveTo(-4,-11,-12,-5,-16.5,4);g.fill();
   g.strokeStyle='#3a2028';g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(16.5,3);g.bezierCurveTo(13,8.6,8,11.6,1,11.4);g.stroke();
   g.strokeStyle='rgba(130,70,62,.75)';g.lineWidth=1.1;g.beginPath();g.moveTo(-9,-15.4);g.bezierCurveTo(-2,-19.5,9,-19,17,-13.5);g.stroke();
   g.fillStyle='#241a18';g.beginPath();g.moveTo(-16,-19);g.bezierCurveTo(-4,-25,10,-30,25,-26);g.bezierCurveTo(11,-25,-3,-19.5,-15,-14.6);g.closePath();g.fill()}
  g.restore()}
 if(!glowOnly){g.strokeStyle='#9c4d47';g.lineCap='round';g.lineWidth=5;g.beginPath();g.moveTo(X(-.0125),Y(1.5762));g.quadraticCurveTo(X(0),Y(1.5738),X(.0135),Y(1.577));g.stroke();
  g.strokeStyle='rgba(176,96,84,.5)';g.lineWidth=5;g.beginPath();g.moveTo(X(-.005),Y(1.567));g.lineTo(X(.005),Y(1.567));g.stroke();
  g.fillStyle='rgba(176,96,84,.55)';g.beginPath();g.ellipse(X(.002),Y(1.6),9,4.5,0,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const ramp=new THREE.DataTexture(new Uint8Array([88,88,128,176,190,200]),6,1,THREE.RedFormat);ramp.minFilter=ramp.magFilter=THREE.LinearFilter;ramp.needsUpdate=true;
const headG=nets(headF,[.1,1.455,1.76,-.12,.115],.0046);
{const p=headG.attributes.position,uv=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z<.0)x=x<0?-.092:.092;uv.push((x+.1)/.2,clamp((y-1.535)/.2,.01,.99))}headG.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}
const skinM=patch(new THREE.MeshToonMaterial({map:face(),gradientMap:ramp,emissiveMap:face(true),emissive:'#ffffff'}),{rim:.12,warm:.72});
const H=mount.head,add=(par,g,m,sh=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh;o.receiveShadow=true;par.add(o);return o};
add(H,headG,skinM);

/* ผม: ลอนเรขาคณิตไหลไปด้านหลังตามผิวกะโหลก */
const hairM=patch(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:THREE.DoubleSide}),{rim:.28,vhead:'attribute float aS;',vbody:'float q=aS*aS*uW;transformed+=vec3(sin(uT*1.7+position.y*22.)*.010,sin(uT*2.1+position.x*30.)*.009+.004*uW,-.004)*q;'});
{const P=[],I=[],C=[],S=[],c0=new THREE.Color('#17120f'),c1=new THREE.Color('#241a16'),c2=new THREE.Color('#33435e');
 const hc=V(...HC),n=V(),w=V(),p=V(),d=V(),F=V();
 function lock(az,el,len,wd,{up=.25,out=.4,lift=.012,d0=null,flow=.2,hold=true,th=.42}={}){az*=PI/180;el*=PI/180;
  n.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));p.set(n.x*HR[0],n.y*HR[1],n.z*HR[2]).multiplyScalar(.985).add(hc);
  if(d0)d.set(...d0).normalize();else{d.set(n.x*.5,.75,-.35-.4*(1-n.z));d.addScaledVector(n,-d.dot(n)*.75).normalize()}
  const N=11,rings=[];for(let i=0;i<N;i++){const t=i/(N-1);n.copy(p).sub(hc);n.set(n.x/HR[0]**2,n.y/HR[1]**2,n.z/HR[2]**2).normalize();
   w.copy(d).cross(n).normalize();const k=wd*(t<.3?lerp(.12,1,Math.sqrt(t/.3)):Math.pow(1-(t-.3)/.7,.8)),h=k*th;
   rings.push([p.clone().addScaledVector(w,-k),p.clone().addScaledVector(n,h),p.clone().addScaledVector(w,k),p.clone().addScaledVector(n,-h*.55)]);
   F.set(n.x*out,up-t*.12,hold?-1:d.z);d.lerp(F.normalize(),flow).normalize();p.addScaledVector(d,len/(N-1));
   const e=Math.hypot((p.x-hc.x)/HR[0],(p.y-hc.y)/HR[1],(p.z-hc.z)/HR[2]),m=1.05+lift*8*t;if(e<m)p.sub(hc).multiplyScalar(m/e).add(hc)}
  const tint=rr(-.05,.05);for(let j=0;j<4;j++){const o=P.length/3;rings.forEach((r,i)=>{const t=i/(N-1);for(const q of[r[j],r[(j+1)%4]]){P.push(q.x,q.y,q.z);const c=c0.clone().lerp(c1,ss(t,0,.35)).lerp(c2,ss(t,.72,1)*.8);C.push(c.r+tint,c.g+tint,c.b+tint);S.push(t)}});
   for(let i=0;i<N-1;i++){const k=o+i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}}
 // ผมสั้นทรงผู้ชาย: ปัดเฉียงไปทางซ้าย ท้ายทอยสั้นไล่ระดับ ปลายเหลือบฟ้าหม่น
 for(let a=-90;a<=90;a+=11)lock(a+rr(-4,4),50-Math.abs(a)*.22+rr(-3,3),rr(.09,.115),rr(.022,.027),{up:-.02,out:.45,lift:rr(.014,.026),flow:.26});
 for(let a=0;a<360;a+=24)lock(a+rr(-6,6),72+rr(-5,5),rr(.085,.115),rr(.023,.028),{up:.02,out:.5,d0:[.2,.05,-.8],lift:rr(.014,.028)});
 for(let a=95;a<=265;a+=13)lock(a+rr(-4,4),40+rr(-5,5),rr(.085,.12),rr(.018,.022),{up:-.15,out:.6,d0:[0,-.5,-1],lift:.034});
 for(let a=92;a<=268;a+=12)lock(a+rr(-4,4),14+rr(-4,4),rr(.07,.095),rr(.015,.019),{up:-.7,out:.4,d0:[0,-1,-.5],lift:.02});
 for(let a=100;a<=260;a+=13)lock(a+rr(-3,3),-12+rr(-3,3),rr(.05,.07),rr(.012,.015),{up:-1.2,out:.25,d0:[0,-1,-.2],lift:.012});
 for(const[a,e,l,s,x]of[[-54,36,.090,.0135,-.25],[-43,42,.098,.0145,-.05],[-32,46,.100,.015,.12],[-21,48,.106,.0155,.28],[-10,49,.112,.016,.42],[2,49,.116,.016,.55],[13,48,.114,.016,.62],[25,46,.108,.0155,.6],[37,43,.104,.0145,.5],[49,38,.096,.0135,.4]])lock(a,e,l,s,{d0:[x*.7,.12,1],up:-1.5,out:.85,flow:.32,hold:false,lift:.014});
 for(const[a,l,x]of[[-24,.120,.1],[-4,.128,.35],[16,.122,.5]])lock(a,53,l,.0125,{d0:[x,.35,1],up:-1.3,out:.95,flow:.27,hold:false,lift:.022});
 for(const s of[-1,1]){lock(s*74,20,.085,.0115,{d0:[s*.15,-1,.25],up:-2.2,out:.2,flow:.25,hold:false,lift:.010});lock(s*88,16,.075,.012,{d0:[s*.1,-1,0],up:-2,out:.2,flow:.25,hold:false,lift:.010})}
 const g=geo(P,I);g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,1));add(H,g,hairM);
 const cg=nets(capF,[.1,1.55,1.77,-.13,.11],.006),m=cg.attributes.position.count,cc=[];for(let i=0;i<m;i++)cc.push(c0.r*1.25,c0.g*1.25,c0.b*1.25);cg.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));cg.setAttribute('aS',new THREE.Float32BufferAttribute(new Float32Array(m),1));add(H,cg,hairM)}

export {H,add,skinM};

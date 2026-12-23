// นักบินสวม IS "ZERO · Lancet Frame" — ออกแบบใหม่: เกราะมุกโค้งหลายชั้น แขนไม่สมมาตร ขาทรงระฆัง ปีก 3 แฉกเหนือไหล่
import {patch,THREE,PI,U,clamp,NOISE} from './shared.js';
import {H,add} from './head.js';
import {merge,lathe,xf,fin,torus,strip,cap,mir,shell,ball,aim,geo,loft,plate,lancet,spike} from './geometry.js';
import {V} from '../core.js';
import {mount} from './body.js';

/* ───────── วัสดุ: main=ขาวมุก sub=แผงโคบอลต์ trim=ทอง (สลับสีได้ที่ Hangar) · vane=ครีบทองที่เรืองตอนบูสต์ ───────── */
const std=(m,r,o={},p={})=>patch(new THREE.MeshStandardMaterial({metalness:m,roughness:r,...o}),{rim:.4,dis:true,...p});
const M={main:std(.15,.25,{},{rim:.55}),sub:std(.35,.3),trim:std(.6,.28),vane:std(.6,.28,{emissive:'#000000'}),gear:std(.8,.34,{color:'#232932'}),glow:patch(new THREE.MeshBasicMaterial(),{dis:true}),psy:patch(new THREE.MeshBasicMaterial(),{dis:true,body:'diffuseColor.rgb*=.45+1.5*pow(.5+.5*sin(vB.y*19.+vB.x*15.-uT*5.5),8.);'}),
 lamp:new THREE.MeshBasicMaterial(),brace:new THREE.MeshBasicMaterial(),band:patch(new THREE.MeshStandardMaterial({color:'#eef1f6',metalness:.15,roughness:.28}),{rim:.4}),
 mech:patch(new THREE.MeshStandardMaterial({color:'#1b2129',metalness:.8,roughness:.32}),{rim:.6})};
const glove=patch(new THREE.MeshStandardMaterial({color:'#1d243b',roughness:.5,metalness:.15}),{rim:.4});

/* ที่คาดศีรษะกลไก: แถบดำพาดกระหม่อม แผ่นขาวซ้อน และครีบสื่อสารข้างซ้ายข้างเดียว */
{const arc=(r,a0,a1,z,n=24)=>new THREE.CatmullRomCurve3(Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/(n-1);return V(Math.sin(a)*(HRX+r),1.655+Math.cos(a)*(HRY+r),z-.012*Math.cos(a))}));
 const HRX=.082,HRY=.098,band=(a0,a1,w,t,r,z)=>{const c=arc(r,a0,a1,z),g=new THREE.TubeGeometry(c,28,1,8);const p=g.attributes.position,q=c.getSpacedPoints(28);
  for(let i=0;i<=28;i++)for(let j=0;j<=8;j++){const k=i*9+j,o=c.getPointAt(i/28),x=p.getX(k)-o.x,y=p.getY(k)-o.y,zz=p.getZ(k)-o.z,e=Math.sqrt(Math.max(0,1-((i/14)-1)**8));p.setXYZ(k,o.x+x*t*e,o.y+y*t*e,o.z+zz*w*e)}g.computeVertexNormals();return strip(g)};
 add(H,band(-1.72,1.72,.011,.005,.016,-.004),M.mech);
 add(H,merge([band(-.95,-.24,.017,.007,.021,-.004),band(.24,.95,.017,.007,.021,-.004),band(-.17,.17,.013,.009,.022,-.004)]),M.band);
 for(const s of[1,-1]){const g=new THREE.Group();g.position.set(s*.088,1.632,-.010);g.rotation.z=-s*PI/2;H.add(g);
  add(g,lathe([[0,.012],[.013,.012],[.019,.007],[.021,-.002],[.018,-.012]]),M.band);add(g,xf(torus(.0135,.0016,6,28),[0,.0125,0],[PI/2,0,0]),M.lamp,false);
  if(s>0)add(g,aim(loft([[0,0,0,.010,.005],[.03,.002,0,.013,.006],[.075,.006,0,.008,.004],[.115,.012,0,.001,.001]],{n:12,seg:12}),[.004,.006,-.004],[.05,.012,-.085],[0,1,0]),M.band)}}

/* มือ + นิ้ว (ปลอกนิ้วเกราะซ่อนไว้จนกว่าจะสวม) */
const hands={};for(const[s,n]of[[1,'L'],[-1,'R']]){const m=mount['ha'+n],fs=[];
 [[.027,.036,.031],[.0095,.040,.034],[-.0085,.038,.032],[-.0255,.031,.026]].forEach(([z,a,b])=>{const k=new THREE.Group();k.position.set(0,-.088,z);m.add(k);add(k,xf(cap(.0083,a-.006),[0,-a/2,0]),glove);
  const j=new THREE.Group();j.position.y=-a;k.add(j);add(j,xf(cap(.0073,b-.006),[0,-b/2,0]),glove);
  const c2=add(k,loft([[-.004,0,0,.009,.0088],[.008,s*.002,0,.0128,.0108],[a-.004,s*.001,0,.0105,.0098]],{ax:'y',n:8,seg:12}),M.sub),cl=add(j,loft([[-.002,0,0,.0095,.009],[.008,s*.002,0,.0115,.0098],[b-.004,0,0,.008,.0075],[b+.010,-s*.002,0,.001,.001]],{ax:'y',n:10,seg:12}),M.sub);fs.push({k,j,cl,c2})});
 const k=new THREE.Group();k.position.set(-s*.006,-.03,.03);k.rotation.set(-.75,0,-s*.25);m.add(k);add(k,xf(cap(.009,.03),[0,-.019,0]),glove);const j=new THREE.Group();j.position.y=-.038;k.add(j);add(j,xf(cap(.0078,.018),[0,-.013,0]),glove);
 hands[n]={s,fs,k,j,curl:.35}}

/* กำไล Catalyst ข้อมือขวา */
const brace=new THREE.Group();brace.position.y=-.206;mount.faR.add(brace);
add(brace,merge([lathe([[.0275,-.015],[.0335,-.0165],[.0375,-.008],[.0375,-.0035],[.0345,-.002],[.0345,.002],[.0375,.0035],[.0375,.008],[.0335,.0165],[.0275,.015]],40),xf(new THREE.CylinderGeometry(.0125,.016,.009,6),[-.0385,0,.0],[0,0,PI/2]),xf(new THREE.CylinderGeometry(.0085,.0105,.007,6),[.0,0,.0385],[PI/2,0,0])]),M.mech);
add(brace,merge([xf(torus(.0354,.0021,6,48),[0,0,0],[PI/2,0,0]),xf(torus(.0338,.0011,6,48),[0,.0168,0],[PI/2,0,0]),xf(torus(.0338,.0011,6,48),[0,-.0168,0],[PI/2,0,0]),xf(new THREE.CylinderGeometry(.0078,.0078,.0025,6),[-.044,0,0],[0,0,PI/2]),xf(new THREE.CylinderGeometry(.0052,.0052,.002,6),[0,0,.0427],[PI/2,0,0])]),M.brace,false);
const addM=(g,o=1)=>new THREE.MeshBasicMaterial({transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const chM=addM(),ch=[];for(let i=0;i<4;i++){const g=[torus(.07+i*.028,.0011,5,60)];for(let k=0;k<6+i*4;k++){const a=k/(6+i*4)*2*PI;g.push(xf(new THREE.BoxGeometry(.012,.003,.001),[Math.cos(a)*(.076+i*.028),Math.sin(a)*(.076+i*.028),0],[0,0,a]))}const m=new THREE.Mesh(merge(g),chM);m.visible=false;brace.add(m);ch.push(m)}

/* ───────── เกราะ IS: แยกเป็นชิ้น ───────── */
const pieces=[],P={};
/* รอยต่อ Psycho-Frame: ร่องเหล็กเข้ม (gear) + เส้นแสงด้านใน (psy) เดินหักมุมตามผิวเกราะ */
const zig=(a,b,n=3)=>k=>a+(b-a)*k+.10*(Math.abs(((k*n)%1)-.5)*2-.5),PSY=(R,L)=>L.map(o=>plate(R,{n:44,seg:3,w:.022,...o})),SEAM=(R,L)=>L.map(o=>plate(R,{n:44,seg:3,...o,w:(o.w||.022)*2.7,off:o.off-.0018}));
function piece(name,par,parts,o){const g=new THREE.Group();g.name=name;par.add(g);for(const k in parts)if(parts[k].length)add(g,merge(parts[k]),M[k],k!='glow');
 const p={name,g,par,home:V(...(o.at||[0,0,0])),ex:V(...o.ex),from:V(...(o.from||o.ex)).multiplyScalar(o.from?1:3.4),t:o.t,fly:0,spin:o.spin??.9,lock:0,anc:V(...(o.anc||[0,0,0]))};pieces.push(p);P[name]=p;return p}
function pair(name,mn,parts,o,ts){for(const[s,n]of[[1,'L'],[-1,'R']]){const q={};for(const k in parts)q[k]=parts[k].map(g=>{strip(g);return s>0?g.clone():mir(g)});const f=a=>a&&[a[0]*s,a[1],a[2]];piece(name+n,mount[mn]||mount[mn+n],q,{...o,ex:f(o.ex),from:f(o.from),anc:f(o.anc),at:f(o.at),t:ts[s>0?0:1]})}}

/* pair แบบแยกข้าง: ใช้กับแขนที่ไม่สมมาตร (เขียนเป็นข้างซ้าย +x = ด้านนอก) */
const side=(name,mn,n,parts,o,t)=>{const s=n=='L'?1:-1,q={};for(const k in parts)q[k]=parts[k].map(g=>{strip(g);return s>0?g:mir(g)});const f=a=>a&&[a[0]*s,a[1],a[2]];return piece(name+n,mount[mn+n],q,{...o,ex:f(o.ex),anc:f(o.anc),t})};
const HX=(r,h)=>lathe([[0,h],[r*.8,h],[r,h*.55],[r,-h*.4],[0,-h*.4]],6);

{ // ลำตัว: เกราะซี่โครงเปิดร่อง V กรมท่ากลางอก + แกนหกเหลี่ยม
 const T=[[1.075,.090,.080],[1.13,.098,.086],[1.20,.112,.096],[1.27,.127,.104],[1.33,.136,.108],[1.385,.140,.103],[1.425,.128,.092]].reverse().map(([y,a,b])=>[-y,0,.004,a+.006,b+.006]);
 const at=(c0,c1)=>k=>c0+(c1-c0)*k,both=(o,h)=>[plate(T,{ax:'y',...o}),plate(T,{ax:'y',...o,at:typeof o.at=='function'?k=>-o.at(k):-o.at})];
 piece('chest',mount.chest,{psy:PSY(T,[1,-1].flatMap(s=>[{ax:'y',t0:.12,t1:.94,at:zig(s*1.60,s*1.42),off:.018},{ax:'y',t0:.22,t1:.62,at:zig(s*.86,s*.52,2),off:.0205}])),gear:SEAM(T,[1,-1].flatMap(s=>[{ax:'y',t0:.12,t1:.94,at:zig(s*1.60,s*1.42),off:.018},{ax:'y',t0:.22,t1:.62,at:zig(s*.86,s*.52,2),off:.0205}])),main:[...both({t0:.20,t1:.60,at:at(1.02,.62),w:at(.46,.56),off:.016}),...both({t0:.56,t1:.98,at:at(.60,.36),w:at(.50,.34),off:.010})],
  sub:[...both({t0:.60,t1:.86,at:at(1.28,1.2),w:lancet(.26),off:.013,n:14})],trim:[...both({t0:.24,t1:.60,at:at(.50,.06),w:.028,off:.020,seg:3})],
  glow:[...both({t0:.66,t1:.92,at:at(.66,.42),w:.022,off:.0125,seg:2,n:10})]},{ex:[0,.05,.34],t:2.95,anc:[0,1.3,.1]});
 const c=[0,1.232,.112];
 piece('core',mount.chest,{trim:[xf(HX(.030,.014),c,[PI/2-.12,0,0])],main:[xf(HX(.040,.007),c,[PI/2-.12,0,0]),aim(loft([[0,0,0,.030,.010],[.06,0,0,.020,.009],[.15,0,.002,.001,.001]],{n:12,seg:14,e:1.2}),[0,1.205,.108],[0,1.075,.094],[0,.1,1])],glow:[xf(HX(.021,.019),c,[PI/2-.12,0,0])]},{ex:[0,.08,.56],t:3.2,anc:[0,1.24,.12]});
 // ปกบ่าขาว + หมุดทองหกเหลี่ยมที่ไหปลาร้า
 const y0=[.050,1.432,.070],y1=[.232,1.470,-.045];
 pair('collar','chest',{main:[aim(loft([[0,0,0,.016,.012],[.05,.004,.004,.030,.020],[.12,.008,0,.034,.022],[.19,.016,-.006,.016,.010],[.235,.026,-.012,.001,.001]],{n:18,seg:18}),y0,y1,[.1,1,.35])],
  trim:[xf(HX(.021,.012),[.098,1.462,.066],[1.0,0,-.25])],gear:[xf(HX(.027,.006),[.098,1.460,.063],[1.0,0,-.25])],glow:[aim(loft([[0,0,0,.004,.003],[.10,0,0,.004,.003]],{n:4,seg:6}),[.118,1.474,.030],[.206,1.486,-.030],[0,1,0])]},{ex:[.2,.17,.06],anc:[.1,1.42,.05]},[3.08,3.08]);
 // แผ่นหลัง + ฐานแขนกลของปีก
 piece('spineplate',mount.chest,{main:[plate(T,{ax:'y',t0:.10,t1:.66,at:PI,w:lancet(.62),off:.020}),...[1,-1].map(s=>plate(T,{ax:'y',t0:.52,t1:.98,at:PI+s*.62,w:.34,off:.010}))],sub:[plate(T,{ax:'y',t0:.40,t1:.96,at:PI,w:lancet(.20),off:.026})],
  gear:[xf(HX(.030,.03),[.075,1.395,-.135],[-PI/2,0,0]),xf(HX(.030,.03),[-.075,1.395,-.135],[-PI/2,0,0])],glow:[1,-1].map(s=>plate(T,{ax:'y',t0:.16,t1:.60,at:PI+s*.34,w:.02,off:.0245,seg:2}))},{ex:[0,.1,-.3],t:3.1,anc:[0,1.3,-.1]})}

{ // แขนขวา: ปลอกแขนเพรียว แถบโคบอลต์เฉียง
 const r=[[-.035,.004,-.004,.040,.046],[.0,.004,-.002,.053,.057],[.05,.004,0,.056,.060],[.13,.002,0,.049,.053],[.205,0,0,.041,.045],[.245,0,0,.040,.043]];
 side('gaunt','fa','R',{psy:PSY(r,[{ax:'y',t0:.10,t1:.86,at:zig(2.7,2.3),off:.009,w:.03},{ax:'y',t0:.10,t1:.60,at:zig(.55,.35,2),off:.0092,w:.03}]),gear:SEAM(r,[{ax:'y',t0:.10,t1:.86,at:zig(2.7,2.3),off:.009,w:.03},{ax:'y',t0:.10,t1:.60,at:zig(.55,.35,2),off:.0092,w:.03}]),main:[loft(r,{ax:'y',n:26,seg:26,e:.92}),plate(r,{ax:'y',t0:.10,t1:.62,at:PI/2,w:lancet(.62),off:.007})],sub:[plate(r,{ax:'y',t0:.30,t1:.86,at:k=>.35+2.3*k,w:.24,off:.0085})],
  trim:[plate(r,{ax:'y',t0:.90,t1:.99,at:PI/2,w:1.5,off:.006,n:5,seg:16})],glow:[plate(r,{ax:'y',t0:.33,t1:.89,at:k=>.66+2.3*k,w:.035,off:.009,seg:2})]},{ex:[.19,.02,0],anc:[.03,-.1,0]},3.32);
 side('elbow','fa','R',{main:[aim(loft([[0,0,0,.022,.016],[.05,.002,.004,.030,.020],[.13,.004,0,.018,.012],[.20,.01,-.01,.001,.001]],{n:14,seg:16}),[.048,-.05,-.018],[.075,.145,-.060],[1,0,.2])]},{ex:[.14,.16,-.15],anc:[.04,0,-.03]},3.44);
 const h=[[.0,.002,.002,.028,.040],[.03,.004,.002,.031,.047],[.07,.004,.002,.030,.047],[.105,.002,.002,.023,.042]];
 side('hand','ha','R',{sub:[plate(h,{ax:'y',t0:0,t1:1,at:PI/2,w:1.25,off:.004,seg:16})],trim:[plate(h,{ax:'y',t0:.30,t1:.78,at:PI/2,w:lancet(.40),off:.009,n:12})]},{ex:[.13,-.03,0],anc:[.01,-.05,0]},3.48);

 // แขนซ้าย: ปืนใหญ่ติดโล่ซุ้มแหลม ใหญ่และยาวเลยมือ
 const g=[[-.075,.020,-.006,.040,.052],[-.03,.028,-.004,.070,.082],[.05,.034,0,.086,.098],[.16,.036,0,.088,.102],[.27,.034,0,.074,.088],[.345,.030,0,.060,.072],[.365,.028,0,.050,.060]];
 side('gaunt','fa','L',{psy:PSY(g,[1,-1].map(s=>({ax:'y',t0:.14,t1:.78,at:zig(PI/2+s*1.02,PI/2+s*1.28),off:.0105}))),gear:SEAM(g,[1,-1].map(s=>({ax:'y',t0:.14,t1:.78,at:zig(PI/2+s*1.02,PI/2+s*1.28),off:.0105}))),main:[loft(g,{ax:'y',n:30,seg:30,e:.88}),plate(g,{ax:'y',t0:.12,t1:.74,at:.0,w:.52,off:.009}),plate(g,{ax:'y',t0:.12,t1:.74,at:PI,w:.52,off:.009})],sub:[plate(g,{ax:'y',t0:.80,t1:.97,at:PI/2,w:3.1,off:.004,n:7,seg:30})],
  trim:[xf(HX(.020,.012),[.092,-.300,.052],[0,0,-1.35]),xf(HX(.020,.012),[.092,-.300,-.052],[0,0,-1.35])],glow:[plate(g,{ax:'y',t0:.2,t1:.72,at:.70,w:.03,off:.006,seg:2}),plate(g,{ax:'y',t0:.2,t1:.72,at:PI-.70,w:.03,off:.006,seg:2})]},{ex:[.24,.02,0],anc:[.05,-.1,0]},3.62);
 const sh=[[-.20,.118,0,.006,.004],[-.12,.128,0,.017,.046],[.0,.138,0,.022,.082],[.18,.140,0,.023,.092],[.36,.128,0,.019,.076],[.50,.108,0,.013,.044],[.60,.090,0,.004,.004]]; // โล่
 side('shield','fa','L',{psy:PSY(sh,[1,-1].map(s=>({ax:'y',e:1.12,t0:.16,t1:.90,at:k=>PI/2+s*(1.12-.25*k),off:.0045,w:.05}))),gear:SEAM(sh,[1,-1].map(s=>({ax:'y',e:1.12,t0:.16,t1:.90,at:k=>PI/2+s*(1.12-.25*k),off:.0045,w:.05}))),main:[loft(sh,{ax:'y',n:34,seg:26,e:1.12})],sub:[plate(sh,{ax:'y',e:1.12,t0:.34,t1:.92,at:PI/2,w:k=>lancet(.80)(k),off:.005})],trim:[plate(sh,{ax:'y',e:1.12,t0:.12,t1:.36,at:PI/2,w:lancet(.62,true),off:.006,n:14})],
  glow:[plate(sh,{ax:'y',e:1.12,t0:.42,t1:.80,at:PI/2,w:.09,off:.0075,seg:2})]},{ex:[.34,.05,0],anc:[.13,-.15,0]},3.74);
 const barrel=lathe([[.020,.0],[.034,.0],[.036,-.03],[.029,-.05],[.029,-.15],[.036,-.165],[.036,-.205],[.030,-.215],[.021,-.215],[.019,-.18]],20);
 side('cannon','fa','L',{sub:[xf(barrel,[.040,-.345,0])],
  gear:[xf(lathe([[0,0],[.045,0],[.050,-.012],[.040,-.03],[0,-.03]],24),[.036,-.338,0]),...[-.42,-.45,-.48].map(y=>xf(torus(.031,.004,6,20),[.040,y,0],[PI/2,0,0]))],glow:[xf(lathe([[0,0],[.019,0],[.019,-.004],[0,-.004]],18),[.040,-.545,0])]},{ex:[.10,-.24,0],anc:[.04,-.42,0]},3.78);
 side('hand','ha','L',{sub:[plate(h,{ax:'y',t0:0,t1:1,at:PI/2,w:1.25,off:.004,seg:16})]},{ex:[.13,-.03,0],anc:[.01,-.05,0]},3.50)}

{ // สะโพก: เข็มขัด ชายเกราะข้าง และธงซุ้มแหลมด้านหน้า
 const b=[[-1.045,0,0,.104,.086],[-1.01,0,0,.122,.100],[-.972,0,0,.128,.106]];
 const tab=(a,b,w,n)=>aim(loft([[0,0,0,w*.7,.012],[.05,0,.004,w,.016],[.12,0,.002,w*.8,.012],[.185,0,-.004,.001,.001]],{n:14,seg:16,e:1.1}),a,b,n);
 piece('belt',mount.hips,{main:[plate(b,{ax:'y',t0:0,t1:1,at:.62,w:.42,off:.010}),plate(b,{ax:'y',t0:0,t1:1,at:-.62,w:.42,off:.010}),plate(b,{ax:'y',t0:0,t1:1,at:PI,w:.80,off:.010,seg:16}),tab([0,1.012,.112],[0,.835,.128],.040,[0,.05,1])],
  gear:[loft(b,{ax:'y',n:8,seg:32,cap:false})],trim:[xf(HX(.022,.012),[0,1.004,.126],[PI/2,0,0])],glow:[aim(loft([[0,0,0,.004,.004],[.07,0,0,.004,.004]],{n:4,seg:6}),[0,.965,.133],[0,.890,.138],[0,0,1])]},{ex:[0,-.03,.24],t:4.72,anc:[0,1,.1]});
 const s=[[-1.02,.112,-.004,.024,.050],[-.96,.140,-.006,.032,.074],[-.88,.152,-.012,.030,.076],[-.80,.150,-.020,.018,.050],[-.735,.142,-.030,.002,.003]];
 pair('skirt','hips',{main:[loft(s,{ax:'y',n:22,seg:22,e:.95})],sub:[plate(s,{ax:'y',e:.95,t0:.26,t1:.90,at:PI/2,w:lancet(.95),off:.005})],glow:[plate(s,{ax:'y',e:.95,t0:.34,t1:.74,at:PI/2,w:.06,off:.008,seg:2})]},{ex:[.27,-.05,0],anc:[.14,.93,0]},[4.86,4.80]);
 pair('tail','hips',{main:[tab([.058,1.008,-.100],[.082,.830,-.150],.044,[.2,.1,-1])],trim:[aim(loft([[0,0,0,.005,.004],[.05,0,0,.005,.004]],{n:4,seg:6}),[.066,.975,-.126],[.074,.920,-.142],[.2,.1,-1])]},{ex:[.13,-.06,-.27],anc:[.06,.95,-.09]},[4.98,4.93]);
 const nz=(x,y,z,k=1)=>xf(lathe([[.012,.03],[.021,.02],[.025,0],[.033,-.045],[.029,-.045],[.020,-.005],[0,.0]]),[x,y,z],[.4,0,0],[k,k,k]);
 piece('back',mount.spine,{main:[loft([[-1.20,0,-.112,.050,.022],[-1.16,0,-.128,.070,.034],[-1.11,0,-.128,.062,.030],[-1.08,0,-.115,.040,.018]],{ax:'y',n:14,seg:24,e:.85})],gear:[nz(.05,1.125,-.155,.9),nz(-.05,1.125,-.155,.9)],glow:[xf(new THREE.CapsuleGeometry(.004,.05,4,8),[0,1.145,-.164],[0,0,PI/2])]},{ex:[0,.02,-.34],t:5.22,anc:[0,1.12,-.1]})}

const JETX=[.034,-.034];
{ // ขายักษ์ทรงระฆังหลายชั้น เริ่มกลางต้นขา
 const th=[[.165,.004,.002,.074,.080],[.185,.006,.002,.088,.094],[.25,.010,.002,.096,.101],[.33,.011,0,.095,.100],[.385,.010,-.002,.084,.090],[.40,.010,-.002,.074,.080]];
 pair('thigh','th',{psy:PSY(th,[{ax:'y',e:.9,t0:.12,t1:.90,at:zig(1.42,1.18),off:.0085},{ax:'y',e:.9,t0:.12,t1:.90,at:zig(-1.42,-1.18),off:.0085}]),gear:SEAM(th,[{ax:'y',e:.9,t0:.12,t1:.90,at:zig(1.42,1.18),off:.0085},{ax:'y',e:.9,t0:.12,t1:.90,at:zig(-1.42,-1.18),off:.0085}]),main:[loft(th,{ax:'y',n:26,seg:32,e:.9}),plate(th,{ax:'y',e:.9,t0:.10,t1:.84,at:.15,w:lancet(.60,true),off:.009}),plate(th,{ax:'y',e:.9,t0:.2,t1:.8,at:PI,w:.5,off:.008})],trim:[plate(th,{ax:'y',e:.9,t0:.22,t1:.30,at:PI/2,w:.7,off:.007,n:5})],
  glow:[plate(th,{ax:'y',e:.9,t0:.36,t1:.76,at:1.02,w:.025,off:.006,seg:2})]},{ex:[.20,.05,.06],anc:[.05,-.28,.06]},[4.62,4.56]);
 const f=[[-.075,.006,.004,.066,.074],[-.05,.008,.004,.085,.093],[.02,.013,-.002,.100,.108],[.11,.017,-.012,.110,.122],[.20,.017,-.020,.112,.126],[.29,.014,-.014,.102,.113],[.355,.009,-.006,.089,.098],[.385,.006,-.002,.078,.086]];
 pair('shin','sh',{psy:PSY(f,[{ax:'y',e:.88,t0:.10,t1:.95,at:zig(1.02,.86,4),off:.0085},{ax:'y',e:.88,t0:.10,t1:.95,at:zig(-1.02,-.86,4),off:.0085},{ax:'y',e:.88,t0:.20,t1:.92,at:zig(-1.9,-1.7),off:.0085}]),gear:SEAM(f,[{ax:'y',e:.88,t0:.10,t1:.95,at:zig(1.02,.86,4),off:.0085},{ax:'y',e:.88,t0:.10,t1:.95,at:zig(-1.02,-.86,4),off:.0085},{ax:'y',e:.88,t0:.20,t1:.92,at:zig(-1.9,-1.7),off:.0085}]),main:[loft(f,{ax:'y',n:40,seg:36,e:.88}),plate(f,{ax:'y',e:.88,t0:.42,t1:.97,at:.0,w:lancet(.66,true),off:.012}),plate(f,{ax:'y',e:.88,t0:.16,t1:.60,at:2.25,w:lancet(.44),off:.010})],
  sub:[plate(f,{ax:'y',e:.88,t0:.02,t1:.50,at:0,w:lancet(.62),off:.020}),...[.34,.42,.50].map((t,i)=>plate(f,{ax:'y',e:.88,t0:t,t1:t+.045,at:1.36,w:.36-i*.05,off:.009,n:5}))],
  trim:[aim(loft([[0,0,0,.020,.010],[.05,0,.004,.017,.010],[.15,0,0,.001,.001]],{n:10,seg:12,e:1.2}),[0,.010,.112],[0,.145,.165],[0,0,1]),plate(f,{ax:'y',e:.88,t0:.06,t1:.36,at:0,w:lancet(.16),off:.026,n:14,seg:6}),plate(f,{ax:'y',e:.88,t0:.80,t1:.86,at:1.35,w:.55,off:.008,n:5})],
  glow:[plate(f,{ax:'y',e:.88,t0:.60,t1:.94,at:.80,w:.022,off:.007,seg:2}),plate(f,{ax:'y',e:.88,t0:.60,t1:.94,at:-.80,w:.022,off:.007,seg:2}),...[.385,.465].map(t=>plate(f,{ax:'y',e:.88,t0:t+.004,t1:t+.026,at:1.36,w:.28,off:.004,n:4}))]},{ex:[0,.02,.25],anc:[0,-.2,.06]},[4.32,4.02]);
 // ท่อไอพ่นแนวตั้งหลังน่อง
 const pipe=x=>xf(lathe([[0,.13],[.012,.13],[.020,.115],[.023,.06],[.021,-.02],[.026,-.045],[.026,-.075],[.034,-.125],[.029,-.125],[.020,-.07],[0,-.06]],18),[x,-.235,-.142],[.10,0,0]);
 pair('jet','sh',{gear:JETX.map(x=>pipe(.014+x)),main:[loft([[.03,.016,-.105,.040,.020],[.07,.016,-.128,.066,.034],[.14,.016,-.142,.064,.034],[.19,.016,-.140,.046,.020]],{ax:'y',n:14,seg:24,e:.85}),...[1,-1].map(s=>aim(loft([[0,0,0,.016,.010],[.10,.004,0,.026,.014],[.24,0,0,.016,.010],[.34,-.01,0,.001,.001]],{n:16,seg:14}),[.016+s*.076,-.05,-.108],[.014+s*.078,-.385,-.150],[s,0,-.4]))],
  trim:[.105,.125].map(y=>loft([[y,.016,-.148,.040,.030],[y+.010,.016,-.148,.040,.030]],{ax:'y',n:3,seg:18,e:.85})),glow:JETX.map(x=>xf(torus(.027,.003,6,22),[.014+x,-.350,-.156],[PI/2+.10,0,0]))},{ex:[.09,.04,-.36],anc:[0,-.2,-.1]},[4.5,4.2]);
 // เท้าเกราะ: พื้นเรียบ ส้นและหัวเป็นขาว ตัวรองเท้าโคบอลต์
 const bt=[[-.125,-.052,0,.026,.034],[-.10,-.040,0,.050,.060],[-.03,-.026,0,.066,.071],[.05,-.036,0,.056,.073],[.13,-.054,0,.038,.066],[.185,-.066,0,.024,.048],[.215,-.076,0,.010,.022]],Z=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<-.086)p.setY(i,-.086);g.computeVertexNormals();return xf(g,[.004,0,0],[0,-PI/2,0])};
 pair('boot','ft',{sub:[Z(loft(bt,{n:28,seg:26,e:.8}))],main:[Z(plate(bt,{e:.8,t0:.66,t1:.99,at:PI/2,w:1.35,off:.008,seg:18})),Z(plate(bt,{e:.8,t0:.02,t1:.22,at:PI/2,w:1.5,off:.008,seg:18,n:8}))],gear:[ball(.052,[1,.9,1],[.002,.010,-.004]),xf(torus(.056,.008,8,28),[.002,.026,-.004],[PI/2,0,0])],
  trim:[Z(plate(bt,{e:.8,t0:.44,t1:.62,at:PI/2,w:lancet(.42),off:.006,n:10}))]},{ex:[.02,-.16,.10],anc:[0,-.03,.05]},[4.45,4.15])}

/* ───────── ปีก Lancet Binder 3 แฉก: แขนกลจากสะบัก → ดุมกังหันหกเหลี่ยม → กระเปาะเกราะหนา ───────── */
const HUB=[.330,1.560,-.215],wings=[],LEN=[1.06,1.12,1.22],wingM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uG:U.glow,uT:U.time,uO:U.od},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 uG;uniform float uT,uO;void main(){float t=p.x,w=p.y;float s=.8+.2*sin(t*26.-uT*11.+w*3.);float a=pow(1.-clamp(w,0.,1.),1.6)*(1.-smoothstep(.7,1.,t))*smoothstep(0.,.15,t);gl_FragColor=vec4(uG*a*s*.55*uO,1.);}`});
{const a=[.075,1.395,-.150],m=[.215,1.445,-.245];
 pair('hub','chest',{gear:[aim(loft([[0,0,0,.022,.022],[.08,0,0,.017,.017],[.17,0,0,.022,.022]],{n:10,seg:14}),a,m),ball(.030,[1,1,1],m),aim(loft([[0,0,0,.024,.020],[.10,0,0,.019,.016],[.165,0,0,.026,.022]],{n:10,seg:14}),m,HUB),xf(lathe([[0,.052],[.050,.052],[.058,.040],[.058,-.040],[.050,-.052],[0,-.052]],24),HUB,[PI/2,0,0])],
  main:[xf(lathe([[.052,.046],[.098,.030],[.112,.006],[.106,-.020],[.066,-.040],[.056,-.030]],36),HUB,[PI/2,0,0]),aim(loft([[0,0,0,.030,.020],[.06,.004,.004,.040,.024],[.16,.010,0,.022,.014],[.27,.02,-.01,.001,.001]],{n:18,seg:18,e:1.1}),[HUB[0]-.030,HUB[1]+.055,HUB[2]+.020],[HUB[0]-.085,HUB[1]+.330,HUB[2]-.030],[0,.1,1])],
  sub:[xf(HX(.047,.012),[HUB[0],HUB[1],HUB[2]+.052],[PI/2,0,0]),xf(HX(.047,.012),[HUB[0],HUB[1],HUB[2]-.052],[-PI/2,0,0])],trim:[xf(torus(.082,.007,8,40),[HUB[0],HUB[1],HUB[2]+.036])],glow:[xf(HX(.024,.012),[HUB[0],HUB[1],HUB[2]+.062],[PI/2,0,0]),xf(HX(.024,.012),[HUB[0],HUB[1],HUB[2]-.062],[-PI/2,0,0])]},{ex:[.12,.12,-.30],anc:HUB},[5.38,5.38])}
/* รูปทรงแฉกซ้าย (ยาวตาม +x, +z = ด้านหน้า) */
const POD=[
 ()=>{ // บน: แผ่นหนาปลายแหลมซ้อนสองชั้น
  const a=[[.05,0,0,.040,.036],[.14,.006,0,.092,.062],[.34,.022,-.004,.122,.070],[.58,.044,-.014,.094,.052],[.82,.078,-.030,.046,.026],[LEN[0],.120,-.046,.002,.002]],b=[[.20,.085,.0,.012,.016],[.32,.118,-.002,.040,.034],[.50,.142,-.010,.038,.028],[.74,.178,-.024,.002,.002]];
  return{psy:PSY(a,[0,PI].flatMap(z=>[{e:.95,t0:.12,t1:.90,at:k=>z?PI-(.70-.55*k):.70-.55*k,off:.0125}])),gear:SEAM(a,[0,PI].flatMap(z=>[{e:.95,t0:.12,t1:.90,at:k=>z?PI-(.70-.55*k):.70-.55*k,off:.0125}])),main:[loft(a,{n:34,seg:28,e:.95}),loft(b,{n:20,seg:18,e:1.05}),...[0,PI].map(z=>plate(a,{e:.95,t0:.10,t1:.80,at:z?PI-.30:.30,w:lancet(.42),off:.010}))],sub:[...[0,PI].map(z=>plate(a,{e:.95,t0:.22,t1:.74,at:z?PI+.62:-.62,w:lancet(.26),off:.007}))],
   trim:[0,PI].map(z=>plate(a,{e:.95,t0:.30,t1:.66,at:z?PI+.16:-.16,w:.035,off:.012,seg:3})),glow:[plate(a,{e:.95,t0:.16,t1:.78,at:-PI/2,w:.05,off:.005,seg:3})],
   vane:[]}},
 ()=>{ // กลาง: กระเปาะไอพ่นเรียว ช่องลมเรือง ปลายคาดทอง
  const a=[[.05,0,0,.038,.036],[.14,0,0,.076,.068],[.32,-.002,-.004,.100,.090],[.56,-.010,-.012,.084,.076],[.80,-.024,-.022,.052,.046],[1.0,-.038,-.030,.026,.022],[LEN[1],-.046,-.034,.002,.002]];
  const k=[[.16,-.092,-.012,.028,.028],[.26,-.112,-.018,.046,.044],[.40,-.112,-.020,.044,.042],[.50,-.106,-.018,.032,.030]];
  return{psy:PSY(a,[0,PI].flatMap(z=>[{e:.95,t0:.08,t1:.50,at:k=>z?PI+(.62-.2*k):-.62+.2*k,off:.0085},{e:.95,t0:.68,t1:.78,at:z,off:.005,w:.5}])),main:[loft(a,{n:36,seg:28,e:.95}),loft(k,{n:16,seg:20}),...[0,PI].map(z=>plate(a,{e:.95,t0:.08,t1:.56,at:z?PI-.42:.42,w:lancet(.52),off:.010}))],
   sub:[...[.52,.58,.64].flatMap(t=>[0,PI].map(z=>plate(a,{e:.95,t0:t,t1:t+.032,at:z?PI-.05:.05,w:.62,off:.006,n:4}))),plate(a,{e:.95,t0:.10,t1:.50,at:PI/2,w:lancet(.34),off:.008})],
   trim:[.80,.855].map(t=>plate(a,{e:.95,t0:t,t1:t+.024,at:0,w:PI*.99,off:.004,n:4,seg:26})),gear:[...SEAM(a,[0,PI].map(z=>({e:.95,t0:.08,t1:.50,at:k=>z?PI+(.62-.2*k):-.62+.2*k,off:.0085}))),xf(lathe([[0,.02],[.026,.02],[.034,0],[.044,-.05],[.038,-.05],[.026,-.005],[0,0]],20),[.150,-.100,-.050],[.9,0,0])],
   glow:[xf(torus(.036,.0035,6,24),[.150,-.128,-.086],[PI/2+.9,0,0]),...[.555,.615].flatMap(t=>[0,PI].map(z=>plate(a,{e:.95,t0:t,t1:t+.02,at:z?PI-.05:.05,w:.50,off:.0015,n:3})))],
   // ชุดครีบทองบน: แทรกระหว่างแฉกบน-กลาง
   vane:[0,1,2,3].map(i=>spike([.17+i*.022,.075+i*.008,-.02-i*.004],[.62-i*.035,.250+i*.085,-.045-i*.010],.0135,[0,0,1]))}},
 ()=>{ // ล่าง: แผงโค้งยาวถึงสะโพก ขอบในโคบอลต์หนา
  const a=[[.05,0,0,.038,.034],[.15,.006,-.006,.098,.054],[.36,.012,-.030,.138,.062],[.62,.012,-.052,.130,.056],[.88,.026,-.052,.088,.040],[1.08,.050,-.034,.036,.018],[LEN[2],.070,-.016,.002,.002]];
  return{psy:PSY(a,[0,PI].flatMap(z=>[{t0:.12,t1:.92,at:k=>z?PI-(.82-.45*k):.82-.45*k,off:.0125}])),gear:SEAM(a,[0,PI].flatMap(z=>[{t0:.12,t1:.92,at:k=>z?PI-(.82-.45*k):.82-.45*k,off:.0125}])),main:[loft(a,{n:38,seg:30,e:1.0}),...[0,PI].map(z=>plate(a,{t0:.10,t1:.86,at:z?PI-.46:.46,w:lancet(.44),off:.010}))],sub:[plate(a,{t0:.10,t1:.90,at:-PI/2,w:k=>lancet(1.02)(k),off:.009,seg:22})],
   trim:[...[0,PI].flatMap(z=>[plate(a,{t0:.44,t1:.62,at:k=>z?PI-(.02-.34*k):.02-.34*k,w:.055,off:.013,seg:3,n:10}),plate(a,{t0:.62,t1:.72,at:k=>z?PI-(-.32+.62*k):-.32+.62*k,w:.055,off:.013,seg:3,n:8})])],
   glow:[plate(a,{t0:.18,t1:.80,at:-PI/2,w:.05,off:.0125,seg:3})],
   // ชุดครีบทองล่าง: แทรกระหว่างแฉกกลาง-ล่าง
   vane:[0,1,2,3].map(i=>spike([.16+i*.024,.080+i*.004,-.018-i*.006],[.60-i*.045,.300+i*.070,-.060-i*.012],.0135,[0,0,1]))}}];
function quat(X,Z){X=X.clone().normalize();Z=Z.clone().addScaledVector(X,-Z.dot(X)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Z.clone().cross(X),Z))}
const mq=(q,s)=>s>0?q:new THREE.Quaternion(q.x,-q.y,-q.z,q.w);
/* el=มุมเงย sw=มุมลู่หลัง (องศา) ของแฉกซ้าย */
const podQ=(el,sw,tw=0)=>{el*=PI/180;sw*=PI/180;return quat(V(Math.cos(el)*Math.cos(sw),Math.sin(el),-Math.cos(el)*Math.sin(sw)),V(Math.sin(tw),0,Math.cos(tw)))};
const WING={fold:[[-72,30],[-80,55],[-86,70]],open:[[47,14],[3,16],[-62,20]],swift:[[40,34],[2,38],[-46,40]],wide:[[60,4],[10,2],[-46,6]]};
for(const s of[1,-1])for(let i=0;i<3;i++){
 const g=POD[i](),q={};for(const k in g)if(g[k].length)q[k]=g[k].map(x=>{strip(x);return s>0?x:mir(x)});
 const p=piece('wing'+(s>0?'L':'R')+i,mount.chest,q,{at:[s*HUB[0],HUB[1],HUB[2]-[.0,.012,.024][i]],ex:[0,0,0],t:5.55+i*.10,spin:0,anc:[s*.2,0,0]});
 const N=20,pp=[],ii=[];for(let k=0;k<N;k++)pp.push(k/(N-1),0,0,k/(N-1),1,0);for(let k=0;k<N-1;k++)ii.push(k*2,k*2+2,k*2+1,k*2+1,k*2+2,k*2+3);
 const L=LEN[i],piv=new THREE.Group(),e=new THREE.Mesh(geo(pp,ii),wingM);piv.scale.x=s;p.g.add(piv);e.position.set(.12,[.11,.07,.10][i],-.02);e.scale.set(L*.95,.001,1);e.frustumCulled=false;piv.add(e);
 p.wing={s,i,e,tip:[s*L,[.12,-.046,.07][i],[-.046,-.034,-.016][i]],jet:i==1?[.150,-.128,-.086]:null};for(const k in WING)p[k]=mq(podQ(...WING[k][i]),s);wings.push(p)}

/* ดาบพลังงาน */
const sword=piece('sword',mount.haR,{sub:[xf(lathe([[0,-.10],[.010,-.10],[.0125,-.09],[.0105,-.06],[.0105,.05],[.014,.062],[.017,.08],[0,.085]],14),[0,0,0],[0,0,-PI/2]),fin([[.07,-.014,.014,.022],[.14,-.02,.017,.018],[.34,-.010,.009,.012],[.52,-.001,.001,.002]])],trim:[aim(fin([[0,-.012,.012,.016],[.05,-.012,.010,.012],[.13,-.001,.001,.001]]),[.075,.006,0],[.0,.12,0]),aim(fin([[0,-.012,.012,.016],[.04,-.010,.010,.012],[.09,-.001,.001,.001]]),[.075,-.006,0],[.12,-.085,0]),xf(lathe([[.011,-.006],[.014,-.004],[.014,.004],[.011,.006]],14),[-.095,0,0],[0,0,PI/2])],glow:[xf(torus(.0125,.002,6,20),[.05,0,0],[0,PI/2,0])]},{at:[.027,-.103,0],ex:[.02,-.12,.10],t:6.55,spin:0,anc:[0,-.08,0]});
sword.g.quaternion.copy(quat(V(0,-.22,1),V(1,0,0)));sword.rot=sword.g.quaternion.clone();
// Zero Core Blade: ทรงคาตานะโค้งยาว ปลายตัดเฉียง มีเกลียวพลังงานหมุนรอบใบ
const CUR=x=>.046*Math.max(0,(x-.1)/1.38)**2,BL_R=[[.10,-.017,.017,.013],[.35,-.018,.017,.013],[.75,-.018,.016,.012],[1.15,-.017,.015,.010],[1.36,-.014,.015,.008],[1.50,.012,.016,.001]].map(([x,a,b,t])=>[x,a+CUR(x),b+CUR(x),t]);
const bladeM=new THREE.MeshBasicMaterial(),blade=new THREE.Group();sword.g.add(blade);add(blade,fin(BL_R,{n:26}),bladeM,false);
const auraM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uG:U.glow,uT:U.time},vertexShader:'varying vec3 p,n,v;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 p,n,v;uniform vec3 uG;uniform float uT;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.);float c=max(0.,(p.x-.1)/1.38);float a=atan(p.z,p.y-.046*c*c),h=pow(.5+.5*sin(a*2.+p.x*26.-uT*26.),10.);gl_FragColor=vec4(uG*(f*(.22+.08*sin(p.x*50.-uT*30.))+h*.85)+vec3(.5)*h*h,1.);}'});
const auraG=xf(new THREE.CylinderGeometry(.030,.036,1.44,20,22,true),[.82,0,0],[0,0,-PI/2]);{const p=auraG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=1-Math.pow(clamp((x-.1)/1.44),7);p.setY(i,p.getY(i)*1.05*k+CUR(x));p.setZ(i,p.getZ(i)*.85*k)}}
blade.add(new THREE.Mesh(auraG,auraM));

/* เปลวไอพ่น */
// พลาสมา: กรวย noise ไหลเร็ว มีแกนขาวและปล้องคลื่นกระแทก (shock diamond) ชัดขึ้นตอนบูสต์
const flameM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uG:U.glow,uT:U.time,uI:{value:0},uJ:{value:0}},
 vertexShader:'varying vec2 u;varying vec3 n,v;uniform float uT,uJ;void main(){u=vec2(uv.x,1.-uv.y);vec3 p=position;float w=u.y*u.y;p.xz*=1.+.35*uJ*u.y*(1.-u.y)*2.;p.x+=sin(uT*31.+u.y*9.)*.0016*w*(1.+uJ);p.z+=cos(uT*27.+u.y*8.)*.0016*w*(1.+uJ);vec4 m=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec2 u;varying vec3 n,v;uniform vec3 uG;uniform float uT,uI,uJ;${NOISE}void main(){float y=max(0.,1.-u.y),f=pow(abs(dot(normalize(n),normalize(v))),1.3);
  float k=n3(vec3(u.x*9.,u.y*(5.+uJ*4.)-uT*15.,uT))*.65+n3(vec3(u.x*21.,u.y*13.-uT*28.,uT*2.))*.35;
  float d=pow(.5+.5*cos(u.y*26.-uT*2.),6.)*smoothstep(.0,.1,u.y)*y*min(uJ,1.2);
  float a=pow(y,1.5)*f*(.4+1.05*k),core=pow(y,4.)*pow(f,3.);
  gl_FragColor=vec4((uG*(a*1.25+d*1.3)+mix(uG,vec3(1.),.75)*(core*2.2+d*f*.9))*uI,1.);}`});
const flames=[],fG=new THREE.CylinderGeometry(.024,.003,1,16,10,true).translate(0,-.5,0);
function flame(par,p,rx,l,w=1){const m=new THREE.Mesh(fG,flameM);m.position.set(...p);m.rotation.x=rx;m.l=l;m.w=w;m.frustumCulled=false;par.add(m);flames.push(m)}
for(const n of['L','R'])for(const x of JETX)flame(P['jet'+n].g,[(n=='L'?1:-1)*.014+x,-.352,-.168],.34,.46,1.25);
for(const x of[.05,-.05])flame(P.back.g,[x,1.098,-.178],.5,.4,.8);
// Vernier: หัวฉีดเสริมที่บ่าและหลังน่อง ติดเฉพาะตอนเร่ง
const VN=lathe([[0,.018],[.010,.018],[.015,.008],[.022,-.022],[.018,-.022],[.010,0],[0,.004]],14);
function vern(p,at,rx,l,w){add(p.g,xf(VN.clone(),at,[rx,0,0]),M.gear);const d=[at[0],at[1]-.022*Math.cos(rx),at[2]-.022*Math.sin(rx)];flame(p.g,d,rx,l,w);flames[flames.length-1].vn=1}
for(const[s,n]of[[1,'L'],[-1,'R']]){vern(P['collar'+n],[s*.135,1.452,-.062],1.25,.34,.75);vern(P['collar'+n],[s*.185,1.462,-.070],1.05,.28,.6);for(const x of[.088,-.060])for(const y of[-.20,-.29])vern(P['jet'+n],[s*x,y,-.135],.75,.26,.62)}
for(const w of wings)if(w.wing.jet)flame(w.g,[w.wing.s*w.wing.jet[0],w.wing.jet[1],w.wing.jet[2]],.9,.55,1.7);   // ไอพ่นท้ายกระเปาะปีก


export {addM,hands,wings,LEN,P,sword,quat,M,glove,pieces,brace,blade,flameM,flames,bladeM,ch,chM};

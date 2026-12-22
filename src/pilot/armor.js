// เกราะ IS, ปีก, ดาบ, เปลวไอพ่น
import {patch,THREE,PI,U,clamp,NOISE} from './shared.js';
import {H,add} from './head.js';
import {merge,lathe,xf,fin,torus,strip,cap,mir,shell,seam,ball,aim,edge,geo} from './geometry.js';
import {V} from '../core.js';
import {mount} from './body.js';

/* ───────── วัสดุ ───────── */
const M={main:patch(new THREE.MeshStandardMaterial({metalness:.3,roughness:.3}),{rim:.5,dis:true}),sub:patch(new THREE.MeshStandardMaterial({metalness:.72,roughness:.36}),{rim:.6,dis:true}),trim:patch(new THREE.MeshStandardMaterial({metalness:.85,roughness:.27}),{rim:.4,dis:true}),glow:patch(new THREE.MeshBasicMaterial(),{dis:true}),
 gear:patch(new THREE.MeshStandardMaterial({color:'#1b2129',metalness:.8,roughness:.32}),{rim:.6}),lamp:new THREE.MeshBasicMaterial(),brace:new THREE.MeshBasicMaterial()};
const glove=patch(new THREE.MeshStandardMaterial({color:'#0c0e12',roughness:.45,metalness:.2}),{rim:.5});

/* ที่คาดหูเรืองแสง */
for(const s of[1,-1]){const g=new THREE.Group();g.position.set(s*.083,1.622,-.012);g.rotation.z=-s*PI/2;H.add(g);
 add(g,merge([lathe([[0,.018],[.012,.018],[.0165,.013],[.023,.009],[.026,-.002],[.024,-.012]]),xf(fin([[0,-.012,.012,.012],[.05,-.011,.009,.009],[.105,-.002,.001,.002]]),[0,.008,-.012],[0,PI/2,0])]),M.gear);
 add(g,merge([xf(torus(.0195,.0017,6,32),[0,.0125,0],[PI/2,0,0]),xf(new THREE.CylinderGeometry(.007,.007,.002,18),[0,.0185,0])]),M.lamp,false)}
{const c=new THREE.CatmullRomCurve3([V(.086,1.615,-.02),V(.092,1.6,-.07),V(.05,1.59,-.118),V(0,1.588,-.13),V(-.05,1.59,-.118),V(-.092,1.6,-.07),V(-.086,1.615,-.02)]);add(H,strip(new THREE.TubeGeometry(c,40,.0045,6)),M.gear)}

/* มือ + นิ้ว */
const hands={};for(const[s,n]of[[1,'L'],[-1,'R']]){const m=mount['ha'+n],fs=[];
 [[.027,.036,.031],[.0095,.040,.034],[-.0085,.038,.032],[-.0255,.031,.026]].forEach(([z,a,b])=>{const k=new THREE.Group();k.position.set(0,-.088,z);m.add(k);add(k,xf(cap(.0083,a-.006),[0,-a/2,0]),glove);
  const j=new THREE.Group();j.position.y=-a;k.add(j);add(j,xf(cap(.0073,b-.006),[0,-b/2,0]),glove);const cl=add(j,merge([xf(fin([[0,-.0095,.0095,.017],[.02,-.008,.008,.014],[.05,-.0005,.0005,.001]],{n:8}),[0,-.006,0],[0,0,-PI/2]),]),M.sub);cl.rotation.y=PI/2;fs.push({k,j,cl})});
 const k=new THREE.Group();k.position.set(-s*.006,-.03,.03);k.rotation.set(-.75,0,-s*.25);m.add(k);add(k,xf(cap(.009,.03),[0,-.019,0]),glove);const j=new THREE.Group();j.position.y=-.038;k.add(j);add(j,xf(cap(.0078,.018),[0,-.013,0]),glove);
 hands[n]={s,fs,k,j,curl:.35}}

/* กำไล Catalyst ข้อมือขวา */
const brace=new THREE.Group();brace.position.y=-.206;mount.faR.add(brace);
add(brace,merge([lathe([[.0275,-.015],[.0335,-.0165],[.0375,-.008],[.0375,-.0035],[.0345,-.002],[.0345,.002],[.0375,.0035],[.0375,.008],[.0335,.0165],[.0275,.015]],40),xf(new THREE.CylinderGeometry(.0125,.016,.009,6),[-.0385,0,.0],[0,0,PI/2]),xf(new THREE.CylinderGeometry(.0085,.0105,.007,6),[.0,0,.0385],[PI/2,0,0])]),M.gear);
add(brace,merge([xf(torus(.0354,.0021,6,48),[0,0,0],[PI/2,0,0]),xf(torus(.0338,.0011,6,48),[0,.0168,0],[PI/2,0,0]),xf(torus(.0338,.0011,6,48),[0,-.0168,0],[PI/2,0,0]),xf(new THREE.CylinderGeometry(.0078,.0078,.0025,6),[-.044,0,0],[0,0,PI/2]),xf(new THREE.CylinderGeometry(.0052,.0052,.002,6),[0,0,.0427],[PI/2,0,0])]),M.brace,false);
const addM=(g,o=1)=>new THREE.MeshBasicMaterial({transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const chM=addM(),ch=[];for(let i=0;i<4;i++){const g=[torus(.07+i*.028,.0011,5,60)];for(let k=0;k<6+i*4;k++){const a=k/(6+i*4)*2*PI;g.push(xf(new THREE.BoxGeometry(.012,.003,.001),[Math.cos(a)*(.076+i*.028),Math.sin(a)*(.076+i*.028),0],[0,0,a]))}const m=new THREE.Mesh(merge(g),chM);m.visible=false;brace.add(m);ch.push(m)}

/* ───────── เกราะ IS: แยกเป็นชิ้น ───────── */
const pieces=[],P={};
function piece(name,par,parts,o){const g=new THREE.Group();g.name=name;par.add(g);for(const k in parts)if(parts[k].length)add(g,merge(parts[k]),M[k],k!='glow');
 const p={name,g,par,home:V(...(o.at||[0,0,0])),ex:V(...o.ex),from:V(...(o.from||o.ex)).multiplyScalar(o.from?1:3.4),t:o.t,fly:0,spin:o.spin??.9,lock:0,anc:V(...(o.anc||[0,0,0]))};pieces.push(p);P[name]=p;return p}
function pair(name,mn,parts,o,ts){for(const[s,n]of[[1,'L'],[-1,'R']]){const q={};for(const k in parts)q[k]=parts[k].map(g=>{strip(g);return s>0?g.clone():mir(g)});const f=a=>a&&[a[0]*s,a[1],a[2]];piece(name+n,mount[mn]||mount[mn+n],q,{...o,ex:f(o.ex),from:f(o.from),anc:f(o.anc),at:f(o.at),t:ts[s>0?0:1]})}}

{ // อก
 const R=[[1.215,.10,.102,.06],[1.25,.122,.116,.42],[1.30,.134,.127,.72],[1.35,.136,.126,.88],[1.39,.128,.110,.62],[1.425,.112,.092,.36]];
 const R2=[[1.19,.105,.093,.10],[1.24,.127,.108,.62],[1.30,.139,.119,.98],[1.36,.142,.118,1.12],[1.41,.128,.098,.80],[1.44,.115,.086,.5]];
 piece('chest',mount.chest,{main:[shell(R,{ridge:.09,rw:.34})],sub:[shell(R2)],trim:[seam(R,.52,.05,{a:7,b:17}),seam(R,-.52,.05,{a:7,b:17})],glow:[seam(R,.36,.013,{a:7,b:22,ridge:.09,rw:.34}),seam(R,-.36,.013,{a:7,b:22,ridge:.09,rw:.34})]},{ex:[0,.05,.34],t:2.95,anc:[0,1.3,.1]});
 const c=[0,1.325,.142];
 piece('core',mount.chest,{trim:[xf(lathe([[.022,-.004],[.034,-.006],[.037,.002],[.031,.011],[.024,.012],[.021,.006]],6),c,[PI/2-.1,0,0])],sub:[xf(lathe([[.0,-.012],[.040,-.012],[.043,-.006],[.036,.0],[0,0]],6),c,[PI/2-.1,0,0])],glow:[ball(.0205,[1,1,.55],[0,1.326,.147])]},{ex:[0,.08,.56],t:3.2,anc:[0,1.32,.14]});
 const cw=[[0,-.012,.022,.012],[.07,-.02,.028,.016],[.17,-.014,.022,.011],[.29,-.001,.001,.001]];
 pair('collar','chest',{main:[aim(fin(cw),[.055,1.385,.098],[.215,1.545,-.10],[.5,.35,1])],trim:[aim(fin([[0,-.008,.014,.009],[.08,-.014,.012,.01],[.2,-.001,.001,.001]]),[.07,1.36,.105],[.24,1.46,-.07],[.5,.4,1])],glow:[aim(edge(cw,true,.004,.005),[.055,1.385,.098],[.215,1.545,-.10],[.5,.35,1])]},{ex:[.2,.17,.06],anc:[.1,1.42,.05]},[3.08,3.08]);
 const bk=[[1.13,.05,.088,.12],[1.19,.108,.1,.5],[1.27,.13,.110,.85],[1.35,.134,.11,.95],[1.41,.12,.094,.7],[1.45,.09,.08,.3]];
 piece('spineplate',mount.chest,{sub:[shell(bk,{dir:PI,ridge:.12,rw:.2})],main:[aim(fin([[0,-.01,.01,.016],[.08,-.024,.024,.02],[.2,-.001,.001,.002]]),[0,1.42,-.125],[0,1.22,-.128],[0,0,-1])],glow:[seam(bk,.42,.014,{dir:PI,a:4,b:20}),seam(bk,-.42,.014,{dir:PI,a:4,b:20})]},{ex:[0,.1,-.3],t:3.1,anc:[0,1.3,-.1]})}

{ // แขน
 const o=[[.105,.030,.036,.14,-.012,.02],[.05,.052,.056,.62,-.006],[-.02,.062,.062,1.15],[-.10,.060,.061,1.45],[-.18,.050,.052,1.4],[-.25,.043,.047,1.05],[-.30,.030,.038,.10]];
 const i=[[.0,.044,.047,.7],[-.05,.054,.055,1.7],[-.14,.052,.054,1.85],[-.20,.043,.046,1.8],[-.235,.039,.042,1.4]];
 pair('gaunt','fa',{main:[shell(o,{dir:PI/2,ridge:.13,rw:.28})],glow:[seam(o,.62,.02,{dir:PI/2,a:6,b:21}),seam(o,-.62,.02,{dir:PI/2,a:6,b:21})],trim:[seam(o,.95,.055,{dir:PI/2,a:9,b:17}),seam(o,-.95,.055,{dir:PI/2,a:9,b:17})]},{ex:[.19,.02,0],anc:[.03,-.1,0]},[3.62,3.32]);
 pair('under','fa',{sub:[shell(i,{dir:-PI/2})]},{ex:[-.15,-.02,0],anc:[-.03,-.1,0]},[3.55,3.25]);
 const f=[[0,-.026,.016,.016],[.10,-.034,.018,.02],[.24,-.02,.012,.012],[.40,-.001,.001,.001]];
 pair('elbow','fa',{main:[aim(fin(f),[.05,-.12,-.032],[.115,.26,-.15],[1,0,.25])],trim:[aim(fin([[0,-.012,.012,.022],[.09,-.014,.01,.024],[.17,-.001,.001,.003]]),[.054,-.13,-.028],[.10,.06,-.085],[1,0,.25])],glow:[aim(edge(f,false,.005,.006),[.05,-.12,-.032],[.115,.26,-.15],[1,0,.25])]},{ex:[.14,.16,-.15],anc:[.04,0,-.03]},[3.74,3.44]);
 const h=[[.0,.020,.034,.5,.002],[-.03,.028,.043,1.1,.002],[-.065,.029,.045,1.15,.002],[-.095,.024,.042,.95,.002],[-.115,.018,.03,.3,.004]];
 pair('hand','ha',{main:[shell(h,{dir:PI/2,ridge:.1})],glow:[seam(h,0,.05,{dir:PI/2,a:6,b:18,ridge:.1})]},{ex:[.13,-.03,0],anc:[.01,-.05,0]},[3.78,3.48])}

{ // เอว + โครงหลัง
 const b=[[1.05,.108,.086,PI],[1.025,.128,.103,PI],[1.0,.140,.113,PI],[.978,.146,.117,PI]];
 piece('belt',mount.hips,{sub:[shell(b,{seg:40,n:10})],trim:[shell(b.slice(1).map(r=>[r[0]+.012,r[1]+.006,r[2]+.006,.5]),{n:8}),shell(b.slice(1).map(r=>[r[0]+.012,r[1]+.006,r[2]+.006,.4]),{n:8,dir:PI})],main:[aim(fin([[0,-.034,.034,.014],[.05,-.03,.03,.02],[.15,-.001,.001,.003]]),[0,1.012,.116],[0,.865,.118],[0,.05,1])],glow:[shell([[1.012,.139,.111,PI],[1.007,.1405,.1125,PI]],{seg:40,n:3,th:.004})]},{ex:[0,-.03,.24],t:4.72,anc:[0,1,.1]});
 const s=[[1.03,.150,.105,.30],[.97,.170,.125,.72],[.88,.190,.135,.82],[.77,.198,.13,.62],[.66,.198,.115,.32],[.56,.194,.10,.02]];
 pair('skirt','hips',{main:[shell(s,{dir:PI/2+.12,ridge:.07,rw:.22})],trim:[seam(s,.5,.035,{dir:PI/2+.12,a:7,b:15})],glow:[seam(s,-.36,.012,{dir:PI/2+.12,a:4,b:20}),seam(s,.36,.012,{dir:PI/2+.12,a:4,b:20})]},{ex:[.27,-.05,0],anc:[.14,.93,0]},[4.86,4.80]);
 const r=[[0,-.03,.03,.014],[.12,-.045,.04,.02],[.27,-.03,.026,.012],[.46,-.001,.001,.001]];
 pair('tail','hips',{sub:[aim(fin(r),[.052,1.0,-.108],[.115,.60,-.27],[.25,.3,-1])],glow:[aim(edge(r,true,.005,.006),[.052,1.0,-.108],[.115,.60,-.27],[.25,.3,-1])]},{ex:[.13,-.06,-.27],anc:[.06,.95,-.09]},[4.98,4.93]);
 const g={main:[ball(.075,[1.15,.72,.62],[0,1.10,-.135])],sub:[ball(.05,[2.5,.75,.7],[0,1.085,-.15]),xf(lathe([[.0,.03],[.03,.03],[.036,.012],[.036,-.02],[.024,-.034],[0,-.034]]),[.125,1.085,-.155],[0,0,PI/2]),xf(lathe([[.0,.03],[.03,.03],[.036,.012],[.036,-.02],[.024,-.034],[0,-.034]]),[-.125,1.085,-.155],[0,0,PI/2])],trim:[],glow:[xf(new THREE.TorusGeometry(.027,.003,6,30),[.158,1.085,-.155],[0,PI/2,0]),xf(new THREE.TorusGeometry(.027,.003,6,30),[-.158,1.085,-.155],[0,PI/2,0]),ball(.012,[2.2,.5,.6],[0,1.115,-.18])]};
 for(const x of[.05,-.05]){g.trim.push(xf(lathe([[.012,.03],[.02,.02],[.024,0],[.031,-.045],[.028,-.045],[.02,-.005],[0,.0]]),[x,1.045,-.172],[.45,0,0]))}
 piece('back',mount.spine,g,{ex:[0,.02,-.34],t:5.22,anc:[0,1.08,-.1]})}

{ // ขาไอพ่น
 const f=[[.165,.012,.070,.05,.012],[.10,.040,.074,.42,.010],[.03,.062,.080,.95,.006],[-.06,.068,.080,1.35],[-.17,.063,.074,1.5],[-.30,.051,.068,1.45,.002],[-.42,.043,.068,1.4,.008],[-.53,.040,.066,1.35,.014],[-.65,.028,.048,1.3,.02],[-.76,.013,.023,1.2,.024],[-.90,.002,.002,1,.026]];
 const c=[[.0,.052,.05,.3],[-.05,.065,.078,.95],[-.13,.070,.090,1.5],[-.24,.063,.086,1.7],[-.36,.049,.066,1.75],[-.48,.042,.055,1.75,.008],[-.60,.033,.046,1.75,.016],[-.72,.016,.025,1.7,.022],[-.84,.002,.002,1,.025]];
 pair('shin','sh',{main:[shell(f,{ridge:.12,rw:.3,n:40})],trim:[seam(f,1.0,.045,{a:7,b:15}),seam(f,-1.0,.045,{a:7,b:15})],glow:[seam(f,.62,.016,{a:4,b:20}),seam(f,-.62,.016,{a:4,b:20})]},{ex:[0,.02,.25],anc:[0,-.2,.06]},[4.32,4.02]);
 pair('calf','sh',{sub:[shell(c,{dir:PI,n:34})]},{ex:[.02,-.03,-.17],anc:[0,-.2,-.06]},[4.25,3.95]);
 const k=[[0,-.02,.02,.016],[.06,-.032,.03,.02],[.16,-.02,.018,.012],[.30,-.001,.001,.001]];
 pair('heel','sh',{trim:[aim(fin(k),[0,-.44,-.045],[0,-.72,-.16],[1,0,0])],sub:[aim(fin([[0,-.014,.014,.022],[.07,-.018,.018,.026],[.15,-.001,.001,.003]]),[0,-.41,-.05],[0,-.56,-.10],[1,0,0])]},{ex:[.03,-.12,-.2],anc:[0,-.45,-.04]},[4.45,4.15]);
 const w=[[0,-.024,.024,.014],[.11,-.044,.034,.02],[.26,-.028,.02,.012],[.46,-.001,.001,.001]];
 const noz=x=>[xf(lathe([[.0,.052],[.014,.05],[.022,.034],[.024,.0],[.026,-.02],[.034,-.075],[.030,-.075],[.021,-.02],[0,-.015]]),[x,-.205,-.118],[.42,0,0])];
 pair('jet','sh',{sub:[...noz(.03),...noz(-.03),ball(.05,[1.05,1.5,.62],[0,-.135,-.088])],main:[aim(fin(w),[.052,-.20,-.055],[.14,.24,-.20],[1,.1,.35])],trim:[aim(fin([[0,-.012,.012,.012],[.1,-.02,.016,.014],[.27,-.001,.001,.001]]),[.058,-.22,-.03],[.115,.05,-.09],[1,.1,.35])],glow:[aim(edge(w,false,.005,.006),[.052,-.20,-.055],[.14,.24,-.20],[1,.1,.35]),xf(torus(.0265,.0025,6,26),[.03,-.225,-.127],[PI/2+.42,0,0]),xf(torus(.0265,.0025,6,26),[-.03,-.225,-.127],[PI/2+.42,0,0])]},{ex:[.09,.04,-.36],anc:[0,-.2,-.08]},[4.5,4.2])}

/* ปีกใบมีด 8 ชิ้น */
const wings=[],LEN=[1.12,1.34,1.22,.95],EL=[68,43,17,-14],wingM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uG:U.glow,uT:U.time,uO:U.od},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 uG;uniform float uT,uO;void main(){float t=p.x,w=p.y;float s=.8+.2*sin(t*26.-uT*11.+w*3.);float a=pow(1.-clamp(w,0.,1.),1.6)*(1.-smoothstep(.7,1.,t))*smoothstep(0.,.15,t);gl_FragColor=vec4(uG*a*s*.55*uO,1.);}`});
for(const s of[1,-1])for(let i=0;i<4;i++){const L=LEN[i],w=1-.09*Math.abs(i-1);
 const A=[[.17,-.012*w,.016*w,.014],[.17+L*.13,-.05*w,.062*w,.022],[.17+L*.34,-.056*w,.058*w,.02],[.17+L*.66,-.030*w,.040*w,.012,-.01],[.17+L,.018,.020,.001,-.04]];
 const Bp=[[.23,-.004*w,.018*w,.030],[.17+L*.16,-.018*w,.050*w,.036],[.17+L*.36,-.018*w,.046*w,.032],[.17+L*.60,-.002*w,.032*w,.02,-.008],[.17+L*.80,.020*w,.024*w,.008,-.02]];
 const tr=[[.15+L*.10,-.056*w,-.022*w,.016],[.17+L*.24,-.074*w,-.03*w,.02],[.17+L*.44,-.056*w,-.034*w,.010]];
 const fl=g=>s>0?g:xf(g,[0,0,0],[PI,0,0]);
 const parts={sub:[fin(A,{n:26})],main:[fin(Bp,{n:22})],trim:[xf(lathe([[0,.02],[.012,.018],[.016,0],[.012,-.018],[0,-.02]],14),[.0,0,0],[PI/2,0,0]),fin([[0,-.010,.010,.016],[.1,-.008,.008,.014],[.21,-.006,.012,.012]],{n:6}),fin(tr,{n:12})],glow:[edge(A,true,.0075,.008),fin([[.17+L*.13,-.006,.0,.040],[.17+L*.3,-.007,.002,.038],[.17+L*.52,.0,.004,.026,-.006]],{n:12})]};
 const p=piece('wing'+(s>0?'L':'R')+i,mount.spine,parts,{at:[s*(.135-.012*i),1.125-.03*i,-.165-.012*i],ex:[0,0,0],t:5.55+i*.07,spin:0,anc:[s*.1,1.1-.03*i,-.15]});
 const N=20,pp=[],ii=[];for(let k=0;k<N;k++)pp.push(k/(N-1),0,0,k/(N-1),1,0);for(let k=0;k<N-1;k++)ii.push(k*2,k*2+2,k*2+1,k*2+1,k*2+2,k*2+3);
 const e=new THREE.Mesh(geo(pp,ii),wingM);e.position.set(.17+L*.1,.05*w,0);e.scale.set(L*1.0,.001,1);e.frustumCulled=false;p.g.add(e);
 p.wing={s,i,e};p.fold=quat(V(s*(.10+.07*i),-.93,-.36),V(s*.3,.3,-1));p.open=dirQ(EL[i],38,s);p.wide=dirQ([80,50,18,-22][i],20,s);wings.push(p)}
function quat(X,Z){X=X.clone().normalize();Z=Z.clone().addScaledVector(X,-Z.dot(X)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Z.clone().cross(X),Z))}
function dirQ(el,sw,s){el*=PI/180;sw*=PI/180;return quat(V(s*Math.cos(el)*Math.cos(sw),Math.sin(el),-Math.cos(el)*Math.sin(sw)-.28),V(s*.45,-.1,s>0?1:-1).multiply(V(s>0?1:-1,1,1)))}

/* ดาบพลังงาน */
const sword=piece('sword',mount.haR,{sub:[xf(lathe([[0,-.10],[.010,-.10],[.0125,-.09],[.0105,-.06],[.0105,.05],[.014,.062],[.017,.08],[0,.085]],14),[0,0,0],[0,0,-PI/2]),fin([[.07,-.014,.014,.022],[.14,-.02,.017,.018],[.34,-.010,.009,.012],[.52,-.001,.001,.002]])],trim:[aim(fin([[0,-.012,.012,.016],[.05,-.012,.010,.012],[.13,-.001,.001,.001]]),[.075,.006,0],[.0,.12,0]),aim(fin([[0,-.012,.012,.016],[.04,-.010,.010,.012],[.09,-.001,.001,.001]]),[.075,-.006,0],[.12,-.085,0]),xf(lathe([[.011,-.006],[.014,-.004],[.014,.004],[.011,.006]],14),[-.095,0,0],[0,0,PI/2])],glow:[xf(torus(.0125,.002,6,20),[.05,0,0],[0,PI/2,0])]},{at:[.027,-.103,0],ex:[.02,-.12,.10],t:6.55,spin:0,anc:[0,-.08,0]});
sword.g.quaternion.copy(quat(V(0,-.22,1),V(1,0,0)));sword.rot=sword.g.quaternion.clone();
const BL_R=[[.10,-.021,.019,.012],[.30,-.024,.021,.013],[.95,-.019,.017,.010],[1.18,-.012,.012,.007],[1.34,-.001,.001,.001]];
const bladeM=new THREE.MeshBasicMaterial(),blade=new THREE.Group();sword.g.add(blade);add(blade,fin(BL_R,{n:26}),bladeM,false);
const auraM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uG:U.glow,uT:U.time},vertexShader:'varying vec3 p,n,v;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 p,n,v;uniform vec3 uG;uniform float uT;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(uG*f*(.24+.10*sin(p.x*50.-uT*30.)),1.);}'});
const auraG=xf(new THREE.CylinderGeometry(.026,.034,1.26,18,12,true),[.72,0,0],[0,0,-PI/2]);{const p=auraG.attributes.position;for(let i=0;i<p.count;i++){const k=1-Math.pow(clamp((p.getX(i)-.1)/1.26),6);p.setY(i,p.getY(i)*1.15*k);p.setZ(i,p.getZ(i)*.75*k)}}
blade.add(new THREE.Mesh(auraG,auraM));

/* เปลวไอพ่น */
const flameM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uG:U.glow,uT:U.time,uI:{value:0}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=vec2(uv.x,1.-uv.y);vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec2 u;varying vec3 n,v;uniform vec3 uG;uniform float uT,uI;${NOISE}void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.4);float k=n3(vec3(u.x*9.,u.y*5.-uT*13.,uT));float a=pow(max(0.,1.-u.y),1.7)*f*(.45+.9*k);gl_FragColor=vec4(mix(uG,vec3(1.8),pow(max(0.,1.-u.y),6.)*.6)*a*uI,1.);}`});
const flames=[],fG=new THREE.CylinderGeometry(.024,.003,1,16,10,true).translate(0,-.5,0);
function flame(par,p,rx,l,w=1){const m=new THREE.Mesh(fG,flameM);m.position.set(...p);m.rotation.x=rx;m.l=l;m.w=w;m.frustumCulled=false;par.add(m);flames.push(m)}
for(const n of['L','R'])for(const x of[.03,-.03])flame(P['jet'+n].g,[x,-.262,-.145],.42,.42,1.1);
for(const x of[.05,-.05])flame(P.back.g,[x,1.012,-.188],.5,.5);

/* วงแหวน Echo ด้านหลัง (Overdrive) */

export {addM,hands,wings,LEN,P,sword,quat,M,glove,pieces,brace,blade,flameM,flames,bladeM,ch,chM};

// โซน 5: Sunken Cathedral — ซากวิหารจมหมอก และลานวงแหวนบอส
import {T} from './three.js';
import {hdr,mat} from './renderer.js';
import {addCyl} from './collision.js';
import {BOSS} from './layout.js';
import {CFG} from './config.js';
import {inst,mx,archFrame,light,later,flush} from './decor.js';
import {stoneMat,erode} from './world.js';

let sd=7331;const r2=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r2();
const {x:X,z:Z,y:Y,r:R}=BOSS,sea=CFG.sea;
{ // ลานวงแหวน
  const dark=mat(0x566074,.8,.1),rune=light(`float an=atan(lp.y,lp.x)/6.2832+.5,r=length(lp.xy);float g=step(.35,h1(vec2(floor(an*96.),floor(r*.6))))*step(.25,fract(an*96.))*(step(abs(r-46.),1.3)+step(abs(r-24.),.9));
    float ln=smoothstep(.35,.1,abs(r-50.))+smoothstep(.35,.1,abs(r-42.))+smoothstep(.3,.1,abs(r-26.5))+smoothstep(.3,.1,abs(r-21.5));c=vec3(.42,.28,1.5)*(ln+g*(.6+.4*sin(t*1.3+an*40.)))*.8;`);
  const top=new T.Mesh(new T.CylinderGeometry(R,R+5,14,64),dark);top.position.set(X,Y-7,Z);later(top);flush();addCyl(X,Z,R,sea-6,Y);
  inst(new T.CircleGeometry(R-2,72),rune,[mx(X,Y+.08,Z,0,1,1,1,-Math.PI/2)]);
}
{ // โถงกลาง: ซุ้มยักษ์สองแถวนำเข้าสู่ลาน + หอคอยหักรอบนอก
  const big=[],col=[],tower=[],spike=[],win=[],slab=[];
  for(let i=0;i<6;i++){const z=Z-R-26-i*24,h=i===1||i===4?.62:rr(.85,1.08);
    big.push(mx(X,sea-4,z,0,1,h,1,rr(-.03,.03),rr(-.03,.03)));for(const s of[-1,1]){addCyl(X+s*24,z,4,sea-6,sea+30*h);
      col.push(mx(X+s*46,sea+rr(6,18),z+rr(-4,4),i,1,rr(.5,1.15),1,rr(-.08,.08),rr(-.10,.10)));addCyl(X+s*46,z,4,sea-6,sea+18);
      win.push(mx(X+s*46,sea+2,z+12,Math.PI/2,1,rr(.7,1),1))}}
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9+.35,d=R+rr(26,48);if(Math.cos(a)<-.78)continue;const x=X+Math.sin(a)*d,z=Z+Math.cos(a)*d,h=rr(46,104),r=rr(6,10);
    tower.push(mx(x,sea-6+h/2,z,i,r,h,r,rr(-.09,.09),rr(-.09,.09)));addCyl(x,z,r*.95,sea-6,sea-8+h);if(i%2)spike.push(mx(x,sea-4+h+r*1.6,z,i,r*.95,r*3.6,r*.95,rr(-.12,.12),rr(-.12,.12)))}
  for(let i=0;i<46;i++){const a=rr(0,6.28),d=rr(R+8,R+110),s=rr(2,7);slab.push(mx(X+Math.sin(a)*d,sea+rr(-2,2),Z+Math.cos(a)*d,rr(0,6),s,s*rr(.4,1.4),s*rr(.6,1.6),rr(-.6,.6),rr(-.6,.6)))}
  inst(archFrame(27,30,5.5,7),stoneMat,big);inst(archFrame(9,15,1.8,3),stoneMat,win);
  inst(erode(new T.CylinderGeometry(3.6,4.6,38,12,8),.12,.1),stoneMat,col);inst(erode(new T.CylinderGeometry(.8,1.1,1,12,12),.16,.14),stoneMat,tower);inst(erode(new T.ConeGeometry(1,1,8,6),.14,.1),stoneMat,spike);
  inst(new T.BoxGeometry(1,1,1),stoneMat,slab);
  // ลำแสงม่วงลอดหน้าต่างกุหลาบ
  inst(new T.CylinderGeometry(5,15,70,20,1,true),light(`c=vec3(.30,.20,.95)*pow(max(u.y,0.),1.5)*(.14+.07*sin(u.x*50.+t*.4));`),[0,1,2].map(i=>mx(X+(i-1)*9,sea+30,Z-R-50-i*36,0,1,1,1,.35)));
}

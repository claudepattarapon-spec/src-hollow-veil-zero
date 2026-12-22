// อนิเมชันร่างคน (ยังไม่สวมเกราะ): วงจรก้าวจากคีย์มุมข้อต่อจริง 3 จังหวะ (เดิน/วิ่ง/สปรินต์) ผสมตามความเร็ว
import {clamp,ss,lerp} from './shared.js';
import {S} from './transform.js';

const D2R=Math.PI/180,TAU=Math.PI*2,N=96;
/* คีย์: [เฟส 0..1 (0 = ส้นเท้าแตะพื้น), สะโพก(+หน้า), เข่า(งอ), ปลายเท้า(+จิก)] หน่วยองศา */
const GAIT={
  walk:[[0,27,5,-16],[.12,22,17,0],[.30,5,7,0],[.50,-15,11,16],[.62,-6,38,42],[.76,17,58,14],[.90,29,22,-10]],
  run:[[0,31,17,-6],[.10,25,38,0],[.21,5,33,6],[.36,-21,14,36],[.50,-8,72,58],[.68,32,100,26],[.85,43,46,0]],
  sprint:[[0,36,25,4],[.09,27,41,8],[.18,2,33,14],[.29,-28,11,48],[.46,-12,94,68],[.66,50,118,32],[.84,62,56,4]]};
// แปลงเป็นตารางเรียบด้วย Hermite แบบคาบ
const table=K=>[1,2,3].map(c=>Float32Array.from({length:N},(_,i)=>{const p=i/N,n=K.length;let j=n-1;for(let q=0;q<n;q++)if(K[q][0]<=p)j=q;
  const at=q=>{const m=((q%n)+n)%n;return[K[m][0]+Math.floor(q/n),K[m][c]]},[a,b,e,f]=[at(j-1),at(j),at(j+1),at(j+2)],h=e[0]-b[0],t=(p-b[0])/h,m1=(e[1]-a[1])/(e[0]-a[0])*h,m2=(f[1]-b[1])/(f[0]-b[0])*h,t2=t*t,t3=t2*t;
  return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m1+(3*t2-2*t3)*e[1]+(t3-t2)*m2}));
const G=[table(GAIT.walk),table(GAIT.run),table(GAIT.sprint)];
const read=(T,p)=>{const x=(p-Math.floor(p))*N,i=x|0,t=x-i;return T[i%N]+(T[(i+1)%N]-T[i%N])*t};

const H={ph:0,v:0,lean:0,lv:0,stop:0,pv:0,bob:0,step:0,roll:0,jt:0,look:0};
const sway=(t,a,b,c)=>Math.sin(t*a)*.5+Math.sin(t*b+1.7)*.32+Math.sin(t*c+4.1)*.18;

/* เขียนท่าลง tg (รูปแบบเดียวกับ POSE ใน animation.js) คืนอัตราไล่ท่า */
function human(c,tg,t){
  const dt=c.dt,v0=H.v;H.v=v0+(c.v-v0)*(1-Math.exp(-11*dt));const v=H.v;                // เมตรจริงต่อวินาที
  const ac=dt>1e-4?(H.v-v0)/dt:0;H.stop+=((ac<-5&&!c.air?clamp((-ac-5)/16):0)-H.stop)*(1-Math.exp(-(ac<-5?14:5)*dt));
  const go=ss(v,.12,1.1),wR=ss(v,1.9,3.6),wS=ss(v,5.6,8.2),W=[1-wR,wR*(1-wS),wS],air=c.air;
  const stride=.92+.47*v;H.ph+=v/stride*dt*(1-air*.75);
  const mix=(k,p)=>(W[0]&&W[0]*read(G[0][k],p))+(W[1]&&W[1]*read(G[1][k],p))+(W[2]&&W[2]*read(G[2][k],p));
  // ฝีเท้า: แจ้งเมื่อส้นแตะพื้น
  const q=Math.floor(H.ph*2);if(q!==H.pv){H.pv=q;if(go>.5&&air<.3)H.step=1}

  /* ---------- ลำตัว ---------- */
  // โน้มตัวเป็นสปริงหน่วงน้อย: เร่งแล้วพุ่งนำ หยุดแล้วเอนกลับและแกว่งเข้าที่
  const goal=(W[0]*2.5+W[1]*9+W[2]*20)*D2R*go+clamp(ac*.012,-.16,.12);
  for(let i=0;i<2;i++){H.lv+=((goal-H.lean)*95-H.lv*12)*dt/2;H.lean+=H.lv*dt/2}
  const L=H.lean*(1-air),tw=(W[0]*5+W[1]*8+W[2]*11)*D2R*go,cs=Math.cos(H.ph*TAU),sn=Math.sin(H.ph*TAU);
  const idle=1-go,br=Math.sin(t*1.35),shf=sway(t,.23,.41,.67)*idle;                        // หายใจ / ถ่ายน้ำหนัก
  H.look+=((sway(t,.17,.31,.53)*.75*idle)-H.look)*(1-Math.exp(-2.2*dt));
  const hipZ=(.035+.045*shf)*idle+sn*.045*go*(1-wS*.4);
  tg[30]=L*.18;tg[31]=-cs*tw+.05*idle;tg[32]=hipZ;
  tg[33]=L*.42-.015*idle;tg[34]=cs*tw*1.05-.02*idle;tg[35]=-hipZ*.75;
  tg[36]=L*.40+br*-.022*idle;tg[37]=cs*tw*1.1;tg[38]=-hipZ*.45+c.yr*-.02*go;
  tg[39]=-L*.62+.03*idle+H.look*.06;tg[40]=-cs*tw*1.1+H.look-clamp(c.yr*.06,-.35,.35)*-1*go;tg[41]=.02*shf;

  /* ---------- ขา ---------- */
  const crouch=c.land*.95+H.stop*.30;
  for(const[s,o,d]of[[1,0,0],[-1,.5,1]]){                                                    // ซ้าย = เฟส 0, ขวา = ตรงข้าม
    const p=H.ph+o,rest=s>0?idle:0;
    let hp=mix(0,p)*go,kn=mix(1,p)*go,ft=mix(2,p)*go;
    hp+=idle*(s>0?9:-1.5);kn+=idle*(s>0?15:2.5);ft+=idle*(s>0?3:0);                          // ยืนพักขาเดียว อีกข้างหย่อนเข่า
    hp+=crouch*46+H.stop*10*s;kn+=crouch*86;ft*=1-crouch*.8;
    // กลางอากาศ: ถีบขึ้น (ขาหลังเหยียด เข่าหน้ายก) → ลอย (งอเข้าหาตัว) → เตรียมรับพื้น
    if(air>.01){const u=ss(c.up,.05,.45),dn=ss(-c.up,.15,.6),lead=s>0;
      const A=lead?[62,84,28]:[-16,16,52],F=lead?[44,72,22]:[8,46,34],D=lead?[24,26,2]:[10,20,6];
      const k=i=>lerp(lerp(F[i],A[i],u),D[i],dn);hp=lerp(hp,k(0),air);kn=lerp(kn,k(1),air);ft=lerp(ft,k(2),air)}
    const a=hp*D2R,b=(hp-kn)*D2R,w=(.075+.03*idle)*s*(1-wS*.7),i=12+d*6;
    tg[i]=w;tg[i+1]=-Math.cos(a);tg[i+2]=Math.sin(a);tg[i+3]=w*.45;tg[i+4]=-Math.cos(b);tg[i+5]=Math.sin(b);
    tg[26+d]=ft*D2R+L*.2;tg[28+d]=s*(.10+.14*idle)*(1-wS*.6)}

  /* ---------- แขน: สวนกับขา งอศอกตามความเร็ว ---------- */
  const amp=(W[0]*20+W[1]*34+W[2]*52)*go,el=W[0]*lerp(17,26,go)+W[1]*78+W[2]*86;
  for(const[s,o,d]of[[1,.5,0],[-1,0,1]]){
    const w=Math.cos((H.ph+o-.03)*TAU);let sh=w*amp-(W[1]*8+W[2]*10)*go+idle*(1.5+br*1.2),e=el+w*(W[0]*7+W[1]*14+W[2]*20)*go+idle*(s>0?4:0);
    let out=.20+.03*wR+idle*(.03+.012*br),inn=(.03+.26*wR*go)*(.55+.45*w);
    sh-=H.stop*16;e+=H.stop*26;out+=H.stop*.16+c.land*.28;e+=c.land*30;sh-=c.land*18;
    if(air>.01){const u=ss(c.up,.05,.45),dn=ss(-c.up,.1,.6),A=s>0?-38:58;sh=lerp(sh,lerp(lerp(8,A,u),-6,dn),air);e=lerp(e,lerp(lerp(48,74,u),34,dn),air);out=lerp(out,lerp(lerp(.55,.26,u),.82,dn),air);inn*=1-air}
    const a=sh*D2R,b=(sh+e)*D2R,i=d*6;
    tg[i]=s*out;tg[i+1]=-Math.cos(a);tg[i+2]=Math.sin(a);
    tg[i+3]=s*(out*.62-inn);tg[i+4]=-Math.cos(b);tg[i+5]=Math.sin(b)}
  tg[24]=0;tg[25]=.15;tg[42]=lerp(.42,1.0,wR*go);tg[43]=lerp(.38,1.0,wR*go);
  // ช่วงลอยของการวิ่ง: ยกตัว 2 ครั้งต่อรอบ (ส่วนยุบตัวตอนรับน้ำหนักมาจากการล็อกเท้ากับพื้นเอง)
  H.bob=(W[1]*.045+W[2]*.075)*go*(1-air)*Math.max(0,Math.cos((H.ph*2+.16)*TAU));
  return air>.2||c.land>.05?20:lerp(9,30,go)}

export {human,H};

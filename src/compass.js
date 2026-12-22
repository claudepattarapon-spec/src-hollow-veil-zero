// แถบเข็มทิศ + ป้ายโซน
import {$,angD} from './core.js';
import {P,view,goal,mood} from './state.js';
import {ARENA,SAFE_R,HANGAR,BOSS} from './layout.js';

// [ชื่อเต็ม, ชื่อย่อสำหรับแถบแคบ, x, z]
const MARKS=[['ACADEMY','ACAD',0,34],['HANGAR','HGR',HANGAR.x,HANGAR.z],['ARENA','ARENA',ARENA.x,ARENA.z],['CATHEDRAL','VEIL',BOSS.x,BOSS.z]];
const bar=$('compass');
const el=(cls,txt)=>{const e=document.createElement('span');e.className=cls;e.textContent=txt;bar.appendChild(e);return e};
const dirs=[['N',0],['E',-Math.PI/2],['S',Math.PI],['W',Math.PI/2]].map(([n,a])=>({e:el('dir',n),a}));
const marks=MARKS.map(([n,s,x,z])=>({n,s,x,z,e:el('mark',n)}));
const goalE=el('dir goal','◆');
const zoneOf=()=>mood.vault?'vault':Math.hypot(P.pos.x,P.pos.z)<SAFE_R?'safe':Math.hypot(P.pos.x-ARENA.x,P.pos.z-ARENA.z)<ARENA.zone?'combat':Math.hypot(P.pos.x,P.pos.z)>SAFE_R+230?'veil':'sky';
const NAMES={safe:'SAFE ZONE — ACADEMY',combat:'COMBAT SECTOR',veil:'THE VEIL — SIGNAL UNSTABLE',sky:'SKY ISLETS',vault:'RESTRICTED VAULT'};
let zone='',zt=0;
function stepCompass(dt){
  const w=bar.clientWidth,half=w/2;
  // +yaw = หันซ้าย จึงกลับเครื่องหมายเมื่อแปลงเป็นตำแหน่งบนจอ
  const at=a=>half-angD(view.yaw,a)/(Math.PI*.75)*half;
  for(const d of dirs){const x=at(d.a);d.e.style.display=x<8||x>w-8?'none':'';d.e.style.left=x+'px'}
  const list=marks.map(m=>{const h=m.e.offsetWidth/2+2,x=Math.max(h,Math.min(w-h,at(Math.atan2(m.x-P.pos.x,m.z-P.pos.z))));return{m,x}}).sort((a,b)=>a.x-b.x);
  bar.classList.toggle('indoor',!!mood.vault);
  const rows=[-99,-99,-99,-99];
  for(const{m,x}of list){let r=rows.findIndex(v=>x-v>(w<360?60:78));if(r<0)r=3;rows[r]=x;
    m.e.style.left=x+'px';m.e.style.top=12+r*10.2+'px';const s=(w<360?m.s:m.n)+' '+Math.round(Math.hypot(m.x-P.pos.x,m.z-P.pos.z))+'m';if(m.e.textContent!==s)m.e.textContent=s}
  goalE.style.display=goal.on?'':'none';if(goal.on)goalE.style.left=Math.max(8,Math.min(w-8,at(Math.atan2(goal.x-P.pos.x,goal.z-P.pos.z))))+'px';
  const z=zoneOf();if(z!==zone){zone=z;zt=3.5;const b=$('zone');b.textContent=NAMES[z];b.dataset.z=z}
  zt=Math.max(zt-dt,0);$('zone').style.opacity=zt>0?Math.min(zt*2,1):0;
}

export {stepCompass,zoneOf};

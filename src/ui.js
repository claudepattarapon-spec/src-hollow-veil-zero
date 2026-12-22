// HUD, วิทยุ, เมนู Tuning
import {LINES} from './story.js';
import {$,_a,_b,clamp,rnd} from './core.js';
import {A} from './audio.js';
import {cam} from './renderer.js';
import {W,H,P,running,time} from './state.js';
import {foes,nearest,boss} from './combat.js';
import {suited} from './suit.js';
import {CFG,TUNE,tune} from './config.js';

let li=0,rT=0,rD=4.6,rTxt='';
function radio(msg,who){rTxt=msg||LINES[li++%LINES.length];rD=msg?9:4.6;rT=rD;$('radio').querySelector('b').textContent=who||'ZERO';$('radio').classList.add('on');A.radio()}

/* ===== HUD ===== */
const txt=(id,s)=>{const e=$(id);if(e.textContent!==s)e.textContent=s};
function project(p){_a.copy(p).project(cam);const beh=_b.copy(p).applyMatrix4(cam.matrixWorldInverse).z>0;let x=_a.x,y=_a.y;if(beh){x=-x;y=-y}
  const off=beh||Math.abs(x)>1||Math.abs(y)>1;if(off){const k=Math.max(Math.abs(x),Math.abs(y),.001);x/=k;y/=k}
  const m=26;const X=clamp((x+1)/2*W,m,W-m);return{x:X,y:clamp((1-y)/2*H,off?(X<290?100:X>W-90?84:m):m,H-m),off,a:Math.atan2(x*W,y*H)}}
function hud(dt){
  $('shB').style.transform=`scaleX(${P.sh/100})`;txt('shN',String(Math.ceil(P.sh)));$('shB').style.background=P.sh<20?'var(--hot)':'';
  $('enB').style.transform=`scaleX(${P.en/100})`;txt('enN',String(Math.ceil(P.en)));const ec=P.hot>0?'#ff5a36':P.en<25?'#ff9a2e':'#ffd35c';$('enB').style.background=ec;
  $('arcE').setAttribute('stroke-dasharray',P.en.toFixed(1)+' 200');$('arcE').setAttribute('stroke',ec);$('arc').style.opacity=P.en>99.5?0:1;
  txt('kills','ทำลายแล้ว '+P.kills);
  const a=$('alert'),k=P.down>0?'d'+Math.ceil(P.down):P.hot>0?'h'+P.hot.toFixed(1):'';if(a.dataset.k!==k){a.dataset.k=k;a.innerHTML=P.down>0?`เกราะแตก<small>รีบูตใน ${Math.ceil(P.down)}</small>`:P.hot>0?`OVERHEAT<small>${P.hot.toFixed(1)} วิ</small>`:''}
  hurtT=Math.max(hurtT-dt*2.4,0);$('hurt').style.opacity=Math.max(hurtT*.9,P.sh<20&&running?.35+Math.sin(time*6)*.12:0);
  hitT=Math.max(hitT-dt*6,0);$('hitm').setAttribute('opacity',hitT.toFixed(2));$('ret').style.opacity=P.lock?0:1;
  $('boss').hidden=boss.hp<=0;if(boss.hp>0)$('bossB').style.transform=`scaleX(${boss.hp/boss.max})`;
  for(const f of foes){const s=project(f.pos);f.mk.style.display=f.hp>0&&(s.off||f!==P.lock)?'':'none';f.mk.style.transform=`translate(${s.x}px,${s.off?s.y:Math.max(s.y-34,20)}px) rotate(${s.off?s.a:Math.PI}rad)`}
  const L=$('lock');L.hidden=!P.lock;if(P.lock){const s=project(P.lock.pos),d=P.lock.pos.distanceTo(P.pos),z=clamp(2300/d,46,130)*(1+hitT*.12);L.style.transform=`translate(${s.x}px,${s.y}px)`;L.style.width=L.style.height=z+'px';L.style.margin=-z/2+'px';$('lockD').setAttribute('transform',`rotate(${time*50%360} 50 50)`);$('lkH').style.transform=`scaleX(${Math.max(P.lock.hp,0)/P.lock.max})`;txt('lkT',Math.round(d)+' m')}
  const near=P.lock||nearest();$('bSlash').classList.toggle('near',suited()&&!!near&&P.hot<=0&&near.pos.distanceTo(_a.copy(P.pos).setY(P.pos.y+3))<CFG.slashRange);
  for(const b of['bFly','bDash'])$(b).classList.toggle('off',P.hot>0||P.down>0);
  for(const b of['bFire','bSlash'])$(b).classList.toggle('off',!suited());
  if(rT>0){rT-=dt;const n=Math.floor((rD-rT)*26);txt('say',rTxt.slice(0,n));let p='M4 22';for(let i=1;i<=12;i++)p+=`L${4+i*3} ${(22+rnd(-1,1)*(n<rTxt.length+6?15:3)).toFixed(1)}`;$('wave').firstElementChild.setAttribute('d',p);if(rT<=0)$('radio').classList.remove('on')}
}
/* ===== เมนู Tuning ===== */
const fmt=(t,v)=>['en','vfov','mblur'].includes(t.k)?'×'+v.toFixed(1):String(v);
$('sl').innerHTML=TUNE.map(t=>`<label><span>${t.n}<output id="o-${t.k}"></output></span><input type="range" id="t-${t.k}" min="${t.min}" max="${t.max}" step="${t.step}"></label>`).join('');
const show=()=>{for(const t of TUNE){$('t-'+t.k).value=tune[t.k];$('o-'+t.k).textContent=fmt(t,tune[t.k])}};show();
const keep=()=>{try{localStorage.setItem('hv-tune',JSON.stringify(tune))}catch{}};
for(const t of TUNE)$('t-'+t.k).addEventListener('input',e=>{tune[t.k]=+e.target.value;$('o-'+t.k).textContent=fmt(t,tune[t.k]);keep()});
$('tb').addEventListener('click',()=>{const h=$('tune').hidden=!$('tune').hidden;$('tb').setAttribute('aria-expanded',String(!h))});
$('rst').addEventListener('click',()=>{for(const t of TUNE)tune[t.k]=t.d;show();keep()});
$('cpy').addEventListener('click',async e=>{const b=e.currentTarget,s=TUNE.map(t=>`${t.n}: ${tune[t.k]}`).join('\n');try{await navigator.clipboard.writeText(s);b.textContent='คัดลอกแล้ว'}catch{b.textContent='คัดลอกไม่ได้'}setTimeout(()=>b.textContent='คัดลอกค่า',1400)});
$('snd').addEventListener('change',e=>A.mute(!e.target.checked));
export const flashHit=()=>{hitT=1};
export const flashHurt=()=>{hurtT=1};
export const stopRadio=()=>{rT=0;$('radio').classList.remove('on')};
let hitT=0,hurtT=0;

export {project,radio,rTxt,hud,txt};

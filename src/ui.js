// HUD, วิทยุ, เมนู Tuning
import {LINES} from './story.js';
import {$,_a,_b,clamp,rnd} from './core.js';
import {A} from './audio.js';
import {cam} from './renderer.js';
import {W,H,P,running,time} from './state.js';
import {foes,nearest,boss,slashRange} from './combat.js';
import {V} from './core.js';
import {suited} from './suit.js';
import {CFG,TUNE,tune} from './config.js';

let li=0,rT=0,rD=4.6,rTxt='';
function radio(msg,who){rTxt=msg||LINES[li++%LINES.length];rD=msg?9:4.6;rT=rD;$('radio').querySelector('b').textContent=who||'ZERO';$('radio').classList.add('on');A.radio()}

/* ===== HUD ===== */
const txt=(id,s)=>{const e=$(id);if(e.textContent!==s)e.textContent=s};
function project(p){_a.copy(p).project(cam);const beh=_b.copy(p).applyMatrix4(cam.matrixWorldInverse).z>0;let x=_a.x,y=_a.y;if(beh){x=-x;y=-y}
  const off=beh||Math.abs(x)>1||Math.abs(y)>1;if(off){const k=Math.max(Math.abs(x),Math.abs(y),.001);x/=k;y/=k}
  const m=26;const X=clamp((x+1)/2*W,m,W-m);return{x:X,y:clamp((1-y)/2*H,off?(X<290?100:X>W-90?84:m):m,H-m),off,a:Math.atan2(x*W,y*H)}}
/* ===== ตัวเลขดาเมจ ===== */
const nums=Array.from({length:26},()=>{const e=document.createElement('span');e.className='dn';e.hidden=true;$('nums').appendChild(e);return{e,p:V(),t:0,x:0,s:1}});let ni=0,jdT=0;
let showN=true;try{showN=localStorage.getItem('hv-num')!=='0'}catch{}$('num').checked=showN;$('num').addEventListener('change',e=>{showN=e.target.checked;try{localStorage.setItem('hv-num',showN?'1':'0')}catch{}});
function dmgNum(p,v,kind){if(!showN)return;const n=nums[ni++%nums.length];n.p.copy(p);n.t=kind==='break'?1.1:.8;n.d=n.t;n.x=rnd(-34,34);n.y=rnd(-16,10);n.s=kind==='crit'?1.35:kind==='break'?1.3:kind==='hit'?1.1:.8;n.e.textContent=v;n.e.className='dn '+(kind||'');n.e.hidden=false}
function stepNums(dt){for(const n of nums){if(n.t<=0)continue;n.t-=dt;if(n.t<=0){n.e.hidden=true;continue}const k=1-n.t/n.d,s=project(n.p),z=n.s*(k<.12?.6+k/.12*.9:1.5-Math.min(1,(k-.12)*5)*.5);n.e.style.transform=`translate(${s.x+n.x*(.6+k)}px,${s.y+n.y-46*k}px) translate(-50%,-50%) scale(${z.toFixed(2)}) skewX(-9deg)`;n.e.style.opacity=s.off?0:Math.min(1,n.t*4)}}
const jdFlash=()=>{jdT=.95};
function hud(dt){
  $('shB').style.transform=`scaleX(${P.sh/100})`;txt('shN',String(Math.ceil(P.sh)));$('shB').style.background=P.sh<20?'var(--hot)':'';
  $('enB').style.transform=`scaleX(${P.en/100})`;txt('enN',String(Math.ceil(P.en)));const ec=P.hot>0?'#ff5a36':P.en<25?'#ff9a2e':'#ffd35c';$('enB').style.background=ec;
  $('arcE').setAttribute('stroke-dasharray',P.en.toFixed(1)+' 200');$('arcE').setAttribute('stroke',ec);$('arc').style.opacity=P.en>99.5?0:1;
  txt('kills','ทำลายแล้ว '+P.kills);
  const a=$('alert'),k=P.down>0?'d'+Math.ceil(P.down):P.hot>0?'h'+P.hot.toFixed(1):'';if(a.dataset.k!==k){a.dataset.k=k;a.innerHTML=P.down>0?`เกราะแตก<small>รีบูตใน ${Math.ceil(P.down)}</small>`:P.hot>0?`OVERHEAT<small>${P.hot.toFixed(1)} วิ</small>`:''}
  hurtT=Math.max(hurtT-dt*2.4,0);$('hurt').style.opacity=Math.max(hurtT*.9,P.sh<20&&running?.35+Math.sin(time*6)*.12:0);
  hitT=Math.max(hitT-dt*6,0);$('hitm').setAttribute('opacity',hitT.toFixed(2));$('ret').style.opacity=P.lock?0:1;
  const bo=boss.hp>0;$('boss').hidden=!bo;document.body.classList.toggle('bossing',bo);if(bo){$('bossB').style.transform=`scaleX(${boss.hp/boss.max})`;$('bossS').style.transform=`scaleX(${boss.stag>0?boss.stag/2.5:boss.sh/boss.shM})`;$('bossS').classList.toggle('stag',boss.stag>0);txt('bossP',boss.stag>0?'STAGGER':boss.rage?'PHASE 2':'PHASE 1')}
  for(const f of foes){const up=f.hp>0,s=up?project(f.pos):null;f.mk.style.display=up&&(s.off||(f!==P.lock&&f.boss))?'':'none';if(up)f.mk.style.transform=`translate(${s.x}px,${s.off?s.y:Math.max(s.y-34,20)}px) rotate(${s.off?s.a:Math.PI}rad)`;
    if(f.bar){const v=up&&!s.off&&f!==P.lock&&f.pos.distanceTo(P.pos)<150;f.bar.style.display=v?'':'none';if(v){f.bar.style.transform=`translate(${s.x}px,${s.y-30}px)`;f.bar.children[0].firstChild.style.transform=`scaleX(${f.sh/f.shM})`;f.bar.children[1].firstChild.style.transform=`scaleX(${f.hp/f.max})`;f.bar.classList.toggle('stag',f.stag>0)}}}
  const L=$('lock');L.hidden=!P.lock;if(P.lock){const s=project(P.lock.pos),d=P.lock.pos.distanceTo(P.pos),z=clamp(2300/d,46,130)*(1+hitT*.12);L.style.transform=`translate(${s.x}px,${s.y}px)`;L.style.width=L.style.height=z+'px';L.style.margin=-z/2+'px';$('lockD').setAttribute('transform',`rotate(${time*50%360} 50 50)`);$('lkH').style.transform=`scaleX(${Math.max(P.lock.hp,0)/P.lock.max})`;$('lkS').style.transform=`scaleX(${P.lock.sh/P.lock.shM})`;L.classList.toggle('stag',P.lock.stag>0);txt('lkT',(P.lock.stag>0?'STAGGER ':'')+Math.round(d)+' m')}
  const near=P.lock||nearest();$('bSlash').classList.toggle('near',suited()&&!!near&&P.hot<=0&&near.pos.distanceTo(_a.copy(P.pos).setY(P.pos.y+3))<slashRange());$('bSlash').classList.toggle('counter',P.counterT>0);txt('bSlash',P.counterT>0?'COUNTER':'SLASH'+(P.comboT>0&&P.combo?' '+(P.combo+1):''));
  // วงชาร์จมิสไซล์รอบปุ่ม FIRE และเป้า
  $('bFire').style.setProperty('--ch',P.charge.toFixed(3));const cg=$('chg');cg.hidden=P.charge<=0;if(P.charge>0){const s=P.lock?project(P.lock.pos):{x:W/2,y:H/2};cg.style.transform=`translate(${s.x}px,${s.y}px)`;$('chgR').setAttribute('stroke-dasharray',P.charge*100+' 200')}
  stepNums(dt);jdT=Math.max(jdT-dt,0);$('jd').style.opacity=Math.min(1,jdT*2.2);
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

export {dmgNum,jdFlash,project,radio,rTxt,hud,txt};

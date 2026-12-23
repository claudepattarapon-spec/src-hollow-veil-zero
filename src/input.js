// จอย ปุ่มทัช คีย์บอร์ด
import {$,clamp} from './core.js';
import {inp,P,running,W,H,keys,ui} from './state.js';
import {cycle,toggleLock,slash} from './combat.js';
import {pressDeploy,pressOD,armed} from './suit.js';
import {flyPress,dash} from './player.js';
import {A} from './audio.js';
import {ult} from './ultimate.js';
import {pilot} from './pilot/index.js';

const pad=$('pad'),nub=$('nub'),ptr=new Map();let joyId=null;
const joyMove=(p,x,y)=>{let dx=x-p.x,dy=y-p.y;const R=54,l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l}nub.style.transform=`translate(${dx}px,${dy}px)`;const m=Math.min(l/R,1),d=m<.14?0:(m-.14)/.86;inp.jx=l?dx/Math.min(l,R)*d:0;inp.jy=l?-dy/Math.min(l,R)*d:0};
const joyEnd=()=>{joyId=null;inp.jx=inp.jy=0;nub.style.transform='';pad.style.left=pad.style.top=pad.style.bottom=''};
const lookMove=(p,e)=>{const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(P.lock){p.sw+=dx;if(Math.abs(p.sw)>70&&!p.done){p.done=true;cycle(Math.sign(p.sw))}}else{inp.look[0]+=dx;inp.look[1]+=dy}};
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{
  if(!running||ui.modal)return;e.preventDefault();try{stage.setPointerCapture(e.pointerId)}catch{}
  if(e.pointerType!=='mouse'&&joyId===null&&e.clientX<W*.45){
    joyId=e.pointerId;const p={x:clamp(e.clientX,70,W),y:clamp(e.clientY,70,H-70),joy:1};
    // วงจอยย้ายมาอยู่ใต้นิ้ว
    pad.style.left=p.x-64+'px';pad.style.top=p.y-64+'px';pad.style.bottom='auto';ptr.set(e.pointerId,p);joyMove(p,e.clientX,e.clientY);
  }else ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,sw:0});
});
stage.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;p.joy?joyMove(p,e.clientX,e.clientY):lookMove(p,e)});
const up=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);if(p.joy)joyEnd()};
for(const n of['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(n,up);
// แตะจอระหว่างแปลงร่าง = ข้ามฉาก
stage.addEventListener('pointerdown',e=>{if(running&&pilot.S.mode==='deploying'&&pilot.S.t>.3){e.stopImmediatePropagation();e.preventDefault();pilot.skip()}},true);
const act={bDep:[()=>pressDeploy()],bOD:[()=>pressOD()],bFly:[()=>{inp.fly=true;flyPress()},()=>inp.fly=false],bFire:[()=>{inp.fire=true;if(running&&armed())P.fireTap=true},()=>inp.fire=false],bDash:[()=>{inp.runT=performance.now();inp.latch=false;inp.run=true;dash()},()=>{if(performance.now()-inp.runT<240&&!inp.latch)inp.latch=true;else inp.run=false}],bLock:[()=>toggleLock()],bSlash:[()=>slash()],bUlt:[()=>ult()]};
for(const id in act){const b=$(id);let pid=null,p;
  b.addEventListener('pointerdown',e=>{if(pid!==null||ui.modal||P.ult)return;e.preventDefault();e.stopPropagation();pid=e.pointerId;p={x:e.clientX,y:e.clientY,sw:0,done:true};try{b.setPointerCapture(pid)}catch{}b.classList.add('on');A.wake();act[id][0]()});
  b.addEventListener('pointermove',e=>{if(e.pointerId===pid&&!P.lock)lookMove(p,e)}); // ลากจากปุ่มก็หมุนกล้องได้
  const off=e=>{if(e&&e.pointerId!==pid)return;pid=null;b.classList.remove('on');act[id][1]?.()};
  for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);
  b.addEventListener('click',e=>{if(e.detail===0&&running&&!ui.modal)act[id][0](),act[id][1]?.()});
}
const KM={KeyG:'bDep',KeyV:'bOD',Space:'bFly',ShiftLeft:'bDash',ShiftRight:'bDash',KeyQ:'bLock',KeyJ:'bFire',KeyK:'bSlash',KeyR:'bUlt'};
addEventListener('keydown',e=>{if(!running||ui.modal||P.ult||e.repeat||e.target.matches?.('input'))return;keys[e.code]=1;const b=KM[e.code];if(b){e.preventDefault();if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();$(b).classList.add('on');act[b][0]()}});
addEventListener('keyup',e=>{keys[e.code]=0;const b=KM[e.code];if(b&&running){$(b).classList.remove('on');act[b][1]?.()}});
const clearInput=()=>{joyEnd();ptr.clear();inp.fly=inp.fire=inp.run=inp.latch=false;for(const k in keys)keys[k]=0;for(const b in act)$(b).classList.remove('on')};
addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();A.sleep()}else if(running)A.wake()});
for(const n of['contextmenu','gesturestart','dblclick','selectstart'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(e.cancelable&&!e.target.closest?.('#tune,#panel'))e.preventDefault()},{passive:false});
document.addEventListener('pointerup',()=>running&&A.wake());

export {clearInput,act};

// องก์ 1 "เสียงจากหลังม่าน": ลำดับภารกิจ เป้าหมาย และวงแหวนฝึกบิน (บทพูดอยู่ใน story.js)
import {T} from './three.js';
import {scene} from './renderer.js';
import {$,V} from './core.js';
import {P,running,ui,goal} from './state.js';
import {ARENA,BEACON,HANGAR} from './layout.js';
import {light} from './decor.js';
import {suited,cutting} from './suit.js';
import {spawnWave,foes} from './combat.js';
import {radio,project} from './ui.js';
import {zoneOf} from './compass.js';
import {playCine} from './camera.js';
import {hook,talk} from './interact.js';
import {ACT1} from './story.js';
import {A} from './audio.js';
import {burst,C} from './fx.js';

const KEY='hv-act1';
let st={step:0,pick:'',seen:false};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Number.isInteger(s.step)&&s.step>=0&&s.step<=8)st={step:s.step,pick:String(s.pick||''),seen:!!s.seen}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};

/* ===== วงแหวนฝึกบิน: รันเวย์ → ลานประลอง ===== */
const RINGS=[[165,14,-35],[215,30,-58],[262,46,-22],[312,34,30],[358,24,6]].map(p=>V(...p)),RR=9;
const ringM=RINGS.map((p,i)=>{const k={value:0,glsl:'uniform float k;'};
  const m=new T.Mesh(new T.TorusGeometry(RR,.42,8,48),light(`float s=fract(u.x*8.-t*.6);c=mix(vec3(.25,.6,.8),vec3(1.5,1.05,.4),k)*(.45+k*.7+pow(s,5.)*(.6+k));`,{k}));
  m.position.copy(p);m.lookAt(RINGS[i+1]||V(ARENA.x,ARENA.y+8,ARENA.z));m.visible=false;m.k=k;scene.add(m);return m});
let ring=0,ringPrev=V();

/* ===== วิทยุแบบต่อคิว ===== */
let queue=[],qt=0;
const lines=l=>{queue=l.slice();qt=.6};

/* ===== การ์ดชื่อองก์ ===== */
let cardT=0;
function card(top,big,sub,dur=5){$('cardTop').textContent=top;$('cardBig').textContent=big;$('cardSub').textContent=sub;$('card').hidden=false;$('card').style.opacity=0;cardT=dur;card.d=dur}

/* ===== ขั้นภารกิจ: at = เป้าหมาย, text = ข้อความ, done = เงื่อนไขผ่าน ===== */
const NPC=[-9,5,-6],TERM=[HANGAR.x-6,5,HANGAR.z],CON=[ARENA.x-54,ARENA.y+5,ARENA.z],BEA=[BEACON.x,BEACON.y+5,BEACON.z];
let k0=0,flag='',cool=0;
const kills=()=>P.kills-k0,alive=()=>foes.filter(f=>f.hp>0).length,needSuit=t=>suited()?t:'กด DEPLOY สวมเกราะก่อน';
const STEPS=[
  {at:()=>NPC,text:()=>'คุยกับครูฝึกหน้าหอคอย',done:()=>flag==='brief'},
  {at:()=>TERM,text:()=>'ลงทะเบียนเกราะที่ Hangar Terminal',done:()=>flag==='term'},
  {at:()=>null,text:()=>'ออกมาที่รันเวย์ แล้วกด DEPLOY',done:()=>suited()},
  {at:()=>RINGS[ring].toArray(),text:()=>needSuit(`บินลอดวงแหวน ${ring}/${RINGS.length}`),enter(){ring=0},
   tick(){ringM.forEach((m,i)=>{m.visible=i>=ring;m.k.value=i===ring?1:0});
     // วัดจากเส้นทางทั้งช่วงเฟรม กันพลาดตอนแดช
     const c=_p.copy(P.pos).setY(P.pos.y+3),r=RINGS[ring],d=_q.subVectors(c,ringPrev),l=d.lengthSq(),t=l>1e-6&&l<400?Math.min(1,Math.max(0,_r.subVectors(r,ringPrev).dot(d)/l)):1;
     if(suited()&&_r.copy(ringPrev).addScaledVector(d,t).distanceTo(r)<RR+1){burst(r,18,C.ice,30,1.6,.6);A.ready();ring++}
     ringPrev.copy(c)},
   done:()=>ring>=RINGS.length||(P.ground&&zoneOf()==='combat'),exit(){ringM.forEach(m=>m.visible=false);ring=0}},
  {at:()=>alive()?null:CON,text:()=>alive()?`กำจัด Hollow ${Math.min(kills(),3)}/3`:needSuit('เรียก Hollow ที่ Arena Console'),done:()=>kills()>=3},
  {at:()=>BEA,text:()=>needSuit('ตามสัญญาณไปที่ Veil Beacon'),done:()=>flag==='zero'},
  {at:()=>zoneOf()==='combat'?null:CON,text:()=>zoneOf()==='combat'?`ป้องกันลานประลอง ${Math.min(kills(),6)}/6`:needSuit('กลับไปป้องกันลานประลอง'),
   tick(dt){cool-=dt;if(suited()&&zoneOf()==='combat'&&!alive()&&kills()<6&&cool<=0&&P.down<=0){cool=3;spawnWave();A.alarm()}else if(alive())cool=2.5},done:()=>kills()>=6},
  {at:()=>NPC,text:()=>'กลับไปรายงานครูฝึก',done:()=>flag==='truth'||flag==='hide',exit(){st.pick=flag}},
];
const _p=V(),_q=V(),_r=V();
function enter(){k0=P.kills;flag='';cool=1;STEPS[st.step]?.enter?.()}
function advance(){STEPS[st.step].exit?.();st.step++;save();A.ready();enter();
  if(st.step===STEPS.length){end();return}lines(ACT1.radio[st.step]||[])}
function end(){lines([]);
  playCine([[0,[-70,70,-120],[0,55,34]],[.5,[60,95,60],[-60,40,300]],[1,[-20,60,200],[BEACON.x,40,BEACON.z]]],7,()=>{card('จบองก์ 1','เสียงจากหลังม่าน',ACT1.ending[st.pick]||'',7);lines(ACT1.after[st.pick]||[])})}
function restart(){Object.assign(st,{step:0,pick:''});save();enter()}

/* ===== ต่อกับจุดโต้ตอบ ===== */
hook.use=id=>{
  if(id==='term'&&st.step===1){flag='term';return false}
  if(id==='npc'&&st.step===0){talk('a1_brief');return true}
  if(id==='npc'&&st.step===7){talk('a1_report');return true}
  if(id==='npc'&&st.step===8){talk('a1_free');return true}
  if(id==='beacon'&&st.step===5){talk('a1_zero');return true}
  return false};
hook.pick=k=>{if(k==='restart')restart();else flag=k};

let began=false,shownTxt='';
function stepAct1(dt){
  if(!running)return;
  if(!began){began=true;enter();
    if(!st.seen){st.seen=true;save();playCine([[0,[-95,85,-190],[0,60,34]],[.45,[70,62,-120],[0,50,34]],[1,[14,12,-52],[0,14,20]]],6.5,()=>{card('องก์ 1','เสียงจากหลังม่าน','Hollow Veil');lines(ACT1.radio[0])})}}
  const s=STEPS[st.step],busy=ui.modal||cutting();
  if(s){if(!busy){s.tick?.(dt);if(s.done())advance()}}
  // วิทยุ
  if(queue.length&&!busy&&P.down<=0){qt-=dt;if(qt<=0){const[w,m]=queue.shift();radio(m,w);qt=Math.max(4.5,m.length/26+2.6)}}
  // การ์ด
  if(cardT>0){cardT-=dt;$('card').style.opacity=Math.max(0,Math.min(1,cardT,(card.d-cardT)*1.5));if(cardT<=0)$('card').hidden=true}
  // เป้าหมายบนจอ
  const n=STEPS[st.step],at=n?.at(),t=n?n.text():'';if(t!==shownTxt){shownTxt=t;$('objT').textContent=t;$('obj').hidden=!t}
  goal.on=!!at;if(at){goal.x=at[0];goal.z=at[2]}
  const mk=$('goal');mk.hidden=!at||busy;if(at&&!busy){const q=project(_p.set(...at));mk.style.transform=`translate(${q.x}px,${q.y}px)`;mk.lastElementChild.textContent=Math.round(Math.hypot(at[0]-P.pos.x,at[1]-5-P.pos.y,at[2]-P.pos.z))+'m'}
}

export {stepAct1,st as act1,RINGS};

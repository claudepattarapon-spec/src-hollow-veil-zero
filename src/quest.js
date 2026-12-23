// แคมเปญ 5 องก์: ลำดับภารกิจ การปลดล็อก จุดเกิด บันทึกความคืบหน้า และเมนูเลือกองก์
import {T} from './three.js';
import {scene} from './renderer.js';
import {$,V,clamp} from './core.js';
import {P,running,ui,goal,mood,unlock,view,shake} from './state.js';
import {SPAWN,DORM,HANGAR,RUNWAY,LIFT,ECHO,BOSS,VAULT,ARENA} from './layout.js';
import {light} from './decor.js';
import {pilot} from './pilot/index.js';
import {suited,cutting,modeUI} from './suit.js';
import {setLock,spawnWave,clearFoes,foes,spawnBoss,boss} from './combat.js';
import {radio,project,stopRadio} from './ui.js';
import {zoneOf} from './compass.js';
import {playCine,cancelCine,camT} from './camera.js';
import {hook,talk,menu,choice,close} from './interact.js';
import {RADIO,ENDING} from './story.js';
import {shatter,resetVault,setCrack,core,HOME,vaultState} from './vault.js';
import {A} from './audio.js';
import {cancelUlt} from './ultimate.js';
import {burst,C,ribs,jets} from './fx.js';

const KEY='hv-quest',ACTS=['ชีวิตไร้แกน','เสียงเรียกใต้ห้องนิรภัย','น่านฟ้าสีแดง','ความจริงหลังม่านหมอก','ผู้เฝ้าม่านหมอก'],EN=['THE UNBOUND','ECHO OF ZERO','FIRST DEPLOYMENT','INTO THE VEIL','THE VEIL WARDEN'];
/* จุดเกิด: [x,y,z,หันหน้า] */
const SPOT={dorm:[DORM.x-10,0,DORM.z,Math.PI/2],plaza:[SPAWN.x,0,SPAWN.z,0],vault:[VAULT.x,0,2,0],core:[VAULT.x,0,VAULT.core-20,0],lift:[LIFT.x,0,LIFT.z-6,Math.PI],hangar:[HANGAR.x-6,0,HANGAR.z,Math.PI/2],run:[RUNWAY.x0+6,.4,RUNWAY.z,Math.PI/2],ring:[BOSS.x,BOSS.y,BOSS.z-48,0]};
const FIELD={x:0,y:46,z:-60,zone:340};
let st={step:0,pick:'trust',b:0,free:false,seen:0},flag='',k0=0,T0=0,wave=0,queue=[],qt=0,siren=0,trans=null,bannerT=0,cardT=0,cardD=1,began=false,cineT=-1;
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Number.isInteger(s.step))st={...st,...s}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const lines=l=>{queue=(l||[]).slice();qt=.5},alive=()=>foes.filter(f=>f.hp>0).length,kills=()=>P.kills-k0,near=(q,r)=>Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<r,wear=t=>suited()?t:'กด DEPLOY สวมเกราะ';
const banner=(t,s)=>{$('banner').innerHTML='';$('banner').append(t,Object.assign(document.createElement('small'),{textContent:s||''}));$('banner').hidden=false;$('banner').style.opacity=0;bannerT=5};
function card(a,b,c,d=5){$('cardTop').textContent=a;$('cardBig').textContent=b;$('cardSub').textContent=c;$('card').hidden=false;$('card').style.opacity=0;cardT=cardD=d}
const actCard=i=>card('ACT '+(i+1)+' — '+EN[i],ACTS[i],'');
const at=(x,y,z)=>[x,y,z],ec=i=>at(ECHO[i].x,ECHO[i].y+5,ECHO[i].z),left=()=>[0,1,2].filter(i=>!(st.b>>i&1));

/* ===== ขั้นภารกิจ: act, sp=จุดเกิดเมื่อโหลด, at=เป้าหมาย, done=ผ่านเมื่อ, run=ทำงานแม้ระหว่างคัตซีน ===== */
const STEPS=[
  {id:'kai',act:0,sp:'dorm',at:()=>at(KAI.x,5,KAI.z),text:()=>'คุยกับคายที่ลานหอพัก',done:()=>flag==='kai'},
  {id:'prof',act:0,sp:'dorm',at:()=>at(PROF.x,5,PROF.z),text:()=>'ไปพบอาจารย์เวราที่ลานหน้าหอคอย',done:()=>flag==='prof'},
  {id:'lift',act:0,sp:'plaza',at:()=>at(LIFT.x,5,LIFT.z),text:()=>'ใช้ลิฟต์ที่ฐานหอคอยกลาง',done:()=>!!mood.vault&&!trans},
  {id:'walk',act:1,sp:'vault',at:()=>at(VAULT.x,8,VAULT.core),text:()=>'เดินเข้าไปที่แท่นกักเก็บ',done:()=>near({x:VAULT.x,z:VAULT.core},21)},
  {id:'zero',act:1,sp:'core',at:()=>null,text:()=>'...ไฟดับ',enter(){P.vel.set(0,0,0);wave=0},
    tick(){if(wave===0&&T0>.5){wave=1;mood.lit=0;A.boom();shake(.5)}else if(wave===1&&T0>1.9){wave=2;mood.lit=1;mood.vred=1;A.alarm();banner('CONTAINMENT FAILURE','แรงดัน Core เกินขีดจำกัด')}else if(wave===2&&T0>3.4){wave=3;talk('zero1',HOME)}else if(wave===3&&!flag&&!ui.modal)talk('zero4',HOME)},done:()=>flag==='trust'||flag==='doubt',exit(){st.pick=flag}},
  {id:'awaken',act:1,sp:'core',at:()=>null,text:()=>'',enter(){mood.lit=mood.vred=1;const s=SPOT.core;P.pos.set(s[0],0,s[2]);P.vel.set(0,0,0);P.yaw=view.yaw=0;camT.copy(P.pos);cineT=0;const X=VAULT.x,Z=VAULT.core;
      playCine([[0,[X+13,5,Z-20],[X,9,Z]],[.25,[X+7,8,Z-12],[X,8.5,Z]],[.5,[X-5.4,5.6,Z-13.6],[X-.6,4.2,Z-19]],[.75,[X-4.4,4.4,Z-15.6],[X-.6,3.4,Z-20]],[1,[X-3.2,4.8,Z-14.6],[X,4.0,Z-20]]],9,awakenEnd)},
    run(dt){if(cineT<0)return;const p=cineT;cineT+=dt;const t=cineT,hit=k=>p<k&&t>=k;setCrack(clamp(t/2.6,0,1));if(hit(.6)||hit(1.4)||hit(2.1)){A.cut();shake(.3)}
      if(hit(2.8)){shatter();A.boom();A.sfx.ping();shake(.8);pilot.S.flash=.5}
      if(t>3.6&&!unlock.brace){const k=clamp((t-3.6)/1.5,0,1),e=k*k*(3-2*k);pilot.brace.getWorldPosition(_a);core.position.lerpVectors(HOME,_a,e);core.position.y+=Math.sin(k*Math.PI)*2.4;core.scale.setScalar(1-.86*e);if(k>=1)attach()}
      if(unlock.brace)pilot.S.charge=Math.max(0,pilot.S.charge-dt*.42)},done:()=>cineT<0},
  {id:'ascend',act:2,sp:'core',at:()=>at(VAULT.x,5,-3),text:()=>'กลับไปที่ลิฟต์ ขึ้นสู่ผิวเกาะ',done:()=>!mood.vault&&!trans},
  {id:'bridge',act:2,sp:'lift',alert:1,at:()=>at(HANGAR.x-4,5,HANGAR.z),text:()=>'วิ่งข้าม Sky-Bridge ไปที่ Hangar',enter(){banner('BREACH DETECTED','HOLLOW INCURSION')},done:()=>near(HANGAR,13)},
  {id:'deploy',act:2,sp:'hangar',alert:1,at:()=>null,text:()=>'กด DEPLOY สวมเกราะ IS ครั้งแรก',done:()=>suited()},
  {id:'launch',act:2,sp:'hangar',alert:1,at:()=>at(RUNWAY.x1+10,14,RUNWAY.z),text:()=>wear('กด FLY ค้าง พุ่งออกจากรันเวย์'),done:()=>suited()&&!P.ground&&(P.pos.x>RUNWAY.x1-30||P.pos.y>26)},
  {id:'vanguard',act:3,sp:'run',alert:1,at:()=>null,text:()=>`กำจัดฝูง Hollow Vanguard ${Math.min(kills(),9)}/9`,enter(){wave=0;T0=0},
    tick(){if(!alive()&&T0>(wave?2:3)&&suited()&&P.down<=0&&kills()<9){spawnWave(kills()<4?4-kills():9-kills(),FIELD);wave++;T0=0;A.alarm()}else if(alive())T0=0},done:()=>kills()>=9},
  {id:'beacons',act:3,sp:'plaza',at(){const l=left().sort((a,b)=>Math.hypot(P.pos.x-ECHO[a].x,P.pos.z-ECHO[a].z)-Math.hypot(P.pos.x-ECHO[b].x,P.pos.z-ECHO[b].z));return l.length?ec(l[0]):null},text:()=>wear(`สแกน Ancient Echo Beacons ${3-left().length}/3`),
    tick(){if(flag==='scan'){flag='';st.b|=1<<scan;save();A.ready();burst(V(ECHO[scan].x,ECHO[scan].y+5,ECHO[scan].z),40,C.ice,30,1.6,1)}},done:()=>!left().length},
  {id:'gate',act:4,sp:'plaza',at:()=>at(BOSS.x,BOSS.y+10,BOSS.z),text:()=>wear('บินไปลานวิหารกลางม่านหมอก'),enter(){banner('OVERDRIVE UNLOCKED','กดปุ่ม OVERDRIVE เพื่อเร่งพลังเกราะ')},done:()=>suited()&&near(BOSS,70)},
  {id:'boss',act:4,sp:'ring',at:()=>boss.hp>0&&!near(BOSS,150)?at(BOSS.x,BOSS.y+10,BOSS.z):null,text:()=>'ปราบ Hollow Sovereign',enter(){wave=0},
    tick(){if(!wave&&T0>1&&near(BOSS,90)&&suited()){wave=1;P.sh=P.en=100;P.hot=0;spawnBoss();P.yaw=0;
      playCine([[0,[BOSS.x+26,BOSS.y+8,BOSS.z-24],[BOSS.x,BOSS.y+44,BOSS.z+20]],[.5,[BOSS.x+13,BOSS.y+26,BOSS.z-12],[BOSS.x,BOSS.y+38,BOSS.z+20]],[1,[BOSS.x-5,BOSS.y+32,BOSS.z-12],[BOSS.x,BOSS.y+36,BOSS.z+20]]],5,()=>setLock(boss));banner('HOLLOW SOVEREIGN','ผู้เฝ้าม่านหมอก')}},done:()=>wave===1&&boss.hp<=0},
  {id:'end',act:4,sp:'ring',at:()=>null,text:()=>'',enter(){wave=0},tick(){if(wave===0&&T0>2.6){wave=1;talk('end1',V(P.pos.x+Math.sin(P.yaw)*7,P.pos.y+4.6,P.pos.z+Math.cos(P.yaw)*7))}else if(wave===1&&!flag&&!ui.modal)talk('end3',V(P.pos.x+Math.sin(P.yaw)*7,P.pos.y+4.6,P.pos.z+Math.cos(P.yaw)*7))},done:()=>!!flag}];
const IX=Object.fromEntries(STEPS.map((s,i)=>[s.id,i])),KAI={x:DORM.x+6,z:DORM.z+5},PROF={x:-9,z:-6},_a=V();let scan=0;
function attach(){if(unlock.brace)return;unlock.brace=true;core.visible=false;vaultState.taken=true;pilot.S.charge=1;pilot.S.flash=.7;shake(.9);A.sfx.ping();A.sfx.boom();pilot.brace.getWorldPosition(_a);burst(_a,50,C.ice,18,1.1,.9)}
function awakenEnd(){if(!vaultState.broken)shatter();attach();cineT=-1;pilot.S.charge=0;mood.vred=1;card('UNIT ZERO-00','กำไลตอบสนองแล้ว','คุณมี Core เป็นครั้งแรก',4.5)}

/* ===== ปลดล็อกและสถานะโลกตามขั้น ===== */
function applyLocks(){const f=st.free,s=st.step;unlock.brace=f||s>IX.awaken;unlock.suit=f||s>=IX.deploy;unlock.od=f||s>=IX.gate;
  const c=document.body.classList;c.toggle('lock-suit',!unlock.suit);c.toggle('lock-od',!unlock.od);c.toggle('hint-deploy',!f&&s===IX.deploy)}
function placeAt(sp){const[x,y,z,yaw]=SPOT[sp];mood.vault=x>2000?1:0;P.pos.set(x,y,z);P.vel.set(0,0,0);P.ground=true;P.flying=false;P.lock=null;P.lunge=null;P.dashT=P.boostT=0;P.down=0;P.sh=P.en=100;P.hot=0;P.yaw=view.yaw=yaw;view.pitch=-.05;camT.copy(P.pos);for(const r of[...ribs,...jets])r.reset(P.pos)}
/* กระโดดไปขั้น i ทันที (โหลดเกม / เลือกองก์) */
function start(i){
  cancelCine();cancelUlt();clearFoes();lines([]);stopRadio();cineT=-1;trans=null;$('fade').style.opacity=0;ui.modal=false;st.step=Math.min(i,STEPS.length);const s=STEPS[st.step];
  if(s?.id==='awaken'){start(IX.zero);return}
  mood.vred=st.step>=IX.awaken&&st.step<=IX.ascend?1:0;mood.lit=1;resetVault(st.free||st.step>IX.awaken);mood.alert=s?.alert||0;
  applyLocks();pilot.reset();placeAt(s?s.sp:'plaza');if(st.step>IX.deploy){pilot.deploy();pilot.skip()}modeUI();enter()}
function enter(){const s=STEPS[st.step];k0=P.kills;flag='';T0=0;applyLocks();modeUI();if(!s)return;s.enter?.();lines(RADIO[s.id])}
function advance(){const s=STEPS[st.step];s.exit?.();st.step++;A.ready();const n=STEPS[st.step];if(!n){finish();return}
  if(n.act!==s.act&&n.id!=='ascend')actCard(n.act);if(n.id==='ascend')setTimeout(()=>running&&actCard(2),4200);save();enter()}
function finish(){st.free=true;save();applyLocks();lines([]);const pick=flag;
  playCine([[0,[BOSS.x+40,20,BOSS.z-120],[BOSS.x,0,BOSS.z]],[.45,[120,120,420],[0,60,60]],[1,[-90,90,-190],[0,55,34]]],9,()=>{placeAt('plaza');modeUI();card('จบภาคแรก','HOLLOW VEIL',ENDING[st.pick]+(pick==='confront'?' และกลับมาพร้อมคำถาม':' และกลับบ้านพร้อมกัน'),8);lines([['ZERO','"ปลดล็อก Free Roam แล้ว ท้องฟ้าเป็นของเธอ ไปเก็บเศษความทรงจำที่เหลือกัน"']])})}
function freeRoam(){st.free=true;st.step=STEPS.length;save();start(st.step)}
function chapter(a){st.free=false;if(a<=3)st.b=0;st.step=[IX.kai,IX.walk,IX.ascend,IX.vanguard,IX.gate][a];save();start(st.step);actCard(a);if(a===0)opening()}
const opening=()=>playCine([[0,[-330,95,-150],[-60,40,10]],[.5,[-250,46,-90],[-175,8,-14]],[1,[DORM.x-24,9,DORM.z-14],[DORM.x,5,DORM.z]]],7,()=>actCard(0));

/* ===== ลิฟต์: จางดำ → ย้ายพิกัด → สว่าง ===== */
function travel(down){if(trans)return;ui.modal=true;P.vel.set(0,0,0);A.sfx.stow();trans={t:0,down,done:false}}
function stepTrans(rt){if(!trans)return;trans.t+=rt;const t=trans.t;$('fade').style.opacity=t<.6?t/.6:clamp(1-(t-1.1)/.8,0,1);
  if(t>=.7&&!trans.done){trans.done=true;placeAt(trans.down?'vault':'lift');if(trans.down){const r=!st.free&&st.step>=IX.awaken&&st.step<=IX.ascend;mood.vred=r?1:0;mood.lit=1}}
  if(t>=1.9){trans=null;ui.modal=false;$('fade').style.opacity=0;A.ready()}}

/* ===== ต่อกับจุดโต้ตอบ ===== */
hook.use=id=>{const s=st.free?'':STEPS[st.step]?.id;
  if(id==='kai'){talk(s==='kai'?'kai':s==='prof'?'kai_wait':'kai_free');return true}
  if(id==='prof'){talk(s==='prof'?'prof':s==='kai'||s==='lift'?'prof_wait':STEPS[st.step]?.alert&&!st.free?'prof_alarm':'prof_free');return true}
  if(id==='lift'){if(!pilot.S.mode.startsWith('pilot'))radio('เก็บเกราะก่อนใช้ลิฟต์');else if(st.free||s==='lift')travel(true);else radio(st.step<IX.lift?'ลิฟต์ล็อกอยู่ ต้องมีคำสั่งจากอาจารย์':'ลิฟต์ปิดฉุกเฉิน','ระบบหอคอย');return true}
  if(id==='up'){if(st.free||st.step>=IX.ascend)travel(false);else radio('ยังอ่านค่าที่แท่นไม่เสร็จ','ระบบหอคอย');return true}
  if(id[0]==='b'&&id.length===2){const i=+id[1];if(s==='beacons'&&!(st.b>>i&1)){scan=i;talk('echo'+i,V(ECHO[i].x,ECHO[i].y+4,ECHO[i].z))}else radio(st.free||st.b>>i&1?'"บันทึกนี้เล่นไปแล้ว... แต่ฟังอีกครั้งก็ไม่เป็นไร"':'"...ซ่า... ยังไม่ถึงเวลา..."','[ ??? ]');return true}
  return false};
hook.pick=k=>{flag=k};

/* ===== เมนู STORY & CHAPTERS ===== */
function storyMenu(){menu('STORY & CHAPTERS',box=>{const p=document.createElement('p');p.textContent=st.free?'ตอนนี้: Free Roam':'ตอนนี้: ACT '+((STEPS[st.step]?.act??4)+1)+' · '+(STEPS[st.step]?.text()||'');box.append(p);
  ACTS.forEach((n,i)=>{const b=choice(box,`ACT ${i+1} — ${n}`,()=>{close();chapter(i)});if(!st.free&&STEPS[st.step]?.act===i)b.classList.add('sel')});
  const f=choice(box,'FREE ROAM — ปลดล็อกทุกอย่าง',()=>{close();freeRoam()});if(st.free)f.classList.add('sel')})}
$('bStory').addEventListener('click',()=>{if(!running||trans||cutting()||document.body.classList.contains('cine'))return;$('tune').hidden=true;$('tb').setAttribute('aria-expanded','false');storyMenu()});

/* ===== เสาแสง Waypoint ===== */
const way=new T.Mesh(new T.CylinderGeometry(1.1,1.1,150,16,1,true),light(`float s=pow(fract(u.y*5.-t*.7),6.);c=vec3(1.5,1.05,.35)*(1.-u.y)*(.30+s*.9);`));way.frustumCulled=false;way.visible=false;scene.add(way);
placeAt((STEPS[st.free?99:st.step]||{sp:'plaza'}).sp);mood.vault=P.pos.x>2000?1:0;applyLocks();

let shown='';
function stepQuest(dt){
  if(!running)return;
  if(!began){began=true;start(st.step);if(!st.seen&&!st.free&&st.step===0){st.seen=1;save();opening()}}
  stepTrans(dt);const s=st.free?null:STEPS[st.step],busy=ui.modal||cutting();T0+=busy?0:dt;
  s?.run?.(dt);if(s&&!busy&&!trans){s.tick?.(dt);if(s.done())advance()}else if(s&&s.id==='lift'&&s.done())advance();
  const al=(!st.free&&STEPS[st.step]?.alert)||0;mood.alert+=clamp(al-mood.alert,-dt*.35,dt*.6);
  if(al&&st.step<IX.vanguard&&!busy){siren-=dt;if(siren<=0){siren=1.9;A.alarm()}}
  if(queue.length&&!busy&&P.down<=0){qt-=dt;if(qt<=0){const[w,m]=queue.shift();radio(m,w);qt=Math.max(4.6,m.length/26+2.8)}}
  if(bannerT>0&&cardT<=0){bannerT-=dt;$('banner').style.opacity=Math.min(1,bannerT,(5-bannerT)*3);if(bannerT<=0)$('banner').hidden=true}
  if(cardT>0){cardT-=dt;$('card').style.opacity=clamp(Math.min(cardT,(cardD-cardT)*1.5),0,1);if(cardT<=0)$('card').hidden=true}
  // เป้าหมาย
  const n=st.free?null:STEPS[st.step],g=n?.at(),t=n?n.text():'';if(t!==shown){shown=t;$('objA').textContent=n?'ACT '+(n.act+1):'';$('objT').textContent=t;$('obj').hidden=!t}
  goal.on=!!g;way.visible=!!g&&!mood.vault;const mk=$('goal');mk.hidden=!g||busy;
  if(g){goal.x=g[0];goal.z=g[2];way.position.set(g[0],g[1]+70,g[2]);const d=Math.hypot(g[0]-P.pos.x,g[1]-5-P.pos.y,g[2]-P.pos.z);way.scale.set(1+d*.004,1,1+d*.004);way.visible&&=d>14;
    if(!busy){const q=project(_a.set(...g));mk.style.transform=`translate(${q.x}px,${q.y}px)`;mk.lastElementChild.textContent=Math.round(d)+'m'}}
}

export {stepQuest,chapter,freeRoam,storyMenu,STEPS,IX,KAI,PROF,travel,start,st as quest};

// จุดโต้ตอบในโลก: NPC, เทอร์มินัลโรงเก็บหุ่น, คอนโซลลานประลอง, Veil Beacon
import {T} from './three.js';
import {scene,mat,hdr,glow} from './renderer.js';
import {$} from './core.js';
import {P,running,ui} from './state.js';
import {ARENA,HANGAR,LIFT,VAULT,ECHO,DORM,FOUNTAIN,TRAIN} from './layout.js';
import {cutting} from './suit.js';
import {clearInput} from './input.js';
import {spawnWave,clearFoes,foes} from './combat.js';
import {setTheme,THEMES,theme} from './themes.js';
import {sprite} from './fx.js';
import {A} from './audio.js';
import {TALK} from './story.js';
import {npc} from './npc.js';
import {setTalk} from './camera.js';
import {V} from './core.js';

/* ===== โมเดลจุดโต้ตอบ + เสาแสง + ไอคอนลอย ===== */
const icon=(ch,col)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.translate(64,64);g.rotate(Math.PI/4);g.fillStyle='#0b1a24dd';g.strokeStyle=col;g.lineWidth=7;g.fillRect(-40,-40,80,80);g.strokeRect(-40,-40,80,80);g.rotate(-Math.PI/4);
  g.fillStyle=col;g.font='700 58px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,0,4);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,transparent:true,fog:false}));s.scale.setScalar(3.4);return s};
const points=[];
function point(id,label,x,y,z,ch,col){
  const G=new T.Group();G.position.set(x,y,z);scene.add(G);
  const beam=new T.Mesh(new T.CylinderGeometry(.5,1.1,40,10,1,true),glow(col,.16));beam.position.y=20;G.add(beam);
  const ic=icon(ch,col);ic.position.y=8.5;G.add(ic);
  points.push({id,label,x,y,z,G,ic});return G;
}
/* ผู้คนในสถาบัน */
const PEOPLE={
  prof:[-9,-6,Math.PI,{coat:'#2a3560',trim:'#f5c418',hair:'#6a6f7c',robe:true,long:true,h:1.04},'อาจารย์เวรา','!','#ffd35c'],
  kai:[DORM.x+6,DORM.z+5,-Math.PI/2,{hair:'#8a4a2a',pose:2},'คาย','!','#ffd35c'],
  st1:[DORM.x-12,DORM.z+16,2.4,{hair:'#20242e',long:true,pose:1},'นักเรียนปี 2'],st2:[HANGAR.x-20,HANGAR.z+15,-1.2,{coat:'#c98a3a',hair:'#2a1d18',trim:'#14161c'},'นักเรียนช่าง'],
  st3:[TRAIN.x-8,TRAIN.z+9,.6,{coat:'#1d243b',trim:'#5fc4f0',hair:'#d0b06a',pose:2},'นักบินฝึกหัด'],st4:[FOUNTAIN.x+4,FOUNTAIN.z-12,.2,{hair:'#5a3a5a',long:true,pose:1},'นักเรียนห้องสมุด']};
for(const id in PEOPLE){const[x,z,yaw,o,label,ch,col]=PEOPLE[id];npc(x,0,z,yaw,o);if(ch)point(id,label,x,0,z,ch,col);else points.push({id,label,x,y:0,z,G:null})}
// ตัวประกอบเดินเรื่องบรรยากาศ
[[DORM.x+14,DORM.z-13,1],[DORM.x+16,DORM.z-10.5,-2.2],[DORM.x-18,DORM.z-12,.4],[FOUNTAIN.x-13,FOUNTAIN.z+6,1.6],[FOUNTAIN.x-12,FOUNTAIN.z+10,2.6],[-24,-30,.8],[-21.5,-32,-1],[19,-34,-.6],[22,2,-1.8],[TRAIN.x+7,TRAIN.z-4,-1],[TRAIN.x-2,TRAIN.z-14,0],[9,-62,.2],[-10,-96,1.4]].forEach(([x,z,y],i)=>npc(x,0,z,y,{hair:['#20242e','#7a4a2a','#c9a86a','#3a2a4a','#5a2a22'][i%5],long:i%2===0,pose:i%3,coat:i%4===3?'#1d243b':'#e8ecf2',trim:i%4===3?'#f5c418':'#1b3896',h:.94+i%5*.025}));
/* ลิฟต์สองฝั่ง */
for(const[id,label,x,z]of[['lift','ลิฟต์ลงห้องนิรภัย',LIFT.x,LIFT.z],['up','ลิฟต์ขึ้นหอคอย',VAULT.x,-5]]){const G=point(id,label,x,0,z,'⇅','#8fe3ff');const d=new T.Mesh(new T.CylinderGeometry(3,3.2,.3,32),mat(0x2b3946,.4,.6));d.position.y=.16;const r=new T.Mesh(new T.TorusGeometry(2.8,.1,6,48),hdr(0x4fc2ff,1.6));r.rotation.x=Math.PI/2;r.position.y=.36;G.add(d,r);if(id==='up')G.children[0].scale.y=.28,G.children[0].position.y=5.6}
const console_=(G,col)=>{const b=new T.Mesh(new T.BoxGeometry(2.6,2,1.2),mat(0x2b3946,.6,.4));b.position.y=1;G.add(b);
  const s=new T.Mesh(new T.BoxGeometry(2.4,1.3,.15),hdr(col,1.5));s.position.set(0,2.6,0);s.rotation.x=-.35;G.add(s)};
console_(point('term','เปิด Hangar Terminal',HANGAR.x-6,0,HANGAR.z,'⚙','#8fe3ff'),0x2f9ad0);
console_(point('arena','เปิด Arena Console',ARENA.x-54,ARENA.y,ARENA.z,'⚔','#ff5a36'),0xd0482f);
ECHO.forEach((e,i)=>{const G=point('b'+i,'สแกน Echo Beacon',e.x,e.y,e.z,'?','#c9a6ff');
  const c=new T.Mesh(new T.OctahedronGeometry(1.6,0),hdr(0xa88aff,2.2));c.position.y=3.4;G.add(c);G.userData.core=c;const s=sprite(0xa88aff,9,.7);s.position.y=3.4;G.add(s)});

/* ===== หน้าต่าง ===== */
const panel=$('panel'),dlg=$('dlg'),btn=$('bAct');
let near=null,full='',shown=0,choices=[],who=null;
// แตะ INTERACT แล้ว click ที่ตามมาอาจตกบนหน้าต่างที่เพิ่งเปิด จึงกันไว้ครู่หนึ่ง
let openedAt=0;
for(const el of[panel,dlg])el.addEventListener('click',e=>{if(performance.now()-openedAt<350)e.stopPropagation()},true);
function open(el){if(el.hidden)openedAt=performance.now();clearInput();ui.modal=true;el.hidden=false;btn.hidden=true;A.sfx.tap()}
function close(){ui.modal=false;setTalk(null);document.body.classList.remove('talk');panel.hidden=dlg.hidden=true}
const choice=(box,label,fn)=>{const b=document.createElement('button');b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();A.wake();A.sfx.tap();fn()});box.appendChild(b);return b};
const HUE={'คาย':'#ffb38a','อาจารย์เวรา':'#ffd35c','ZERO':'#6fd8ff','ไม่ทราบสัญญาณ':'#ff7a6a','บันทึกเสียง':'#c9a6ff'};
function say(node,first){const n=TALK[node];full=n[1];shown=0;choices=n[2];$('dlgWho').textContent=n[0];$('dlgWho').style.color=HUE[n[0]]||'#dbe7ec';$('dlgText').textContent='';$('dlgOpts').replaceChildren();setTalk(who,!first)}
function stepTalk(dt){
  if(dlg.hidden||shown>full.length)return;
  shown+=dt*38;$('dlgText').textContent=full.slice(0,Math.floor(shown));
  if(shown>full.length){$('dlgText').textContent=full;for(const[label,to,key]of choices)choice($('dlgOpts'),label,()=>{if(key)hook.pick(key);to?say(to):close()})}
}
dlg.addEventListener('click',()=>{if(shown<=full.length){shown=full.length;stepTalk(.05)}});
function menu(title,fill){$('panelTitle').textContent=title;const box=$('panelBody');box.replaceChildren();fill(box);choice(box,'ปิด',close);open(panel)}
const terminal=()=>menu('HANGAR TERMINAL',box=>{
  for(const[id,t]of Object.entries(THEMES)){const b=choice(box,t.name,()=>{setTheme(id);terminal()});b.style.borderLeft=`10px solid ${t.trim}`;if(id===theme())b.classList.add('sel')}
  choice(box,'รีเต็ม EN / Shield',()=>{P.sh=P.en=100;P.hot=0;P.warned=false;A.ready();close()})});
const arenaMenu=()=>menu('ARENA CONSOLE',box=>{
  const p=document.createElement('p');p.textContent='Hollow ในสนาม: '+foes.filter(f=>f.hp>0).length;box.appendChild(p);
  choice(box,'SPAWN WAVE',()=>{spawnWave();close()});choice(box,'CLEAR ENEMIES',()=>{clearFoes();close()})});
// เนื้อเรื่องมาเกาะตรงนี้: use(id) คืน true = จัดการแล้ว, pick(key) = ผู้เล่นเลือกคำตอบที่มีผล
const hook={use:()=>false,pick:()=>{}},talk=(node,at)=>{ // at = จุดที่กล้องและตัวละครหันหา
  who=at?at.clone():near?V(near.x,near.y+4.5,near.z):V(P.pos.x+Math.sin(P.yaw)*6,P.pos.y+4.5,P.pos.z+Math.cos(P.yaw)*6);P.yaw=Math.atan2(who.x-P.pos.x,who.z-P.pos.z);P.vel.x=P.vel.z=0;
  if(!at&&near){const d=Math.hypot(P.pos.x-near.x,P.pos.z-near.z),m=4.6;if(d<m){const a=d>.3?Math.atan2(P.pos.x-near.x,P.pos.z-near.z):P.yaw+Math.PI;P.pos.x=near.x+Math.sin(a)*m;P.pos.z=near.z+Math.cos(a)*m;P.yaw=a+Math.PI}}
  say(node,true);open(dlg);document.body.classList.add('talk')};
function use(){
  if(!running||ui.modal||!near||P.ult||cutting()||P.down>0)return;
  if(hook.use(near.id))return;
  if(near.id==='term')terminal();else if(near.id==='arena')arenaMenu();else talk(near.id);
}
btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();A.wake();use()});
btn.addEventListener('click',e=>{if(e.detail===0)use()});
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyE')use();else if(e.code==='Escape'&&ui.modal&&(!panel.hidden||!dlg.hidden))close()});
function stepInteract(dt,t){
  for(const q of points){if(!q.G)continue;const nr=Math.hypot(P.pos.x-q.x,P.pos.z-q.z),tk=!dlg.hidden;q.G.children[0].visible=nr>13&&!tk;q.ic.visible=!tk;q.ic.scale.setScalar(Math.min(3.4,1.5+nr*.12));q.ic.position.y=8.5+Math.sin(t*2+q.x)*.5;if(q.G.userData.core)q.G.userData.core.rotation.y=t}
  if(ui.modal&&(P.down>0||cutting()))close();
  near=null;let nd=64;for(const q of points){const d=(P.pos.x-q.x)**2+(P.pos.z-q.z)**2;if(d<nd&&Math.abs(P.pos.y-q.y)<8){nd=d;near=q}}
  const show=running&&!P.ult&&!!near&&!ui.modal&&!cutting()&&P.down<=0;btn.hidden=!show;if(show&&btn.dataset.id!==near.id){btn.dataset.id=near.id;btn.innerHTML='[INTERACT]<small>'+near.label+'</small>'}
  stepTalk(dt);
}

export {menu,choice,hook,talk,stepInteract,use,close,points};

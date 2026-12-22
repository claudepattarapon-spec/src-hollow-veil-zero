// จุดโต้ตอบในโลก: NPC, เทอร์มินัลโรงเก็บหุ่น, คอนโซลลานประลอง, Veil Beacon
import {T} from './three.js';
import {scene,mat,hdr,glow} from './renderer.js';
import {$} from './core.js';
import {P,running,ui} from './state.js';
import {ARENA,BEACON,HANGAR} from './layout.js';
import {cutting} from './suit.js';
import {clearInput} from './input.js';
import {spawnWave,clearFoes,foes} from './combat.js';
import {radio} from './ui.js';
import {setTheme,THEMES,theme} from './themes.js';
import {sprite} from './fx.js';
import {A} from './audio.js';
import {TALK,BEACON_LINE} from './story.js';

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
{ // ครูฝึก
  const G=point('npc','คุยกับครูฝึก',-9,0,-6,'!','#ffd35c');
  const body=new T.Mesh(new T.CylinderGeometry(.55,1,3,8),mat(0x1f3550,.7));body.position.y=1.5;G.add(body);
  const head=new T.Mesh(new T.SphereGeometry(.55,12,10),mat(0xd8a98a,.8,0));head.position.y=3.6;G.add(head);
  const hair=new T.Mesh(new T.SphereGeometry(.62,12,8,0,6.283,0,1.7),mat(0x1c1418,.8,0));hair.position.y=3.7;G.add(hair);
  const sash=new T.Mesh(new T.TorusGeometry(.72,.08,6,20),hdr(0xffc94a,1.4));sash.rotation.x=Math.PI/2;sash.position.y=2.2;G.add(sash);
}
const console_=(G,col)=>{const b=new T.Mesh(new T.BoxGeometry(2.6,2,1.2),mat(0x2b3946,.6,.4));b.position.y=1;G.add(b);
  const s=new T.Mesh(new T.BoxGeometry(2.4,1.3,.15),hdr(col,1.5));s.position.set(0,2.6,0);s.rotation.x=-.35;G.add(s)};
console_(point('term','เปิด Hangar Terminal',HANGAR.x-6,0,HANGAR.z,'⚙','#8fe3ff'),0x2f9ad0);
console_(point('arena','เปิด Arena Console',ARENA.x-54,ARENA.y,ARENA.z,'⚔','#ff5a36'),0xd0482f);
{const G=point('beacon','สำรวจ Veil Beacon',BEACON.x,BEACON.y,BEACON.z,'?','#c9a6ff');
  const c=new T.Mesh(new T.OctahedronGeometry(1.6,0),hdr(0xa88aff,2.2));c.position.y=3.4;G.add(c);G.userData.core=c;
  const s=sprite(0xa88aff,9,.7);s.position.y=3.4;G.add(s)}

/* ===== หน้าต่าง ===== */
const panel=$('panel'),dlg=$('dlg'),btn=$('bAct');
let near=null,full='',shown=0,choices=[],beaconSeen=false;
// แตะ INTERACT แล้ว click ที่ตามมาอาจตกบนหน้าต่างที่เพิ่งเปิด จึงกันไว้ครู่หนึ่ง
let openedAt=0;
for(const el of[panel,dlg])el.addEventListener('click',e=>{if(performance.now()-openedAt<350)e.stopPropagation()},true);
function open(el){if(el.hidden)openedAt=performance.now();clearInput();ui.modal=true;el.hidden=false;btn.hidden=true;A.sfx.tap()}
function close(){ui.modal=false;panel.hidden=dlg.hidden=true}
const choice=(box,label,fn)=>{const b=document.createElement('button');b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();A.wake();A.sfx.tap();fn()});box.appendChild(b);return b};
function say(node){const n=TALK[node];full=n.text;shown=0;choices=n.choices;$('dlgText').textContent='';$('dlgOpts').replaceChildren()}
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
const beacon=()=>{beaconSeen=true;radio(BEACON_LINE,'[ ??? ] ZERO')};
// เนื้อเรื่องมาเกาะตรงนี้: use(id) คืน true = จัดการแล้ว, pick(key) = ผู้เล่นเลือกคำตอบที่มีผล
const hook={use:()=>false,pick:()=>{}},talk=node=>{say(node);open(dlg)};
function use(){
  if(!running||ui.modal||!near||cutting()||P.down>0)return;
  if(hook.use(near.id))return;
  if(near.id==='npc')talk('start');else if(near.id==='term')terminal();else if(near.id==='arena')arenaMenu();else beacon();
}
btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();A.wake();use()});
btn.addEventListener('click',e=>{if(e.detail===0)use()});
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyE')use();else if(e.code==='Escape'&&ui.modal)close()});
function stepInteract(dt,t){
  for(const q of points){q.ic.position.y=8.5+Math.sin(t*2+q.x)*.5;if(q.G.userData.core)q.G.userData.core.rotation.y=t}
  if(ui.modal&&(P.down>0||cutting()))close();
  near=points.find(q=>Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<8&&Math.abs(P.pos.y-q.y)<8)||null;
  const show=running&&!!near&&!ui.modal&&!cutting()&&P.down<=0;btn.hidden=!show;if(show&&btn.dataset.id!==near.id){btn.dataset.id=near.id;btn.innerHTML='[INTERACT]<small>'+near.label+'</small>'}
  if(running&&!beaconSeen&&Math.hypot(P.pos.x-BEACON.x,P.pos.z-BEACON.z)<40)beacon();
  stepTalk(dt);
}

export {hook,talk,stepInteract,use,close,points};

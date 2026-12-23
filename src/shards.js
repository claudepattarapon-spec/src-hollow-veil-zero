// Memory Shards: ของสะสม 8 ชิ้นตามจุดลับ
import {T} from './three.js';
import {scene,hdr} from './renderer.js';
import {$,V} from './core.js';
import {P,running,ui} from './state.js';
import {ISLETS,BOSS,DORM,FOUNTAIN,RUINS} from './layout.js';
import {bld} from './academy.js';
import {sprite,burst,C} from './fx.js';
import {menu} from './interact.js';
import {suited,cutting} from './suit.js';
import {LORE} from './story.js';
import {A} from './audio.js';

const tall=[...bld].sort((a,b)=>b.y+b.h-a.y-a.h),roof=b=>[b.x,b.y+b.h+3.4,b.z];
const AT=[roof(bld[0]),[FOUNTAIN.x+8,2.4,FOUNTAIN.z+8],[94,3,-35],[ISLETS[0][0],ISLETS[0][2]+2.6,ISLETS[0][1]],[ISLETS[3][0],ISLETS[3][2]+2.6,ISLETS[3][1]],roof(tall[0]),[BOSS.x,-30,BOSS.z-BOSS.r-74],[RUINS[3][0],RUINS[3][2]+2.6,RUINS[3][1]]];
let got=0;try{got=(+localStorage.getItem('hv-shards')||0)&255}catch{}
const m=hdr(0x7be6ff,2),g=new T.OctahedronGeometry(.7,0);g.scale(1,1.7,1);
const list=AT.map(([x,y,z],i)=>{const G=new T.Group();G.position.set(x,y,z);G.add(new T.Mesh(g,m),sprite(0x59c8ff,6,.75));scene.add(G);return{i,G,p:V(x,y,z)}});
const count=()=>{let n=0;for(let i=0;i<8;i++)n+=got>>i&1;return n},ui_=()=>{$('shards').textContent=`SHARDS ${count()}/8`};
function reset(){got=0;try{localStorage.removeItem('hv-shards')}catch{}ui_()}
ui_();
function stepShards(t){
  for(const s of list){const on=!(got>>s.i&1);s.G.visible=on;if(!on)continue;s.G.position.y=s.p.y+Math.sin(t*1.6+s.i)*.35;s.G.children[0].rotation.y=t*1.2+s.i;
    if(running&&!ui.modal&&!cutting()&&!P.ult&&Math.hypot(P.pos.x-s.p.x,P.pos.y+2.4-s.p.y,P.pos.z-s.p.z)<(suited()?6.5:4.2)){got|=1<<s.i;try{localStorage.setItem('hv-shards',got)}catch{}ui_();A.sfx.ping();burst(s.p,30,C.ice,18,1.1,.8);
      menu(`MEMORY SHARD ${count()}/8`,box=>{const h=document.createElement('p');h.className='lore';h.innerHTML='<b></b><br>';h.firstChild.textContent=LORE[s.i][0];h.append(LORE[s.i][1]);box.append(h)})}}}

export {stepShards,list as shards,reset as resetShards,count};

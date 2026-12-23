// ลูปหลักและเริ่มเกม
import './renderer.js';
import './world.js';
import './academy.js';
import './pilot/index.js';
import './suit.js';
import './fx.js';
import './audio.js';
import './input.js';
import {ultActive,stepUlt,stepUltFx,ultCam,ON,ult,ultGain} from './ultimate.js';
import './combat.js';
import './barrier.js';
import './player.js';
import './camera.js';
import './ui.js';
import './postfx.js';
import './compass.js';
import './themes.js';
import './interact.js';
import './npc.js';
import './isles.js';
import './deepveil.js';
import './vault.js';
import './shards.js';
import './quest.js';
import {setSize,W,H,timeScale,addTime,time,P,running,view,inp,setRunning} from './state.js';
import {renderer,cam,pr,uT,setPr} from './renderer.js';
import {uH,stepParts,flash,ribs,jets} from './fx.js';
import {sizeFx,stepPost,draw,build,FX} from './postfx.js';
import {stepShadow,resetShadow,stepEnv} from './light.js';
import {q,gfxMode,setGfx} from './gfx.js';
import {cutting,pressDeploy,pressOD} from './suit.js';
import {stepPlayer,pose} from './player.js';
import {foes,stepFoe,stepShots,orbs,hurt,setLock} from './combat.js';
import {stepHex} from './barrier.js';
import {beginLines,stepCombatFx} from './combatfx.js';
import {stepMissiles} from './missiles.js';
import {stepHazards} from './bossai.js';
import {stepCam,cutCam,stepFx,stepCine,stepTalkCam,camT} from './camera.js';
import {seaPos,sky,tintSky,stepWorld} from './world.js';
import {stepAcademy} from './academy.js';
import {stepCompass} from './compass.js';
import {stepInteract,use,points} from './interact.js';
import {stepNPC} from './npc.js';
import {stepIsles,boosts} from './isles.js';
import {stepVault} from './vault.js';
import {stepShards,shards} from './shards.js';
import {stepQuest,quest,chapter,freeRoam,STEPS,IX,travel} from './quest.js';
import {mood,unlock} from './state.js';
import {spawnWave,clearFoes,spawnBoss,boss,damage,bolts} from './combat.js';
import {ground} from './collision.js';
import {A} from './audio.js';
import {clamp,$} from './core.js';
import {hud,txt} from './ui.js';
import {pilot} from './pilot/index.js';
import {tune,CFG} from './config.js';
import {act} from './input.js';

/* ===== ลูปหลัก ===== */
function resize(){setSize(innerWidth,innerHeight);renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();uH.value=H*pr*.85;sizeFx()}
addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));resize();
function step(rt){
  const ua=ultActive(),pt=rt*timeScale(rt),dt=ua?pt*ON:pt;addTime(dt);uT.value=time;
  const cs=cutting();
  beginLines();if(!cs){ua?stepUlt(rt):stepPlayer(dt);for(const f of foes)stepFoe(f,dt);stepShots(dt);stepMissiles(dt);stepHazards(dt);stepHex(dt)}stepCombatFx(ua?rt:dt,rt);
  pose(ua?rt:dt);stepCam(dt,rt);if(cutting())cutCam();ultCam();stepCine(rt);stepTalkCam(rt);stepParts(ua?rt:dt);stepFx(rt);stepUltFx(rt);
  flash.material.opacity=Math.max(flash.material.opacity-rt*12,0);
  seaPos.value.copy(P.pos);sky.position.copy(cam.position);tintSky(P.pos.x,P.pos.z);stepWorld(time);stepAcademy(time);stepInteract(rt,time);stepNPC(rt,time);stepIsles(dt);stepVault(rt,time);stepShards(time);pilot.brace.visible=unlock.brace;
  A.engine(running&&!cutting()&&P.down<=0&&P.hot<=0?clamp(Math.hypot(P.vel.x,P.vel.z)/60+(P.flying?.45:0),0,1):0,P.flying?1:0);
  cam.updateMatrixWorld();stepPost(rt);stepShadow();stepEnv();if(running){hud(rt);stepCompass(rt);stepQuest(rt)}
}
let last=0,fa=16,slow=0,fpsT=0;
function loop(t){
  requestAnimationFrame(loop);if(game.pause)return;const ms=Math.min(t-last,200);last=t;if(document.hidden||ms<=0)return;
  step(Math.min(ms/1000,.045));draw();
  fa+=(ms-fa)*.05;slow=fa>26?slow+ms:0;if(slow>4000&&pr>1){setPr(Math.max(pr*.85,1));renderer.setPixelRatio(pr);resize();slow=0;fa=16} // กันเครื่องร้อนจนกระตุก: ลดความละเอียดทีละขั้น ไม่ต่ำกว่า 1
  fpsT-=ms;if(fpsT<0&&!$('tune').hidden){fpsT=400;txt('fps',Math.round(1000/fa)+' fps · ความละเอียด ×'+pr.toFixed(2))}
}
/* ===== โหมดกราฟิก ===== */
const gfxUI=()=>{for(const b of $('gfx').children)b.setAttribute('aria-pressed',b.dataset.g===gfxMode())};
function applyGfx(m){setGfx(m);gfxUI();setPr(Math.min(devicePixelRatio||1,q().pr));renderer.setPixelRatio(pr);build();resetShadow();resize()}
for(const b of $('gfx').children)b.addEventListener('click',()=>{if(b.dataset.g!==gfxMode())applyGfx(b.dataset.g)});gfxUI();
const game=window.game={ult,ultGain,ultActive,spawnBoss,boss,damage,bolts,FX,applyGfx,quest,chapter,freeRoam,STEPS,IX,travel,boosts,shards,mood,unlock,spawnWave,clearFoes,use,points,ground,pilot,pressDeploy,pressOD,P,foes,orbs,view,inp,tune,CFG,step,act,hurt,setLock,pause:false,render:draw,info:renderer.info};

/* ===== เริ่มเกม ===== */
$('go').textContent='แตะเพื่อเริ่ม';
$('start').addEventListener('click',()=>{
  if(running)return;A.wake();setRunning(true);$('start').hidden=true;for(const i of['hud','ctl','tb','modes','nav'])$(i).hidden=false;
  view.pitch=-.05;camT.copy(P.pos);
  if(matchMedia('(pointer:coarse)').matches){try{const p=document.documentElement.requestFullscreen?.();p?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}}
  setTimeout(()=>A.ready(),120);
});
for(const r of[...ribs,...jets])r.reset(P.pos);
requestAnimationFrame(t=>{last=t;loop(t)});

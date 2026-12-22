// ลูปหลักและเริ่มเกม
import './renderer.js';
import './world.js';
import './academy.js';
import './pilot/index.js';
import './suit.js';
import './fx.js';
import './audio.js';
import './input.js';
import './combat.js';
import './barrier.js';
import './player.js';
import './camera.js';
import './ui.js';
import './post.js';
import './compass.js';
import './themes.js';
import './interact.js';
import './act1.js';
import {setSize,W,H,slowT,setSlow,addTime,time,P,running,view,inp,setRunning} from './state.js';
import {renderer,cam,pr,uT,setPr} from './renderer.js';
import {uH,stepParts,flash,ribs,jets} from './fx.js';
import {sizeFx,stepLines,stepBlur,draw} from './post.js';
import {cutting,pressDeploy,pressOD} from './suit.js';
import {stepPlayer,pose} from './player.js';
import {foes,stepFoe,stepShots,arcM,arc,orbs,hurt,setLock} from './combat.js';
import {stepHex} from './barrier.js';
import {stepCam,cutCam,stepFx,stepCine,camT} from './camera.js';
import {seaPos,sky,tintSky,stepWorld} from './world.js';
import {stepAcademy} from './academy.js';
import {stepCompass} from './compass.js';
import {stepInteract,use,points} from './interact.js';
import {stepAct1,act1,RINGS} from './act1.js';
import {spawnWave,clearFoes} from './combat.js';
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
  let dt=rt;if(slowT>0){setSlow(slowT-rt);dt=rt*.08}addTime(dt);uT.value=time;
  const cs=cutting();
  if(!cs){stepPlayer(dt);for(const f of foes)stepFoe(f,dt);stepShots(dt);stepHex(dt)}
  pose(dt);stepCam(dt,rt);if(cutting())cutCam();stepCine(rt);stepParts(dt);stepLines(rt);stepFx(rt);
  flash.material.opacity=Math.max(flash.material.opacity-rt*12,0);arcM.opacity=Math.max(arcM.opacity-rt*4.2,0);arc.visible=arcM.opacity>0;arc.scale.addScalar(rt*2);
  seaPos.value.copy(P.pos);sky.position.copy(cam.position);tintSky(P.pos.x,P.pos.z);stepWorld(time);stepAcademy(time);stepInteract(rt,time);
  A.engine(running&&!cutting()&&P.down<=0&&P.hot<=0?clamp(Math.hypot(P.vel.x,P.vel.z)/60+(P.flying?.45:0),0,1):0,P.flying?1:0);
  cam.updateMatrixWorld();stepBlur(rt);if(running){hud(rt);stepCompass(rt);stepAct1(rt)}
}
let last=0,fa=16,slow=0,fpsT=0;
function loop(t){
  requestAnimationFrame(loop);if(game.pause)return;const ms=Math.min(t-last,200);last=t;if(document.hidden||ms<=0)return;
  step(Math.min(ms/1000,.045));draw();
  fa+=(ms-fa)*.05;slow=fa>23?slow+ms:0;if(slow>3000&&pr<=.75&&$('blm').checked){$('blm').checked=false;slow=0;fa=16}if(slow>2000&&pr>.75){setPr(Math.max(pr*.82,.75));renderer.setPixelRatio(pr);resize();slow=0;fa=16} // ลดความละเอียดเองเมื่อเครื่องไม่ไหว
  fpsT-=ms;if(fpsT<0&&!$('tune').hidden){fpsT=400;txt('fps',Math.round(1000/fa)+' fps · ความละเอียด ×'+pr.toFixed(2))}
}
const game=window.game={act1,RINGS,spawnWave,clearFoes,use,points,ground,pilot,pressDeploy,pressOD,P,foes,orbs,view,inp,tune,CFG,step,act,hurt,setLock,pause:false,render:draw,info:renderer.info};

/* ===== เริ่มเกม ===== */
$('go').textContent='แตะเพื่อเริ่ม';
$('start').addEventListener('click',()=>{
  if(running)return;A.wake();setRunning(true);$('start').hidden=true;for(const i of['hud','ctl','tb','modes','nav'])$(i).hidden=false;
  view.yaw=0;view.pitch=-.05;$('bFly').textContent='JUMP';$('bDash').textContent='RUN';camT.copy(P.pos);P.yaw=0;
  if(matchMedia('(pointer:coarse)').matches){try{const p=document.documentElement.requestFullscreen?.();p?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}}
  setTimeout(()=>A.ready(),120);
});
for(const r of[...ribs,...jets])r.reset(P.pos);
requestAnimationFrame(t=>{last=t;loop(t)});

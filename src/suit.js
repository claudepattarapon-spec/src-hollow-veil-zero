// คำสั่งสวม/เก็บเกราะ และ Overdrive
import {pilot} from './pilot/index.js';
import {$} from './core.js';
import {running,P,view,shake,unlock,mood} from './state.js';
import {A} from './audio.js';
import {clearInput} from './input.js';
import {orbs,beams} from './combat.js';
import {stopRadio,radio,rTxt} from './ui.js';
import {ODLINE} from './story.js';

const suited=()=>pilot.S.mode==='suit',cutting=()=>pilot.S.mode==='deploying'||pilot.S.mode==='stowing';
/* คำสั่งรบตอนยังไม่สวมเกราะ = เริ่มแปลงร่าง */
function armed(){if(suited())return true;if(pilot.S.mode==='pilot')deploy();return false}
function modeUI(){const m=pilot.S.mode;$('bDep').textContent={pilot:'DEPLOY',deploying:'ข้ามฉาก',suit:'STOW',stowing:'กำลังเก็บ'}[m];
  $('bDep').classList.toggle('ready',m==='pilot');$('bOD').setAttribute('aria-pressed',!!pilot.S.odT);
  $('bFly').textContent=m==='pilot'?'JUMP':'FLY';$('bDash').textContent=m==='pilot'?'SPRINT':'DASH';
  document.body.classList.toggle('cut',cutting());document.body.classList.toggle('foot',m==='pilot')}
function deploy(){if(!running||P.down>0||cutting())return;
  if(!unlock.suit){A.deny();return}
  if(mood.vault){A.deny();radio('ที่นี่แคบเกินไป ขึ้นไปข้างบนก่อน');return}
  if(!P.ground){A.deny();return}
  clearInput();P.vel.set(0,0,0);P.flying=false;P.dashT=0;P.lunge=null;P.strikeT=0;P.aimT=0;view.yaw=P.yaw;for(const o of orbs){o.life=0;o.m.visible=false}for(const b of beams){b.life=0;b.m.visible=false}
  stopRadio();pilot.deploy();modeUI()}
function setOD(v){pilot.S.odT=v?1:0;
  if(v){A.sfx.over();shake(.9);pilot.S.flash=.4;radio(ODLINE,'[ECHO-SYNC 100%] ZERO')}
  else if(rTxt===ODLINE)stopRadio()
  modeUI()}
function pressDeploy(){if(!running||P.down>0)return;const m=pilot.S.mode;
  if(m==='pilot')deploy();
  else if(m==='deploying')pilot.skip();
  else if(m==='suit'){if(!P.ground||P.dashT>0||P.lunge){A.deny();radio('ลงพื้นก่อน ค่อยเก็บเกราะ');return}
    clearInput();P.vel.set(0,0,0);P.flying=false;P.aimT=0;P.strikeT=0;view.yaw=P.yaw;for(const o of orbs){o.life=0;o.m.visible=false}setOD(false);pilot.stow();modeUI()}}
function pressOD(){if(!running||P.down>0||cutting())return;if(!unlock.od||!unlock.suit){A.deny();return}
  if(suited())setOD(!pilot.S.odT);else{pilot.S.want='od';deploy()}}
pilot.hooks.done=w=>{view.yaw=P.yaw;modeUI();if(w==='od')setOD(true)};

export {modeUI,pressDeploy,pressOD,armed,cutting,suited};

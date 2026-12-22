// ค่าปรับแต่ง / ค่าคงที่เกมเพลย์
import {clamp} from './core.js';

/* ===== ค่าปรับแต่ง ===== */
const TUNE=[
  {k:'fly',n:'ความเร็วบิน',min:15,max:100,step:1,d:46},
  {k:'dash',n:'แรง Dash',min:40,max:200,step:5,d:110},
  {k:'en',n:'อัตรากิน EN',min:0,max:3,step:.1,d:1},
  {k:'grav',n:'แรงโน้มถ่วง',min:5,max:100,step:1,d:42},
  {k:'vfov',n:'Dynamic FOV',min:0,max:2,step:.1,d:1},
  {k:'mblur',n:'Motion Blur',min:0,max:2,step:.1,d:1}];
const CFG={skate:36,flyDrain:15,dashCost:22,dashTime:.26,groundRegen:60,airRegen:7,overheat:2.5,
  fireGap:.2,beamDmg:12,beamSpd:230,slashRange:32,slashDmg:60,
  regenDelay:4,shieldRegen:28,orbDmg:13,orbSpd:27,edge:1000,ceil:175,arenaR:62,sea:-40,walk:12,sprint:25,jump:5};
const tune={};let saved={};
try{saved=JSON.parse(localStorage.getItem('hv-tune')||'{}')||{}}catch{}
for(const t of TUNE)tune[t.k]=Number.isFinite(saved[t.k])?clamp(saved[t.k],t.min,t.max):t.d;

export {CFG,tune,TUNE};

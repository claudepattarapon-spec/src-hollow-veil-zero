// สถานะกลางที่หลายโมดูลใช้ร่วมกัน
import {V,calm} from './core.js';

const ui={modal:false},goal={on:false,x:0,z:0}; // goal = เป้าหมายภารกิจปัจจุบัน
const mood={dark:0,alert:0,vault:0,vred:0,lit:1};                 // บรรยากาศตามเนื้อเรื่อง: ไซเรน / ห้องนิรภัย
const unlock={suit:true,od:true,brace:true};              // สิ่งที่ปลดล็อกแล้ว
const inp={jx:0,jy:0,run:false,fly:false,fire:false,look:[0,0]},keys={};
let running=false,W=1,H=1;
/* ===== สถานะผู้เล่น ===== */
const P={pos:V(0,0,-30),vel:V(),yaw:0,en:100,sh:100,hot:0,ground:true,flying:false,flyT:0,dashT:0,dashCd:0,dashDir:V(),spent:9,fireT:0,aimT:0,slashT:0,slashCd:0,lunge:null,strikeT:0,lastHit:9,down:0,lock:null,kills:0,alarmT:0,warned:false,inv:0,lx:0,lz:0,boostT:0,boostDir:V(),combo:0,comboT:0,strikeKind:0,strikeD:.3,slashQ:0,counterT:0,jdCd:0,dashAge:9,recoil:0,pulse:0,hold:0,charge:0,vol:false,fireTap:false,kbT:0,ult:false};
const view={yaw:0,pitch:-.1,shake:0,fov:0,dist:13};
let stopT=0,slowT=0,time=0;
const fwd=(o,y=view.yaw)=>o.set(Math.sin(y),0,Math.cos(y)),right=(o,y=view.yaw)=>o.set(-Math.cos(y),0,Math.sin(y));
const shake=v=>{if(!calm)view.shake=Math.max(view.shake,v)};
export const setRunning=v=>{running=v};
export const setSize=(w,h)=>{W=w;H=h};
export const addTime=dt=>{time+=dt};
/* เวลาโลก: hitStop = หยุดปะทะ (x0.05), bulletTime = Just Dodge (x0.25) */
export const hitStop=v=>{stopT=Math.max(stopT,v)};
export const bulletTime=v=>{slowT=Math.max(slowT,v)};
export const timeScale=rt=>{const k=stopT>0?.05:slowT>0?.25:1;if(stopT>0)stopT-=rt;else if(slowT>0)slowT-=rt;return k};

export {mood,unlock,goal,ui,running,P,view,shake,inp,W,H,keys,right,time,fwd};

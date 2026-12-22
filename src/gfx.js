// โหมดกราฟิก ULTRA / HIGH: ค่ากลางที่ renderer, postfx, เงา และเชดเดอร์ใช้ร่วมกัน
const MODES={
  ultra:{label:'ULTRA',pr:2,msaa:4,shadow:2048,blur:14,bloom:1,march:8},
  high:{label:'HIGH',pr:1.5,msaa:2,shadow:1024,blur:8,bloom:.5,march:4}};
let mode='ultra';
try{const m=localStorage.getItem('hv-gfx');if(MODES[m])mode=m}catch{}
const q=()=>MODES[mode],gfxMode=()=>mode,uMarch={value:MODES[mode].march};
const setGfx=m=>{mode=m;uMarch.value=MODES[m].march;try{localStorage.setItem('hv-gfx',m)}catch{}};

export {q,gfxMode,setGfx,uMarch};

// โทนสีเกราะ IS
import {M} from './pilot/armor.js';
import {SET} from './pilot/transform.js';

const THEMES={
  zero:{name:'Zero Original',main:'#e4eaf2',sub:'#12151b',trim:'#2f7de8',glow:'#27c8ff'},
  veil:{name:'Hollow Veil',main:'#3a3d52',sub:'#0b0c12',trim:'#7b5cff',glow:'#9a6bff'},
  crimson:{name:'Crimson Ace',main:'#b3222e',sub:'#160a0c',trim:'#ff8a4a',glow:'#ff3b30'},
  gold:{name:'Royal Gold',main:'#d8b052',sub:'#1b1509',trim:'#fff1c4',glow:'#ffc43a'}};
let current='zero';
const theme=()=>current;
function setTheme(id){const t=THEMES[id];if(!t)return;current=id;for(const k of['main','sub','trim'])M[k].color.set(t[k]);SET.glow=t.glow;try{localStorage.setItem('hv-theme',id)}catch{}}
try{setTheme(localStorage.getItem('hv-theme'))}catch{}

export {THEMES,setTheme,theme};

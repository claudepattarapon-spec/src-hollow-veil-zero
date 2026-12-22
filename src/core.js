// ตัวช่วยพื้นฐาน
import {T} from './three.js';

const $=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const angD=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const _a=V(),_b=V(),_c=V(),_d=V(),_e=V();

export {clamp,$,V,calm,rnd,damp,_a,_b,_c,_d,_e,angD};

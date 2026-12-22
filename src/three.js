// โหลด Three.js ผ่าน importmap (jsDelivr) ถ้าไม่ได้ใช้ unpkg
let T;
try{T=await import('three')}
catch{T=await import('https://unpkg.com/three@0.160.0/build/three.module.js')}
export {T};

// จุดเริ่ม: แสดงสถานะโหลด แล้วค่อย import เกม
const $=id=>document.getElementById(id);
const fail=(a,b)=>{$('go').textContent=a;$('intro').textContent=b};
(async()=>{
  try{await import('./three.js')}
  catch(e){
    // jsDelivr ล่ม: สลับ importmap ไป unpkg แล้วโหลดใหม่หนึ่งครั้ง
    try{if(sessionStorage.getItem('hv-cdn')!=='unpkg'){sessionStorage.setItem('hv-cdn','unpkg');location.reload();return}sessionStorage.removeItem('hv-cdn')}catch{}
    console.error(e);return fail('โหลดไม่สำเร็จ','โหลด Three.js จาก CDN ไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดใหม่')}
  await new Promise(r=>setTimeout(r,30));
  try{await import('./main.js')}
  catch(e){console.error(e);fail('เปิดเกมไม่ได้','เบราว์เซอร์นี้เปิด WebGL ไม่ได้: '+e.message)}
})();

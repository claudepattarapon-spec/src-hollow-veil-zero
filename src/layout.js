// ผังโลก Open World (เมตร) — ใช้ร่วมกันทั้งฉาก โซน เข็มทิศ และจุดโต้ตอบ
const ISLAND={r:130};                       // เกาะสถาบัน พื้นอยู่ที่ y=0
const SAFE_R=180;                           // รัศมี Safe Zone
const ARENA={x:420,y:10,z:0,zone:130};      // แท่นลานประลอง
const SPAWN={x:0,y:0,z:-30};
const HANGAR={x:59,z:-35};
const RUINS=[[-60,470,24,11],[-330,330,44,9],[-470,40,16,12],[-360,-300,52,9],[30,-480,30,10],[330,-360,12,11]]; // x,z,ยอด,รัศมี
const BEACON={x:-60,y:24,z:470};

export {ISLAND,SAFE_R,ARENA,SPAWN,HANGAR,RUINS,BEACON};

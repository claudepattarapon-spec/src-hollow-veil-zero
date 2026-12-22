// ผังโลก Open World ~1,000 ม. — ใช้ร่วมกันทั้งฉาก โซน เข็มทิศ และเนื้อเรื่อง (+z = เหนือ, +x = ซ้ายของจอตอนเริ่ม)
const ISLAND={r:280};                                   // เกาะสถาบัน พื้นอยู่ที่ y=0
const SAFE_R=330;                                       // รัศมี Safe Zone
const SPAWN={x:0,y:0,z:-30};                            // ลานหน้าหอคอย
const DORM={x:-175,y:0,z:-14};                          // ลานหอพัก (จุดเริ่มเกม)
const FOUNTAIN={x:-112,z:-14},TRAIN={x:95,z:-130};
const HANGAR={x:169,z:-35},RUNWAY={x0:180,x1:350,z:-35};
const LIFT={x:0,y:0,z:13};                              // ลิฟต์ฐานหอคอย
const ARENA={x:560,y:10,z:-60,zone:130};                // แท่นลานประลอง
const ISLETS=[[-430,150,34,36],[-400,-260,62,28],[-90,-470,22,42],[250,-430,78,26],[330,360,46,32]]; // x,z,พื้น,รัศมี
const RUINS=[[-300,640,24,13],[280,690,44,11],[-40,930,16,14],[-560,520,60,12],[520,560,34,11],[140,590,12,10]]; // x,z,ยอด,รัศมี
const ECHO=RUINS.slice(0,3).map(([x,z,y])=>({x,y,z})); // Ancient Echo Beacons 3 ต้น
const BOSS={x:0,y:-28,z:790,r:62,zone:150};             // ลานวงแหวนกลาง Sunken Cathedral
const VAULT={x:3000,y:0,z:0,core:112};                  // ห้องนิรภัย: แยกพิกัดจากโลกด้านบนโดยสิ้นเชิง

export {ISLAND,SAFE_R,ARENA,SPAWN,DORM,FOUNTAIN,TRAIN,HANGAR,RUNWAY,LIFT,ISLETS,RUINS,ECHO,BOSS,VAULT};

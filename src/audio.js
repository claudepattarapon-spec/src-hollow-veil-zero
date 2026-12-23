// เสียงสังเคราะห์ (WebAudio)
import {rnd} from './core.js';

/* ===== เสียงสังเคราะห์ ===== */
const A=(()=>{
  let c,out,nb,eng,engF,hum,humG,on=true;
  const init=()=>{
    if(c)return;const K=window.AudioContext||window.webkitAudioContext;if(!K)return;
    c=new K();const cp=c.createDynamicsCompressor();out=c.createGain();out.gain.value=on?.7:0;out.connect(cp);cp.connect(c.destination);
    nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=c.createBufferSource();s.buffer=nb;s.loop=true;engF=c.createBiquadFilter();engF.type='bandpass';engF.frequency.value=300;engF.Q.value=.7;eng=c.createGain();eng.gain.value=0;s.connect(engF);engF.connect(eng);eng.connect(out);s.start();
    hum=c.createOscillator();hum.type='sawtooth';hum.frequency.value=48;humG=c.createGain();humG.gain.value=0;const lf=c.createBiquadFilter();lf.type='lowpass';lf.frequency.value=260;hum.connect(lf);lf.connect(humG);humG.connect(out);hum.start();
    const w=c.createBufferSource();w.buffer=nb;w.loop=true;w.playbackRate.value=.4;const wf=c.createBiquadFilter();wf.type='lowpass';wf.frequency.value=240;const wg=c.createGain();wg.gain.value=.07;w.connect(wf);wf.connect(wg);wg.connect(out);w.start();
  };
  const ok=()=>c&&c.state==='running';
  const env=(v,a,d,t)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g};
  const tone=(ty,f0,f1,v,d,dl=0,a=.004)=>{if(!ok())return;const t=c.currentTime+dl,o=c.createOscillator();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);o.connect(env(v,a,d,t));o.start(t);o.stop(t+d+a+.05)};
  const noise=(ty,f0,f1,q,v,d,dl=0,a=.005)=>{if(!ok())return;const t=c.currentTime+dl,s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=nb;s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);s.connect(f);f.connect(env(v,a,d,t));s.start(t,Math.random());s.stop(t+d+a+.05)};
  const T_=({f=440,to=f,d=.3,a=.005,v=.2,type='sine',at=0})=>tone(type,f,to,v,d,at,a);
  const H_=({f=1500,to=f,q=1,d=.3,a=.005,v=.2,type='bandpass',at=0})=>noise(type,f,to,q,v,d,at,a);
  const SFX={tap(){T_({f:1500,to:900,d:.05,v:.05,wet:0})},
 charge(){T_({f:110,to:880,a:1.5,d:.35,v:.16,type:'sawtooth',lp:1400});T_({f:220,to:1760,a:1.6,d:.3,v:.1});H_({f:300,to:6000,a:1.6,d:.25,v:.12,q:2});for(let i=0;i<9;i++)T_({f:660*Math.pow(1.1,i),d:.07,v:.05,type:'triangle',at:.25+i*.17-i*i*.004})},

 chargeFast(){T_({f:160,to:1500,a:.42,d:.2,v:.18,type:'sawtooth'});T_({f:320,to:2900,a:.45,d:.2,v:.09});H_({f:400,to:7000,a:.45,d:.2,v:.14,q:2});for(let i=0;i<7;i++)T_({f:800*Math.pow(1.16,i),d:.05,v:.05,type:'triangle',at:.04+i*.06})},
 slam(p=1){T_({f:150*p,to:34,d:.42,v:.62});H_({f:2600,to:120,d:.22,v:.5,q:.7,type:'lowpass'});T_({f:1750,to:1500,d:.24,v:.09,type:'square',at:.01});T_({f:2630,to:2400,d:.34,v:.05,type:'triangle',at:.015});H_({f:7000,to:3000,d:.3,v:.10,at:.05})},
 ping(){T_({f:1980,to:1970,d:1.1,v:.2});T_({f:2970,d:.7,v:.08});T_({f:90,to:40,d:.6,v:.4});H_({f:4000,to:500,d:.4,v:.2})},
 hex(){for(let i=0;i<22;i++)T_({f:900+Math.random()*2600,d:.045,v:.03,type:'square',at:i*.075,wet:.6});H_({f:900,to:5200,a:1.2,d:.5,v:.05,q:5})},
 lock(p=1){H_({f:3200*p,to:700,d:.06,v:.34,q:.8});T_({f:190*p,to:62,d:.16,v:.42,type:'triangle'});T_({f:1250*p,to:1180*p,d:.13,v:.07,type:'square',at:.012});H_({f:6000,to:2600,d:.22,v:.05,at:.07})},
 wing(){for(let i=0;i<4;i++){H_({f:700+i*260,to:4200+i*500,a:.07,d:.24,v:.15,q:2.5,at:i*.09});T_({f:2100+i*330,to:1300+i*200,d:.3,v:.045,type:'triangle',at:.06+i*.09})}H_({f:120,to:900,a:.4,d:1.5,v:.3,type:'lowpass',at:.35})},
 blade(){T_({f:130,to:920,a:.12,d:.25,v:.22,type:'sawtooth',lp:2600});T_({f:92,to:88,a:.2,d:1.4,v:.18,type:'sawtooth',lp:700,at:.15});T_({f:3300,to:2200,d:.8,v:.05,at:.1});H_({f:7000,to:2500,d:.45,v:.13})},
 boom(){T_({f:130,to:27,d:1.2,v:.75});H_({f:900,to:70,d:1.1,v:.45,type:'lowpass'})},
 stow(){T_({f:880,to:110,a:.3,d:1.8,v:.13,type:'sawtooth',lp:1200});H_({f:5200,to:380,a:.5,d:1.7,v:.14,q:1.6});for(let i=0;i<18;i++)T_({f:2600-i*95+Math.random()*200,d:.12,v:.035,at:.3+i*.1,wet:.9})},
 over(){T_({f:55,to:220,a:.7,d:1.1,v:.32,type:'sawtooth',lp:900});T_({f:82.5,to:330,a:.7,d:1.1,v:.2,type:'sawtooth',lp:1200});H_({f:200,to:3800,a:.6,d:.5,v:.2})},
 radio(){const at=.55;H_({f:1900,q:.7,a:.02,d:.35,v:.24,at,wet:0});H_({f:2300,q:1.2,a:.1,d:3.4,v:.05,at:at+.2,wet:0});let t=at+.35;for(let i=0;i<19;i++){const f=118+Math.random()*46;T_({f,to:f*.93,d:.08+Math.random()*.07,v:.09,type:'sawtooth',at:t,lp:1500,wet:.1});H_({f:700+Math.random()*1300,q:6,d:.1,v:.12,at:t,wet:0});t+=.12+Math.random()*.09;if(i==9)t+=.32}H_({f:1700,q:.6,d:.16,v:.28,at:t+.1,wet:0});for(let i=0;i<7;i++)H_({f:4000,q:.5,d:.02,v:.17,at:at+Math.random()*3.2,wet:0})}};
  return{sfx:SFX,
    wake(){try{init();if(c&&c.state!=='running'&&!document.hidden)c.resume()}catch{}},
    sleep(){if(c)c.suspend()},mute(v){on=!v;if(c)out.gain.setTargetAtTime(on?.7:0,c.currentTime,.03)},
    engine(p,fly){if(!ok())return;const t=c.currentTime;eng.gain.setTargetAtTime(p*.34,t,.06);engF.frequency.setTargetAtTime(220+p*650+fly*500,t,.08);humG.gain.setTargetAtTime(p*.13,t,.08);hum.frequency.setTargetAtTime(42+p*34+fly*22,t,.1)},
    dash(){noise('bandpass',2600,240,.8,.75,.36);tone('sawtooth',210,46,.28,.28)},
    jump(){noise('bandpass',300,1500,.8,.4,.4,0,.04)},
    beam(){tone('sawtooth',1700,190,.17,.17);tone('square',900,120,.08,.12);noise('highpass',5200,1800,.6,.12,.09)},
    orb(){tone('sine',520,170,.12,.32)},
    lock(){tone('square',1250,1250,.07,.05);tone('square',1880,1880,.08,.09,.08)},unlock(){tone('square',1100,620,.06,.1)},
    slash(){noise('bandpass',900,5600,1.4,.6,.2);tone('sawtooth',340,1300,.1,.17)},
    cut(){noise('highpass',3200,700,.7,.6,.3);tone('triangle',1500,170,.24,.28)},
    hit(){tone('triangle',760,260,.13,.08)},hurt(){tone('square',170,55,.24,.2);noise('lowpass',1500,200,.6,.45,.22)},
    boom(){noise('lowpass',1900,60,.8,.95,.9);tone('sine',130,30,.55,.6)},land(){noise('lowpass',520,70,.7,.6,.28);tone('sine',90,34,.4,.2)},
    /* ===== hook เสียงระบบต่อสู้ใหม่ (เสียงชั่วคราว ปรับละเอียดได้ในรอบ audio) ===== */
    pulse(){tone('sawtooth',1900,320,.10,.09);noise('highpass',5200,2400,.6,.06,.05)},missile(){noise('bandpass',500,3600,.8,.5,.5);tone('sawtooth',160,620,.14,.4)},missileHit(){noise('lowpass',1500,90,.8,.42,.4);tone('sine',120,38,.3,.3)},
    slashN(i){noise('bandpass',[900,700,500][i],[5600,6800,7600][i],1.4,.55,[.18,.2,.34][i]);tone('sawtooth',[340,420,240][i],[1300,1700,1900][i],.1,[.16,.18,.3][i])},shieldBreak(){noise('highpass',6500,1200,.7,.6,.45);for(let i=0;i<5;i++)tone('triangle',2600-i*330,900-i*90,.10,.22,i*.03)},
    justDodge(){tone('sine',880,1760,.22,.35);tone('triangle',1320,2640,.12,.5,.05);noise('bandpass',5200,900,2,.25,.4)},strikerWarn(){tone('square',980,980,.10,.08);tone('square',1310,1310,.10,.12,.10)},strikerDash(){noise('bandpass',2200,300,.8,.5,.3)},snipeAim(){tone('sine',1500,2300,.08,.6)},snipeFire(){tone('sawtooth',2400,120,.24,.28);noise('highpass',4000,900,.7,.3,.2)},
    bossSweepWarn(){tone('sawtooth',90,420,.2,.65)},bossSweep(){tone('sawtooth',210,150,.26,1.2);noise('bandpass',1400,700,.8,.4,1.2)},bossWaveWarn(){tone('triangle',300,900,.16,.5)},bossWave(){noise('bandpass',600,4200,1.2,.5,.3);tone('sawtooth',260,900,.12,.25)},
    bossPillarWarn(){for(let i=0;i<4;i++)tone('square',440+i*60,440+i*60,.08,.1,i*.28)},bossPillar(){noise('lowpass',2200,60,.8,.8,.8);tone('sine',90,28,.5,.7)},bossBarrage(){for(let i=0;i<6;i++)noise('bandpass',700,3200,1,.22,.3,i*.09)},bossNovaCharge(){tone('sawtooth',50,330,.26,1)},bossNova(){noise('lowpass',3200,50,.7,1,1.5);tone('sine',140,24,.7,1.4)},bossWings(){noise('bandpass',260,1600,.9,.5,1.1)},
    /* ===== ZERO SINGULARITY ===== */
    ultReady(){for(let i=0;i<4;i++)tone('triangle',[660,880,1100,1760][i],[660,880,1100,1760][i],.15,.30,i*.08);tone('sine',110,220,.2,.5)},
    ultStart(){tone('sine',420,38,.6,1.3);tone('sawtooth',55,110,.22,1.5,0,.3);noise('lowpass',3000,90,.8,.5,1.1);for(const f of[220,277,330,440])tone('triangle',f,f*1.5,.07,1.4,.1,.5)},
    ultWing(){noise('bandpass',300,5200,1,.6,.8);tone('sine',130,30,.6,.8);for(const f of[523,659,784,1047])tone('triangle',f,f,.08,.9,.03)},
    ultSlash(i){noise('bandpass',900+i*200,9000,1.6,.7,.16);noise('highpass',7000,1500,.8,.35,.30,.04);tone('sawtooth',500+i*130,2600+i*200,.16,.13);tone('sine',150,36,.5,.32,.05)},
    ultCharge(){tone('sawtooth',70,900,.24,.5,0,.05);tone('sine',300,3200,.12,.5,0,.1);noise('bandpass',400,7500,2,.3,.5,0,.1);for(let i=0;i<4;i++){tone('square',[880,1175,1397,1760][i],[880,1175,1397,1760][i],.05,.2,.06+i*.1);tone('sine',90+i*20,50,.3,.2,.06+i*.1)}},
    ultBeam(){tone('sine',160,30,.8,.7);tone('sawtooth',96,72,.34,1.35);tone('sawtooth',145,108,.22,1.35);tone('square',48,40,.2,1.35);noise('lowpass',5200,1300,.7,.75,1.35);noise('bandpass',2600,3600,1.2,.3,1.3,.05)},
    ultBoom(){tone('sine',190,20,1,2.2);tone('sine',95,18,.8,2.6,.05);noise('lowpass',7000,45,.6,1,2.4);noise('highpass',5200,900,.7,.45,.9);for(const f of[262,330,392,523,784])tone('triangle',f,f*.995,.08,2.2,.12,.05)},
    step(v){const k=Math.min(v/25,1);noise('lowpass',rnd(380,520)+k*260,90,.7,.07+k*.12,.07)},alarm(){tone('square',880,880,.09,.11);tone('square',620,620,.09,.13,.15)},ready(){tone('triangle',620,620,.14,.09);tone('triangle',990,990,.14,.16,.09)},deny(){tone('square',150,120,.09,.09)},
    radio(){for(let i=0;i<9;i++)noise('bandpass',rnd(1300,2800),rnd(1200,2600),3.2,rnd(.1,.34),rnd(.04,.2),i*.14+rnd(0,.07));tone('square',1400,1400,.05,.05);tone('square',1050,1050,.05,.06,1.45)}
  };
})();

/* hook ที่ยังไม่มีเสียงจะเงียบ ไม่ทำให้เกม error */
const hush=()=>{},hooks=new Proxy(A,{get:(o,k)=>k in o?o[k]:hush});

export {hooks as A};

// มิสไซล์นำวิถี (Itano Circus): กระจายออกข้างแล้วโค้งเข้าหาเป้า ใช้ร่วมกันทั้งผู้เล่นและบอส
import {T} from './three.js';
import {scene,cam} from './renderer.js';
import {V,rnd,clamp,_a,_b,_c} from './core.js';
import {P} from './state.js';
import {burst,puff,C} from './fx.js';
import {damage,hurt} from './combat.js';
import {blocked} from './collision.js';
import {A} from './audio.js';

const N=40,S=20,list=Array.from({length:N},(_,i)=>({i,on:false,p:V(),v:V(),h:Array.from({length:S},()=>V()),t:0,acc:0,fade:0,own:0,f:null,seed:0}));
const body=new T.InstancedMesh(new T.ConeGeometry(.24,1.7,6).rotateX(Math.PI/2),new T.MeshBasicMaterial({fog:false}),N);body.frustumCulled=false;scene.add(body);
const pos=new Float32Array(N*S*6),col=new Float32Array(N*S*6),ix=[];for(let m=0;m<N;m++)for(let i=0;i<S-1;i++){const a=(m*S+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
const trail=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));trail.frustumCulled=false;scene.add(trail);
const o=new T.Object3D(),PC=[[.55,1.25,1.9],[2.1,.16,.2]],w=new T.Color(),d=V(),side=V();
for(let i=0;i<N;i++){o.scale.setScalar(0);o.updateMatrix();body.setMatrixAt(i,o.matrix);body.setColorAt(i,w.setRGB(1,1,1))}
/* own 0 = ผู้เล่น, 1 = บอส */
function launch(from,vel,own,f=null){const m=list.find(m=>!m.on&&m.fade<=0);if(!m)return false;m.on=true;m.p.copy(from);m.v.copy(vel);m.t=0;m.own=own;m.f=f;m.fade=1;m.seed=rnd(0,6.28);for(const h of m.h)h.copy(from);body.setColorAt(m.i,own?w.setRGB(3,.5,.4):w.setRGB(1.6,2.4,3));body.instanceColor.needsUpdate=true;return true}
function boom(m){m.on=false;burst(m.p,14,m.own?C.hot:C.ice,26,1.8,.45);burst(m.p,3,C.white,4,4,.16);A.missileHit()}
const clear=()=>{for(const m of list){m.on=false;m.fade=0}};
/* ใกล้โดนผู้เล่นภายใน s วินาทีหรือไม่ (ใช้กับ Just Dodge) */
const incoming=s=>list.some(m=>m.on&&m.own&&m.p.distanceTo(_a.copy(P.pos).setY(P.pos.y+3))<Math.max(6,m.v.length()*s));
function stepMissiles(dt){
  let any=false;
  for(const m of list){if(!m.on&&m.fade<=0)continue;any=true;
    if(m.on){m.t+=dt;const e=m.own;let tgt=null;
      if(e)tgt=_b.copy(P.pos).setY(P.pos.y+3);else if(m.f&&m.f.hp>0)tgt=_b.copy(m.f.pos).addScaledVector(m.f.vel,.12);
      if(tgt&&m.t>.16){d.subVectors(tgt,m.p);const l=d.length();d.normalize();const sp=e?Math.min(74,40+m.t*22):Math.min(170,60+m.t*120),turn=e?clamp(1.1+m.t*.9,0,2.3):2.5+m.t*9;
        side.set(Math.cos(m.t*9+m.seed),Math.sin(m.t*11+m.seed),Math.sin(m.t*7+m.seed*2)).multiplyScalar(clamp(l/40,0,1)*(e?.35:.55));d.add(side).normalize(); // ควงสว่านระหว่างทาง
        const c=_c.copy(m.v).normalize(),an=Math.acos(clamp(c.dot(d),-1,1)),k=an>1e-3?Math.min(1,turn*dt/an):1;c.lerp(d,k).normalize();m.v.copy(c).multiplyScalar(sp);
        if(e){if(l<3.6){if(P.inv<=0)hurt(9,m.p);boom(m)}}else if(l<(m.f.boss?8:3.4)){damage(m.f,22,{p:m.p,mis:true});boom(m)}}
      else m.v.multiplyScalar(Math.exp(-1.1*dt));
      if(m.on){m.p.addScaledVector(m.v,dt);if(m.t>(e?6:3.6)||(m.t>.3&&blocked(m.p)))boom(m);else if(Math.random()<.35)puff(m.p.x,m.p.y,m.p.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),e?C.hot:C.ice,1.1,.4,.35)}}
    else m.fade-=dt*2.6;
    m.acc+=dt;if(m.acc>.016){m.acc=0;const h=m.h.pop();m.h.unshift(h)}m.h[0].copy(m.p);
    o.position.copy(m.p);o.lookAt(_a.copy(m.p).add(m.v));o.scale.setScalar(m.on?1:0);o.updateMatrix();body.setMatrixAt(m.i,o.matrix);
    const cc=PC[m.own],F=Math.max(0,m.on?1:m.fade);
    for(let i=0;i<S;i++){const q=m.h[i],r=m.h[Math.min(i+1,S-1)],b=m.h[Math.max(i-1,0)],k=1-i/(S-1);_a.subVectors(b,r);_b.subVectors(cam.position,q);_a.cross(_b);const L=_a.length();_a.multiplyScalar(L>1e-5?(.16+.42*(1-k))/L:0);
      const j=(m.i*S+i)*6;pos[j]=q.x+_a.x;pos[j+1]=q.y+_a.y;pos[j+2]=q.z+_a.z;pos[j+3]=q.x-_a.x;pos[j+4]=q.y-_a.y;pos[j+5]=q.z-_a.z;const f=k*k*F;for(let z=0;z<6;z+=3){col[j+z]=cc[0]*f;col[j+z+1]=cc[1]*f;col[j+z+2]=cc[2]*f}}}
  trail.visible=body.visible=any;if(any){g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=body.instanceMatrix.needsUpdate=true}
}

export {launch,stepMissiles,clear as clearMissiles,incoming};

/* ===================== OPEN LEDGER · engine ===================== */
const T=16; let MW=64, MH=48; let VH=270, VW=480;
const $=s=>document.querySelector(s);
const fmt=n=>Math.floor(n).toLocaleString('en-US');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
let G=null, uid=1;

/* ---------- map ---------- */
function rng(seed){ let s=seed; return ()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; }; }
function genMap(){
  const r=rng(1+Math.floor(Math.random()*999983)), tiles=new Uint8Array(MW*MH);   // 0 grass 1 water 2 sand 3 snow 4 dark grass 5 dirt
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ const n=Math.sin(x*.3)+Math.cos(y*.27)+Math.sin((x+y)*.15); tiles[y*MW+x]= n>1.4?4:0; }
  // river from north to south, east of the village
  let rx=44; for(let y=0;y<MH;y++){ rx+= (r()<.5?-1:1)*(r()<.4?1:0); rx=clamp(rx,40,50); for(let k=0;k<3;k++) tiles[y*MW+rx+k]=1; tiles[y*MW+rx-1]=2; tiles[y*MW+rx+3]=2;
    if(y===20||y===21||y===36) for(let k=0;k<3;k++) tiles[y*MW+rx+k]=2; }
  // northern ice coast
  for(let y=0;y<4;y++) for(let x=0;x<MW;x++) tiles[y*MW+x]= y<2?1:2;
  return tiles;
}
function isWater(tx,ty){ return G.tiles[ty*MW+tx]===1; }

/* ---------- entities ---------- */
function add(e){ e.id=uid++; G.ents.push(e); return e; }
function addUnit(type,x,y,owner='p'){ const d=UNIT[type]; return add({kind:'unit',type,owner,x,y,hp:d.hp,maxhp:d.hp,state:'idle',path:[],carry:null,cool:0,anim:Math.random()*10}); }
function addBld(type,tx,ty,owner='p',built=1){ const d=BLD[type]; const b=add({kind:'bld',type,owner,tx,ty,w:d.w,h:d.h,hp:built?d.hp:d.hp*.1,maxhp:d.hp,built,queue:[],t:0}); rebuildOcc(); return b; }
function addRes(k,tx,ty,amt){ return add({kind:'res',k,tx,ty,w:1,h:1,amt,max:amt}); }
const byId=id=>G.ents.find(e=>e.id===id);
const selUnits=()=>G.sel.map(byId).filter(e=>e&&e.kind==='unit'&&e.owner==='p');
function count(type){ if(UNIT[type]) return G.ents.filter(e=>e.kind==='unit'&&e.type===type&&e.owner==='p').length; return G.ents.filter(e=>e.kind==='bld'&&e.type===type&&e.owner!=='enemy'&&e.built>=1).length; }
const popUsed=()=>G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&(e.type==='villager'||e.type==='guard'||e.type==='archer')).length;
const popCap=()=>Math.min(100, Math.floor(G.ents.filter(e=>e.kind==='bld'&&e.owner!=='enemy'&&e.built>=1).reduce((s,b)=>s+(BLD[b.type].pop||0)*(b.owner==='index'?0:1)*(1+((b.lvl||1)-1)*.5),0)));
const houses=()=>G.ents.filter(e=>e.kind==='bld'&&(e.type==='house'||e.type==='earthship')&&e.built>=1);
const indexHouseShare=()=>{ const h=houses(); return h.length? h.filter(b=>b.owner==='index').length/h.length : 0; };
const energy=()=>G.ents.filter(e=>e.kind==='bld'&&e.built>=1&&e.owner==='p').reduce((s,b)=>s+(BLD[b.type].energy||0)-(BLD[b.type].usesEnergy||0),0);
const energyMade=()=>G.ents.filter(e=>e.kind==='bld'&&e.built>=1&&e.owner==='p').reduce((s,b)=>s+(BLD[b.type].energy||0),0);

let occ=null;
function rebuildOcc(){ occ=new Int32Array(MW*MH); for(const e of G.ents){ if((e.kind==='bld'&&!BLD[e.type].farm&&!BLD[e.type].gate)||e.kind==='res'){ for(let y=0;y<e.h;y++) for(let x=0;x<e.w;x++){ const i=(e.ty+y)*MW+e.tx+x; if(i>=0&&i<occ.length) occ[i]=e.id; } } } }
const passable=(tx,ty)=>tx>=0&&ty>=0&&tx<MW&&ty<MH&&!isWater(tx,ty)&&!occ[ty*MW+tx];

/* ---------- pathfinding: BFS to any tile next to the goal ---------- */
function findPath(sx,sy,goal){
  const start=sy*MW+sx; const prev=new Int32Array(MW*MH).fill(-1); prev[start]=start; const q=[start]; let qi=0, found=-1;
  const isGoal = goal.fn;
  while(qi<q.length){ const cur=q[qi++]; const cx=cur%MW, cy=(cur/MW)|0; if(isGoal(cx,cy)){ found=cur; break; }
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){ const nx=cx+dx, ny=cy+dy; if(!passable(nx,ny)) continue; if(dx&&dy && (!passable(cx+dx,cy)||!passable(cx,cy+dy))) continue; const ni=ny*MW+nx; if(prev[ni]>=0) continue; prev[ni]=cur; q.push(ni); }
    if(q.length>4000) break; }
  if(found<0) return null;
  const path=[]; let c=found; while(c!==start){ path.push([ (c%MW)*T+T/2, ((c/MW)|0)*T+T/2 ]); c=prev[c]; } path.reverse(); return path;
}
const nearRect=(e,pad=1)=>({fn:(x,y)=>x>=e.tx-pad&&x<e.tx+e.w+pad&&y>=e.ty-pad&&y<e.ty+e.h+pad && !(x>=e.tx&&x<e.tx+e.w&&y>=e.ty&&y<e.ty+e.h)});
const atTile=(tx,ty)=>({fn:(x,y)=>Math.abs(x-tx)<=0&&Math.abs(y-ty)<=0});
function tileOf(u){ return [clamp(Math.floor(u.x/T),0,MW-1), clamp(Math.floor(u.y/T),0,MH-1)]; }
function freeTileNear(tx,ty){ for(let r=1;r<8;r++) for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ if(Math.max(Math.abs(dx),Math.abs(dy))!==r) continue; if(passable(tx+dx,ty+dy)) return [tx+dx,ty+dy]; } return [tx,ty]; }
function goTo(u,goal){ const [tx,ty]=tileOf(u); let sx=tx, sy=ty; if(!passable(sx,sy)){ // stuck inside a building: step out
    [sx,sy]=freeTileNear(tx,ty); u.x=sx*T+T/2; u.y=sy*T+T/2; }
  const p=findPath(sx,sy,goal); u.path=p||[]; return !!p; }
function distTo(u,e){ const cx=(e.tx+e.w/2)*T, cy=(e.ty+e.h/2)*T; return Math.hypot(u.x-cx,u.y-cy)-Math.max(e.w,e.h)*T/2; }

/* ---------- costs ---------- */
function costOf(type){ const c={...(BLD[type]?.cost||UNIT[type]?.cost||{})}; if(BLD[type] && count('fab')>0 && c.wood) c.wood=Math.round(c.wood*.6); return c; }
function canAfford(c){ return Object.entries(c).every(([k,v])=>G.res[k]>=v); }
function pay(c){ if(!canAfford(c)){ toast(`Not enough ${Object.entries(c).filter(([k,v])=>G.res[k]<v).map(([k])=>resName(k)).join(' or ')}.`); return false; } for(const [k,v] of Object.entries(c)) G.res[k]-=v; return true; }
const resName=k=>k==='money'?(AGES[G.age].money||'money').toLowerCase():k;
const costTxt=c=>Object.entries(c).map(([k,v])=>`${v} ${k==='money'?(AGES[G.age].money||'money').toLowerCase():k}`).join(', ')||'free';

/* ---------- new game ---------- */
function newGame(){
  uid=1;
  G={ age:1, t:0, res:{food:150,wood:120,metal:0,money:0}, ents:[], sel:[], place:null, cam:{x:0,y:200},
      P:100, pol:0, trust:70, happy:65, earth:40, elite:20, purity:100, reserves:0, notes:0, goldStd:false, debt:0,
      stats:{wood:0,food:0,metal:0,junk:0}, qi:0, flags:{}, raidTimer:150, agentTimer:40, govTimer:50, govIdx:0, warned:null,
      priceHist:[100], lessons:{}, tiles:genMap(), over:false, speed:1 };
  const r=rng(1+Math.floor(Math.random()*999983));
  // town: a different place every game, somewhere on the dry land west of the river
  const okSite=(x,y)=>{ for(let b=y-2;b<y+6;b++) for(let a=x-2;a<x+6;a++) if(a<1||b<6||a>=MW-1||b>=MH-1||G.tiles[b*MW+a]===1) return false; return true; };
  let sx=12, sy=22; for(let k=0;k<200;k++){ const x=5+Math.floor(r()*27), y=9+Math.floor(r()*(MH-20)); if(okSite(x,y)){ sx=x; sy=y; break; } }
  G.start=[sx,sy];
  addBld('tc',sx,sy);
  for(let i=0;i<4;i++) addUnit('villager',(sx+1+i%2)*T+T/2,(sy+4+(i>>1))*T+T/2);
  // forests
  const forest=(cx,cy,n)=>{ for(let i=0;i<n;i++){ const x=cx+Math.round((r()-.5)*8), y=cy+Math.round((r()-.5)*6); if(x>1&&y>4&&x<MW-1&&y<MH-1&&!isWater(x,y)&&!occAt(x,y)) addRes('wood',x,y,100); } };
  const occAt=(x,y)=>G.ents.some(e=>(e.kind==='res'||e.kind==='bld')&&x>=e.tx-1&&x<e.tx+e.w+1&&y>=e.ty-1&&y<e.ty+e.h+1);
  const j=v=>v+Math.round((r()-.5)*8);
  forest(j(5),j(15),22); forest(j(22),j(12),20); forest(j(6),j(38),22); forest(j(30),j(42),18); forest(56,j(12),20); forest(57,j(36),22); forest(j(28),8,12); forest(sx+1+(r()<.5?-7:8),sy+1+Math.round((r()-.5)*6),14);
  // berries
  { const bx=sx+(r()<.5?6:-5), by=sy; const taken=(x,y)=>G.ents.some(e=>(e.kind==='res'||e.kind==='bld')&&x>=e.tx&&x<e.tx+e.w&&y>=e.ty&&y<e.ty+e.h); for(const [dx,dy] of [[0,0],[1,1],[0,2],[1,-1],[-1,3]]){ const x=clamp(bx+dx,1,MW-2), y=clamp(by+dy,6,MH-2); if(!isWater(x,y)&&!taken(x,y)) addRes('food',x,y,80); } }
  // silver and gold
  { let mx=sx+13, my=sy+8; for(let k=0;k<40;k++){ const a=Math.random()*Math.PI*2, d=9+Math.random()*5; const x=Math.round(sx+1+Math.cos(a)*d), y=Math.round(sy+1+Math.sin(a)*d); if(x>2&&y>6&&x<38&&y<MH-3&&[[0,0],[1,0],[0,1],[1,1],[2,0]].every(([dx,dy])=>!isWater(x+dx,y+dy)&&!occAt(x+dx,y+dy))){ mx=x; my=y; break; } }
    for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1],[2,0]]) if(!isWater(mx+dx,my+dy)) addRes('metal',mx+dx,my+dy,250); }
  for(const [x,y] of [[33,18],[34,18],[33,19],[52,26],[53,26],[53,27]]) addRes('metal',x,y,300);
  rebuildOcc();
  centerOn((sx+1)*T,(sy+1)*T);
}
function centerOn(x,y){ G.cam.x=clamp(x-VW/2,0,MW*T-VW); G.cam.y=clamp(y-VH/2,0,MH*T-VH); }

/* ---------- unit commands ---------- */
function command(units, target, tx, ty){
  for(const u of units){
    u.job=null; u.target=null; u.state='move';
    if(target && target.kind==='res'){ if(u.type!=='villager') { goTo(u,nearRect(target)); continue; }
      if(target.k==='junk' && count('recycler')===0){ toast(`Build an Upcycling Hub first, so villagers have somewhere to bring junk.`); }
      u.job='gather'; u.target=target.id; u.state='toRes'; goTo(u,nearRect(target)); }
    else if(target && target.kind==='bld' && target.owner==='p' && u.type==='villager' && target.built<1){ u.job='build'; u.target=target.id; u.state='toBuild'; goTo(u,nearRect(target)); }
    else if(target && target.kind==='bld' && target.owner==='p' && u.type==='villager' && BLD[target.type].farm){ u.job='farm'; u.target=target.id; u.state='toFarm'; goTo(u,{fn:(x,y)=>x>=target.tx&&x<target.tx+target.w&&y>=target.ty&&y<target.ty+target.h}); if(!u.path.length) goTo(u,nearRect(target)); }
    else if(target && target.kind==='unit' && target.owner!=='p'){ u.job='attack'; u.target=target.id; u.state='chase'; }
    else if(target && target.kind==='bld' && target.owner==='enemy'){ u.job='attack'; u.target=target.id; u.state='chase'; }
    else { const k=units.indexOf(u); const ox=(k%3)-1, oy=Math.floor(k/3)%3-1; let gx=clamp(tx+ox,0,MW-1), gy=clamp(ty+oy,0,MH-1); if(!passable(gx,gy)){ gx=tx; gy=ty; } goTo(u, passable(gx,gy)?atTile(gx,gy):{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); u.state='move'; }
  }
}
function nearestDrop(u,k){ let best=null, bd=1e9; for(const e of G.ents){ if(e.kind!=='bld'||e.owner!=='p'||e.built<1) continue; const d=BLD[e.type].drop; if(!d||!d.includes(k)) continue; const dd=distTo(u,e); if(dd<bd){bd=dd;best=e;} } return best; }
function nearestRes(u,k,near){ let best=null,bd=1e9; for(const e of G.ents){ if(e.kind!=='res'||e.k!==k) continue; const dd=Math.hypot((e.tx+.5)*T-(near?near.x:u.x),(e.ty+.5)*T-(near?near.y:u.y)); if(dd<bd){bd=dd;best=e;} } return bd<10*T?best:null; }

/* ---------- simulation ---------- */
function moveAlong(u,dt){ if(!u.path.length) return true; const [px,py]=u.path[0]; const dx=px-u.x, dy=py-u.y, d=Math.hypot(dx,dy); const sp=UNIT[u.type].speed*dt*(u.type==='villager'?(.7+G.happy/200):1); if(d<=sp){ u.x=px; u.y=py; u.path.shift(); } else { u.x+=dx/d*sp; u.y+=dy/d*sp; u.face=dx<0?-1:1; } u.anim+=dt*8; return !u.path.length; }
function gatherRate(){ return (.55+G.happy/180) * (G.age>=6&&count('fab')?1.1:1); }
function updateUnit(u,dt){
  u.cool=Math.max(0,u.cool-dt);
  if(u.leaving && u.type!=='agent'){ if(!u.path.length) goTo(u,{fn:(x,y)=>x>=MW-2}); if(moveAlong(u,dt)) killUnit(u); return; }
  if(u.owner==='p'){
    if(u.type==='guard' || u.type==='archer' || (u.type==='villager' && u.job==='attack')) return updateFighter(u,dt);
    if(u.type!=='villager') return moveAlong(u,dt);
    const tgt=u.target?byId(u.target):null;
    switch(u.state){
      case 'move': if(moveAlong(u,dt)) u.state='idle'; break;
      case 'toRes': if(!tgt){ const n=nearestRes(u,u.lastK||'wood'); if(n){ u.target=n.id; goTo(u,nearRect(n)); } else u.state='idle'; break; } if(moveAlong(u,dt)){ if(distTo(u,tgt)<T*1.4) u.state='gather'; else { if(!goTo(u,nearRect(tgt))) u.state='idle'; } } break;
      case 'gather': { if(!tgt){ u.state= u.carry? 'return':'toRes'; break; } u.t=(u.t||0)+dt*gatherRate(); u.lastK=tgt.k;
        if(u.t>=.9){ u.t=0; const k=tgt.k; if(!u.carry||u.carry.k!==k) u.carry={k,n:0}; u.carry.n++; tgt.amt--; if(tgt.amt<=0){ G.ents=G.ents.filter(e=>e!==tgt); rebuildOcc(); }
          if(u.carry.n>=10||tgt.amt<=0){ u.state='return'; u.retTo=null; } } break; }
      case 'return': { const k=u.carry?.k||'wood'; let d=u.retTo?byId(u.retTo):null; if(!d){ d=nearestDrop(u,k); if(!d){ u.state='idle'; if(k==='junk') toast(`Build an Upcycling Hub to drop off junk.`); break; } u.retTo=d.id; goTo(u,nearRect(d)); }
        if(moveAlong(u,dt)){ if(distTo(u,d)<T*1.7){ deliver(u.carry,d); u.carry=null; u.retTo=null; const t=byId(u.target)||nearestRes(u,k,u); if(t){ u.target=t.id; u.state='toRes'; goTo(u,nearRect(t)); } else u.state='idle'; } else { u.retTo=null; } } break; }
      case 'toBuild': if(!tgt){ u.state='idle'; break; } if(moveAlong(u,dt)){ if(distTo(u,tgt)<T*1.7) u.state='build'; else if(!goTo(u,nearRect(tgt))) u.state='idle'; } break;
      case 'build': { if(!tgt||tgt.built>=1){ u.state='idle'; // look for another foundation nearby
          const f=G.ents.find(e=>e.kind==='bld'&&e.owner==='p'&&e.built<1&&distTo(u,e)<T*8); if(f){ u.target=f.id; u.state='toBuild'; goTo(u,nearRect(f)); } else if(tgt && BLD[tgt.type].farm){ u.job='farm'; u.state='toFarm'; goTo(u,{fn:(x,y)=>x>=tgt.tx&&x<tgt.tx+tgt.w&&y>=tgt.ty&&y<tgt.ty+tgt.h}); } break; }
        const bt=BLD[tgt.type].time||10; tgt.built=Math.min(1,tgt.built+dt/bt); tgt.hp=Math.max(tgt.hp,tgt.maxhp*tgt.built); u.anim+=dt*6; if(tgt.built>=1) finishBuilding(tgt); break; }
      case 'toFarm': if(!tgt){ u.state='idle'; break; } if(moveAlong(u,dt)) u.state='farm'; break;
      case 'farm': { if(!tgt||tgt.built<1){ u.state='idle'; break; } u.t=(u.t||0)+dt*gatherRate()*(BLD[tgt.type].regen?1.35:1)*((tgt.type==='farm'||tgt.type==='plantation')&&typeof farmYield==='function'?farmYield(tgt):1); u.anim+=dt*3;
        if(u.t>=1.1){ u.t=0; if(!u.carry) u.carry={k:BLD[tgt.type].crop||'food',n:0}; u.carry.n++; if(u.carry.n>=10){ const d=nearestDrop(u,u.carry.k); if(d && distTo(u,d)>T*3){ u.state='farmReturn'; goTo(u,nearRect(d)); } else { deliver(u.carry); u.carry=null; } } } break; }
      case 'farmReturn': if(moveAlong(u,dt)){ deliver(u.carry); u.carry=null; u.state='toFarm'; if(tgt) goTo(u,{fn:(x,y)=>x>=tgt.tx&&x<tgt.tx+tgt.w&&y>=tgt.ty&&y<tgt.ty+tgt.h}); } break;
      default: break;
    }
  } else updateEnemy(u,dt);
}
function deliver(c){ if(!c) return; if(c.k==='junk'){ G.res.wood+=c.n*.6; G.res.metal+=c.n*.4; G.stats.junk+=c.n; G.earth=Math.min(100,G.earth+c.n*.08); } else { G.res[c.k]+=c.n; G.stats[c.k]+=c.n; } }
function updateFighter(u,dt){
  let tgt=u.target?byId(u.target):null;
  if(!tgt || tgt.hp<=0){ // auto-acquire
    tgt=G.ents.filter(e=>e.kind==='unit'&&e.owner==='enemy'&&e.type!=='agent'&&Math.hypot(e.x-u.x,e.y-u.y)<T*(u.type==='villager'&&!u.hero?2.5:7)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0]||null;
    u.target=tgt?tgt.id:null; if(!tgt){ if(u.state==='move'){ if(moveAlong(u,dt)) u.state='idle'; } else if(u.job==='attack'){ u.job=null; u.state='idle'; } return; } }
  const d=Math.hypot(tgt.x-u.x,tgt.y-u.y);
  const rng=(u.range||UNIT[u.type].range)?T*(u.range||UNIT[u.type].range):T*1.1;
  if(d>rng){ if(!u.path.length || (u.repath=(u.repath||0)-dt)<0){ u.repath=.8; const [tx,ty]=tileOf(tgt); const R=(u.range||UNIT[u.type].range); goTo(u,{fn:R?(x,y)=>Math.hypot(x-tx,y-ty)<=R-1.2:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); } if(u.path.length) moveAlong(u,dt); else if(d<T*2.5 && !(u.range||UNIT[u.type].range)) { const sp=UNIT[u.type].speed*dt, ddx=tgt.x-u.x, ddy=tgt.y-u.y, dd=Math.hypot(ddx,ddy)||1; u.x+=ddx/dd*sp; u.y+=ddy/dd*sp; u.face=ddx<0?-1:1; u.anim+=dt*6; } }
  else { u.path=[]; if(u.cool<=0){ tgt.hp-=UNIT[u.type].atk*(u.atkMul||1)*(u.tAtk||1); tgt.lastHitBy=u.id; u.cool=(u.range||UNIT[u.type].range)?1.3:1; tgt.hit=.15; u.face=tgt.x<u.x?-1:1; if((u.range||UNIT[u.type].range)) arrows.push({x:u.x,y:u.y-6,tx:tgt.x,ty:tgt.y-4,life:.3}); else u.hit=.15; if(tgt.hp<=0) killUnit(tgt); } }
}
function killUnit(e){ G.ents=G.ents.filter(x=>x!==e); G.sel=G.sel.filter(id=>id!==e.id); }
function updateEnemy(u,dt){
  if(u.type==='raider'){
    let tgt=u.target?byId(u.target):null;
    if(!tgt||tgt.hp<=0){ const cands=G.ents.filter(e=>(e.kind==='bld'&&e.owner==='p')||(e.kind==='unit'&&e.owner==='p')); tgt=cands.sort((a,b)=>dist(u,a)-dist(u,b))[0]; u.target=tgt?.id; u.path=[]; if(!tgt) return; }
    const close = tgt.kind==='bld' ? distTo(u,tgt)<T*1.7 : Math.hypot(tgt.x-u.x,tgt.y-u.y)<T*1.1;
    if(!close){ if(!u.path.length||(u.repath=(u.repath||0)-dt)<0){ u.repath=1.2; if(tgt.kind==='bld') goTo(u,nearRect(tgt)); else { const [tx,ty]=tileOf(tgt); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); } } moveAlong(u,dt); }
    else if(u.cool<=0){ tgt.hp-=UNIT.raider.atk*(tgt.kind==='bld'?1.5:1); u.cool=1.1; u.hit=.15; if(tgt.hp<=0){ if(tgt.kind==='unit') killUnit(tgt); else destroyBld(tgt); } }
  } else if(u.type==='agent'){
    let tgt=u.target?byId(u.target):null;
    if(!tgt||tgt.owner==='index'){ const prot=G.ents.filter(e=>e.kind==='bld'&&e.type==='commons'&&e.built>=1);
      const cands=houses().filter(h=>h.owner==='p'&&!prot.some(c=>Math.hypot(c.tx-h.tx,c.ty-h.ty)<BLD.commons.protect));
      tgt=rnd(cands); if(!tgt){ u.leaving=true; } else { u.target=tgt.id; goTo(u,nearRect(tgt)); } }
    if(u.leaving){ if(!u.path.length) goTo(u,{fn:(x,y)=>x===MW-1}); if(moveAlong(u,dt)) killUnit(u); return; }
    if(moveAlong(u,dt)){ u.t=(u.t||0)+dt; if(u.t>7){ tgt.owner='index'; u.t=0; u.target=null; toast(`The Index bought a house. Its family now pays rent to a fund.`); G.elite+=3; if(Math.random()<.5) u.leaving=true; } }
  } else if(u.type==='caravan'){
    if(moveAlong(u,dt)){ if(!u.back){ u.back=true; goTo(u,nearRect(byId(u.home)||G.ents.find(e=>e.kind==='bld'&&e.type==='tc'&&e.owner==='p')||{tx:12,ty:22,w:3,h:3})); } else { const gain=Math.round(60*(.4+G.trust/100)*(G.goldStd?1.25:1)); G.res.money+=gain; floatText(u.x,u.y-10,`+${gain}`); killUnit(u); } }
  }
}
const dist=(u,e)=>e.kind==='bld'?distTo(u,e):Math.hypot(e.x-u.x,e.y-u.y);
function destroyBld(b){ G.ents=G.ents.filter(e=>e!==b); rebuildOcc(); toast(`${BLD[b.type].name} destroyed!`); if(b.type==='tc') endGame(false); }
function finishBuilding(b){ b.hp=b.maxhp; const d=BLD[b.type]; if(d.lesson) lessonOnce('b_'+b.type, d.lesson); if(b.type==='recycler') toast(`Upcycling Hub ready. Select villagers and click the junk piles.`); }

/* ---------- buildings tick ---------- */
function updateBld(b,dt){
  if(b.built<1||b.owner!=='p') return;
  const d=BLD[b.type];
  if(d.shoot){ b.cool=(b.cool||0)-dt; if(b.cool<=0){ const cxp=(b.tx+b.w/2)*T, cyp=(b.ty+b.h/2)*T; const en=G.ents.find(e=>e.kind==='unit'&&e.owner==='enemy'&&e.type==='raider'&&Math.hypot(e.x-cxp,e.y-cyp)<T*d.shoot); if(en){ b.cool=1.4; en.hp-=6*(1+((b.lvl||1)-1)*.4); en.hit=.15; arrows.push({x:cxp,y:cyp-8,tx:en.x,ty:en.y-4,life:.3}); if(en.hp<=0) killUnit(en); } } }
  if(b.queue.length){ const q=b.queue[0]; q.t-=dt*(1+((b.lvl||1)-1)*.3); if(q.t<=0){ if(popUsed()>=popCap() && q.u!=='caravan'){ q.t=.5; if(!b.popWarn){ toast(`Need more houses to train.`); b.popWarn=true; } } else { b.popWarn=false; b.queue.shift(); const [fx,fy]=freeTileNear(b.tx+Math.floor(b.w/2), b.ty+b.h-1); const u=addUnit(q.u,fx*T+T/2,fy*T+T/2); if(typeof trainLv==='function') trainLv(u,b); if(b.rally){ command([u],null,b.rally[0],b.rally[1]); } else { const n=nearestRes(u,'wood'); if(n && q.u==='villager'){ command([u],n); } } } } }
  b.t+=dt;
  if(d.mint && b.t>=2 && G.path!=='venus'){ b.t=0; if(G.res.metal>=2){ G.res.metal-=2; const coins=Math.round(20*(1+ (100-G.purity)/100*2.7)); G.res.money+=coins; G.minted=(G.minted||0)+coins; if(G.purity<100) G.pol+=.08; } }
  if(d.trade && b.t>=18 && G.path!=='venus'){ b.t=0; const c=addUnit('caravan',(b.tx+1)*T,(b.ty+b.h)*T+T/2,'neutral'); c.home=b.id; goTo(c,{fn:(x,y)=>x>=MW-2}); }
  if(b.type==='miner' && b.t>=3){ b.t=0; if(energy()>=0){ G.res.money+=12; floatText((b.tx+1)*T,b.ty*T,'+12'); } }
  if(b.type==='icelab' && b.t>=2){ b.t=0; if(energy()>=0) G.earth=Math.min(100,G.earth+.3); }
  if(b.type==='regen' && b.t>=4){ b.t=0; G.earth=Math.min(100,G.earth+.15); }
}

/* ---------- economy, events ---------- */
let secAcc=0; const arrows=[];
function econTick(){ // once per second
  const a=G.age;
  // money creation pressure → inflation (% per minute)
  const base = a<=1?0: a===4&&G.goldStd?0: a===5?1.2: a===6?(G.path==='venus'?0:G.path==='cbdc'?1:-.15):.4;
  if(G.rate==null) G.rate=3;
  const rateOn = a===5 || (a===6 && G.path==='cbdc');
  const infl = base + G.pol + (rateOn ? -(G.rate-3)*.45 : 0);
  // coin content: prices follow the metal in each coin within a few seconds
  if(G.Pc==null){ G.coinF=G.coinF||1; G.Pc=G.P/G.coinF; }
  const coinT = (a>=2 && a<=4) ? 100/Math.max(10,G.purity) : G.coinF;
  G.coinF += (coinT-G.coinF)*.35;
  G.Pc*=1+infl/100/60; G.P=G.Pc*G.coinF; G.pol*=.985;
  G.p10=G.p10||[]; G.p10.push(G.P); if(G.p10.length>11) G.p10.shift();
  G.chg10=(G.P/G.p10[0]-1)*100; G.infl=G.chg10*6;
  // wages chase prices slowly; houses rise with cheap credit and with the Index
  const wT=20*G.P/100; if(G.wage==null) G.wage=wT; G.wage += (wT-G.wage)*(a>=5?.008:.02);
  G.house = 400*G.P/100*(1+Math.max(0,G.elite-20)/60)*(rateOn?Math.max(.55,1+(3-G.rate)*.07):1)*(1+indexHouseShare()*.6);
  const loaves = G.wage/(2*G.P/100); G.loaves=loaves;
  if(rateOn){ if(G.rate<3) G.elite=clamp(G.elite+(3-G.rate)*.03,0,100); if(G.rate>6) G.elite=clamp(G.elite-(G.rate-6)*.02,0,100);
    if(G.rate<0) G.res.money=Math.max(0,G.res.money*(1+G.rate/100/6)); }
  if(a>=3 && a<=4 && G.notes>0){ const ratio=G.reserves/(G.notes+1); G.ratio=ratio; }
  // trust
  let tt = 85 - Math.max(0,infl)*6 - (G.purity<100?(100-G.purity)*.3:0) - (G.debt>0?5:0) - G.elite*.2 + (G.goldStd?8:0) + (a===6?count('node')*2:0);
  if(a===3 && G.notes>0) tt -= Math.max(0,(1-G.reserves/(G.notes*.3+1)))*20;
  G.trust += (clamp(tt,5,99)-G.trust)*.03;
  G.trust=clamp(G.trust,0,100);
  // happiness
  const hungry = G.res.food<=0 ? 15:0;
  const rent = Math.round(indexHouseShare()*22); // capped: the lesson stings without burying the player
  const comfort = G.ents.filter(e=>e.kind==='bld'&&e.type==='earthship'&&e.built>=1).length*3;
  let ht = 60 + comfort + (G.trust-50)*.3 - Math.max(0,infl)*5 - hungry - rent - Math.min(15,Math.max(0,G.elite-40)*.3) - (a>=2&&G.path!=='venus'?Math.max(0,9-loaves)*3:0) - (rateOn?Math.max(0,G.rate-6)*2:0);
  G.happy += (clamp(ht,10,100)-G.happy)*.04;
  // food eaten (from age 2), taxes, rent, debt
  if(G.t%10<1){ const pop=popUsed(); G.res.food=Math.max(0,G.res.food-pop*.4); if(a>=2 && AGES[a].money && G.path!=='cbdc'){ const tax=Math.round(houses().filter(h=>h.owner!=='index').length*3*(G.trust/80)*((G.taxRate??10)/10)); G.res.money+=tax; }
    const idx=houses().filter(h=>h.owner==='index').length; if(idx) G.res.money=Math.max(0,G.res.money-idx*6);
    if(G.debt>0){ const pay=Math.min(G.debt,20,G.res.food); G.res.food-=pay; G.debt-=pay; } }
  if(a>=5 && G.path!=='venus') G.elite = clamp(G.elite + (indexHouseShare()*.25) - (count('commons')*.05) - .02, 0, 100);
  if(a===6 && G.earth<99.5) G.earth = clamp(G.earth - .03, 0, 100); if(G.earth>=99.5) G.earth=100;
  if(G.privacy!=null) G.privacy=clamp(G.privacy,0,100);
  if(G.t%5<1){ G.priceHist.push(G.P); if(G.priceHist.length>60) G.priceHist.shift(); for(const [k,v] of [['wageHist',G.wage],['houseHist',G.house]]){ G[k]=G[k]||[]; G[k].push(v); if(G[k].length>60) G[k].shift(); } }
  // threats
  if(a>=2 && a<=4){ G.raidTimer--; if(G.raidTimer<=25&&!G.warned){ raidWarn(); } if(G.raidTimer<=0){ spawnRaid(); G.raidTimer=140+Math.random()*60; } }
  if(a===3 && G.notes>0 && !G.flags.run && G.reserves < G.notes*.3 && G.t>30 && Math.random()<.02){ bankRun(); }
  if(a>=5 && G.path!=='venus' && indexHouseShare()<.6){ G.agentTimer--; if(G.agentTimer<=0){ spawnAgent(); G.agentTimer=(a===5?45:60)/(1+G.elite/150); } }
  if(a===6){ const PT=PATHS[G.path||'ledger']; if(PT.tick) PT.tick(); const props=PT.props||PROPOSALS; G.govTimer--; if(G.govTimer<=0 && G.govIdx<props.length){ G.govTimer=55; proposal(props[G.govIdx++]); } if(PT.won() && !G.over) endGame(true); }
  if(a===4 && !G.flags.war && count('centralbank')>0 && G.t>60){ G.flags.war=true; warEvent(); }
  if(G.res.money<0) G.res.money=0;
}
const RAID_SIDES=['west','south','north','east','northwest','southwest','southeast','northeast'];
const RAID_SIDE_NAME={west:`the west`,south:`the south`,north:`the north`,east:`the east`,northwest:`the northwest`,southwest:`the southwest`,southeast:`the southeast`,northeast:`the northeast`};
function raidWarn(){ const last=G.lastSides||[]; const pool=RAID_SIDES.filter(s=>!last.includes(s)); G.warned=rnd(pool.length?pool:RAID_SIDES); G.warned2=null;
  const n=Math.min(5, 1+Math.floor(G.age/2)+Math.floor(G.t/700)); if(n>=3&&Math.random()<.45){ const p2=RAID_SIDES.filter(s=>s!==G.warned); G.warned2=rnd(p2); }
  if(G.warned2) banner(`Raiders spotted in ${RAID_SIDE_NAME[G.warned]} and ${RAID_SIDE_NAME[G.warned2]}! They arrive in 25 seconds.`);
  else banner(`Raiders spotted in ${RAID_SIDE_NAME[G.warned]}! They arrive in 25 seconds.`); }
function edgeSpawn(sideArg,depth){ const side=sideArg||G.warned||rnd(RAID_SIDES); const tc=G.ents.find(e=>e.kind==='bld'&&e.type==='tc'&&e.owner==='p'); const reach=(x,y)=>{ if(!tc) return true; return !!findPath(x,y,nearRect(tc)); }; let tries=0; const R=()=>Math.random(); const mx=Math.min(MW-6,54), y0=6, y1=MH-3;
  for(let k=0;k<60;k++){ let x,y;
    if(side==='west'){ x=1+Math.floor(R()*2); y=y0+Math.floor(R()*(y1-y0)); }
    else if(side==='south'){ x=2+Math.floor(R()*(mx-2)); y=MH-2; }
    else if(side==='north'){ x=2+Math.floor(R()*(mx-2)); y=5+Math.floor(R()*2); }
    else if(side==='east'){ x=mx-3+Math.floor(R()*4); y=y0+Math.floor(R()*(y1-y0)); if(typeof isMount==='function') while(x>2&&(isMount(x,y)||G.tiles[y*MW+x]===7)) x--; }
    else { const n=side.startsWith('north'), w=side.endsWith('west'); x=w?1+Math.floor(R()*6):mx-6+Math.floor(R()*6); y=n?5+Math.floor(R()*5):MH-2-Math.floor(R()*5); if(!w&&typeof isMount==='function') while(x>2&&isMount(x,y)) x--; }
    if(passable(x,y)){ if(reach(x,y)) return [x*T+T/2,y*T+T/2]; if(++tries>=4) break; } }
  if(!depth) return edgeSpawn(rnd(RAID_SIDES.filter(s=>s!==side)),1);
  return [T*1.5,(10+Math.floor(R()*20))*T+T/2]; }
function spawnRaid(){ const n=Math.min(5, 1+Math.floor(G.age/2)+Math.floor(G.t/700)); if(!G.warned) G.warned=rnd(RAID_SIDES); const sides=[G.warned]; if(G.warned2) sides.push(G.warned2); for(let i=0;i<n;i++){ const [x,y]=edgeSpawn(sides[i%sides.length]); addUnit('raider',x+(i>>1)*6,y,'enemy'); } G.lastSides=sides; banner(sides.length>1?`Raiders attack from two sides! Your guards ride out to meet them.`:`Raiders attack! Your guards ride out to meet them. Select guards and click a raider to focus.`); G.warned=null; G.warned2=null; }
function spawnAgent(){ const a=addUnit('agent',(MW-2)*T,(18+Math.floor(Math.random()*12))*T,'enemy'); a.hp=30; }
function bankRun(){ G.flags.run=true; pause(true);
  const need=Math.round(G.notes*.35); const ok=G.reserves*1.0 >= need*.5;
  modal(`<span class="yr">Bank run</span><h2>Everyone wants their metal!</h2><p>A rumour spreads that your bank has printed more notes than it has metal. A crowd is at the door, holding ${fmt(need)} in notes.</p>
    <p class="fact">${ok?'You have enough reserves to pay the first wave. The crowd calms down.':'Your vault is nearly empty. People stop trusting your notes.'}</p>
    <div class="choices"><button class="choice" data-c="ok"><b>Continue</b></button></div>`, el=>el.querySelector('[data-c]').onclick=()=>{ if(ok){ G.reserves=Math.max(0,G.reserves-need*.5); G.trust+=5; } else { G.trust-=30; G.happy-=15; G.res.money=Math.round(G.res.money*.6); } closeModal(); pause(false);
      lessonOnce('run',`<b>Bank runs</b> happen when people suspect promises outnumber the real thing. In 1825 dozens of English banks failed in a single panic.`); });
}
function warEvent(){ pause(true); modal(`<span class="yr">1914</span><h2>War!</h2><p>A great war breaks out. Your generals need money fast. Real history: Britain and most of Europe left the gold standard to print money for the war.</p>
  <div class="choices"><button class="choice" data-c="a"><b>Leave gold and print for the war</b><small>+1,500 now. Trust −15. Prices rise.</small></button><button class="choice" data-c="b"><b>Stay on gold, raise taxes</b><small>−400. Happiness −10. Trust +5.</small></button></div>`,
  el=>el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ if(b.dataset.c==='a'){ G.goldStd=false; G.res.money+=1500; G.trust-=15; G.pol+=5; } else { G.res.money=Math.max(0,G.res.money-400); G.happy-=10; G.trust+=5; } closeModal(); pause(false); })); }
function proposal(p){ pause(true);
  modal(`<span class="yr">Governance vote · inspired by <i>Blockchain Governance</i></span><h2>${p.t}</h2><p>${p.body}</p>
    <div class="choices">${p.opts.map((o,i)=>`<button class="choice" data-c="${i}"><b>${o.l}</b><small>${o.s}</small></button>`).join('')}</div>`,
    el=>el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ p.opts[+b.dataset.c].fx(); closeModal(); G.trust=clamp(G.trust,0,100); G.elite=clamp(G.elite,0,100); lesson(p.lesson); })); }
function forkAway(frac){ const vs=G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&e.type==='villager'); const n=Math.floor(vs.length*frac); for(const v of vs.slice(0,n)){ v.owner='neutral'; v.leaving=true; v.type='villager'; goTo(v,{fn:(x,y)=>x>=MW-2}); } toast(`${n} villagers forked off to start their own chain.`); }

/* ---------- age up ---------- */
function canAgeUp(){ const nx=AGES[G.age]; if(!nx.up) return false; const needs={}; (nx.upNeed||[]).forEach(t=>needs[t]=(needs[t]||0)+1); for(const t in needs) if(count(t)<needs[t]) return false; if(nx.upTrust && G.trust<nx.upTrust) return false; return canAfford(nx.up); }
function ageUp(){ if(G.age===5) return openPortal(); const nx=AGES[G.age]; if(!canAgeUp()){ toast(nx.upText); return; } pay(nx.up); G.age++; G.qi=0; tileCache=null; bldCache={};
  if(G.age===2) G.res.money+=100;
  if(G.age===5){ G.goldStd=false; for(let i=0;i<14;i++){ const x=6+Math.floor(Math.random()*36), y=8+Math.floor(Math.random()*36); if(passable(x,y)) addRes('junk',x,y,40); } rebuildOcc(); }
  if(G.age===6){ G.res.money=Math.round(G.res.money/20); G.P=100; G.Pc=100; G.coinF=1; G.wage=null; G.p10=[]; G.wageHist=[]; G.houseHist=[]; G.pol=0; G.priceHist=[100]; G.earth=Math.min(G.earth,35); }
  flashText(AGES[G.age].name); story(G.age); }

/* ---------- UI helpers ---------- */
let paused=false; function pause(v){ paused=v; }
function modal(html,wire){ $('#mbox').innerHTML=html; $('#modal').hidden=false; wire&&wire($('#mbox')); }
function closeModal(){ $('#modal').hidden=true; pause(false); }
let toastT; function toast(t){ const el=$('#toast'); el.innerHTML=t; el.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>el.hidden=true,4200); }
let bannerT; function banner(t){ const el=$('#banner'); el.textContent=t; el.hidden=false; clearTimeout(bannerT); bannerT=setTimeout(()=>el.hidden=true,6000); }
function flashText(t){ const f=document.createElement('div'); f.className='flash'; f.textContent=t; document.body.appendChild(f); setTimeout(()=>f.remove(),1600); }
const floaters=[]; function floatText(x,y,t){ floaters.push({x,y,t,life:1.2}); }
function lesson(html){ $('#lesson').innerHTML=html; $('#lessonBox').classList.remove('pulse'); void $('#lessonBox').offsetWidth; $('#lessonBox').classList.add('pulse'); }
function lessonOnce(k,html){ if(G.lessons[k]) return; G.lessons[k]=1; lesson(html); }
function story(age){ const lines=STORY[age]; let i=0; pause(true);
  const show=()=>{ const [who,txt]=lines[i]; modal(`<span class="yr">${AGES[age].sub}</span><h2>${AGES[age].name}</h2><div class="dlg"><canvas width="16" height="16" id="por"></canvas><div><div class="who">${PORTRAIT[who].name}</div><p>${txt}</p></div></div><div class="choices"><button class="btn go" id="adv">${i<lines.length-1?'Next ▶':'Play ▶'}</button></div>`,
    el=>{ PORTRAIT[who].draw(el.querySelector('#por').getContext('2d')); el.querySelector('#adv').onclick=()=>{ i++; if(i<lines.length) show(); else closeModal(); }; }); };
  show(); }
function endGame(win){ if(G.over) return; G.over=true; pause(true);
  const portal = !!G.portalSave;
  modal(win ? pathEnding() + `<div class="codex"><div class="ce"><b>How it started</b><p>Barter, then credit on clay, then coins, paper and gold. Money is a shared story of trust.</p></div><div class="ce"><b>Where it drifted</b><p>Since 1971, banks create money as debt and new money reaches asset owners first. Ownership concentrated in a few giant funds.</p></div><div class="ce"><b>Where it could go</b><p>In 2026 you chose one of three doors. Try the others and compare.</p></div></div>
      <div class="choices">${portal?'<button class="btn go" id="portal">Back to the 2026 portal: try another door</button>':''}<button class="btn" id="again">New game</button></div>`
    : `<span class="yr">Game over</span><h2>Your Town Center fell</h2><p>Keep guards near home and watch the warnings at the top of the screen.</p><div class="choices"><button class="btn go" id="again">Try again</button>${portal?'<button class="btn" id="portal">Back to the 2026 portal</button>':''}</div>`,
    el=>{ el.querySelector('#again').onclick=()=>{ closeModal(); try{ localStorage.removeItem('openledger-save'); }catch(e){} applyPath('ledger'); newGame(); story(1); };
      const p=el.querySelector('#portal'); if(p) p.onclick=()=>{ closeModal(); backToPortal(); }; });
}

/* ---------- walls & gates vs raiders ---------- */
const isBarrier=e=>e&&e.kind==='bld'&&e.owner==='p'&&(BLD[e.type].wall||BLD[e.type].gate);
function gateAt(tx,ty){ return G.ents.find(e=>e.kind==='bld'&&e.owner==='p'&&BLD[e.type].gate&&e.built>=1&&e.tx===tx&&e.ty===ty); }
const _updateEnemy=updateEnemy; updateEnemy=function(u,dt){
  if(u.type==='raider'){
    // a closed gate in the way: stop and hack at it
    if(u.path.length){ const [px,py]=u.path[0]; const g=gateAt(Math.floor(px/T),Math.floor(py/T)); if(g){ u.cool=Math.max(0,u.cool-0); if(u.cool<=0){ g.hp-=UNIT.raider.atk*1.5; u.cool=1.1; g.hit=.2; if(g.hp<=0) destroyBld(g); } return; } }
    _updateEnemy(u,dt);
    // no way in: attack the nearest wall or gate instead
    const t=u.target?byId(u.target):null;
    if(t && !u.path.length && !isBarrier(t)){ const far = t.kind==='bld' ? distTo(u,t)>=T*1.7 : Math.hypot(t.x-u.x,t.y-u.y)>=T*1.1;
      if(far){ const w=G.ents.filter(isBarrier).sort((a,b)=>dist(u,a)-dist(u,b))[0]; if(w){ u.target=w.id; u.path=[]; u.repath=0; } } }
    return; }
  _updateEnemy(u,dt); };

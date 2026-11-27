/* ===================== VILLAGERS PLAN AND BUILD (when bored) =====================
   One project at a time, only with a safety margin of resources, and the player can switch it off. */
const _spawnRaidA=spawnRaid; spawnRaid=function(){ G.raided=(G.raided||0)+1; return _spawnRaidA(); };
const tcOf=()=>G.ents.find(e=>e.type==='tc');
function cnt(t,anyState){ return G.ents.filter(e=>e.kind==='bld'&&e.type===t&&e.owner==='p'&&(anyState||e.built>=1)).length; }
function building(){ return G.ents.some(e=>e.kind==='bld'&&e.owner==='p'&&e.built<1&&e.auto); }
function spare(cost,margin=1.3){ return Object.entries(cost).every(([k,v])=>G.res[k]>=v*margin+20); }
function allowed(t){ const d=BLD[t]; if(!d||d.age>G.age) return false; if(d.path&&!(G.age>=6&&d.path.includes(G.path))) return false;
  if(G.age===6&&G.path==='venus'&&['mint','market','bank','centralbank','tradepost','node'].includes(t)) return false; return true; }
function homeType(){ if(G.age===6) return G.path==='venus'?'habitat':G.path==='ledger'?'earthship':'house'; return 'house'; }
function findSpot(t,r0,r1){ const tc=tcOf(); if(!tc) return null; const cx0=tc.tx+1, cy0=tc.ty+1, d=BLD[t];
  for(let r=r0;r<=r1;r++) for(let i=0;i<36;i++){ const a=Math.random()*Math.PI*2; const x=Math.round(cx0+Math.cos(a)*r-d.w/2), y=Math.round(cy0+Math.sin(a)*r-d.h/2);
    if(canPlace(t,x,y) && !(typeof inDark==='function'&&inDark(x,y)) && !(t!=='farm'&&t!=='tower'&&nearWaterA(x,y)) && !(['house','earthship','habitat'].includes(t)&&nearWater(x+1,y+1,5))) return [x,y]; } return null; }
function nearWaterA(x,y){ for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const a=x+dx,b=y+dy; if(a>=0&&b>=0&&a<MW&&b<MH&&G.tiles[b*MW+a]===1) return true; } return false; }
// wall ring around the village core: gates first, then walls, a few pieces per project
function planWalls(){ const tc=tcOf(); if(!tc) return []; let x0=tc.tx,y0=tc.ty,x1=tc.tx+2,y1=tc.ty+2;
  for(const b of G.ents) if(b.kind==='bld'&&b.owner==='p'&&!BLD[b.type].wall&&!BLD[b.type].gate&&Math.hypot(b.tx-tc.tx,b.ty-tc.ty)<11){ x0=Math.min(x0,b.tx); y0=Math.min(y0,b.ty); x1=Math.max(x1,b.tx+b.w-1); y1=Math.max(y1,b.ty+b.h-1); }
  x0=clamp(x0-2,1,MW-2); y0=clamp(y0-2,5,MH-2); x1=clamp(x1+2,1,MW-2); y1=clamp(y1+2,5,MH-2);
  const mx=Math.round((x0+x1)/2), my=Math.round((y0+y1)/2), plan=[];
  for(const [x,y] of [[mx,y0],[mx,y1],[x0,my],[x1,my]]) plan.push([x,y,'gate']);
  for(let x=x0;x<=x1;x++){ plan.push([x,y0,'wall']); plan.push([x,y1,'wall']); } for(let y=y0+1;y<y1;y++){ plan.push([x0,y,'wall']); plan.push([x1,y,'wall']); }
  return plan.filter(([x,y,t],i,a)=>t==='gate'||!a.some(([x2,y2,t2])=>t2==='gate'&&x2===x&&y2===y)); }
function nextWallChunk(){ if(!G.wallPlan) G.wallPlan=planWalls(); const out=[]; while(G.wallPlan.length&&out.length<6){ const [x,y,t]=G.wallPlan.shift(); if(canPlace(t,x,y)) out.push([x,y,t]); } return out; }

// saving for the next age: what the age-up still costs, so extras (walls, pens, workshops) don't eat it
function ageReserve(){ const nx=AGES[G.age]; const r={}; if(!nx||!nx.up||G.age>=6) return r; for(const [k,v] of Object.entries(nx.up)) r[k]=(r[k]||0)+v;
  const need={}; (nx.upNeed||[]).forEach(t=>need[t]=(need[t]||0)+1); for(const t in need){ const miss=need[t]-cnt(t,1); for(let i=0;i<miss;i++) for(const [k,v] of Object.entries(costOf(t))) r[k]=(r[k]||0)+v; } return r; }
function luxOk(cost){ const r=ageReserve(); return Object.entries(cost).every(([k,v])=>G.res[k]-v>=(r[k]||0)*.6); }
// what does the village need most right now? (first match wins)
function villageNeed(u){
  const vs=myVillagers().length, home=homeType();
  if(allowed(home) && popUsed()>=popCap()-1 && popCap()<80 && spare(costOf(home))) return {t:home, why:`We're out of room. I'll build a ${BLD[home].name.toLowerCase()}.`};
  if(G.res.food<150 && cnt('farm',1)<Math.ceil(vs/3) && spare(costOf('farm'))) return {t:'farm', why:`Food is running low. I'll start a farm.`};
  { const nx=AGES[G.age]; if(nx&&nx.upNeed&&G.age<6){ const need={}; nx.upNeed.forEach(t=>need[t]=(need[t]||0)+1); for(const t in need) if(allowed(t)&&cnt(t,1)<need[t]&&spare(costOf(t),1.1)) return {t, why:`We need a ${BLD[t].name} to reach the next age. I'll build one.`}; } }
  if(G.raided && G.age>=2 && G.age<=4 && allowed('barracks') && !cnt('barracks',1) && spare(costOf('barracks'))) return {t:'barracks', why:`After that raid, we need barracks.`};
  if(G.raided && cnt('tower',1)<2 && spare(costOf('tower'))) return {t:'tower', r:[6,10], why:`A watch tower would have seen them coming.`};
  if(G.raided && G.age<=5 && (!G.wallPlan||G.wallPlan.length) && spare({wood:60},1) && luxOk({wood:60})) return {walls:true, why:`Let's put a wall around the village. Gates first, so nobody's shut in.`};
  if(G.poisoned && !cnt('hut',1) && spare(costOf('hut'))) return {t:'hut', why:`Someone's been bitten. We need a healer's hut.`};
  if(!cnt('pen',1) && G.t>240 && spare(costOf('pen')) && luxOk(costOf('pen'))) return {t:'pen', why:`Animals would give us food all year. I'll build a pen.`};
  for(const k in (G.industries||{})){ const t=PASSIONS[k].ind; if(!cnt(t,1) && spare(costOf(t)) && luxOk(costOf(t))) return {t, why: u.passion===k?`My own ${PASSIONS[k].name}. I've dreamed of this.`:`The village loves ${PASSIONS[k].l}. Let's build a ${PASSIONS[k].name}.`}; }
  return null; }
function autoBuild(u){ if(G.autoBuild===false || building() || G.t<(G.autoT||0)) return false; const need=villageNeed(u); if(!need) return false;
  let first=null;
  if(need.walls){ const chunk=nextWallChunk(); for(const [x,y,t] of chunk){ if(!pay(costOf(t))) break; const b=addBld(t,x,y,'p',0); b.auto=1; first=first||b; } }
  else { const d=BLD[need.t]; const s=findSpot(need.t,...(need.r||[d.farm?3:4,11])); if(!s||!pay(costOf(need.t))) return false; first=addBld(need.t,s[0],s[1],'p',0); first.auto=1; }
  if(!first) return false; G.autoT=G.t+35;
  for(const v of G.ents) if(v.kind==='unit'&&first&&Math.floor(v.x/T)===first.tx&&Math.floor(v.y/T)===first.ty){ const [fx,fy]=freeTileNear(first.tx,first.ty); v.x=(fx+.5)*T; v.y=(fy+.5)*T; }
  _command([u],first,first.tx,first.ty); say(u,need.why,4500); toast(`${u.name} started building ${need.walls?'the village wall':'a '+BLD[need.t].name}.`); return true; }
// volunteers: after raids, a bored villager may join the archers (up to one soldier per five people)
function enlist(u){ if(G.autoBuild===false || !G.raided || G.t<(G.autoT||0)) return false; const bar=G.ents.find(e=>e.type==='barracks'&&e.owner==='p'&&e.built>=1); if(!bar) return false;
  const soldiers=G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&(e.type==='archer'||e.type==='guard')).length; if(soldiers>=Math.floor(popUsed()/5)) return false;
  if(!spare({food:40,wood:30})) return false; if(!goTo(u,nearRect(bar))) return false; pay({food:40,wood:30}); G.autoT=G.t+35;
  u.state='toEnlist'; u.target=null; u.job=null; u.stroll=false; say(u,pick([`I'll join the archers.`,`Someone has to keep watch. I'll do it.`]),4000); return true; }
const _fwA=findWork; findWork=function(u){ if(Math.random()<.6 && autoBuild(u)) return null; if(Math.random()<.3 && enlist(u)) return null; return _fwA(u); };
const _updA=updateUnit; updateUnit=function(u,dt){ if(u.state==='toEnlist'&&u.owner==='p'){ if(moveAlong(u,dt)){ u.type='archer'; u.maxhp=UNIT.archer.hp+(u.hero?20:0); u.hp=u.maxhp; u.state='idle'; u.path=[]; toast(`${u.name} joined the archers.`); } return; }
  if(u.owner==='p'&&u.poison>0) G.poisoned=1; _updA(u,dt); };
// on/off button
(()=>{ const b=document.createElement('button'); b.className='btn'; b.id='autoBtn'; b.title='Let bored villagers build what the village needs and volunteer as archers'; const lab=()=>b.textContent=(G&&G.autoBuild===false)?'Auto ✗':'Auto ✓'; lab();
  b.onclick=()=>{ if(!G) return; G.autoBuild=G.autoBuild===false; lab(); toast(G.autoBuild?`Villagers will build what the village needs when they're bored.`:`Villagers will only build what you order.`); }; $('#tools').insertBefore(b,$('#voices')); setInterval(lab,1000); })();

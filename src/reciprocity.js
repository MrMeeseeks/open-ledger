/* ===================== NATURE GIVES BACK · STRONGER ENEMIES =====================
   1) A Nature score (0–100) sums up how the village treats its land: forest left, fish left, farm
      soil, a cooler climate, bees and regenerative farms. Care for it and it pays you back: faster
      gathering, richer harvests, calmer weather, and regular gifts (new berry bushes, fish runs,
      wild herbs, wild honey, richer soil). Neglect it and work gets harder and weather wilder.
   2) Raiders grow stronger each age and over time: more of them, tougher, harder-hitting, and from
      the Age of Coins on, led by a warlord. Their armour changes colour so you can see it. */

/* ---------- 1. nature score and its gifts ---------- */
function natureScore(){ if(!G) return 50;
  const forest=clamp((G.cover??1)*100,0,100);
  const fish=G.ents.filter(e=>e.fish); const fishP=fish.length?clamp(fish.reduce((s,f)=>s+f.amt/(f.max||60),0)/fish.length*100,0,100):70;
  const farms=G.ents.filter(e=>(e.type==='farm'||e.type==='plantation')&&e.owner==='p'&&e.built>=1); const soil=farms.length?farms.reduce((s,f)=>s+(f.soil??100),0)/farms.length:90;
  const climate=clamp(100-(G.warm||0)*45,0,100);
  const bonus=Math.min(10,G.ents.filter(e=>e.type==='apiary'&&e.built>=1).length*4+farms.filter(f=>f.regen).length*3+Math.min(4,(G.treesPlanted||0)/3));
  return Math.round(clamp(forest*.32+fishP*.18+soil*.22+climate*.28+bonus,0,100)); }
const natureMul=()=>{ const n=G.natureS??natureScore(); return n>=70?1.12:n>=50?1:n>=35?.94:.85; };
const _gatherRateRc=gatherRate; gatherRate=function(){ return _gatherRateRc()*natureMul(); };
const _farmYieldRc=farmYield; farmYield=function(f){ return _farmYieldRc(f)*natureMul(); };
// healthy land soaks up some storms; tired land invites more
const _wxRc=weatherEvent; weatherEvent=function(){ const n=G.natureS??50;
  if(n>=70&&Math.random()<.3){ if(typeof logEvt==='function') logEvt(`Healthy forests and wetlands soaked up a storm before it reached the village.`); return; }
  _wxRc(); if(n<35&&Math.random()<.25&&!WX) _wxRc(); };
const NGIFT=[
  [()=>{ const s=freeSpot(4,8,34,MH-2,30); if(!s) return false; addRes('food',s[0],s[1],120); rebuildOcc(); return true; },`New berry bushes sprouted where the soil is healthy.`],
  [()=>{ const f=G.ents.filter(e=>e.fish); if(!f.length) return false; for(const x of f) x.amt=Math.min(x.max||60,x.amt+12); return true; },`A fish run came up the clean river.`],
  [()=>{ G.res.herbs=(G.res.herbs||0)+15; return true; },`Wild herbs spread through the healthy forest edge. +15 herbs.`],
  [()=>{ G.res.food+=40; return true; },`Wild bees left honey in an old tree. +40 food.`],
  [()=>{ const f=G.ents.filter(e=>e.type==='farm'&&e.owner==='p'&&e.built>=1); if(!f.length) return false; for(const x of f) x.soil=Math.min(100,(x.soil??100)+12); return true; },`Earthworms and fungi rebuilt the farm soil.`],
  [()=>{ G.happy=Math.min(100,G.happy+4); return true; },`Birdsong at dawn. People slept better and feel calmer.`]
];
const _econRc=econTick; econTick=function(){ _econRc(); if(!G) return; const t=G.t|0;
  if(t%5===0){ const prev=G.natureS; G.natureS=natureScore();
    if(prev!=null&&prev>=35&&G.natureS<35) toast(`Nature is exhausted. Gathering is slower and storms come more often.`);
    if(prev!=null&&prev<70&&G.natureS>=70) toast(`Nature is thriving! It's starting to give back.`); }
  if(t>60&&t%75===0&&(G.natureS??0)>=60){ for(let k=0;k<4;k++){ const g=pick(NGIFT); if(g[0]()){ toast(`🌿 ${g[1]}`); if(typeof logEvt==='function') logEvt(g[1]); break; } }
    lessonOnce('reciprocity',`<b>Nature pays back.</b> Healthy land works for you for free: forests hold water and slow floods, wetlands soak up storms, bees pollinate about three-quarters of the main food crops, worms and fungi build soil, and fish breed back if enough are left. Economists call these "ecosystem services". Many Indigenous peoples call it reciprocity: take care of the land and it takes care of you.`); } };
// HUD chip, next to the forest/climate chips
const _hudRc=hud; hud=function(){ _hudRc(); const res=document.getElementById('res'); if(!res||!G) return; let el=document.getElementById('natChip');
  if(!el){ el=document.createElement('div'); el.id='natChip'; el.className='rc'; el.title='How healthy the land is. Above 70 it gives back; below 35 it fights back.'; res.appendChild(el); }
  const n=G.natureS??natureScore(); const txt=`<small>Nature</small><b class="${n<35?'bad':''}" style="color:${n>=70?'#6cc070':n<35?'#e0524d':''}">${n}</b>`; if(el._h!==txt){ el._h=txt; el.innerHTML=txt; } };

/* ---------- 2. stronger enemies ---------- */
function raidTier(){ return Math.max(0,(G.age||1)-1)+Math.floor((G.t||0)/1200); }
const _spawnRaidRc=spawnRaid; spawnRaid=function(){ const before=new Set(G.ents.filter(e=>e.type==='raider').map(e=>e.id)); const r=_spawnRaidRc(); const tier=raidTier();
  let fresh=G.ents.filter(e=>e.type==='raider'&&!before.has(e.id)); if(!fresh.length) return r;
  const extra=Math.min(4,Math.floor(tier/2)); for(let i=0;i<extra;i++){ const [x,y]=edgeSpawn(rnd(G.lastSides||RAID_SIDES)); const u=addUnit('raider',x+i*6,y,'enemy'); u.raidT=0; fresh.push(u); }
  const mul=1+.3*tier; for(const u of fresh){ u.maxhp=u.hp=Math.round(UNIT.raider.hp*mul); u.atkMul=1+.22*tier; u.tier=tier; }
  if(G.age>=2&&fresh.length>=2){ const w=fresh[0]; w.boss=true; w.maxhp=w.hp=Math.round(w.hp*2.4); w.atkMul*=1.6; }
  if(tier>=1&&!G.warnTier||(G.warnTier||0)<tier){ G.warnTier=tier; lessonOnce('arms'+Math.min(tier,4),`<b>An arms race.</b> As villages grow richer, raiders come better armed and better organised. Real history shows the same pattern: wealth attracts raiders, so rulers spent ever more on walls and soldiers, and those costs were paid with taxes, debt or thinner coins.`); }
  return r; };
// beasts toughen with the ages too
const _addUnitRc=addUnit; addUnit=function(type,x,y,owner){ const u=_addUnitRc(type,x,y,owner); if(G&&typeof BEAST!=='undefined'&&BEAST[type]){ const m=1+.2*Math.max(0,(G.age||1)-1); u.maxhp=u.hp=Math.round(u.hp*m); u.atkMul=m; } return u; };
// raiders hit harder by tier: wrap damage at the source by temporarily scaling the unit's attack
const _updEnemyRc=updateEnemy; updateEnemy=function(u,dt){ if(u.atkMul&&u.atkMul!==1&&UNIT[u.type]){ const d=UNIT[u.type], a=d.atk; d.atk=Math.round(a*u.atkMul); try{ return _updEnemyRc(u,dt); } finally { d.atk=a; } } return _updEnemyRc(u,dt); };
// armour colour by tier, a crest for warlords
const _drawUnitRc=drawUnit; drawUnit=function(u){ _drawUnitRc(u); if(u.type!=='raider'||!u.tier&&!u.boss) return; const X=Math.round(u.x), Y=Math.round(u.y);
  const col=['#8a8fa3','#b0b6c8','#c9a24a','#d8dce6','#6a7a9a'][Math.min(4,u.tier||0)]; cx.fillStyle=col; cx.fillRect(X-3,Y-4,6,2);
  if(u.boss){ cx.fillStyle='#e0524d'; cx.fillRect(X-1,Y-12,2,3); cx.fillStyle='#f4c542'; cx.fillRect(X-3,Y-9,6,1); } };

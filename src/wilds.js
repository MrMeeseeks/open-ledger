/* ===================== PLANT MEDICINE · MOUNTAINS · CAVES · BIG PREDATORS =====================
   Plants tie back to money through one real lesson: banning something people want changes prices,
   who profits and who gets hurt. Facts are kept factual; nothing here is a how-to. */

// ---------- resources & buildings ----------
BLD.tc.drop=[...new Set([...(BLD.tc.drop||[]),'herbs'])]; BLD.store.drop=[...new Set([...(BLD.store.drop||[]),'herbs'])];
BLD.garden={name:`Hemp & Medicine Garden`, age:1, w:2, h:2, hp:120, time:10, cost:{wood:70}, farm:true, crop:'herbs', icon:'grain', desc:`Grows hemp/cannabis for rope, cloth and medicine. Farmers harvest herbs.`};
{ const i=BUILD_ORDER.indexOf('pen'); BUILD_ORDER.splice(i+1,0,'garden'); }
BLD.hut.actions=(BLD.hut.actions||[]).concat(['ceremony']);
BLD.market.actions=(BLD.market.actions||[]).concat(['sellHerbs','herbLaw']);
const herbPrice=()=>Math.round((G.herbLaw==='banned'?18:6)*G.P/100);
Object.assign(ACTIONS,{
  ceremony:{label:`Hold a plant ceremony`, sub:`15 herbs. Happiness up, new ideas for passions.`, need:()=>!(G.cerT>G.t),
    run(){ if(!pay({herbs:15})) return; G.cerT=G.t+60; G.happy=Math.min(100,G.happy+12); G.passionXP=G.passionXP||{}; for(const k of Object.keys(PASSIONS)) if(Math.random()<.5) G.passionXP[k]=(G.passionXP[k]||0)+12;
      const u=speakerFor(); if(u) say(u,pick([`I saw the whole valley from above. I need to paint it.`,`That night changed how I see the forest.`,`Strange night. Good morning.`]),5000);
      lessonOnce('aya',`<b>Ceremony plants.</b> Amazonian peoples have used the ayahuasca brew in ceremonies for centuries, and psilocybin mushrooms were used in Mesoamerica. Researchers today study them for depression and PTSD. They can also be dangerous, especially with some medicines or heart conditions.`); refreshPanel(true); }},
  sellHerbs:{label:()=>G.herbLaw==='banned'?`Sell herbs (black market)`:`Sell 20 herbs`, sub:()=>`+${herbPrice()*20} ${resName('money')}${G.herbLaw==='banned'?' · risky':''}`, need:()=>!!AGES[G.age].money&&!(G.age===6&&G.path==='venus'),
    run(){ if(!pay({herbs:20})) return; const g=herbPrice()*20; G.res.money+=g; floatText((G.sel.map(byId)[0].tx+1.5)*T,G.sel.map(byId)[0].ty*T,`+${g}`);
      if(G.herbLaw==='banned'){ G.trust=Math.max(0,G.trust-3); G.raidTimer=Math.max(20,(G.raidTimer||100)-25); G.elite=Math.min(100,G.elite+1); G.blackSales=(G.blackSales||0)+1;
        if(G.blackSales===2){ const u=speakerFor(); if(u) say(u,`Since the ban, herbs cost three times as much. The smugglers are getting rich.`,6000); } }
      else { G.trust=Math.min(100,G.trust+.5); G.res.money+=Math.round(g*.15); } refreshPanel(true); }},
  herbLaw:{label:()=>G.herbLaw==='banned'?`Legalise and tax herbs`:`Ban herbs`, sub:()=>G.herbLaw==='banned'?`Prices fall, sales move into the open, +15% tax.`:`Prices triple. Trade goes underground.`, need:()=>!!AGES[G.age].money,
    run(){ G.herbLaw=G.herbLaw==='banned'?'legal':'banned'; if(typeof recordDecision==='function') recordDecision(G.herbLaw==='banned'?'herbBan':'herbLegal');
      lessonOnce('prohibition',`<b>Bans and black markets.</b> Banning something people want doesn't end the demand. US alcohol Prohibition (1920–1933) pushed prices up and handed the trade to gangs. When Canada legalised cannabis in 2018, sales moved into a taxed, regulated market.`);
      toast(G.herbLaw==='banned'?`Herbs are now banned. The trade goes underground.`:`Herbs are now legal and taxed.`); refreshPanel(true); }},
});
if(typeof CAUSE==='object'){ CAUSE.herbBan=d=>`Since herbs were banned`; CAUSE.herbLegal=d=>`Since herbs were legalised`;
  const _eff=effectLine; effectLine=function(d,u){ if(d.k==='herbBan') return `Since herbs were banned, the shaman pays smugglers triple. Someone's getting rich, and it isn't us.`; if(d.k==='herbLegal') return `Since herbs were legalised, the market sells them openly and the village gets the tax.`; return _eff(d,u); }; }

// ---------- mountains & caves (east of the river) ----------
const MT=6, CAVE=7, MSENT=1e9;
function isMount(x,y){ return G.tiles[y*MW+x]===MT; }
function wildsInit(){ if(G.wildsInit) return; G.wildsInit=1; G.res.herbs=G.res.herbs||0; G.stats=G.stats||{}; G.stats.herbs=G.stats.herbs||0; G.herbLaw=G.herbLaw||(G.age>=4?'banned':'legal');
  // ridge: x >= 56 + wobble; three cave mouths on its western face
  for(let y=5;y<MH;y++){ const edge=56+Math.round(Math.sin(y*.45)*1.5+Math.sin(y*.17)*1.2); for(let x=edge;x<MW;x++){ if(G.tiles[y*MW+x]===1) continue; G.tiles[y*MW+x]=MT; } }
  G.caves=[]; for(const cy of [11,25,39]){ let x=50; while(x<MW-1&&!isMount(x,cy)) x++; if(x<MW-1){ G.tiles[cy*MW+x]=CAVE; G.caves.push([x,cy]); } }
  G.ents=G.ents.filter(e=>!( (e.kind==='res'||e.kind==='bld') && isMount(e.tx,e.ty) ) && !(e.kind==='unit'&&isMount(Math.floor(e.x/T),Math.floor(e.y/T))));
  rebuildOcc(); tileCache=null;
  // rich ore by each cave
  for(const [cx2,cy2] of G.caves){ for(const [dx,dy] of [[-2,-1],[-2,1],[-3,0]]){ const x=cx2+dx,y=cy2+dy; if(passable(x,y)){ const r=addRes('metal',x,y,300); r.rich=true; } } }
  // wild plants: mushrooms along forest edges, ayahuasca vines only in the dark woods
  const trees=G.ents.filter(e=>e.kind==='res'&&e.k==='wood');
  for(let i=0;i<8&&trees.length;i++){ const t=pick(trees); const s=freeSpot(t.tx-1,t.ty-1,t.tx+1,t.ty+1,10); if(s){ const r=addRes('herbs',s[0],s[1],30); r.plant='shroom'; r.max=30; } }
  if(G.dark) for(let i=0;i<4;i++){ const s=freeSpot(G.dark.x0,G.dark.y0,G.dark.x1,G.dark.y1,20); if(s){ const r=addRes('herbs',s[0],s[1],40); r.plant='vine'; r.max=40; } }
  rebuildOcc();
  for(let i=0;i<3;i++) spawnBeast('wolf'); for(const c of G.caves) spawnBeast('bear',c); spawnBeast('lion'); }
const _rebuildOccW=rebuildOcc; rebuildOcc=function(){ _rebuildOccW(); if(!G||!G.tiles) return; for(let i=0;i<G.tiles.length;i++) if(G.tiles[i]===MT && !occ[i]) occ[i]=MSENT; };
const _buildTilesW=buildTiles; buildTiles=function(){ _buildTilesW(); if(!G.wildsInit) return; const x=tileCache.getContext('2d');
  for(let ty=0;ty<MH;ty++) for(let tx=0;tx<MW;tx++){ const t=G.tiles[ty*MW+tx]; if(t!==MT&&t!==CAVE) continue; const X=tx*T, Y=ty*T, h=(tx*73856093^ty*19349663)>>>0;
    x.fillStyle='#6e6a64'; x.fillRect(X,Y,T,T); x.fillStyle='#86817a'; x.fillRect(X+(h%6),Y+((h>>3)%6),8,5); x.fillStyle='#55514c'; x.fillRect(X+((h>>6)%10),Y+10,5,2);
    const deep=tx>=60; if(deep||h%5===0){ x.fillStyle='#eef2f8'; x.fillRect(X+2+(h%5),Y+1,6,3); x.fillStyle='#d8e0ea'; x.fillRect(X+4+(h%4),Y+4,3,1); }
    if(t===CAVE){ x.fillStyle='#55514c'; x.fillRect(X+1,Y+2,14,13); x.fillStyle='#120e14'; x.fillRect(X+3,Y+5,10,10); x.fillRect(X+5,Y+3,6,2); } }
  // ridge peaks for depth
  for(let ty=5;ty<MH;ty+=2) for(let tx=0;tx<MW;tx++){ if(!isMount(tx,ty)||(tx+ty)%3) continue; const X=tx*T, Y=ty*T; x.fillStyle='#5f5b55'; for(let i=0;i<8;i++) x.fillRect(X+8-i,Y-i+6,i*2+1,1); x.fillStyle='#f4f6fa'; for(let i=0;i<3;i++) x.fillRect(X+8-i,Y-1-i+1,i*2+1,1); } };

// ---------- big predators ----------
Object.assign(UNIT,{ wolf:{name:`Wolf`, hp:35, speed:30, atk:6}, bear:{name:`Bear`, hp:150, speed:20, atk:12}, lion:{name:`Mountain lion`, hp:70, speed:34, atk:9} });
const BEAST={wolf:{aggro:4, leash:12, meat:40}, bear:{aggro:3, leash:5, meat:200}, lion:{aggro:5, leash:10, meat:80}};
function spawnBeast(type,cave){ let s=null;
  if(type==='bear'&&cave) s=freeSpot(cave[0]-3,cave[1]-2,cave[0]-1,cave[1]+2,20);
  else if(type==='wolf'){ const pack=G.ents.find(e=>e.type==='wolf'); s=pack?freeSpot(Math.floor(pack.x/T)-2,Math.floor(pack.y/T)-2,Math.floor(pack.x/T)+2,Math.floor(pack.y/T)+2,20):freeSpot(50,20,55,34,30); }
  else s=freeSpot(50,6,55,46,30);
  if(!s) return; const u=addUnit(type,s[0]*T+8,s[1]*T+8,'wild'); u.wild=true; u.hostile=true; u.hx=s[0]; u.hy=s[1]; u.cave=cave||null; return u; }
const _updEnemyW=updateEnemy; updateEnemy=function(u,dt){ if(!BEAST[u.type]) return _updEnemyW(u,dt); const B=BEAST[u.type]; u.anim+=dt*2; u.cool=Math.max(0,(u.cool||0)-dt);
  const night=typeof isNight==='function'&&isNight(); const leash=B.leash*(u.type==='wolf'&&night?1.4:1);
  let tgt=u.target?byId(u.target):null; if(tgt&&(tgt.hp<=0||Math.hypot(tgt.x/T-u.hx,tgt.y/T-u.hy)>leash+2)) tgt=null;
  if(!tgt){ tgt=G.ents.filter(p=>p.kind==='unit'&&p.owner==='p'&&Math.hypot(p.x-u.x,p.y-u.y)<T*B.aggro*(night?1.4:1)&&Math.hypot(p.x/T-u.hx,p.y/T-u.hy)<=leash).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0]||null;
    if(tgt&&!u.roared){ u.roared=1; const v=tgt.type==='villager'?tgt:null; if(v) say(v,pick({wolf:[`Wolves!`],bear:[`BEAR! Run!`],lion:[`Something's stalking us...`]}[u.type]),2500);
      lessonOnce('beasts',`<b>Mountain predators.</b> Wolves hunt in packs and roam further at night, bears guard their caves, mountain lions stalk the passes. The caves hold rich ore, but it's guarded. Send soldiers, heroes or dogs.`); } }
  u.target=tgt?tgt.id:null;
  if(tgt){ const d=Math.hypot(tgt.x-u.x,tgt.y-u.y);
    if(d>T*.95){ if(!u.path.length||(u.rp=(u.rp||0)-dt)<0){ u.rp=.6; const [tx,ty]=tileOf(tgt); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); } if(u.path.length) moveAlong(u,dt); else { const sp=UNIT[u.type].speed*dt; u.x+=(tgt.x-u.x)/d*sp; u.y+=(tgt.y-u.y)/d*sp; } u.face=tgt.x<u.x?-1:1; }
    else if(u.cool<=0){ u.cool=u.type==='bear'?1.6:1.1; tgt.hp-=UNIT[u.type].atk; tgt.hit=.15; if(tgt.hp<=0) killUnit(tgt); }
    return; }
  // no prey: drift home, wander the territory
  if(Math.hypot(u.x/T-u.hx,u.y/T-u.hy)>leash){ if(!u.path.length) goTo(u,{fn:(x,y)=>Math.abs(x-u.hx)<=2&&Math.abs(y-u.hy)<=2}); moveAlong(u,dt); return; }
  wander(u,dt,{x0:u.hx-3,y0:u.hy-3,x1:u.hx+3,y1:u.hy+3}); };
const _killW=killUnit; killUnit=function(e){ if(e.kind==='unit'&&BEAST[e.type]&&e.hp<=0){ const [tx,ty]=tileOf(e); const s=passable(tx,ty)?[tx,ty]:freeTileNear(tx,ty); const r=addRes('food',s[0],s[1],BEAST[e.type].meat); r.meat=true; rebuildOcc(); } _killW(e); };

// ---------- ticks: regrowth, respawns, herb-assisted healing ----------
const _econW=econTick; econTick=function(){ _econW(); if(!G) return; wildsInit(); const t=G.t|0;
  if(t%15===0) for(const r of G.ents) if(r.kind==='res'&&r.plant&&r.amt>5&&r.amt<(r.max||30)) r.amt++;
  if(t%90===0){ if(G.ents.filter(e=>e.type==='wolf').length<3) spawnBeast('wolf'); for(const c of (G.caves||[])) if(!G.ents.some(e=>e.type==='bear'&&e.cave&&e.cave[0]===c[0]&&e.cave[1]===c[1])&&Math.random()<.4) spawnBeast('bear',c); if(!G.ents.some(e=>e.type==='lion')&&Math.random()<.5) spawnBeast('lion'); }
  if(G.res.herbs>=1){ for(const s of G.ents) if(s.type==='shaman'&&s.healing){ const p=byId(s.healing); if(p){ p.hp=Math.min(p.maxhp,p.hp+4); if(Math.random()<.25) G.res.herbs=Math.max(0,G.res.herbs-1); } } } };
const _delivW=deliver; deliver=function(c){ if(c&&c.k==='herbs'){ G.res.herbs=(G.res.herbs||0)+c.n; G.stats.herbs=(G.stats.herbs||0)+c.n;
    lessonOnce('herbs',`<b>Plant medicine.</b> Hemp (cannabis) was one of the first crops people ever farmed, for rope, cloth and medicine. Shamans use herbs to heal faster, and the Shaman's Hut can hold ceremonies. Markets can sell them, and the law decides how.`); return; } _delivW(c); };
// bored villagers keep away from bear caves (players can still send them)
const _fwW=findWork; findWork=function(u){ const w=_fwW(u); if(w&&w[1]&&w[1].tx!=null&&(G.caves||[]).some(([x,y])=>Math.hypot(w[1].tx-x,w[1].ty-y)<5)) return null; return w; };

// ---------- HUD, panels, drawing ----------
const _hudW=hud; hud=function(){ _hudW(); if(!G||!G.wildsInit) return; if(!G.res.herbs&&!G.ents.some(e=>e.type==='garden')) return; const el=document.createElement('div'); el.className='rc'; el.title=`Herbs: medicine, ceremonies and trade. Law: ${G.herbLaw}.`; el.innerHTML=`<span style="color:#6cc070">❦</span><b>${Math.floor(G.res.herbs||0)}</b>${G.herbLaw==='banned'?'<small>banned</small>':''}`; const f=$('#res').children[3]; $('#res').insertBefore(el,f||null); };
const _rpW=refreshPanel; refreshPanel=function(force){ _rpW(force); const s=G.sel.map(byId)[0]; if(!s) return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.wild2')) return;
  const add=t=>{ const el=document.createElement('p'); el.className='wild2'; el.textContent=t; pi.appendChild(el); };
  if(s.kind==='res'&&s.plant==='shroom'){ pi.innerHTML=`<b>Wild mushrooms</b>`; add(`Herbs: ${s.amt}. Grow back slowly if you leave a few.`); }
  if(s.kind==='res'&&s.plant==='vine'){ pi.innerHTML=`<b>Ayahuasca vine</b>`; add(`Herbs: ${s.amt}. Grows only in the dark woods, where snakes and spiders live.`); }
  if(s.kind==='res'&&s.rich){ pi.innerHTML=`<b>Rich ore vein</b>`; add(`Metal: ${s.amt}. Found by the caves, where bears live.`); }
  if(s.kind==='unit'&&BEAST[s.type]){ pi.innerHTML=`<b>${UNIT[s.type].name}</b>`; add({wolf:`Hunts in packs and roams further at night.`, bear:`Guards its cave. Very strong. Send soldiers, heroes or dogs.`, lion:`Fast and quiet. Stalks the mountain passes.`}[s.type]+` Its meat feeds the village.`); }
  if(s.type==='garden') add(`Hemp and cannabis: rope, cloth and medicine. Farm it like a field.`); };
const _drawResW=drawRes; drawRes=function(e){ const X=e.tx*T, Y=e.ty*T;
  if(e.plant==='shroom'){ cx.fillStyle='rgba(0,0,0,.2)'; cx.fillRect(X+3,Y+12,10,2); for(const [a,b,c] of [[4,8,'#c4a07a'],[9,6,'#d9b48a'],[6,10,'#a8744a']]){ cx.fillStyle='#f0e7cd'; cx.fillRect(X+a+1,Y+b+2,1,3); cx.fillStyle=c; cx.fillRect(X+a-1,Y+b,5,2); cx.fillStyle='#f0e7cd'; cx.fillRect(X+a,Y+b,1,1); } return; }
  if(e.plant==='vine'){ cx.fillStyle='#2f5a2a'; for(let i=0;i<4;i++){ cx.fillRect(X+3+i*3,Y+2+((i*5)%6),1,12-((i*5)%6)); } cx.fillStyle='#4a8a3a'; for(let i=0;i<6;i++) cx.fillRect(X+2+(i*7)%12,Y+3+(i*5)%10,3,2); cx.fillStyle='#8a3a6a'; cx.fillRect(X+7,Y+5,2,2); return; }
  _drawResW(e); if(e.rich&&(Math.floor(performance.now()/400+e.tx)%3===0)){ cx.fillStyle='#f4c542'; cx.fillRect(X+4,Y+4,2,2); cx.fillRect(X+10,Y+8,1,1); } };
const _drawUnitW=drawUnit; drawUnit=function(u){ if(!BEAST[u.type]) return _drawUnitW(u); const X=Math.round(u.x), Y=Math.round(u.y), st=Math.floor(u.anim)%2, f=u.face<0?-1:1, r=(x,y,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(f<0?X-x-w:X+x,Y+y,w,h); };
  cx.fillStyle='rgba(0,0,0,.25)'; cx.fillRect(X-6,Y+3,12,2);
  if(u.type==='wolf'){ r(-4,-4,8,4,'#7a7a82'); r(4,-6,3,3,'#7a7a82'); r(6,-5,1,1,'#f4c542'); r(4,-7,1,1,'#5a5a62'); r(-5,-5,1,2,'#5a5a62'); r(-4,0,1,3-st,'#4a4a52'); r(2,0,1,2+st,'#4a4a52'); }
  if(u.type==='bear'){ r(-6,-7,12,7,'#5a3a22'); r(5,-9,4,4,'#5a3a22'); r(5,-10,1,1,'#4a2a12'); r(8,-10,1,1,'#4a2a12'); r(8,-7,1,1,'#1a1424'); r(-5,0,2,3-st,'#3a2414'); r(3,0,2,2+st,'#3a2414'); }
  if(u.type==='lion'){ r(-5,-4,9,3,'#c49a5a'); r(4,-6,3,3,'#c49a5a'); r(6,-5,1,1,'#1a1424'); r(-7,-5,2,1,'#c49a5a'); r(-8,-6,1,1,'#8a6a3a'); r(-4,-1,1,3-st,'#8a6a3a'); r(2,-1,1,3+st-1,'#8a6a3a'); } };

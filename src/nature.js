/* ===================== NATURE · fishing, hunting, animals, soil, forests, climate, dark woods, shamans =====================
   Same rule as the money side: show consequences, don't preach. Harvest too fast and things run out;
   cut the river trees and floods hurt more; regenerative farms and planted trees soften the blows. */

// ---------- new units & buildings ----------
UNIT.villager.atk=4;
Object.assign(UNIT,{
  deer:{name:`Deer`, hp:30, speed:22, atk:0}, wrabbit:{name:`Wild rabbit`, hp:8, speed:24, atk:0}, boar:{name:`Wild boar`, hp:60, speed:20, atk:5},
  snake:{name:`Snake`, hp:14, speed:14, atk:4}, spider:{name:`Giant spider`, hp:12, speed:18, atk:3},
  dog:{name:`Dog`, hp:45, speed:36, atk:5}, shaman:{name:`Shaman`, hp:50, speed:26, atk:0, cost:{food:50, wood:20}, time:12, desc:`Heals hurt and poisoned people nearby.`},
});
Object.assign(BLD,{
  pen:{name:`Animal Pen`, age:1, w:3, h:3, hp:220, time:14, cost:{wood:90}, icon:'grain', actions:['aChicken','aRabbit','aGoat','aCow','aDog'], desc:`Keep chickens, rabbits, goats and cows for steady food. Adopt dogs.`,
    lesson:`<b>Farm animals.</b> Goats and sheep were domesticated around 10,000 years ago in the Fertile Crescent, the same region as this game's first age. Dogs came first, living with people at least 15,000 years ago.`},
  hut:{name:`Shaman's Hut`, age:1, w:2, h:2, hp:200, time:14, cost:{wood:80, food:40}, icon:'temple', train:['shaman'], desc:`Train shamans who heal the hurt and the poisoned.`,
    lesson:`<b>Healers.</b> For most of history, medicine came from plants. Aspirin comes from willow bark, which people chewed for pain for thousands of years.`},
});
BLD.farm.actions=(BLD.farm.actions||[]).concat(['regenfarm']);
{ const i=BUILD_ORDER.indexOf('farm'); BUILD_ORDER.splice(i+1,0,'pen','hut'); }
const ANIMAL={chicken:{l:'chicken',food:2,cost:30}, rabbit:{l:'rabbits',food:1.5,cost:20}, goat:{l:'goat',food:3,cost:60}, cow:{l:'cow',food:5,cost:120}};
const penOf=()=>{ const b=G.sel.map(byId)[0]; return b&&b.type==='pen'?b:null; };
const buyAnimal=(k)=>({label:`Add a ${ANIMAL[k].l}`, sub:`${ANIMAL[k].cost} food. +${ANIMAL[k].food} food every 10s.`, need:()=>{ const p=penOf(); return p&&(p.animals||[]).length<6; },
  run(b){ if(!pay({food:ANIMAL[k].cost})) return; (b.animals=b.animals||[]).push(k); if(k==='rabbit') b.animals.push('rabbit'); refreshPanel(true); }});
Object.assign(ACTIONS,{ aChicken:buyAnimal('chicken'), aRabbit:{...buyAnimal('rabbit'),label:`Add a pair of rabbits`, sub:`20 food. They breed fast.`}, aGoat:buyAnimal('goat'), aCow:buyAnimal('cow'),
  aDog:{label:`Adopt a dog`, sub:`40 food. Guards villagers, chases snakes, helps hunt.`, run(b){ if(!pay({food:40})) return; const [fx,fy]=freeTileNear(b.tx+1,b.ty+3); addUnit('dog',fx*T+8,fy*T+8,'p'); refreshPanel(true); }},
  regenfarm:{label:`Switch to regenerative`, sub:`30 wood. Cover crops, no ploughing. Soil recovers.`, need:()=>{ const b=G.sel.map(byId)[0]; return b&&b.type==='farm'&&!b.regen; },
    run(b){ if(!pay({wood:30})) return; b.regen=true; bldCache={}; lessonOnce('regen',`<b>Regenerative farming.</b> Ploughing the same field the same way wears the soil out. In the 1930s, ploughed-up US grasslands turned into the Dust Bowl. Cover crops, less ploughing and grazing animals rebuild soil, and healthy soil holds water in a drought.`); refreshPanel(true); }},
});

// ---------- world setup (also runs on old saves) ----------
const N={}; // per-session caches
function treeCount(){ let n=0; for(const e of G.ents) if(e.kind==='res'&&e.k==='wood') n++; return n; }
function nearWater(x,y,r){ for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ const a=x+dx,b=y+dy; if(a>=0&&b>=4&&a<MW&&b<MH&&G.tiles[b*MW+a]===1) return true; } return false; }
function riverTrees(){ let n=0; for(const e of G.ents) if(e.kind==='res'&&e.k==='wood'&&nearWater(e.tx,e.ty,3)) n++; return n; }
function inDark(x,y){ const d=G.dark; return d && x>=d.x0&&x<=d.x1&&y>=d.y0&&y<=d.y1; }
function natureInit(){ if(G.natureInit) return; G.natureInit=1;
  G.forest0=Math.max(1,treeCount()); G.river0=Math.max(1,riverTrees()); G.carbon=0; G.lastTrees=G.forest0; G.evT=150; G.planted=0; G.hunted=0;
  // fishing spots: river water next to land
  const spots=[]; for(let y=6;y<MH-1;y+=3) for(let x=38;x<56;x++){ if(G.tiles[y*MW+x]!==1) continue; const shore=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>G.tiles[(y+dy)*MW+x+dx]!==1); if(shore&&!occ[y*MW+x]){ spots.push([x,y]); break; } }
  spots.filter((_,i)=>i%2===0).slice(0,9).forEach(([x,y])=>{ const f=addRes('food',x,y,60); f.fish=true; f.max=60; }); G.fish0=G.ents.filter(e=>e.fish).length;
  // dark woods: the most wooded 11x9 patch far from the Town Center
  const tc=G.ents.find(e=>e.type==='tc'); let best=null,bs=-1;
  for(let y0=5;y0<MH-9;y0+=2) for(let x0=1;x0<MW-11;x0+=2){ if(tc&&Math.hypot(x0+5-tc.tx,y0+4-tc.ty)<20) continue; if(x0+11>37&&x0<54) continue; let s=0; for(const e of G.ents) if(e.kind==='res'&&e.k==='wood'&&e.tx>=x0&&e.tx<x0+11&&e.ty>=y0&&e.ty<y0+9) s++; if(s>bs){ bs=s; best={x0,y0,x1:x0+10,y1:y0+8}; } }
  G.dark=best; if(best) for(let i=0;i<10;i++){ const x=best.x0+Math.floor(Math.random()*11), y=best.y0+Math.floor(Math.random()*9); if(!occ[y*MW+x]&&!isWater(x,y)) addRes('wood',x,y,100); }
  rebuildOcc(); G.forest0=Math.max(1,treeCount()); G.lastTrees=G.forest0;
  for(let i=0;i<6;i++) spawnWild('deer'); for(let i=0;i<6;i++) spawnWild('wrabbit'); for(let i=0;i<2;i++) spawnWild('boar'); }
function freeSpot(x0,y0,x1,y1,tries=40){ for(let i=0;i<tries;i++){ const x=x0+Math.floor(Math.random()*(x1-x0+1)), y=y0+Math.floor(Math.random()*(y1-y0+1)); if(x>0&&y>4&&x<MW-1&&y<MH-1&&passable(x,y)) return [x,y]; } return null; }
function spawnWild(type){ let s;
  if(type==='snake'||type==='spider'){ const d=G.dark; if(!d) return; s=freeSpot(d.x0,d.y0,d.x1,d.y1); }
  else { const same=G.ents.filter(e=>e.type===type); const a=same.length?pick(same):null; s=a?freeSpot(Math.floor(a.x/T)-3,Math.floor(a.y/T)-3,Math.floor(a.x/T)+3,Math.floor(a.y/T)+3):freeSpot(2,6,36,MH-2); if(s&&inDark(s[0],s[1])) return; }
  if(!s) return; const u=addUnit(type,s[0]*T+8,s[1]*T+8,'wild'); u.wild=true; u.hostile=(type==='snake'||type==='spider'); return u; }

// ---------- comfort & villager reactions hook in (soft) ----------
const NLINES={
  floodHit:[`We cut the trees by the river. The water came straight through.`,`The flood took the lower fields. The trees used to hold that bank.`],
  floodHeavy:[`Even the trees couldn't hold that much rain.`,`Rain like that never used to happen.`],
  floodSafe:[`The old trees by the river saved us.`,`Water rose, roots held. Lucky we kept those trees.`],
  drought:[`The regen field held its water. The others cracked.`,`No rain for weeks. The berries are shrivelling.`],
  heat:[`Too hot to work at noon. That's new.`,`Summers are getting hotter every year.`],
  fishGone:[`The river was full of fish when I was young.`,`We took the fish faster than they could breed.`],
  deerGone:[`There used to be deer here. Grandma said so.`,`We hunted the last of them.`],
  plant:[`Planting trees by the river. Roots hold the banks.`,`Someone has to plant the forest back.`,`My kids will sit in this shade.`],
  snake:[`Snake! Back away slowly!`,`Something bit me in the dark woods!`],
};

// ---------- economy tick: regrowth, soil, climate, events, pens ----------
const _econN=econTick; econTick=function(){ _econN(); if(!G) return; natureInit(); const t=G.t|0;
  // trees: cutting adds carbon; living trees absorb a little
  const trees=treeCount(); if(trees<G.lastTrees) G.carbon+=(G.lastTrees-trees)*.5; G.lastTrees=trees;
  const em = G.age===4?.012 : G.age===5?.05 : G.age===6?(G.path==='venus'?.0:G.path==='cbdc'?.02:.008):0;
  const regenFarms=G.ents.filter(e=>e.type==='farm'&&e.regen&&e.built>=1).length;
  G.carbon=Math.max(0,G.carbon+em-trees*.00012-regenFarms*.003); G.warm=G.carbon/25;
  // saplings grow into trees; forests reseed themselves only while there's enough forest left
  for(const s of G.ents.filter(e=>e.kind==='res'&&e.k==='sapling')) if(G.t-s.born>60){ G.ents=G.ents.filter(e=>e!==s); addRes('wood',s.tx,s.ty,100); if(G.age===6) G.earth=Math.min(100,G.earth+.4); }
  const cover=trees/G.forest0; G.cover=cover;
  if(t%20===0 && cover<1.1 && Math.random()<cover*.5){ const tr=G.ents.filter(e=>e.kind==='res'&&e.k==='wood'); if(tr.length){ const a=pick(tr); const s=freeSpot(a.tx-1,a.ty-1,a.tx+1,a.ty+1,8); if(s) plantSapling(s[0],s[1]); } }
  if(cover<.45) lessonOnce('forest',`<b>Forests are infrastructure.</b> Trees hold soil and soak up rain. After cleared hillsides worsened the 1998 Yangtze floods, China banned logging in the upper river basin.`);
  // fish: regrow while the stock is healthy; collapse when overfished
  const fish=G.ents.filter(e=>e.fish); if(t%10===0) for(const f of fish) if(f.amt>12 && !(G.fishCrash>G.t)) f.amt=Math.min(f.max||60,f.amt+2);
  if(G.fish0 && fish.length<=Math.floor(G.fish0/3) && !(G.fishCrash>G.t)){ G.fishCrash=G.t+240; banner(`The fish stock has collapsed. It will take years to recover.`); lessonOnce('cod',`<b>Overfishing.</b> In 1992 Canada closed its Atlantic cod fishery after the stock collapsed. About 30,000 people lost their jobs, and the cod still haven't fully come back.`); const u=speakerFor(); if(u) say(u,pick(NLINES.fishGone),5000); }
  if(t%60===0 && fish.length<G.fish0 && fish.length>Math.floor(G.fish0/3) && !(G.fishCrash>G.t)){ const a=pick(fish); for(let dy=-3;dy<=3;dy++){ const y=a.ty+dy; for(let x=38;x<56;x++) if(G.tiles[y*MW+x]===1&&!occ[y*MW+x]&&Math.random()<.2){ const f=addRes('food',x,y,30); f.fish=true; f.max=60; rebuildOcc(); dy=9; break; } } }
  // wild animals: breed while there are enough of them; gone is gone
  if(t%30===0) for(const [k,max] of [['deer',8],['wrabbit',10],['boar',3]]){ const n=G.ents.filter(e=>e.type===k).length; if(n>=2&&n<max&&Math.random()<.6) spawnWild(k);
    if(n===0 && !(G.extinct||{})[k] && (G.hunted||0)>0){ (G.extinct=G.extinct||{})[k]=1; toast(`No ${UNIT[k].name.toLowerCase()}s are left near the village.`); lessonOnce('extinct',`<b>Overhunting.</b> The passenger pigeon once flew over North America in flocks of billions. People hunted it until the last one died in 1914.`); const u=speakerFor(); if(u) say(u,pick(NLINES.deerGone),5000); } }
  if(t%45===0){ for(const k of ['snake','spider']) if(G.ents.filter(e=>e.type===k).length<3) spawnWild(k); }
  // farms: soil wears out under plain farming, recovers under regenerative farming (and near animals)
  if(t%5===0) for(const f of G.ents.filter(e=>e.type==='farm'&&e.built>=1)){ if(f.soil==null) f.soil=100; const worked=G.ents.some(u=>u.target===f.id&&u.state==='farm');
    const pen=G.ents.some(p=>p.type==='pen'&&(p.animals||[]).length&&Math.hypot(p.tx-f.tx,p.ty-f.ty)<6);
    f.soil=clamp(f.soil+(f.regen?.6:worked?-.55:.05)+(pen?.2:0),5,100); if(f.soil<40) lessonOnce('soil',`<b>Tired soil.</b> A farm's soil is wearing out, so it makes less food. Select the farm to see its soil health, or switch it to regenerative farming.`); }
  // animal pens produce food; rabbits breed; crowding overgrazes
  if(t%10===0) for(const p of G.ents.filter(e=>e.type==='pen'&&e.built>=1&&e.owner==='p')){ const a=p.animals||[]; if(!a.length) continue; const crowd=a.length>4?.7:1;
    const food=Math.round(a.reduce((s,k)=>s+ANIMAL[k].food,0)*crowd*(G.drought>G.t?.7:1)); G.res.food+=food; floatText((p.tx+1.5)*T,p.ty*T,`+${food}`);
    if(t%40===0 && a.filter(k=>k==='rabbit').length>=2 && a.length<6) a.push('rabbit'); }
  // weather events: chance and harm depend on forests, river trees and warming
  G.evT=(G.evT||150)-1; if(G.evT<=0 && G.t>120){ G.evT=100+Math.random()*70; weatherEvent(); }
};
function plantSapling(x,y){ if(!passable(x,y)) return null; const s=addRes('sapling',x,y,1); s.born=G.t; rebuildOcc(); return s; }
function weatherEvent(){ const rc=clamp((riverTrees()+3)/8,0,1), cover=G.cover||1, w=G.warm||0;
  const opts=[['flood',.22+(1-rc)*.5+w*.25],['drought',.08+w*.3+(1-cover)*.12],['heat',G.age>=4?w*.35:0],['storm',.1+w*.1],['calm',.45]];
  let r=Math.random()*opts.reduce((s,o)=>s+o[1],0), ev='calm'; for(const [k,p] of opts){ r-=p; if(r<=0){ ev=k; break; } }
  const sp=()=>speakerFor();
  if(ev==='flood'){ const sev=clamp((1-rc)*.9+w*.25+Math.random()*.35-.35,0,1);
    if(sev<.15){ banner(`The river flooded, but the trees along its banks held. No damage.`); const u=sp(); if(u) say(u,pick(NLINES.floodSafe),5000); return; }
    let hit=0; for(const b of G.ents.filter(e=>e.kind==='bld'&&e.owner!=='enemy')){ let wet=false; for(let y=b.ty;y<b.ty+b.h&&!wet;y++) for(let x=b.tx;x<b.tx+b.w;x++) if(nearWater(x,y,3)){ wet=true; break; } if(!wet) continue; hit++;
      b.hp=Math.max(b.type==='tc'?1:0,b.hp-b.maxhp*.45*sev); if(b.type==='farm') b.soil=Math.max(5,(b.soil||100)-35*sev); if(b.hp<=0) destroyBld(b); }
    const lost=Math.round(G.res.food*.15*sev); G.res.food-=lost;
    banner(`Flood! ${hit?`${hit} building${hit>1?'s':''} near the river damaged, `:''}${lost} food washed away.`); const u=sp(); if(u) say(u,pick(rc<.6?NLINES.floodHit:NLINES.floodHeavy),5500);
    lessonOnce('flood',`<b>Floods and forests.</b> Tree roots hold riverbanks and soak up rain. Cut them and floods hit harder and faster. A warmer climate also brings heavier rain.`); }
  else if(ev==='drought'){ G.drought=G.t+60; banner(`Drought. No rain for weeks: farms and pens make less food for a minute.`); const u=sp(); if(u) say(u,pick(NLINES.drought),5000); }
  else if(ev==='heat'){ G.happy=clamp(G.happy-8*(1-cover*.5),0,100); banner(`Heatwave. Shade from trees helps; people are tired and short-tempered.`); const u=sp(); if(u) say(u,pick(NLINES.heat),5000);
    lessonOnce('warm',`<b>A warming climate.</b> Burning coal, oil and forests adds CO₂ to the air and warms the planet. That makes heatwaves, droughts and heavy floods more common.`); }
  else if(ev==='storm'){ const bs=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.type!=='tc'); if(bs.length){ const b=pick(bs); b.hp=Math.max(1,b.hp-b.maxhp*.25); banner(`A storm damaged the ${BLD[b.type].name}.`); } }
}
// farm yield follows soil health (and droughts)
function farmYield(f){ if(f.soil==null) f.soil=100; let y=.35+.65*f.soil/100; if(f.regen) y*=.9; if(G.drought>G.t) y*= f.regen?.85:.55; return y; }

// ---------- unit behaviour ----------
const pUnit=u=>u.kind==='unit'&&u.owner==='p';
function hostileNear(u,r){ return G.ents.filter(e=>e.hostile&&Math.hypot(e.x-u.x,e.y-u.y)<T*r).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0]; }
const _updN=updateUnit; updateUnit=function(u,dt){
  if(u.owner==='p'){
    if(u.poison>0){ u.poison-=dt; u.hp-=1.3*dt; if(u.hp<=0){ killUnit(u); return; } }
    if(u.type==='dog') return dogAI(u,dt);
    if(u.type==='shaman') return shamanAI(u,dt);
    if(u.type==='villager'){
      if(u.state==='toPlant'){ if(moveAlong(u,dt)){ u.state='plant'; u.pt=0; } return; }
      if(u.state==='plant'){ u.pt+=dt; u.anim+=dt*3; if(u.pt>4){ const [tx,ty]=tileOf(u); const s=freeSpot(tx-1,ty-1,tx+1,ty+1,12); if(s){ plantSapling(s[0],s[1]); G.planted=(G.planted||0)+1; if(G.age===6) G.earth=Math.min(100,G.earth+.2); } u.plantN=(u.plantN||0)+1; if(u.plantN<3){ u.pt=0; const s2=freeSpot(tx-2,ty-2,tx+2,ty+2,12); if(s2){ goTo(u,{fn:(x,y)=>x===s2[0]&&y===s2[1]}); u.state='toPlant'; } else u.state='idle'; } else { u.plantN=0; u.state='idle'; u.idleT=0; } } return; }
    }
    // guards, archers and fighting villagers also go after snakes and spiders close by
    if((u.type==='guard'||u.type==='archer') && !u.target){ const h=hostileNear(u,5); if(h) u.target=h.id; }
  }
  _updN(u,dt); };
function wander(u,dt,r){ if(!u.path.length){ u.rest=(u.rest||0)-dt; if(u.rest<=0){ u.rest=2+Math.random()*4; const [tx,ty]=tileOf(u); const s=r?freeSpot(r.x0,r.y0,r.x1,r.y1,10):freeSpot(tx-3,ty-3,tx+3,ty+3,10); if(s) goTo(u,{fn:(x,y)=>x===s[0]&&y===s[1]}); } } moveAlong(u,dt); }
const _updEnemyN=updateEnemy; updateEnemy=function(u,dt){ if(u.owner!=='wild') return _updEnemyN(u,dt); u.anim+=dt*2; u.cool=Math.max(0,(u.cool||0)-dt);
  const people=G.ents.filter(pUnit);
  if(u.hostile){ // snakes & spiders: stay in the dark woods, bite anyone who comes close
    const v=people.filter(p=>Math.hypot(p.x-u.x,p.y-u.y)<T*2.2 && inDark(Math.floor(p.x/T),Math.floor(p.y/T))||Math.hypot(p.x-u.x,p.y-u.y)<T*1.2).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
    if(v){ if(Math.hypot(v.x-u.x,v.y-u.y)>T*.9){ const dx=v.x-u.x, dy=v.y-u.y, d=Math.hypot(dx,dy); u.x+=dx/d*UNIT[u.type].speed*dt; u.y+=dy/d*UNIT[u.type].speed*dt; u.face=dx<0?-1:1; }
      else if(u.cool<=0){ u.cool=1.6; v.hp-=UNIT[u.type].atk; v.hit=.15; v.poison=Math.max(v.poison||0,u.type==='snake'?8:6); if(v.type==='villager'&&!v.bitten){ v.bitten=1; say(v,pick(NLINES.snake),3000); }
        lessonOnce('dark',`<b>The dark woods.</b> Snakes and spiders live in the shaded forest. Their bites poison: health keeps dropping until it wears off. A shaman can cure it.`); if(v.hp<=0) killUnit(v); } return; }
    return wander(u,dt,G.dark); }
  // prey: wander; deer and rabbits bolt from people and dogs; a hurt boar fights back
  const threat=people.find(p=>Math.hypot(p.x-u.x,p.y-u.y)<T*(u.type==='wrabbit'?3:2.5));
  if(u.type==='boar' && u.hp<u.maxhp && threat){ const dx=threat.x-u.x, dy=threat.y-u.y, d=Math.hypot(dx,dy); if(d>T*.9){ u.x+=dx/d*24*dt; u.y+=dy/d*24*dt; } else if(u.cool<=0){ u.cool=1.4; threat.hp-=5; threat.hit=.15; if(threat.hp<=0) killUnit(threat); } return; }
  if(threat && u.type!=='boar' && !u.fleeT){ u.fleeT=1.2; const dx=u.x-threat.x, dy=u.y-threat.y, d=Math.hypot(dx,dy)||1; const tx=clamp(Math.floor((u.x+dx/d*T*3)/T),1,MW-2), ty=clamp(Math.floor((u.y+dy/d*T*3)/T),5,MH-2); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); }
  if(u.fleeT){ u.fleeT-=dt; if(u.fleeT<=0) u.fleeT=0; moveAlong(u,dt); return; }
  wander(u,dt,null); };
function dogAI(u,dt){ u.anim+=dt*3; u.cool=Math.max(0,u.cool-dt);
  const owner=G.ents.find(v=>v.kind==='unit'&&v.owner==='p'&&v.job==='attack'&&byId(v.target)&&byId(v.target).wild);
  let tgt=u.target?byId(u.target):null; if(!tgt){ tgt=hostileNear(u,6)||(owner&&Math.hypot(owner.x-u.x,owner.y-u.y)<T*8?byId(owner.target):null); u.target=tgt?tgt.id:null; }
  if(tgt){ const d=Math.hypot(tgt.x-u.x,tgt.y-u.y); if(d>T*1){ if(!u.path.length||(u.rp=(u.rp||0)-dt)<0){ u.rp=.6; const [tx,ty]=tileOf(tgt); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); } moveAlong(u,dt); }
    else if(u.cool<=0){ u.cool=1; tgt.hp-=UNIT.dog.atk; tgt.hit=.15; if(tgt.hp<=0){ killUnit(tgt); u.target=null; } } return; }
  if(u.path.length) return moveAlong(u,dt);
  const pal=G.ents.filter(v=>v.kind==='unit'&&v.owner==='p'&&v.type==='villager').sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  if(pal && Math.hypot(pal.x-u.x,pal.y-u.y)>T*2.5){ const [tx,ty]=tileOf(pal); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); } }
function shamanAI(u,dt){ u.anim+=dt; if(u.path.length&&u.state==='move'){ if(moveAlong(u,dt)) u.state='idle'; return; }
  const pt=G.ents.filter(p=>pUnit(p)&&p!==u&&(p.hp<p.maxhp-1||p.poison>0)&&Math.hypot(p.x-u.x,p.y-u.y)<T*12).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  u.healing=null; if(!pt) return;
  if(Math.hypot(pt.x-u.x,pt.y-u.y)>T*1.6){ if(!u.path.length||(u.rp=(u.rp||0)-dt)<0){ u.rp=1; const [tx,ty]=tileOf(pt); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); } moveAlong(u,dt); return; }
  u.path=[]; u.healing=pt.id; pt.hp=Math.min(pt.maxhp,pt.hp+6*dt); if(pt.poison>0){ pt.poison=0; lessonOnce('b_hut',BLD.hut.lesson); } }
// hunted animals leave meat; a dead snake is just gone
const _killN=killUnit; killUnit=function(e){ if(e.kind==='unit'&&e.wild&&!e.hostile&&e.hp<=0){ const m={deer:80,boar:120,wrabbit:25}[e.type]; if(m){ const [tx,ty]=tileOf(e); const s=freeTileNear(tx,ty); const r=addRes('food',passable(tx,ty)?tx:s[0],passable(tx,ty)?ty:s[1],m); r.meat=true; G.hunted=(G.hunted||0)+1; rebuildOcc(); const hunters=G.ents.filter(v=>v.kind==='unit'&&v.owner==='p'&&v.type==='villager'&&v.target===e.id); _killN(e); if(hunters.length) _command(hunters,r,r.tx,r.ty); return; } } _killN(e); };
// saplings aren't harvestable; clicking one just walks there
const _cmdN=command; command=function(units,target,tx,ty){ if(target&&target.kind==='res'&&target.k==='sapling') target=null; return _cmdN(units,target,tx,ty); };
// bored villagers sometimes plant trees (more when the forest is thin), and avoid the dark woods
const _fwN=findWork; findWork=function(u){ const cover=G.cover||1; const planters=G.ents.filter(v=>v.state==='toPlant'||v.state==='plant').length;
  if(cover<.85 && planters<2 && Math.random()<(1-cover)*.9+.1){ const nearRiver=Math.random()<.5; let s=null;
    if(nearRiver){ for(let i=0;i<30&&!s;i++){ const c=freeSpot(36,6,57,MH-2,1); if(c&&nearWater(c[0],c[1],2)&&!nearWater(c[0],c[1],0)) s=c; } }
    if(!s){ const tr=G.ents.filter(e=>e.kind==='res'&&e.k==='wood'&&!inDark(e.tx,e.ty)); if(tr.length){ const a=pick(tr); s=freeSpot(a.tx-2,a.ty-2,a.tx+2,a.ty+2,12); } }
    if(s && goTo(u,{fn:(x,y)=>x===s[0]&&y===s[1]})){ u.state='toPlant'; u.target=null; u.job=null; u.stroll=false; say(u,pick(NLINES.plant),3500); return null; } }
  const w=_fwN(u); if(w && w[1] && w[1].tx!=null && inDark(w[1].tx,w[1].ty)) return null; return w; };
// the economy-side "comfort" notices hunger from crashes and floods automatically (food), nothing more needed

// ---------- villagers occasionally notice nature ----------
const _thinkN=think; think=function(u){ if(Math.random()<.18){ let s='';
    if((G.extinct||{}).deer) s=pick(NLINES.deerGone); else if(G.fishCrash>G.t) s=pick(NLINES.fishGone);
    else if((G.warm||0)>.8) s=pick(NLINES.heat); else if((G.cover||1)<.5) s=`The forest is thinning. You can see the hills now.`; else if((G.planted||0)>5) s=`${G.planted} trees planted so far. Slow work, but it adds up.`;
    if(s) return say(u,s,5000); } return _thinkN(u); };

// ---------- HUD chips: forest & climate ----------
const _hudN=hud; hud=function(){ _hudN(); if(!G||!G.natureInit) return; const c=Math.round((G.cover||1)*100), w=(G.warm||0);
  const el=document.createElement('div'); el.className='rc'; el.title='Forest: trees left compared with the start. Climate: warming from cut forests and burning fuel. Both change floods, droughts and heatwaves.'; el.innerHTML=`<small>Forest</small><b class="${c<50?'bad':''}">${c}%</b>${(G.age>=3||w>.1)?`<small>Climate</small><b class="${w>1?'bad':''}">+${w.toFixed(1)}°</b>`:''}`; $('#res').appendChild(el); };

// ---------- panels ----------
const _rpN=refreshPanel; refreshPanel=function(force){ _rpN(force); const s=G.sel.map(byId)[0]; if(!s) return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.nat')) return;
  const add=t=>{ const el=document.createElement('p'); el.className='nat'; el.textContent=t; pi.appendChild(el); };
  if(s.type==='farm'&&s.built>=1){ if(s.soil==null) s.soil=100; add(`Soil health ${Math.round(s.soil)}%${s.regen?' · regenerative':''}. Food from it: ${Math.round(farmYield(s)*100)}%.`); }
  if(s.type==='pen'){ const a=s.animals||[]; add(a.length?`Animals: ${a.map(k=>ANIMAL[k].l).join(', ')}${a.length>4?'. Crowded: grazing the grass bare.':''}`:'Empty. Add animals below.'); }
  if(s.kind==='res'&&s.fish) add(`Fish: ${s.amt}. Fish breed back slowly. Catch too many and the stock collapses.`);
  if(s.kind==='res'&&s.meat) add(`Meat from a hunt.`);
  if(s.kind==='res'&&s.k==='sapling') add(`A young tree. Grows in about a minute.`);
  if(s.kind==='unit'&&s.wild){ pi.innerHTML=`<b>${UNIT[s.type].name}</b><p>${s.hostile?'Lives in the dark woods. Its bite poisons. Guards, archers and dogs can kill it; a shaman cures bites.':`Select villagers (or a dog) and click it to hunt. Meat feeds the village.${s.type==='boar'?' Boars fight back.':''} Hunt too many and none will come back.`}</p>`; }
  if(s.kind==='unit'&&s.type==='dog') add(`Follows your villagers, chases snakes and spiders, joins hunts.`);
  if(s.kind==='unit'&&s.type==='shaman') add(`Walks to anyone hurt or poisoned and heals them.`); };

// ---------- drawing ----------
const _drawResN=drawRes; drawRes=function(e){ const X=e.tx*T, Y=e.ty*T, tk=performance.now()/1000;
  if(e.fish){ cx.fillStyle='rgba(255,255,255,.35)'; const r=(tk*1.5+e.tx)%2; cx.fillRect(X+3+r*2,Y+8,6-r*2,1); cx.fillRect(X+5,Y+11,6,1); const n=Math.ceil(e.amt/20); for(let i=0;i<n;i++){ const fx=X+3+((tk*6+i*5+e.ty*3)%10), fy=Y+5+i*3; cx.fillStyle='#c4d7e8'; cx.fillRect(fx,fy,3,1); cx.fillRect(fx+(i%2?3:-1),fy,1,1); } if(Math.floor(tk*2+e.tx)%9===0){ cx.fillStyle='#e0e8f0'; cx.fillRect(X+7,Y+3,2,2); } return; }
  if(e.meat){ cx.fillStyle='rgba(0,0,0,.2)'; cx.fillRect(X+3,Y+11,10,2); cx.fillStyle='#8a4a3a'; cx.fillRect(X+4,Y+7,8,4); cx.fillStyle='#c46a5a'; cx.fillRect(X+5,Y+7,6,2); cx.fillStyle='#f0e7cd'; cx.fillRect(X+11,Y+8,2,1); return; }
  if(e.k==='sapling'){ const g=Math.min(1,(G.t-e.born)/60); cx.fillStyle='#5a3a22'; cx.fillRect(X+7,Y+10-g*3,1,4+g*3); cx.fillStyle='#3f9a4f'; const s=2+Math.round(g*4); cx.fillRect(X+8-s/2,Y+8-g*5,s,s); return; }
  _drawResN(e); };
function drawAnimal(k,X,Y,face,step){ const f=face<0?-1:1, r=(x,y,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(f<0?X-x-w:X+x,Y+y,w,h); };
  cx.fillStyle='rgba(0,0,0,.2)'; cx.fillRect(X-4,Y+3,8,2);
  if(k==='deer'){ r(-4,-4,8,4,'#9a6a3a'); r(-4,0,1,3+step,'#5a3a22'); r(2,0,1,3-step+1,'#5a3a22'); r(3,-7,3,3,'#9a6a3a'); r(3,-9,1,2,'#5a3a22'); r(5,-9,1,2,'#5a3a22'); r(-5,-4,1,1,'#f0e7cd'); }
  else if(k==='wrabbit'||k==='rabbit'){ r(-2,-2,4,3,k==='rabbit'?'#f0e7cd':'#9a8a7a'); r(1,-5,1,3,k==='rabbit'?'#f0e7cd':'#9a8a7a'); r(-3,-1,1,1,'#ffffff'); }
  else if(k==='boar'){ r(-4,-4,8,4,'#4a3424'); r(3,-4,3,3,'#4a3424'); r(5,-2,1,1,'#f0e7cd'); r(-3,0,1,2+step,'#2a1a10'); r(2,0,1,3-step,'#2a1a10'); r(-4,-5,6,1,'#2a1a10'); }
  else if(k==='snake'){ const w=step?1:0; r(-4,-1+w,2,1,'#5a8a3a'); r(-2,-1-w+1,2,1,'#5a8a3a'); r(0,-1+w,2,1,'#5a8a3a'); r(2,-2,2,2,'#6a9a4a'); r(4,-1,1,1,'#e0524d'); }
  else if(k==='spider'){ r(-2,-3,4,3,'#1a1424'); r(1,-3,1,1,'#e0524d'); for(let i=0;i<3;i++){ r(-4,-3+i+step*(i%2),2,1,'#1a1424'); r(2,-3+i+(1-step)*(i%2),2,1,'#1a1424'); } }
  else if(k==='dog'){ r(-3,-3,6,3,'#c48a4a'); r(3,-5,3,3,'#c48a4a'); r(5,-4,1,1,'#1a1424'); r(-4,-4-step,1,2,'#c48a4a'); r(-3,0,1,2+step,'#8a5a3a'); r(2,0,1,3-step,'#8a5a3a'); }
  else if(k==='chicken'){ r(-1,-2,3,3,'#f0e7cd'); r(1,-3,1,1,'#e0524d'); r(2,-1,1,1,'#f4c542'); }
  else if(k==='goat'){ r(-3,-3,6,3,'#d8d0c0'); r(3,-5,2,3,'#d8d0c0'); r(3,-6,1,1,'#5a3a22'); r(-3,0,1,2,'#7a6a5a'); r(2,0,1,2,'#7a6a5a'); }
  else if(k==='cow'){ r(-4,-4,8,4,'#f0e7cd'); r(-2,-4,2,2,'#1a1424'); r(1,-2,2,2,'#1a1424'); r(4,-5,3,3,'#f0e7cd'); r(-4,0,1,3,'#7a6a5a'); r(3,0,1,3,'#7a6a5a'); } }
const _drawUnitN=drawUnit; drawUnit=function(u){ const X=Math.round(u.x), Y=Math.round(u.y), step=Math.floor(u.anim)%2;
  if(['deer','wrabbit','boar','snake','spider','dog'].includes(u.type)){ drawAnimal(u.type,X,Y,u.face||1,step); return; }
  if(u.type==='shaman'){ cx.fillStyle='rgba(0,0,0,.25)'; cx.fillRect(X-4,Y+4,8,2); cx.fillStyle='#2a1a10'; cx.fillRect(X-3,Y+1,2,3); cx.fillRect(X+1,Y+1,2,3); cx.fillStyle='#3f7a5a'; cx.fillRect(X-4,Y-5,8,8); cx.fillStyle='#c9b24a'; cx.fillRect(X-4,Y-1,8,1);
    cx.fillStyle='#a8744a'; cx.fillRect(X-2,Y-9,5,4); cx.fillStyle='#e0524d'; cx.fillRect(X-2,Y-11,1,2); cx.fillStyle='#f4c542'; cx.fillRect(X,Y-12,1,3); cx.fillStyle='#4a7fd6'; cx.fillRect(X+2,Y-11,1,2);
    cx.fillStyle='#8a5a3a'; cx.fillRect(X+5,Y-10,1,13); cx.fillStyle='#6cc070'; cx.fillRect(X+4,Y-11,3,2);
    if(u.healing){ const p=byId(u.healing); if(p){ const t=performance.now()/150; for(let i=0;i<3;i++){ cx.fillStyle='#8ef08a'; cx.fillRect(Math.round(p.x-3+((t+i*2)%7)),Math.round(p.y-6-((t*1.5+i*3)%9)),1,2); } } } return; }
  _drawUnitN(u);
  if(u.poison>0 && u.owner==='p'){ cx.fillStyle=(Math.floor(performance.now()/250)%2)?'#8ef08a':'#3f9a4f'; cx.fillRect(X-1,Y-14,3,3); } };
const _bldSpriteN=bldSprite; bldSprite=function(b){ if(b.type==='pen'&&b.built>=1){ const key='pen|'+G.age; if(bldCache[key]) return bldCache[key]; const W=3*T, H=3*T+12, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
    x.fillStyle='#6a9a4a'; x.fillRect(1,13,W-2,H-15); x.fillStyle='#7aaa55'; for(let i=0;i<20;i++) x.fillRect((i*13)%(W-4)+2,15+(i*7)%(H-20),2,1);
    x.fillStyle='#8a5a3a'; x.fillRect(0,12,W,2); x.fillRect(0,H-3,W,2); x.fillRect(0,12,2,H-13); x.fillRect(W-2,12,2,H-13); for(let i=0;i<W;i+=8){ x.fillRect(i,10,2,4); x.fillRect(i,H-5,2,4); }
    x.fillStyle='#5a3a22'; x.fillRect(W-14,H-12,10,4); x.fillStyle='#4a7fd6'; x.fillRect(W-13,H-11,8,2); bldCache[key]=c; return c; }
  const c=_bldSpriteN(b); if(b.type==='farm'&&b.regen&&b.built>=1&&!c._regen){ // regenerative look: cover-crop flowers between rows (own canvas, not the shared one)
    const k='farmregen|'+G.age; if(!bldCache[k]){ const c2=document.createElement('canvas'); c2.width=c.width; c2.height=c.height; const x=c2.getContext('2d'); x.drawImage(c,0,0); for(let i=0;i<26;i++){ x.fillStyle=i%3?'#6cc070':'#d9668f'; x.fillRect(3+(i*11)%(c.width-6),14+(i*5)%(c.height-18),2,1); } c2._regen=1; bldCache[k]=c2; } return bldCache[k]; }
  if(b.type==='farm'&&b.built>=1&&b.soil!=null&&b.soil<45){ const k='farmtired|'+G.age; if(!bldCache[k]){ const c2=document.createElement('canvas'); c2.width=c.width; c2.height=c.height; const x=c2.getContext('2d'); x.drawImage(c,0,0); x.fillStyle='rgba(150,120,80,.45)'; x.fillRect(1,13,c.width-2,c.height-15); bldCache[k]=c2; } return bldCache[k]; }
  return c; };
const _renderN=render; render=function(){ _renderN(); if(!G||!G.natureInit) return; const cam=G.cam, tk=performance.now()/1000;
  // dark woods shade and eyes
  const d=G.dark; if(d){ cx.fillStyle='rgba(8,16,10,.32)'; cx.fillRect(d.x0*T-cam.x,d.y0*T-cam.y,(d.x1-d.x0+1)*T,(d.y1-d.y0+1)*T);
    for(let i=0;i<4;i++){ if(Math.floor(tk*.7+i*1.7)%3) continue; const ex=(d.x0+((i*37)%(d.x1-d.x0+1)))*T-cam.x+5, ey=(d.y0+((i*23)%(d.y1-d.y0+1)))*T-cam.y+6; cx.fillStyle='#e0d050'; cx.fillRect(ex,ey,1,1); cx.fillRect(ex+3,ey,1,1); } }
  // animals in pens
  for(const p of G.ents){ if(p.type!=='pen'||p.built<1||!p.animals) continue; p.animals.forEach((k,i)=>{ const ax=p.tx*T+8+((i*13+Math.sin(tk*.6+i)*6+20)%(3*T-16)), ay=p.ty*T+10+((i*9)%(2*T-6))+Math.cos(tk*.5+i)*2; drawAnimal(k,Math.round(ax-cam.x),Math.round(ay-cam.y),Math.sin(tk*.4+i)>0?1:-1,Math.floor(tk*3+i)%2); }); }
  // rain during a flood banner / heat shimmer during drought
  if(G.drought>G.t){ cx.fillStyle='rgba(255,200,120,.06)'; cx.fillRect(0,0,VW,VH); } };

/* ---------- build menu tabs (keeps the menu short, no scrolling) ---------- */
const BUILD_TABS=[['village','Village'],['defense','Defense'],['money','Money'],['industry','Industries']];
function buildTabOf(t){ if(t.startsWith('ind_')) return 'industry'; if(['wall','gate','tower','barracks'].includes(t)) return 'defense';
  if(['temple','mint','market','bank','tradepost','centralbank','commons','node','miner','cbdcledger','camera'].includes(t)) return 'money'; return 'village'; }
const _rpTabs=refreshPanel; refreshPanel=function(force){ _rpTabs(force); const acts=$('#panel .acts'); if(!acts||acts.querySelector('.tabs')) return; const bs=[...acts.querySelectorAll('[data-build]')]; if(bs.length<2) return;
  const has={}; bs.forEach(b=>has[buildTabOf(b.dataset.build)]=1); G.buildTab=has[G.buildTab]?G.buildTab:'village';
  bs.forEach(b=>b.hidden=buildTabOf(b.dataset.build)!==G.buildTab);
  const row=document.createElement('div'); row.className='tabs'; row.innerHTML=BUILD_TABS.filter(([k])=>has[k]).map(([k,l])=>`<button class="tab${k===G.buildTab?' on':''}" data-tab="${k}">${l} <span>${bs.filter(b=>buildTabOf(b.dataset.build)===k).length}</span></button>`).join('');
  acts.prepend(row); row.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>{ G.buildTab=t.dataset.tab; refreshPanel(true); }); };

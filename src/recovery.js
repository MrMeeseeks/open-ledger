/* ===================== RECOVERY: MIGRANTS REFILL EMPTY VILLAGES =====================
   After the Black Death, empty land and higher wages drew people from elsewhere; towns refilled.
   Here, a village that falls below 10 people attracts newcomers, and raiders skip a village with
   almost nothing left to take. */
const _econRec=econTick; econTick=function(){ _econRec(); if(!G||G.t<120) return; const vs=myVillagers(); const tc=G.ents.find(e=>e.type==='tc'); if(!tc) return;
  if(vs.length<10 && (G.t|0)%45===0 && (G.migrants||0)<80){
    const n=vs.length<4?3:2; const sx=1, sy=clamp(tc.ty+Math.floor(Math.random()*9)-4,6,MH-2); const arrivals=[];
    for(let i=0;i<n;i++){ const u=addUnit('villager',(sx+.5)*T,(sy+i*.6+.5)*T,'p'); persona(u); u.born=G.t-Math.random()*400; arrivals.push(u); goTo(u,nearRect(tc)); u.state='move'; }
    if(arrivals.length>=2){ arrivals[0].partner=arrivals[1].id; arrivals[1].partner=arrivals[0].id; }
    G.migrants=(G.migrants||0)+n; if(typeof logEvt==='function') logEvt(`${arrivals.map(a=>a.name).join(', ')} arrived from upriver, looking for land.`);
    setTimeout(()=>say(arrivals[0],pick([`We heard there was empty land here.`,`Our village is gone. Can we stay?`,`They say the pay is good here now.`]),4500),400);
    lessonOnce('migrants',`<b>Empty land draws people.</b> After the Black Death killed a third or more of Europe, land lay empty and workers were scarce. Wages rose, and people moved from village to village to fill the gaps. Migration has refilled emptied places throughout history.`); } };
const _spawnRaidRec=spawnRaid; spawnRaid=function(){ if(myVillagers().length<8){ G.raidTimer=60+Math.random()*40; return; } return _spawnRaidRec(); };

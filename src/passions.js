/* ===================== COMFORT · SLEEP · PASSIONS → NEW INDUSTRIES =====================
   Shows, without lecturing: when prices are stable and needs are met, people rest and have spare
   time; spare time turns into passions; passions that people pay for become industries. */

// ---------- comfort: one 0–1 number for "life is okay" ----------
function comfort(){ if(!G) return .5; let c=G.happy/100*.4 + Math.min(1,G.res.food/150)*.2;
  const money=G.age>=2 && !(G.age===6&&G.path==='venus');
  c += money ? Math.min(1,(G.loaves||10)/10)*.25 - Math.max(0,(G.chg10||0))*.03 : (G.age===6&&G.path==='venus' ? (G.needs||0)*.25 : .2);
  if(G.age===6&&G.path==='cbdc') c -= Math.max(0,60-(G.privacy||60))/200;
  if(money){ const h=G.priceHist||[]; const ago=h[Math.max(0,h.length-13)]||G.P; c -= clamp((G.P/ago-1)*1.5,0,.3); c += (G.trust-55)/300; }
  if(G.ents.some(e=>e.owner==='enemy'&&e.kind==='unit')) c -= .25;
  return clamp(c+.15,0,1); }

// ---------- passions ----------
const PASSIONS={
  bake:{l:'baking', ind:'ind_bake', name:'Bakery', col:'#e0a050', start:[`Trying a new bread recipe.`,`Smell that? New loaf.`], pro:`People keep asking to buy my bread. Maybe I should open a bakery.`,
    hist:`Bread baking was one of ancient Rome's first organised trades, with its own guild of bakers.`},
  music:{l:'music', ind:'ind_music', name:'Music Hall', col:'#b070d0', start:[`Just practising.`,`New song. Don't laugh.`], pro:`People stopped to listen. One paid me a coin. A coin!`,
    hist:`In 1672 John Banister began selling tickets to concerts in London, among the first public paid concerts.`},
  paint:{l:'painting', ind:'ind_paint', name:'Art Studio', col:'#e0524d', start:[`Painting the river today.`,`I'm trying to get the light right.`], pro:`Someone wants to buy my painting of the river. Maybe this is a job.`,
    hist:`In Renaissance Florence, merchant families paid painters, turning art into a trade with workshops and apprentices.`},
  tinker:{l:'tinkering', ind:'ind_tinker', name:'Tinker\'s Workshop', col:'#8a8fa3', start:[`What if the wheel had... spokes?`,`I'm fixing the cart. Then improving it.`], pro:`My little machines save everyone time. I could make them for others.`,
    hist:`The Wright brothers ran a bicycle shop. Their tinkering there led to the first powered flight in 1903.`},
  weave:{l:'weaving', ind:'ind_weave', name:'Weavers\' Hall', col:'#4aa0b0', start:[`New pattern. Don't tell anyone.`,`Weaving a scarf for the winter.`], pro:`Everyone wants my cloth. I can't weave fast enough alone.`,
    hist:`Weaving went from a home craft to Britain's first factory industry in the 1700s.`},
  story:{l:'storytelling', ind:'ind_story', name:'Print House', col:'#c9b24a', start:[`Gather round. Back in the barter days...`,`I'm writing down the old stories.`], pro:`People want copies of my stories. If only we could print them.`,
    hist:`Gutenberg's printing press (around 1450) turned copying stories by hand into a printing industry across Europe.`},
};
for(const [k,p] of Object.entries(PASSIONS)) BLD[p.ind]={name:p.name, age:1, w:2, h:2, hp:350, time:18, cost:{wood:120, metal:15}, icon:'house', industry:k,
  desc:`A new industry born from villagers who love ${p.l}.`};
function passionOf(u){ if(!u.passion) u.passion=pick(Object.keys(PASSIONS)); return u.passion; }
function unlockIndustry(k,who){ G.industries=G.industries||{}; if(G.industries[k]) return; G.industries[k]=true; const p=PASSIONS[k];
  if(!BUILD_ORDER.includes(p.ind)) BUILD_ORDER.push(p.ind);
  if(who) say(who,p.pro,6000);
  flashText(`New industry: ${p.name}`); toast(`A new industry is born: ${p.name}. You can build it now.`);
  lesson(`<b>How an industry is born.</b> It started as ${who?who.name+"'s":'a'} love of ${p.l}. People had food, a roof and spare time, so a passion turned into something others would pay for. ${p.hist}`);
  refreshPanel(true); }
// restore unlocked industries after loading a save
setInterval(()=>{ if(G&&G.industries) for(const k in G.industries) if(!BUILD_ORDER.includes(PASSIONS[k].ind)) BUILD_ORDER.push(PASSIONS[k].ind); },1000);

// ---------- unit behaviour: passion time and sleep ----------
function spotNear(u){ const b=houses().filter(h=>h.owner==='p').sort((a,c)=>dist(u,a)-dist(u,c))[0]||G.ents.find(e=>e.type==='tc'); return b; }
function startPassion(u){ const home=G.ents.find(e=>e.type==='tc'); const [tx,ty]=tileOf(u);
  const ok=goTo(u,{fn:(x,y)=>Math.abs(x-tx)+Math.abs(y-ty)>=1&&Math.abs(x-tx)<=3&&Math.abs(y-ty)<=3&&!occ[y*MW+x]}); if(!ok) return false;
  u.state='toPassion'; u.target=null; u.job=null; u.pt=0; say(u,pick(PASSIONS[passionOf(u)].start),3500); return true; }
const _updUnitP=updateUnit; updateUnit=function(u,dt){
  if(u.type==='villager'&&u.owner==='p'&&!u.leaving){
    if(u.state==='toPassion'||u.state==='toSleep'){ if(moveAlong(u,dt)) u.state= u.state==='toPassion'?'passion':'sleep'; return; }
    if(u.state==='sleep'){ return; }
    if(u.state==='passion'){ u.pt+=dt; u.anim+=dt*2; G.passionXP=G.passionXP||{}; const k=passionOf(u); G.passionXP[k]=(G.passionXP[k]||0)+dt; u.skill=(u.skill||0)+dt;
      if(G.passionXP[k]>=60 && !(G.industries||{})[k]) unlockIndustry(k,u);
      if(u.pt>=20){ u.state='idle'; u.idleT=0; G.happy=Math.min(100,G.happy+.6); } return; }
    // bored and comfortable: follow a passion instead of picking up a job (about 40% of the time)
    if((u.state==='idle'||u.stroll) && !G.sel.includes(u.id) && u.idleT>(u.patience||14)*.8 && !isNight() && comfort()>.62 && !u.passionRoll){ u.passionRoll=1; if(Math.random()<.45 && startPassion(u)) return; }
    if(u.state!=='idle'&&!u.stroll) u.passionRoll=0;
  }
  _updUnitP(u,dt); };
// a worker now and then takes a passion break when life is very comfortable
function passionBreak(){ if(isNight()||comfort()<.75) return; if(Math.random()>.5) return;
  const w=myVillagers().filter(v=>['gather','farm','toRes'].includes(v.state)&&!G.sel.includes(v.id)); const busy=myVillagers().filter(v=>v.state==='passion'||v.state==='toPassion').length;
  if(w.length>2 && busy<Math.max(1,Math.floor(myVillagers().length/5))){ const u=pick(w); u.prevJob={target:u.target}; startPassion(u); } }

// ---------- night: who gets to sleep depends on how life is going ----------
function sleepNight(){ const vs=myVillagers().filter(v=>!v.leaving&&!G.sel.includes(v.id)&&v.job!=='attack'); if(!vs.length) return;
  const c=comfort(), frac=clamp(c*1.1-.05,.15,.9); const n=Math.round(vs.length*frac); G.sleptFrac=n/vs.length;
  const order=vs.sort((a,b)=>((a.state==='idle'||a.stroll||a.state==='passion')?0:1)-((b.state==='idle'||b.stroll||b.state==='passion')?0:1)||Math.random()-.5);
  order.slice(0,n).forEach(u=>{ u.prevJob={target:u.target}; const h=spotNear(u); u.target=null; u.job=null; u.stroll=false; if(h&&goTo(u,nearRect(h))) u.state='toSleep'; else { u.path=[]; u.state='sleep'; } });
  const awake=order.slice(n); if(awake.length){ const u=pick(awake); const worried=(G.chg10||0)>1||(G.loaves||10)<9;
    const line= G.age===6&&G.path==='cbdc'&&G.privacy<45 ? `Can't sleep. What if they freeze my wallet next?`
      : worried ? pick([`Second shift again. Bread won't pay for itself.`,`Can't sleep. Thinking about prices.`,`Working nights now. Day pay isn't enough anymore.`])
      : pick([`Just finishing up. Then bed.`,`Night watch. Someone has to.`]);
    setTimeout(()=>say(u,line,4500),1500); } }
function wakeAll(){ const vs=myVillagers(); let slept=0;
  for(const u of vs){ if(u.state==='sleep'||u.state==='toSleep'){ slept++; u.state='idle'; u.idleT=0; u.path=[]; const t=u.prevJob&&u.prevJob.target?byId(u.prevJob.target):null; u.prevJob=null; if(t) _command([u],t,t.tx,t.ty); } }
  if(!vs.length) return; const f=slept/vs.length; G.happy=clamp(G.happy+(f-.5)*6,0,100);
  const u=speakerFor(); if(u) setTimeout(()=>say(u, f>.6?pick([`Slept well. Ready for the day.`,`Good sleep. Prices didn't move overnight, for once.`]) : pick([`Nobody slept much. Everyone's slow today.`,`Too many night shifts. My hands are shaking.`]),4000),1200); }
const _econTickP=econTick; econTick=function(){ _econTickP(); if(G.t%30<1) passionBreak(); const n=isNight(); if(n&&!G.nightOn){ G.nightOn=true; sleepNight(); } else if(!n&&G.nightOn){ G.nightOn=false; wakeAll(); }
  // industries produce, more with more villagers who share that passion
  if(G.t%10<1) for(const b of G.ents){ if(b.kind!=='bld'||b.owner!=='p'||b.built<1||!BLD[b.type].industry) continue; const k=BLD[b.type].industry;
    const e=Math.max(1,myVillagers().filter(v=>v.passion===k).length); const money=AGES[G.age].money&&!(G.age===6&&G.path==='venus');
    if(k==='bake') G.res.food+=6*e; if(k==='tinker'){ G.res.wood+=3*e; G.res.metal+=1*e; }
    if(k==='paint'||k==='weave'){ if(money){ const g=Math.round((k==='paint'?8:6)*e*G.P/100); G.res.money+=g; floatText((b.tx+1)*T,b.ty*T,`+${g}`); } else G.happy=Math.min(100,G.happy+.4); }
    if(k==='music'){ G.happy=Math.min(100,G.happy+.8); G.trust=Math.min(100,G.trust+.2); }
    if(k==='story'){ G.trust=Math.min(100,G.trust+.4); G.happy=Math.min(100,G.happy+.3); } } };
// villagers talk about their passion now and then (inside the same quiet budget)
const _thinkP=think; think=function(u){ if(Math.random()<.2){ const k=passionOf(u), p=PASSIONS[k], has=(G.industries||{})[k];
    const s= has ? pick([`I do ${p.l} for a living now. It started as a hobby.`,`The ${p.name} needs more hands. Hint, hint.`])
      : comfort()<.5 ? (G.age>=2&&G.age<6 ? `No time for ${p.l} with bread at ${(2*G.P/100).toFixed(2)}.` : `No time for ${p.l}. Maybe when things settle.`)
      : `If I had a free afternoon, I'd spend it on ${p.l}.`;
    return say(u,s,4500); } return _thinkP(u); };

// ---------- drawing ----------
const _drawUnitP=drawUnit; drawUnit=function(u){ const X=Math.round(u.x), Y=Math.round(u.y), fl=Math.floor(performance.now()/500)%2;
  if(u.state==='sleep'&&u.type==='villager'){ // lying down, little z's
    cx.fillStyle='rgba(0,0,0,.25)'; cx.fillRect(X-6,Y+3,12,2); cx.fillStyle='#6a4a8a'; cx.fillRect(X-5,Y-1,10,4); cx.fillStyle='#8a6aaa'; cx.fillRect(X-5,Y-1,10,1);
    cx.fillStyle=u.skin||'#c99a6a'; cx.fillRect(X+3,Y-3,4,3); cx.fillStyle=u.hair||'#5a3a22'; cx.fillRect(X+6,Y-3,1,3);
    cx.fillStyle='#dfe6ff'; const zy=Y-9-fl*2; cx.fillRect(X+6,zy,3,1); cx.fillRect(X+7,zy+1,1,1); cx.fillRect(X+6,zy+2,3,1); if(fl){ cx.fillRect(X+10,zy-4,2,1); cx.fillRect(X+10,zy-3,1,1); cx.fillRect(X+10,zy-2,2,1); } return; }
  _drawUnitP(u);
  if(u.state==='passion'){ const k=passionOf(u), d=u.face<0?-1:1, px=X+d*7; const p=PASSIONS[k];
    if(k==='paint'){ cx.fillStyle='#8a5a3a'; cx.fillRect(px-3,Y-2,1,6); cx.fillRect(px+3,Y-2,1,6); cx.fillRect(px,Y-1,1,5); cx.fillStyle='#f0e7cd'; cx.fillRect(px-3,Y-10,7,8); const fill=Math.min(6,Math.floor(u.pt/3)); const cols=['#6cc070','#4a7fd6','#f4c542','#e0524d','#4aa0b0','#d9668f']; for(let i=0;i<fill;i++){ cx.fillStyle=cols[i]; cx.fillRect(px-2+(i%3)*2,Y-9+Math.floor(i/3)*3,2,3); } }
    else if(k==='music'){ cx.fillStyle='#b5824a'; cx.fillRect(X+d*3,Y-4,4*d,3); cx.fillStyle=p.col; const ny=Y-14-((performance.now()/120|0)%6); cx.fillRect(X+d*6,ny,1,4); cx.fillRect(X+d*6,ny+3,2*d,1); cx.fillRect(X+d*6+d*2,ny,1,1); }
    else if(k==='bake'){ cx.fillStyle='#8a4a2a'; cx.fillRect(px-4,Y-4,8,7); cx.fillStyle=fl?'#f7931a':'#e0524d'; cx.fillRect(px-2,Y-1,4,3); cx.fillStyle='#e0a050'; cx.fillRect(px-2,Y-7,5,2); }
    else if(k==='tinker'){ cx.fillStyle='#8a8fa3'; const a=(performance.now()/200|0)%2; cx.fillRect(px-2,Y-5,5,5); cx.fillStyle='#1a1424'; cx.fillRect(px,Y-3,1,1); cx.fillStyle='#c4c9d6'; if(a){ cx.fillRect(px-3,Y-3,1,1); cx.fillRect(px+3,Y-3,1,1); } else { cx.fillRect(px,Y-6,1,1); cx.fillRect(px,Y,1,1); } }
    else if(k==='weave'){ cx.fillStyle='#8a5a3a'; cx.fillRect(px-4,Y-8,1,11); cx.fillRect(px+4,Y-8,1,11); cx.fillRect(px-4,Y-8,9,1); const rows=Math.min(8,Math.floor(u.pt/2)); for(let i=0;i<rows;i++){ cx.fillStyle=i%2?p.col:'#f0e7cd'; cx.fillRect(px-3,Y+2-i,7,1); } }
    else if(k==='story'){ cx.fillStyle='#f0e7cd'; cx.fillRect(X+d*3,Y-5,4*d,3); cx.fillStyle='#7a3a2a'; cx.fillRect(X+d*3,Y-5,1,3); cx.fillStyle='#dfe6ff'; const by=Y-15-fl; cx.fillRect(X-2,by,5,3); cx.fillRect(X-1,by+3,1,1); } } };
const _bldSpriteP=bldSprite; bldSprite=function(b){ const c=_bldSpriteP(b); const d=BLD[b.type]; if(d&&d.industry&&b.built>=1&&!c._sign){ c._sign=1; const x=c.getContext('2d'), p=PASSIONS[d.industry], W=c.width;
    x.fillStyle='#140e1c'; x.fillRect(W/2-7,16,14,8); x.fillStyle=p.col; x.fillRect(W/2-6,17,12,6); x.fillStyle='#f0e7cd'; x.fillRect(W/2-2,19,4,2); } return c; };

// ---------- villager card: passion ----------
const _refreshPanelP=refreshPanel; refreshPanel=function(force){ _refreshPanelP(force);
  if(G.sel.length!==1) return; const u=byId(G.sel[0]); if(!u||u.kind!=='unit'||u.type!=='villager'||u.owner!=='p') return;
  const pi=$('#panel .pi'); if(!pi||pi.querySelector('.pas')) return; const k=passionOf(u), p=PASSIONS[k];
  const prog=(G.industries||{})[k]?`· now an industry`:`· ${Math.min(100,Math.round((G.passionXP||{})[k]/60*100||0))}% to an industry`;
  const fam=pi.querySelector('.fam'); const el=fam||document.createElement('p'); el.classList.add('pas'); el.textContent=(fam?fam.textContent+' ':'')+`Loves ${p.l} ${prog}`+(u.state==='sleep'?' Sleeping.':u.state==='passion'?' Doing it right now.':''); pi.appendChild(el); };

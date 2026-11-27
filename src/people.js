/* ===================== PEOPLE · names, traits, memories, quiet voices =====================
   Villagers feel human by reacting to the economy the player creates. They never lecture or advise.
   Kept deliberately quiet: at most 2 bubbles on screen, long gaps between idle thoughts, a Voices toggle. */
const NAMES=`Ada Bram Cato Dara Eli Fen Gil Hana Ivo Juna Kesh Lio Mara Nilo Oda Pim Quin Rhea Sami Tova Ulla Vik Wren Yara Zev Ama Bo Cira Dov Esme Faro Gwen Hal Iris Jory Kaia Lev Mina Nox Orla Pell Rina Sol Tam Ugo Vera Wim Xan Yuri Zia`.split(' ');
const TRAITS={
  saver:{l:'Saver'}, spender:{l:'Spender'}, worrier:{l:'Worrier'}, grump:{l:'Grump'},
  joker:{l:'Joker'}, dreamer:{l:'Dreamer'}, curious:{l:'Curious'}, elder:{l:'Old-timer'} };
const SKINS=['#c99a6a','#e0b58a','#a8744a','#8a5a3a','#f0c8a0','#6a4430'], HAIRS=['#2a1a10','#5a3a22','#c48a3a','#d8d0c0','#1a1424','#8a2a1a','#e0c060'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
// lines: topic -> {all:[...], trait:[...]} ; {then} {now} {loaves} {friend} are filled in
const LINES={
  pricesUp:{all:[`Bread went up again.`,`The baker says it's not his fault.`,`My coins buy less than last week.`],
    saver:[`I saved all year. It's worth less now.`], spender:[`Better buy now, before it goes up more.`], worrier:[`If prices keep climbing, how do we eat?`],
    grump:[`Same bread. More coins. Who's winning here?`], joker:[`Soon I'll need a wheelbarrow of coins for one loaf.`], dreamer:[`Someday a coin will just stay a coin.`]},
  memory:{all:[`When I was young, bread cost {then}. Now it's {now}.`,`Bread was {then} when I got here. {now} now.`], elder:[`I remember bread at {then}. Nobody believes me.`]},
  wage:{all:[`A day's work used to buy 10 loaves. Now {loaves}.`,`My pay went up. Somehow I'm poorer.`], worrier:[`Pay is late to catch up. Prices never are.`]},
  pricesDown:{all:[`Bread got cheaper. Strange feeling.`], saver:[`My savings stretch further today.`], spender:[`Prices falling? I'll wait a bit to buy.`]},
  coinLight:{all:[`Does this coin feel lighter to you?`,`That coin doesn't ring like it used to.`], grump:[`Someone's thinning our coins.`], curious:[`Copper inside the silver? Interesting.`], saver:[`My old coins are worth more melted down.`]},
  coinHeavy:{all:[`Heavy coins again. Feels honest.`], grump:[`About time.`]},
  rateHigh:{all:[`The loan for my workshop got expensive.`,`No one's buying houses at these rates.`], saver:[`Finally, my savings earn something.`]},
  rateLow:{all:[`Everyone is borrowing to buy houses.`,`Loans are almost free. That can't last.`], spender:[`Cheap loans! Why not?`], elder:[`Easy money. I've seen how this ends.`]},
  rateNeg:{all:[`My savings shrank overnight.`], saver:[`They charge me for saving now?`]},
  index:{all:[`A fund bought the house next to mine.`,`My rent goes to someone I've never met.`], grump:[`We build the houses. They own them.`]},
  agent:{all:[`Who's the man in the grey suit?`], worrier:[`He's asking how much my house is worth.`]},
  danger:{all:[`Raiders! Get inside!`,`Did you hear horses?`]},
  hungry:{all:[`My stomach is louder than the market.`,`Is there any food left?`]},
  night:{all:[`Long day.`,`Quiet tonight.`], dreamer:[`The stars don't cost anything.`], elder:[`My knees know when it's late.`]},
  bored:{all:[`Nothing to do... I'll just stand here.`,`Anyone need a hand?`], joker:[`I'm very good at standing.`]},
  content:{all:[`Good day for work.`,`Smells like fresh bread.`], joker:[`I told the goat a joke. It didn't laugh.`], curious:[`I wonder what's past the river.`], dreamer:[`One day I'll build something that lasts.`]},
  ledger:{all:[`I can check the ledger myself. No one sneaks coins in.`,`The ice is growing back. Slowly.`], grump:[`Running a node is boring. That's the point.`], worrier:[`If I lose my keys, it's gone. No bank to call.`]},
  venus:{all:[`No prices today. Just: is there enough?`,`I took what I needed. No one checked.`], worrier:[`Who decides what I need?`], curious:[`The planner knows a lot about me.`]},
  cbdc:{all:[`The camera blinked when I bought bread.`,`My money said "not allowed" today.`], grump:[`I miss cash. It never asked questions.`], saver:[`Savings that expire? Then why save?`]},
  watched:{all:[`Sometimes I feel someone turning a dial above us.`,`The prices changed again, all at once. Who does that?`], curious:[`Are you the one moving the prices?`]},
  away:{all:[`...are you still there?`]},
};
const SELECT={all:[`Yes?`,`Hm?`,`Ready.`], saver:[`Make it quick. Time is money.`], spender:[`Shopping?`], worrier:[`Is something wrong?`], grump:[`What now?`], joker:[`At your service, oh cloud.`], dreamer:[`Oh! Hello.`], curious:[`Where are we going?`], elder:[`Patience, I'm coming.`]};
const ACK={all:[`On it.`,`Okay.`,`Going.`], grump:[`Fine.`], joker:[`Off I trot.`], worrier:[`Is it safe there?`]};
function lineFor(u,topic,vars={}){ const L=LINES[topic]; if(!L) return ''; const pool=(L[u.trait]&&Math.random()<.6)?L[u.trait]:L.all; let s=pick(pool);
  for(const k in vars) s=s.split('{'+k+'}').join(vars[k]); return s; }
function persona(u){ if(u.name) return u; const used=new Set(G?G.ents.filter(e=>e.kind==='unit'&&e.name).map(e=>e.name):[]); const free=NAMES.filter(n=>!used.has(n)); u.name=free.length?pick(free):pick(NAMES)+' '+(2+Math.floor(Math.random()*8)); u.trait=pick(Object.keys(TRAITS)); u.skin=pick(SKINS); u.hair=pick(HAIRS);
  u.bornBread=(G&&G.age>=2&&G.P)?2*G.P/100:2; u.idleT=0; return u; }
const speech=new Map(); let lastAmbient=0, lastInput=performance.now();
['pointerdown','keydown'].forEach(t=>document.addEventListener(t,()=>{ lastInput=performance.now(); }));
function voicesOn(){ return !G || G.voices!==false; }
function say(u,text,ms=4200){ if(!text||!voicesOn()) return false; const now=performance.now();
  for(const [id,s] of speech) if(s.until<now) speech.delete(id);
  if(speech.size>=2 && !speech.has(u.id)) return false; speech.set(u.id,{text,until:now+ms}); return true; }
const myVillagers=()=>G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&e.type==='villager');
function onScreen(u){ return u.x>G.cam.x+10&&u.x<G.cam.x+VW-10&&u.y>G.cam.y+20&&u.y<G.cam.y+VH-6; }
function isNight(){ return Math.sin(G.t/120*Math.PI*2-1.2)>.6; }
function breadNow(){ return 2*G.P/100; }
// What a villager is likely to be thinking about right now (most pressing first)
function topicFor(u){ const a=G.age, path=a===6?G.path:null;
  if(G.ents.some(e=>e.owner==='enemy'&&e.kind==='unit')) return 'danger';
  if(G.res.food<=0) return 'hungry';
  if(a>=2 && path!=='venus'){
    if((G.chg10||0)>2) return 'pricesUp';
    if(breadNow()>u.bornBread*1.3 && Math.random()<.5) return 'memory';
    if((G.loaves||10)<9) return 'wage';
    if((G.chg10||0)<-1.5) return 'pricesDown';
    if((a===5||path==='cbdc') && G.rate<0) return 'rateNeg';
    if((a===5||path==='cbdc') && G.rate>=9 && Math.random()<.5) return 'rateHigh';
    if((a===5||path==='cbdc') && G.rate<=1 && Math.random()<.5) return 'rateLow'; }
  if(G.ents.some(e=>e.type==='agent')) return 'agent';
  if(a>=5 && indexHouseShare()>.15 && Math.random()<.5) return 'index';
  if(path && Math.random()<.6) return path;
  if(G.dialTouches>=3 && Math.random()<.12) return 'watched';
  if(isNight()) return 'night';
  if(u.state==='idle' && u.idleT>20) return 'bored';
  return 'content'; }
function think(u){ const vars={then:u.bornBread.toFixed(2), now:breadNow().toFixed(2), loaves:(G.loaves||10).toFixed(1)}; return say(u,lineFor(u,topicFor(u),vars)); }
function speakerFor(pred){ const vs=myVillagers().filter(onScreen).filter(pred||(()=>true)); return vs.length?pick(vs):null; }

// ---- hooks into the engine (wrapping, so the core game code stays as it was) ----
const _addUnit=addUnit; addUnit=function(type,x,y,owner){ const u=_addUnit(type,x,y,owner); if(type==='villager'&&(owner||'p')==='p'){ persona(u); if(G&&G.t>5) setTimeout(()=>say(u,pick([`Hello! What is this place?`,`I'm here. What needs doing?`,`New in town.`])),300); } return u; };
const _updateUnit=updateUnit; updateUnit=function(u,dt){ _updateUnit(u,dt);
  if(u.type!=='villager'||u.owner!=='p') { if(u.type==='villager'&&u.leaving&&!u.bye){ u.bye=1; say(persona(u),pick([`Goodbye. I'm starting over somewhere else.`,`I'll take my chances out there.`]),3500); } return; }
  persona(u);
  if(u.state==='idle'&&!u.path.length){ u.idleT+=dt;
    if(u.idleT>9 && Math.random()<dt*.08){ const [tx,ty]=tileOf(u); const nx=clamp(tx+Math.round((Math.random()-.5)*5),1,MW-2), ny=clamp(ty+Math.round((Math.random()-.5)*4),1,MH-2);
      if(passable(nx,ny)){ goTo(u,{fn:(x,y)=>x===nx&&y===ny}); u.state='move'; u.stroll=true; } } }
  else if(!u.stroll) u.idleT=0;
  if(u.stroll && u.state!=='move') u.stroll=false; };
const _killUnit=killUnit; killUnit=function(e){ if(e.kind==='unit'&&e.type==='villager'&&e.owner==='p'&&!e.leaving&&e.hp<=0&&e.name){ toast(`${e.name} the ${TRAITS[e.trait].l.toLowerCase()} has died.`); const f=speakerFor(v=>v!==e); if(f) say(f,pick([`Not ${e.name}...`,`${e.name} was my friend.`])); } _killUnit(e); };
const _command=command; command=function(units,target,tx,ty){ _command(units,target,tx,ty); const u=units.find(x=>x.type==='villager'); if(u&&Math.random()<.3){ persona(u); const L=(ACK[u.trait]&&Math.random()<.5)?ACK[u.trait]:ACK.all; say(u,pick(L),1600); } };

// ---- watcher: reacts to what the player does with money, plus slow ambient thoughts ----
let watch={purity:null,rate:null,age:null,sel:'',raid:false}, pendingReact=null;
function peopleTick(){ if(!G||paused||!$('#modal').hidden) return; const now=performance.now();
  if(watch.purity!==null && G.purity!==watch.purity){ const down=G.purity<watch.purity; G.dialTouches=(G.dialTouches||0)+1; clearTimeout(pendingReact); pendingReact=setTimeout(()=>{ const u=speakerFor(); if(u) say(u,lineFor(u,down?'coinLight':'coinHeavy')); },1800); }
  if(watch.rate!==null && G.rate!==watch.rate){ G.dialTouches=(G.dialTouches||0)+1; clearTimeout(pendingReact); const r=G.rate; pendingReact=setTimeout(()=>{ const u=speakerFor(); if(u) say(u,lineFor(u,r<0?'rateNeg':r>=8?'rateHigh':r<=1?'rateLow':'content')); },2200); }
  watch.purity=G.purity; watch.rate=G.rate;
  const raid=G.ents.some(e=>e.owner==='enemy'&&e.kind==='unit'); if(raid&&!watch.raid){ const u=speakerFor(); if(u) say(u,lineFor(u,'danger')); } watch.raid=raid;
  const sel=G.sel.join(','); if(sel!==watch.sel){ watch.sel=sel; if(G.sel.length===1){ const u=byId(G.sel[0]); if(u&&u.kind==='unit'&&u.type==='villager'&&u.owner==='p'){ persona(u); u.pokes=(u.pokes||0)+1; const L=u.pokes>5?[`Please stop poking me.`]:(SELECT[u.trait]&&Math.random()<.6?SELECT[u.trait]:SELECT.all); say(u,pick(L),1800); } } }
  if(G.age!==watch.age){ if(watch.age!==null){ const u=speakerFor(); if(u) setTimeout(()=>say(u,pick([`Everything feels different now.`,`New times. Same bread, I hope.`])),2500); } watch.age=G.age; }
  // ambient: one thought every ~35–55 real seconds, only from someone you can see
  if(now-lastAmbient>35000+Math.random()*20000){ lastAmbient=now; const away=now-lastInput>90000; const u=speakerFor(); if(u){ if(away) say(u,lineFor(u,'away')); else think(u); } }
}

// ---- drawing: little differences in look, and speech bubbles as crisp HTML over the map ----
const bubbleLayer=document.createElement('div'); bubbleLayer.id='bubbles'; cv.parentElement.appendChild(bubbleLayer);
function drawBubbles(){ const now=performance.now(); let h='';
  if(G && voicesOn()){ const s=cv.clientWidth/VW, ox=cv.offsetLeft, oy=cv.offsetTop;
    for(const [id,b] of speech){ if(b.until<now){ speech.delete(id); continue; } const u=byId(id); if(!u){ speech.delete(id); continue; }
      const X=(u.x-G.cam.x)*s+ox, Y=(u.y-13-G.cam.y)*s+oy; if(X<0||Y<0||X>cv.clientWidth+ox||Y>cv.clientHeight+oy) continue;
      const fade=b.until-now<400?' style="opacity:.4;left:'+X.toFixed(0)+'px;top:'+Y.toFixed(0)+'px"':' style="left:'+X.toFixed(0)+'px;top:'+Y.toFixed(0)+'px"';
      h+=`<div class="bub"${fade}><b>${u.name}</b>${b.text}</div>`; } }
  if(bubbleLayer._h!==h){ bubbleLayer.innerHTML=h; bubbleLayer._h=h; }
  const bs=[...bubbleLayer.children]; if(bs.length>1){ bs.sort((a,b)=>parseFloat(b.style.top)-parseFloat(a.style.top)); for(let i=1;i<bs.length;i++){ const r1=bs[i].getBoundingClientRect(); for(let j=0;j<i;j++){ const r0=bs[j].getBoundingClientRect(); if(r1.left<r0.right&&r1.right>r0.left&&r1.bottom>r0.top&&r1.top<r0.bottom){ bs[i].style.top=(parseFloat(bs[i].style.top)-(r1.bottom-r0.top)-4)+'px'; } } } } }
const _render=render; render=function(){ _render(); drawBubbles(); };

// ---- the selected villager's card ----
const _refreshPanel=refreshPanel; refreshPanel=function(force){ _refreshPanel(force);
  if(G.sel.length!==1) return; const u=byId(G.sel[0]); if(!u||u.kind!=='unit'||u.type!=='villager'||u.owner!=='p') return; persona(u);
  const pi=$('#panel .pi'); if(!pi||pi.dataset.who==u.id+':'+G.age) return; pi.dataset.who=u.id+':'+G.age;
  const t=TRAITS[u.trait].l, mood=G.happy>65?'Content.':G.happy>40?'Getting by.':'Worried.';
  const mem = G.age>=2 && G.path!=='venus' ? ` Arrived when bread cost ${u.bornBread.toFixed(2)}.` : '';
  pi.innerHTML=`<b style="display:flex;justify-content:space-between;align-items:center;gap:6px">${u.name} · ${t}<button class="btn" id="talk" style="padding:2px 6px">Listen</button></b><p>${mood}${mem}</p>`;
  pi.querySelector('#talk').onclick=()=>{ speech.delete(u.id); if(!think(u)) say(u,lineFor(u,'content')); };
};

// ---- Voices toggle ----
(()=>{ const b=document.createElement('button'); b.className='btn'; b.id='voices'; const lab=()=>b.textContent=voicesOn()?'Voices ✓':'Voices ✗'; lab();
  b.onclick=()=>{ if(!G) return; G.voices=!voicesOn(); if(!G.voices){ speech.clear(); } lab(); }; $('#speed').parentElement.appendChild(b); setInterval(lab,1000); })();
setInterval(peopleTick,300);

/* ---------- free (idle) villagers: button, key, and a small marker ---------- */
const isFree=u=>u.kind==='unit'&&u.type==='villager'&&u.owner==='p'&&!u.leaving&&u.job!=='attack'&&(u.state==='idle'||u.stroll);
const freeVillagers=()=>G?G.ents.filter(isFree):[];
let freeIdx=0;
function selectFree(all){ const fv=freeVillagers(); if(!fv.length){ toast(`Everyone is busy.`); return; }
  if(all){ G.sel=fv.map(u=>u.id); const c=fv[0]; centerOn(c.x,c.y); }
  else { freeIdx=(freeIdx+1)%fv.length; const u=fv[freeIdx]; G.sel=[u.id]; centerOn(u.x,u.y); }
  refreshPanel(true); }
const freeBtn=document.createElement('button'); freeBtn.id='freeBtn'; freeBtn.className='btn';
freeBtn.title=`Build something. Picks free villagers as builders and opens the building list. Key: B`; freeBtn.textContent=`Build`;
cv.parentElement.appendChild(freeBtn);
freeBtn.addEventListener('click',()=>openBuild());
// Build: keep the villagers you picked, or pick free ones (or the nearest to the town centre), then show their building list
function openBuild(){ if(!G||G.over) return; let vs=selUnits().filter(u=>u.type==='villager'&&u.state!=='riot');
  if(!vs.length){ vs=freeVillagers().filter(u=>u.state!=='riot').slice(0,3); }
  if(!vs.length){ const tc=G.ents.find(e=>e.type==='tc'&&e.owner==='p'); vs=myVillagers().filter(u=>u.state!=='riot'&&!u.outlaw&&u.state!=='jail').sort((a,b)=>tc?distTo(a,tc)-distTo(b,tc):0).slice(0,2); }
  if(!vs.length){ toast(`Nobody is free to build right now.`); return; }
  G.place=null; G.sel=vs.map(u=>u.id); refreshPanel(true); const a=$('#panel .acts'); if(a){ a.classList.remove('flash'); void a.offsetWidth; a.classList.add('flash'); a.scrollIntoView({block:'nearest'}); }
  toast(vs.length>1?`${vs.length} builders ready. Pick a building below.`:`A builder is ready. Pick a building below.`); }
document.addEventListener('keydown',e=>{ if(!G||!$('#modal').hidden) return; if(e.key==='.') selectFree(false); if(e.key===',') selectFree(true); if((e.key==='b'||e.key==='B')&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||'')) openBuild(); });
setInterval(()=>{ if(!G) return; freeBtn.classList.toggle('has',G.age>=1&&!G.place); },300);
const _render2=render; render=function(){ _render2(); if(!G) return; const blink=Math.floor(performance.now()/600)%2;
  for(const u of G.ents){ if(!isFree(u)) continue; const X=Math.round(u.x-G.cam.x), Y=Math.round(u.y-G.cam.y)-15-blink;
    if(X<0||Y<0||X>VW||Y>VH) continue; cx.fillStyle='#140e1c'; cx.fillRect(X-2,Y-1,5,5); cx.fillStyle='#f4c542'; cx.fillRect(X-1,Y,3,1); cx.fillRect(X,Y+1,1,1); cx.fillRect(X-1,Y+2,3,1); } };

/* ---------- bored villagers find their own work ---------- */
const SELFJOB={build:[`I'm bored. I'll help build that.`,`Nobody asked, but I'll lend a hand.`], farm:[`That farm needs a farmer. I'll go.`,`I'll work the fields.`],
  food:[`I'm bored. I'll pick some berries.`,`Someone has to find food.`], wood:[`I'm bored. I'll go chop some wood.`,`Standing around? Not me. To the trees.`], metal:[`I'll go dig some metal.`,`Bored. Off to the rocks.`], junk:[`I'll clear some junk.`]};
// what the next age still needs pulls free villagers toward that resource
function goalPull(k){ if(typeof ageReserve!=='function') return 0; let r; try{ r=ageReserve(); }catch(e){ return 0; } const kk=k==='farm'?'food':k; const need=r[kk]||0; if(!need) return 0; const have=G.res[kk]||0; return have>=need?0:1.6*Math.min(1,(need-have)/need); }
function findWork(u){
  const near=(e)=>Math.hypot((e.tx+e.w/2)*T-u.x,(e.ty+e.h/2)*T-u.y);
  const site=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built<1&&G.ents.filter(w=>w.kind==='unit'&&w.target===e.id&&(w.state==='build'||w.state==='toBuild')).length<2).sort((a,b)=>near(a)-near(b))[0];
  if(site && near(site)<24*T) return ['build',site];
  // count who already does what, then join the least crowded job (stock levels only break near-ties)
  const jobOf=v=>{ if(v===u||v.kind!=='unit'||v.type!=='villager'||v.owner!=='p') return null; if(['toFarm','farm','farmReturn'].includes(v.state)) return 'farm';
    if(['toRes','gather','return'].includes(v.state)){ const t=byId(v.target); return (t&&t.k)||(v.carry&&v.carry.k)||v.lastK||null; } return null; };
  const crew={farm:0,food:0,wood:0,metal:0,junk:0}; for(const v of G.ents){ const j=jobOf(v); if(j&&crew[j]!=null) crew[j]++; }
  const opts=[];
  const freeFarms=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1&&BLD[e.type].farm&&!['canal','levee'].includes(e.type)&&!G.ents.some(w=>w.kind==='unit'&&w.target===e.id&&['farm','toFarm','farmReturn'].includes(w.state)));
  if(freeFarms.length) opts.push(['farm',freeFarms.sort((a,b)=>near(a)-near(b))[0]]);
  for(const k of ['food','wood','metal','junk']){ if(k==='junk'&&!count('recycler')) continue;
    const r=G.ents.filter(e=>e.kind==='res'&&e.k===k).sort((a,b)=>near(a)-near(b))[0]; if(r&&near(r)<22*T) opts.push([k,r]); }
  if(!opts.length) return null;
  const stock=k=>k==='farm'?G.res.food:k==='metal'?G.res.metal*2:G.res[k]||0; const maxS=Math.max(1,...opts.map(o=>stock(o[0])));
  const hungry=G.res.food<myVillagers().length*6; const score=o=>(hungry&&o[0]!=='farm'&&o[0]!=='food'?4:0)+(o[0]==='farm'||o[0]==='food'?(crew.farm+crew.food)*.5+crew[o[0]]*.5:crew[o[0]]) + stock(o[0])/maxS*.6 + Math.random()*.3 - goalPull(o[0]);
  return opts.sort((a,b)=>score(a)-score(b))[0];
 }
const _updateUnitW=updateUnit; updateUnit=function(u,dt){ _updateUnitW(u,dt);
  if(u.type!=='villager'||u.owner!=='p'||u.leaving||u.job==='attack') return;
  if(!(u.state==='idle'||u.stroll)) return;
  if(u.patience==null) u.patience=5+Math.random()*5;
  if(u.idleT<u.patience || G.sel.includes(u.id)) return;
  if(G.ents.some(e=>e.owner==='enemy'&&e.kind==='unit'&&Math.hypot(e.x-u.x,e.y-u.y)<T*8)) return; // not with raiders next door
  const w=findWork(u); u.idleT=0; u.patience=5+Math.random()*5; if(!w) return;
  const [kind,target]=w; u.stroll=false; _command([u],target,target.tx,target.ty);
  say(u,pick(SELFJOB[kind]),3200); };

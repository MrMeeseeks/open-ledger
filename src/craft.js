/* ===================== CRAFT · upgrades, repairs, skills, life stories, campaigns =====================
   1) Every building can be upgraded to level 3 and repaired. Villagers walk over and do the work;
      skilled builders work faster. Upgrades make buildings sturdier and, for homes, farms,
      gardens and export works, more productive.
   2) Villagers build skills by doing a job (farming, foraging, fishing, woodcutting, mining,
      harvesting the land's special good, building). Skill makes them faster, up to +60% for a
      Master. Their life is recorded: what they're good at, what they love, how they spent their time.
   3) Campaigns: the governor pays to rally part of the village onto one resource for a few minutes.
      Campaign workers are paid, so they work 20% faster. Reserves can be set right there. */

/* ---------- 1. upgrades and repairs ---------- */
const NO_UP=new Set(['wall','gate','levee','canal','tipi','stonecircle']);
const UP_BONUS={house:`+50% room for people`,earthship:`+50% room for people`,habitat:`+50% room for people`,farm:`+30% harvest`,plantation:`+30% harvest`,garden:`+30% harvest`,regen:`+30% harvest`,export:`sells one more batch at a time`};
function upCost(b){ const base=costOf(b.type); const lv=b.lvl||1; const c={}; let any=false;
  for(const [k,v] of Object.entries(base)) if(k!=='money'&&v>0){ c[k]=Math.round(v*.7*lv); any=true; }
  if(!any){ c.wood=120*lv; if(G.age>=2) c.metal=25*lv; } if(G.age>=2) c.metal=Math.max(c.metal||0,15*lv); return c; }
function repairCost(b){ const miss=1-b.hp/b.maxhp; const w=(costOf(b.type).wood||60); return {wood:Math.max(5,Math.round(w*.5*miss))}; }
function startWork(b,kind){ const lv=b.lvl||1; const miss=1-b.hp/b.maxhp; b.work={kind,need:kind==='upgrade'?12+8*lv:3+12*miss,done:0};
  const vs=freeV().sort((a,c)=>skillLv(c,'build')-skillLv(a,'build')||Math.hypot(a.x-b.tx*T,a.y-b.ty*T)-Math.hypot(c.x-b.tx*T,c.y-b.ty*T)).slice(0,3);
  for(const u of vs){ u.state='craft'; u.craftB=b.id; u.cAt=false; u.target=null; u.job=null; goTo(u,nearRect(b)); }
  if(vs[0]) say(vs[0],kind==='upgrade'?pick([`Let's make it better.`,`Bigger beams, stronger walls.`]):pick([`Patch it up, good as new.`,`Hand me the hammer.`]),3000);
  if(!vs.length) toast(`No free villagers right now. The work will start when someone is free.`); }
ACTIONS.upgrade={ label:()=>{ const b=G.ents.find(e=>e.id===G.sel[0]); return `Upgrade to level ${((b&&b.lvl)||1)+1}`; },
  sub:()=>{ const b=G.ents.find(e=>e.id===G.sel[0]); if(!b) return ``; return `${costTxt(upCost(b))}. Sturdier${UP_BONUS[b.type]?`, ${UP_BONUS[b.type]}`:''}.`; },
  need:()=>{ const b=G.ents.find(e=>e.id===G.sel[0]); return !!b&&b.kind==='bld'&&!NO_UP.has(b.type)&&(b.lvl||1)<3&&!b.work; },
  run(b){ if(!pay(upCost(b))) return; startWork(b,'upgrade'); } };
ACTIONS.repair={ label:`Repair`, sub:()=>{ const b=G.ents.find(e=>e.id===G.sel[0]); return b?`${costTxt(repairCost(b))}. Health ${Math.round(b.hp)} of ${Math.round(b.maxhp)}.`:``; },
  need:()=>{ const b=G.ents.find(e=>e.id===G.sel[0]); return !!b&&b.kind==='bld'&&b.hp<b.maxhp-1&&!b.work; },
  run(b){ if(!pay(repairCost(b))) return; startWork(b,'repair'); } };
for(const t in BLD){ const d=BLD[t]; if(UNIT[t]) continue; d.actions=[...(d.actions||[]).filter(a=>a!=='upgrade'&&a!=='repair'),'repair','upgrade']; }
function workTick(){ for(const b of G.ents){ if(b.kind!=='bld'||!b.work) continue; const ws=myVillagers().filter(u=>u.state==='craft'&&u.craftB===b.id);
    if(!ws.length&&!b.work.waitT){ b.work.waitT=G.t; } if(!ws.length&&G.t-(b.work.waitT||G.t)>8){ const u=freeV()[0]; if(u){ u.state='craft'; u.craftB=b.id; u.cAt=false; goTo(u,nearRect(b)); b.work.waitT=0; } }
    if(!byId(b.id)){ continue; } if(b.work.done>=b.work.need) finishWork(b); } }
function finishWork(b){ const w=b.work; b.work=null; for(const u of myVillagers()) if(u.state==='craft'&&u.craftB===b.id){ u.state='idle'; u.idleT=0; u.path=[]; u.craftB=null; }
  if(w.kind==='upgrade'){ b.lvl=(b.lvl||1)+1; b.maxhp=Math.round(b.maxhp*1.35); b.hp=b.maxhp; trainUpgrade(b); toast(`The ${BLD[b.type].name} is now level ${b.lvl}.`); if(typeof logEvt==='function') logEvt(`Villagers upgraded the ${BLD[b.type].name} to level ${b.lvl}.`);
    lessonOnce('capital',`<b>Investing in capital.</b> Spending wood and metal on a better farm or workshop means less to use today, but more every day after. That is what economists call investment: giving up something now to produce more later.`); }
  else { b.hp=b.maxhp; toast(`The ${BLD[b.type].name} is repaired.`); lessonOnce('maint',`<b>Maintenance.</b> Everything wears out. Roads, bridges and pipes need regular repair, and fixing things early is far cheaper than rebuilding. Many cities struggle because repairs are easy to put off.`); } }
const _fyC2=farmYield; farmYield=function(f){ return _fyC2(f)*(1+((f.lvl||1)-1)*.3); };
// level badge and work dust
const _renderCr=render; render=function(){ _renderCr(); if(!G) return; const cam=G.cam;
  for(const b of G.ents){ if(b.kind!=='bld') continue; const X=b.tx*T-(cam.x|0), Y=b.ty*T-(cam.y|0); if(X<-40||Y<-40||X>VW+10||Y>VH+10) continue;
    if((b.lvl||1)>1){ for(let i=0;i<b.lvl-1;i++){ cx.fillStyle='#1a1424'; cx.fillRect(X+2+i*6,Y-13,5,5); cx.fillStyle='#f4c542'; cx.fillRect(X+3+i*6,Y-12,3,3); } }
    if(b.work){ const p=b.work.done/b.work.need; cx.fillStyle='#1a1424'; cx.fillRect(X+2,Y-6,b.w*T-4,4); cx.fillStyle=b.work.kind==='upgrade'?'#f4c542':'#6cc070'; cx.fillRect(X+3,Y-5,Math.round((b.w*T-6)*p),2); } } };

/* ---------- 2. skills and life stories ---------- */
const SKN={farm:`Farming`,forage:`Foraging`,fish:`Fishing`,wood:`Woodcutting`,mining:`Mining`,special:`Harvesting`,build:`Building`};
const SKL=[`Novice`,`Apprentice`,`Skilled`,`Expert`,`Master`], SKX=[0,60,180,420,900];
const skillLv=(u,k)=>{ const x=(u.sk||{})[k]||0; let l=0; for(let i=1;i<SKX.length;i++) if(x>=SKX[i]) l=i; return l; };
const LIFE={work:`working`,rest:`idling and strolling`,sleep:`sleeping`,hobby:`on hobbies`,family:`with family`,journey:`on journeys`,unrest:`protesting or in trouble`,other:`other things`};
function workKind(u){ const t=byId(u.target);
  if(u.state==='gather'&&t){ return t.fish?'fish':t.k==='food'?'forage':t.k==='wood'?'wood':t.k==='metal'?'mining':t.k==='special'?'special':null; }
  if(u.state==='farm') return 'farm'; if(u.state==='build'||u.state==='craft') return 'build'; return null; }
function lifeKind(u){ const s=u.state; if(workKind(u)||['toRes','return','toFarm','farmReturn','toBuild','roadwork','bridge','toPlant','plant'].includes(s)) return 'work';
  if(s==='sleep'||s==='toSleep') return 'sleep'; if(s==='passion') return 'hobby'; if(s==='trek') return 'journey'; if(['crowd','strike','jail','outlaw','steal','murder','silly'].includes(s)) return 'unrest'; if(s==='idle'||u.stroll) return 'rest'; return 'other'; }
const _updC=updateUnit; updateUnit=function(u,dt){
  if(u.kind==='unit'&&u.owner==='p'&&u.type==='villager'){
    const L=u.life||(u.life={}); const lk=lifeKind(u); L[lk]=(L[lk]||0)+dt;
    if(u.state==='craft'){ const b=byId(u.craftB); if(!b||!b.work){ u.state='idle'; u.idleT=0; return; } u.anim+=dt*(u.cAt?5:1);
      if(!u.cAt){ if(moveAlong(u,dt)||!u.path.length) u.cAt=true; return; } u.sk=u.sk||{}; u.sk.build=(u.sk.build||0)+dt; b.work.done+=dt*(1+skillLv(u,'build')*.15); return; }
    const k=workKind(u); if(k){ u.sk=u.sk||{}; const before=skillLv(u,k); u.sk[k]=(u.sk[k]||0)+dt; const after=skillLv(u,k);
      if(after>before&&after>=3){ toast(`${u.name} is now ${after===4?'a Master':'an Expert'} at ${SKN[k].toLowerCase()}.`); if(typeof logEvt==='function') logEvt(`${u.name} became ${after===4?'a master':'an expert'} at ${SKN[k].toLowerCase()}.`);
        lessonOnce('division',`<b>Specialisation.</b> In 1776 Adam Smith described a pin workshop: ten workers who each did one step made about 48,000 pins a day; alone, each might make twenty. People who practise one job get much faster, which is why villages, and economies, divide up the work.`); }
      let m=1+after*.15; if(G.camp&&u.camp&&G.camp.k===campKindOf(k)) m*=1.2; return _updC(u,dt*m); } }
  return _updC(u,dt); };
function bestSkill(u){ const s=u.sk||{}; let best=null,bx=0; for(const k in s) if(s[k]>bx){ bx=s[k]; best=k; } return best; }
// skilled villagers prefer their trade when they choose for themselves
const _findWorkC=findWork; findWork=function(u){ if((G.idlePref||'auto')==='auto'&&!G.camp){ const b=bestSkill(u); if(b&&skillLv(u,b)>=2&&Math.random()<.5){ const j=jobFor(u,b); if(j) return j; } }
  if(G.camp){ const j=jobFor(u,G.camp.k); if(j) return j; } return _findWorkC(u); };
function jobFor(u,k){ const near=e=>Math.hypot((e.tx+(e.w||1)/2)*T-u.x,(e.ty+(e.h||1)/2)*T-u.y);
  if(k==='farm'){ const f=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1&&BLD[e.type].farm&&!['canal','levee'].includes(e.type)&&!G.ents.some(w=>w.kind==='unit'&&w.target===e.id&&['farm','toFarm','farmReturn'].includes(w.state))).sort((a,b)=>near(a)-near(b))[0]; return f?['farm',f]:null; }
  if(k==='build') return null; const rk=k==='forage'||k==='fish'?'food':k==='mining'?'metal':k;
  const r=G.ents.filter(e=>e.kind==='res'&&e.k===rk&&(e.amt==null||e.amt>0)&&(k!=='fish'||e.fish)&&(k!=='forage'||!e.fish)).sort((a,b)=>near(a)-near(b))[0];
  return r&&near(r)<40*T?[rk,r]:null; }
// the villager panel: best skills and interests, plus a "Life story" button
const _rpC=refreshPanel; refreshPanel=function(force){ _rpC(force); const u=G&&G.sel.length===1?byId(G.sel[0]):null; if(!u||u.kind!=='unit'||u.type!=='villager'||u.owner!=='p') return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.sk-i')) return;
  const p=document.createElement('p'); p.className='sk-i'; const b=bestSkill(u); p.textContent=b?`Best at: ${SKN[b]} (${SKL[skillLv(u,b)]})`:`Still learning every trade.`; pi.appendChild(p);
  const acts=$('#panel .acts'); if(acts&&!acts.querySelector('[data-life]')){ const bt=document.createElement('button'); bt.className='act'; bt.dataset.life=1; bt.innerHTML=`<b>Life story</b><small>Skills, interests, how they spend their days</small>`; bt.onclick=()=>lifeStory(u); acts.prepend(bt); } };
function lifeStory(u){ pause(true); const s=u.sk||{}; const L=u.life||{}; const tot=Object.values(L).reduce((a,b)=>a+b,0)||1;
  const skills=Object.keys(SKN).filter(k=>s[k]>5).sort((a,b)=>s[b]-s[a]).map(k=>{ const l=skillLv(u,k), nx=SKX[l+1]; const pct=nx?Math.round((s[k]-SKX[l])/(nx-SKX[l])*100):100;
    return `<div class="ls-sk"><span>${SKN[k]}</span><b>${SKL[l]}</b><i><em style="width:${pct}%"></em></i><small>+${l*15}% speed</small></div>`; }).join('')||`<p class="ls-none">No skills yet. Give them work and they'll learn.</p>`;
  const time=Object.entries(L).sort((a,b)=>b[1]-a[1]).filter(([,v])=>v/tot>=.03).map(([k,v])=>`<div class="ls-t"><span>${Math.round(v/tot*100)}%</span><i style="width:${Math.round(v/tot*100)}%"></i><small>${LIFE[k]}</small></div>`).join('');
  const P=typeof PASSIONS!=='undefined'&&typeof passionOf==='function'?PASSIONS[passionOf(u)]:null; const tm=temperOf(u);
  const part=u.partner?byId(u.partner):null; const kids=(u.kids||[]).map(byId).filter(Boolean);
  const facts=[TRAITS[u.trait]?`Character: ${TRAITS[u.trait].l}`:'', P?`Loves ${P.l}`:'', tm?`Temper: ${TEMPER[tm]}`:'', part?`Partner: ${part.name}`:'', kids.length?`Children: ${kids.map(k=>k.name).join(', ')}`:'', u.bonded?`Enslaved`:'', u.home?`Has a home`:`No home of their own`].filter(Boolean);
  modal(`<span class="yr">Life story</span><h2>${escH(u.name||'')}</h2><p class="ls-facts">${facts.map(f=>`<span>${f}</span>`).join('')}</p>
    <div class="ls-cols"><div><h3>Skills</h3>${skills}</div><div><h3>How they spend their days</h3>${time||`<p class="ls-none">Just arrived.</p>`}</div></div>
    <div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`, el=>el.querySelector('#ok').onclick=()=>{ closeModal(); pause(false); }); }

/* ---------- 3. campaigns ---------- */
const CAMP_K={food:`Food`,wood:`Wood`,metal:`Stone & ore`,special:null,farm:`Farm work`};
const campKindOf=k=>k==='forage'||k==='fish'?'food':k==='mining'?'metal':k;
const CAMP_SIZE={small:{share:.34,sec:180,cost:40},big:{share:.67,sec:300,cost:110}};
function campCost(sz){ const c=CAMP_SIZE[sz].cost; return G.age>=2?{money:c}:{food:c}; }
function campStart(k,sz){ if(G.camp) return; if(!pay(campCost(sz))) return; const S=CAMP_SIZE[sz]; const rk=k==='farm'?'food':k;
  G.camp={k,sz,end:G.t+S.sec,sec:S.sec,from:(G.stats[rk]||0)}; const vs=myVillagers().filter(u=>!u.leaving&&!u.outlaw&&!['jail','trek','murder'].includes(u.state));
  const n=Math.max(1,Math.round(vs.length*S.share)); const pickd=vs.sort((a,b)=>((b.sk||{})[k==='metal'?'mining':k==='food'?'forage':k]||0)-((a.sk||{})[k==='metal'?'mining':k==='food'?'forage':k]||0)).slice(0,n);
  for(const u of pickd){ u.camp=true; const j=jobFor(u,k==='food'?'forage':k==='metal'?'mining':k); if(j){ u.state='idle'; u.stroll=false; command([u],j[1],j[1].tx,j[1].ty); } }
  if(pickd[0]) say(pickd[0],pick([`The governor is paying! Let's go!`,`Everyone to work!`]),3500);
  banner(`Campaign started: ${campLabel(k)}. ${pickd.length} villagers have joined.`); if(typeof logEvt==='function') logEvt(`The governor launched a ${campLabel(k).toLowerCase()} campaign.`);
  lessonOnce('campaign',`<b>Campaigns.</b> Governments often steer people's effort with money and slogans. In the Second World War Britain's "Dig for Victory" turned parks and lawns into vegetable plots. It works best when people are paid or believe in it; forced campaigns, like Mao's Great Leap Forward, can go badly wrong.`); }
function campLabel(k){ return k==='special'?spec().N:CAMP_K[k]; }
function campTick(){ const C=G.camp; if(!C||G.t<C.end) return; const rk=C.k==='farm'?'food':C.k; const got=Math.round((G.stats[rk]||0)-C.from); G.camp=null; for(const u of myVillagers()) u.camp=false;
  toast(`Campaign over: ${campLabel(C.k)}. The village gathered ${got} in ${Math.round(C.sec/60)} minutes.`); if(typeof logEvt==='function') logEvt(`The ${campLabel(C.k).toLowerCase()} campaign ended: ${got} gathered.`); }
function campHtml(){ const C=G.camp; const K=keepOf(), V=vaultOf();
  if(C){ const rk=C.k==='farm'?'food':C.k; const got=Math.round((G.stats[rk]||0)-C.from), left=Math.max(0,Math.round(C.end-G.t));
    return `<h2>Campaign: ${campLabel(C.k)}</h2><p class="cp-live"><b>${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}</b> <span>${`time left`}</span> · <span>${`${myVillagers().filter(u=>u.camp).length} villagers taking part`}</span> · <span>${`${got} gathered so far`}</span></p><div class="choices"><button class="btn" id="cpStop">End the campaign now</button><button class="btn go" id="ok">Back to the game</button></div>`; }
  const ks=['food','wood','metal','farm'].concat(G.specInit?['special']:[]); const sel=G.campSel||'wood', sz=G.campSz||'small';
  const resRows=LR.filter(k=>k!=='money'||G.age>=2).map(k=>`<div class="cp-res"><span>${ledName(k)}</span><button class="btn" data-kk="${k}" data-d="-50">−</button><b>${fmt(K[k]||0)}</b><button class="btn" data-kk="${k}" data-d="50">+</button><small>${fmt(Math.floor(V[k]||0))} kept safe</small></div>`).join('');
  return `<h2>Launch a campaign</h2><p class="cp-p">Pay the villagers to focus on one resource for a while. They work 20% faster, and skilled ones are picked first.</p>
    <div class="cp-row"><b>Focus on:</b>${ks.map(k=>`<button class="btn${sel===k?' go':''}" data-ck="${k}">${campLabel(k)}</button>`).join('')}</div>
    <div class="cp-row"><b>Size:</b><button class="btn${sz==='small'?' go':''}" data-cs="small">Small: a third of the village, 3 minutes (${costTxt(campCost('small'))})</button><button class="btn${sz==='big'?' go':''}" data-cs="big">Big: two thirds, 5 minutes (${costTxt(campCost('big'))})</button></div>
    <div class="cp-sec"><b>Keep safe during the campaign (and after): only you can spend it</b><div class="cp-grid">${resRows}</div></div>
    <div class="choices"><button class="btn go" id="cpGo">Start the campaign</button><button class="btn" id="ok">Back to the game</button></div>`; }
function openCampaign(){ pause(true); modal(`<div class="log-tabs"><button class="btn" data-tab="events">Events</button><button class="btn" data-tab="chain">Decisions</button><button class="btn" data-tab="ledger">Ledger</button><button class="btn go" data-tab="camp">Campaign</button></div>`+campHtml(), el=>{ wireTabs(el); wireCamp(el); }); }
function wireCamp(el){ el.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{ G.campSel=b.dataset.ck; openCampaign(); });
  el.querySelectorAll('[data-cs]').forEach(b=>b.onclick=()=>{ G.campSz=b.dataset.cs; openCampaign(); });
  el.querySelectorAll('[data-kk]').forEach(b=>b.onclick=()=>{ const K=keepOf(); K[b.dataset.kk]=Math.max(0,(K[b.dataset.kk]||0)+(+b.dataset.d)); vaultTick(); openCampaign(); });
  const g=el.querySelector('#cpGo'); if(g) g.onclick=()=>{ campStart(G.campSel||'wood',G.campSz||'small'); if(G.camp){ closeModal(); pause(false); } };
  const s=el.querySelector('#cpStop'); if(s) s.onclick=()=>{ G.camp.end=G.t; campTick(); openCampaign(); };
  el.querySelector('#ok').onclick=()=>{ closeModal(); pause(false); }; }
const _wireTabsC=wireTabs; wireTabs=function(el){ const bar=el.querySelector('.log-tabs'); if(bar&&!bar.querySelector('[data-tab="camp"]')){ const r=bar.querySelector('[data-tab="report"]'); const h=`<button class="btn" data-tab="camp">Campaign</button>`; if(r) r.insertAdjacentHTML('beforebegin',h); else bar.insertAdjacentHTML('beforeend',h); }
  _wireTabsC(el); const c=el.querySelector('[data-tab="camp"]'); if(c) c.onclick=openCampaign; };
const _hudC=hud; hud=function(){ _hudC(); if(!G||!G.camp) return; const el=document.createElement('div'); el.className='rc'; el.style.cursor='pointer'; const left=Math.max(0,Math.round(G.camp.end-G.t));
  el.title=`Campaign running. Click for details.`; el.onclick=e=>{ e.stopPropagation(); openCampaign(); }; el.innerHTML=`<span style="color:#e0857d">📣</span><b>${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}</b><small>${campLabel(G.camp.k)}</small>`; $('#res').appendChild(el); };
const _econC2=econTick; econTick=function(){ _econC2(); if(!G||G.over) return; workTick(); campTick(); };

/* ---------- soldiers grow with the building that trained them ----------
   Every soldier remembers where it was trained. Each level of that building gives +25% health and +20% attack,
   to soldiers trained there before the upgrade as well as after. Upgraded buildings also train faster, and
   buildings that shoot (towers, barracks, the town centre) hit harder. */
const trainsSoldiers=t=>(BLD[t].train||[]).some(u=>u!=='villager'&&u!=='caravan');
for(const t in BLD){ if(trainsSoldiers(t)) UP_BONUS[t]=`its soldiers get +25% health and +20% attack, and it trains faster`; else if(BLD[t].shoot&&!UP_BONUS[t]) UP_BONUS[t]=`its arrows hit 40% harder`; }
function trainLv(u,b){ if(!u||u.type==='villager'||u.type==='caravan') return; u.from=b.id; const lv=b.lvl||1, old=u.tlv||1; if(lv===old) return;
  const f=(1+(lv-1)*.25)/(1+(old-1)*.25); u.maxhp=Math.round(u.maxhp*f); u.hp=Math.min(u.maxhp,Math.round(u.hp*f)); u.tAtk=1+(lv-1)*.2; u.tlv=lv; }
function trainUpgrade(b){ if(!trainsSoldiers(b.type)) return; const kinds=BLD[b.type].train; let n=0;
  for(const u of G.ents){ if(u.kind!=='unit'||u.owner!=='p'||!kinds.includes(u.type)) continue; if(u.from==null){ const home=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.type===b.type).sort((a,c)=>Math.hypot(a.tx*T-u.x,a.ty*T-u.y)-Math.hypot(c.tx*T-u.x,c.ty*T-u.y))[0]; if(home) u.from=home.id; }
    if(u.from===b.id){ trainLv(u,b); n++; } }
  if(n) toast(`${n} soldiers trained at the ${BLD[b.type].name} got stronger.`); }
const _drawUnitTL=drawUnit; drawUnit=function(u){ _drawUnitTL(u); if(u.kind!=='unit'||!(u.tlv>1)) return; const X=Math.round(u.x), Y=Math.round(u.y);
  for(let i=0;i<u.tlv-1;i++){ cx.fillStyle='#1a1424'; cx.fillRect(X-6,Y-3-i*3,4,3); cx.fillStyle='#f4c542'; cx.fillRect(X-5,Y-2-i*3,2,1); } };

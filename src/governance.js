/* ===================== WHO RULES, WHO PAYS: GOVERNANCE, HOUSEHOLDS, CRIME =====================
   The spine of the money story: each era has its own rulers and its own way of deciding taxes.
   Families earn wages, pay tax, buy bread and save for a home of their own. When prices outrun
   wages, families can't afford homes, and some turn to crime. */
const GOV={
  1:{who:`Elders' council`, how:`Decisions by talking around the fire. No taxes: people share and owe favours.`, tax:false},
  2:{who:`The King`, how:`The king's face is on every coin. The king mints, taxes and decides alone.`, tax:'decree'},
  3:{who:`Emperor & bankers`, how:`The ruler issues paper money and borrows from bankers, who gain power in return.`, tax:'decree'},
  4:{who:`Parliament & Crown`, how:`Since 1689, England's monarch needs Parliament's consent to raise taxes.`, tax:'parliament'},
  5:{who:`President & central bank`, how:`Elected leaders set taxes with voters' approval; an independent central bank sets interest rates.`, tax:'approval'},
  ledger:{who:`Open council`, how:`Rules live in open code; changes need broad agreement from the people who run it.`, tax:'vote'},
  venus:{who:`Planning council`, how:`No money and no taxes. Planners and their systems decide who gets what.`, tax:false},
  cbdc:{who:`The State`, how:`Taxes come straight out of every digital wallet. Nothing escapes the ledger.`, tax:'auto'},
};
const govNow=()=>G.age===6?GOV[G.path]||GOV.ledger:GOV[G.age];
const GOVSTORY={
  2:`<b>From elders to kings.</b> Once villages grew rich enough to fight over, chiefs became kings. Kings minted coins with their own faces on them, and taxed to pay for armies.`,
  3:`<b>Kings borrow.</b> Song China's emperors printed the first government paper money. In Europe, kings borrowed from goldsmith-bankers, and those who lend to kings gain a say over them.`,
  4:`<b>Parliament holds the purse.</b> In 1215 the Magna Carta limited the English king. After 1689, the monarch could not raise taxes without Parliament's consent. Five years later, the Bank of England was founded to lend to the government.`,
  5:`<b>Presidents and central banks.</b> "No taxation without representation" helped spark the American Revolution in 1776. Today elected leaders set taxes, and central banks like the US Federal Reserve (1913) control the money.`,
};

// ---------- taxes as a decision, shaped by who rules ----------
const taxRate=()=>G.taxRate??10;
BLD.tc.actions=(BLD.tc.actions||[]).concat(['taxUp','taxDown','dole']);
function govApproves(up){ const g=govNow(); if(!up) return true;
  if(g.tax==='parliament'){ const ok=Math.random()<G.trust/100; toast(ok?`Parliament agreed to the tax rise.`:`Parliament voted the tax rise down.`); lessonOnce('parl',GOVSTORY[4]); return ok; }
  if(g.tax==='approval'){ const ok=G.happy>=45; toast(ok?`Voters accepted the tax rise.`:`Too unpopular: the tax rise failed. (Happiness must be 45+.)`); return ok; }
  if(g.tax==='vote'){ const ok=Math.random()<.5+(G.trust-50)/100; toast(ok?`The open vote passed the change.`:`The open vote rejected it.`); return ok; }
  return true; }
Object.assign(ACTIONS,{
  taxUp:{label:()=>`Raise taxes (${taxRate()}% → ${taxRate()+5}%)`, sub:()=>({decree:`By royal decree.`,parliament:`Needs Parliament (trust).`,approval:`Needs voters (happiness).`,vote:`Open vote.`,auto:`Deducted automatically.`}[govNow().tax]||''), need:()=>!!govNow().tax&&taxRate()<40,
    run(){ if(!govApproves(true)) return; G.taxRate=taxRate()+5; if(typeof recordDecision==='function') recordDecision('taxUp',{to:G.taxRate}); refreshPanel(true); }},
  taxDown:{label:()=>`Lower taxes (${taxRate()}% → ${Math.max(0,taxRate()-5)}%)`, sub:`Families keep more. The treasury gets less.`, need:()=>!!govNow().tax&&taxRate()>0,
    run(){ G.taxRate=Math.max(0,taxRate()-5); if(typeof recordDecision==='function') recordDecision('taxDown',{to:G.taxRate}); refreshPanel(true); }},
  dole:{label:`Bread for the poor`, sub:()=>`${doleCost()} ${resName('money')} from the treasury.`, need:()=>G.age>=2&&!!AGES[G.age].money&&poorOnes().length>0,
    run(){ if(!pay({money:doleCost()})) return; for(const v of poorOnes()) v.sav=(v.sav||0)+breadP()*15; G.happy=Math.min(100,G.happy+4); if(typeof recordDecision==='function') recordDecision('dole');
      lessonOnce('dole',`<b>Bread and order.</b> In 58 BC Rome began handing out free grain to its citizens; under Augustus about 200,000 people received it. Rulers learned that hungry cities riot. Today the same idea is called welfare.`); refreshPanel(true); }},
});
if(typeof CAUSE==='object'){ CAUSE.taxUp=d=>`Since taxes went up to ${d.to}%`; CAUSE.taxDown=d=>`Since taxes came down to ${d.to}%`; CAUSE.dole=d=>`Since the bread handouts`;
  const _effG=effectLine; effectLine=function(d,u){ if(d.k==='taxUp') return `Since taxes went up to ${d.to}%, my savings grow slower. ${G.crimes>(d.crimes||0)?'And more people are stealing.':'The treasury is fuller, though.'}`;
    if(d.k==='taxDown') return `Since taxes came down to ${d.to}%, I'm finally saving for a house.`; if(d.k==='dole') return `Since the bread handouts, fewer people are stealing. Someone pays for it, though.`; return _effG(d,u); }; }

// ---------- households: wages, tax, bread, savings, homes ----------
const breadP=()=>2*G.P/100;
const hasMoney=()=>G.age>=2&&!!AGES[G.age].money&&!(G.age===6&&G.path==='venus');
const workers=()=>myVillagers().filter(v=>!v.leaving);
function poorOnes(){ return hasMoney()?workers().filter(v=>(v.sav||0)<breadP()*3):[]; }
function doleCost(){ return Math.round(poorOnes().length*breadP()*15); }
function housePriceFor(){ return Math.round((G.house||400*G.P/100)*.35); }
function householdTick(){ if(!hasMoney()) return; const tr=taxRate()/100, b=breadP(); let taxIn=0;
  for(const v of workers()){ const working=!((v.state==='idle'||v.stroll)&&!v.job);
    const wage=(G.wage||20)/6*(working?1:.5), kids=((v.kids||[]).length)*.3;
    taxIn+=wage*tr; v.sav=(v.sav||0)+wage*(1-tr)-b*(.6+kids); if(v.sav<0) v.sav=0;
    v.poor=v.sav<b*3; }
  G.res.money+=Math.round(taxIn*(G.age===6&&G.path==='cbdc'?1.15:1)); G.taxLast=Math.round(taxIn);
  // a couple without a home of their own saves up and builds one
  for(const a of workers()){ const p=a.partner?byId(a.partner):null; if(!p||a.id>p.id||a.home&&byId(a.home)) continue; const price=housePriceFor();
    if((a.sav||0)+(p.sav||0)>=price){ const s=findSpot(homeType(),4,13); if(!s) continue; const pa=Math.min(a.sav,price/2), pb=price-pa; a.sav-=pa; p.sav=Math.max(0,p.sav-pb);
      const h=addBld(homeType(),s[0],s[1],'p',0); h.auto=1; h.family=a.name+' & '+p.name; a.home=p.home=h.id; _command([a,p],h,h.tx,h.ty);
      say(a,pick([`We saved ${price} coins. Our own home at last!`,`Years of saving. Now we build.`]),4500); if(typeof logEvt==='function') logEvt(`${a.name} and ${p.name} built their own home for ${price} coins.`);
      lessonOnce('ownhome',`<b>Saving for a home.</b> Families build homes from their own savings: wages minus tax minus bread. When house prices rise faster than wages (inflation, cheap loans, funds buying homes), saving takes longer, families crowd together, and some fall into poverty.`); }
    else if(G.t%60<1 && Math.random()<.15){ say(a,`A house costs ${price}. We have ${Math.round((a.sav||0)+(p.sav||0))}. ${price>(a.sav+p.sav)*4?'We will never afford it.':'Getting closer.'}`,4500); } } }

// ---------- crime from poverty ----------
function crimeTick(){ if(!hasMoney()) return; const poor=poorOnes(); G.poorN=poor.length; if(!poor.length) return;
  const police=G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&(e.type==='guard'||e.type==='archer')).length;
  const gov=G.age===6&&G.path==='cbdc'?.3:1, inequality=1+Math.max(0,G.elite-30)/50;
  for(const v of poor){ if(v.state==='steal'||v.state==='sleep'||v.sick||G.sel.includes(v.id)) continue; if(Math.random()>.035*inequality*gov/(1+police*.15)) continue;
    const target=G.ents.find(e=>e.type==='tc'); if(!target) return; v.prevJob={target:v.target}; v.state='steal'; v.target=null; v.job=null; v.stealT=0; goTo(v,nearRect(target));
    say(v,pick([`My kids are hungry. I have no choice.`,`Nobody will notice a few coins.`,`Bread costs ${breadP().toFixed(2)}. My pay doesn't.`]),4000);
    lessonOnce('crime',`<b>Poverty and crime.</b> When people can't afford bread or a home, some steal. Stronger guards catch more thieves, but welfare, fair taxes and stable prices mean fewer people are pushed to it. Every era tried its own answer: royal punishment, courts, police, bread for the poor.`); } }
const _updG=updateUnit; updateUnit=function(u,dt){ if(u.state==='steal'&&u.owner==='p'){ u.anim+=dt*2;
    const guard=G.ents.find(e=>e.kind==='unit'&&e.owner==='p'&&(e.type==='guard'||e.type==='archer')&&Math.hypot(e.x-u.x,e.y-u.y)<T*6);
    if(guard){ u.state='idle'; u.idleT=0; u.path=[]; G.caught=(G.caught||0)+1; say(guard,pick([`Stop, thief!`,`Not today.`]),2500); say(u,`Caught...`,2000); G.trust=Math.min(100,G.trust+.5); return; }
    if(moveAlong(u,dt)){ u.stealT+=dt; if(u.stealT>2){ const coins=Math.min(G.res.money,Math.round(20+Math.random()*30)), food=Math.min(G.res.food,20); G.res.money-=coins; G.res.food-=food; u.sav=(u.sav||0)+coins+food*breadP()*.3;
        G.crimes=(G.crimes||0)+1; G.trust=Math.max(0,G.trust-1.5); floatText(u.x,u.y-12,`-${coins}`); if(typeof logEvt==='function') logEvt(`${u.name} stole ${coins} coins and ${food} food.`); u.state='idle'; u.idleT=0; const t=u.prevJob&&u.prevJob.target?byId(u.prevJob.target):null; u.prevJob=null; if(t&&t.kind!=='unit') _command([u],t,t.tx,t.ty); } } return; }
  _updG(u,dt); };
const _drawUnitG=drawUnit; drawUnit=function(u){ _drawUnitG(u); if(u.state==='steal'){ const X=Math.round(u.x), Y=Math.round(u.y); cx.fillStyle='#1a1424'; cx.fillRect(X-2,Y-8,5,2); cx.fillStyle='#8a7a5a'; cx.fillRect(X+(u.face<0?3:-6),Y-5,3,4); } };

// ---------- era changes ----------
let govSeen=null;
const _econG=econTick; econTick=function(){ _econG(); if(!G) return; const key=G.age===6?G.path:G.age;
  if(govSeen!==key){ if(govSeen!==null && GOVSTORY[G.age]) { lesson(GOVSTORY[G.age]); if(typeof logEvt==='function') logEvt(`A new era of rule: ${govNow().who}.`); toast(`Now ruled by: ${govNow().who}. ${govNow().how}`); } govSeen=key; }
  if((G.t|0)%10===0) householdTick(); if((G.t|0)%15===0) crimeTick();
  // unrest: heavy taxes on hungry people under a king
  if((G.t|0)%30===0 && govNow().tax==='decree' && taxRate()>=25 && G.happy<35 && Math.random()<.5){ G.trust=Math.max(0,G.trust-6); banner(`Peasants' revolt! Heavy taxes and empty bellies.`); for(const v of workers().slice(0,4)){ v.state='idle'; v.path=[]; v.idleT=-30; } } };
// tax in the engine follows the tax rate (10% = the old amount)
// (engine.js multiplies its house tax by taxRate()/10)

// ---------- era-fitting names ----------
const ERA_NAMES={ guard:['','Warrior','Guard','Watchman','Redcoat','Police officer'], archer:['','Archer','Archer','Crossbowman','Rifleman','Rifleman'], barracks:['','War camp','Barracks','Watch house','Garrison','Police station'],
  hut:['','Shaman\'s Hut','Shaman\'s Hut','Herbalist','Apothecary','Clinic'], shaman:['','Shaman','Shaman','Herbalist','Apothecary','Doctor'], wall:['','Palisade','Wall','Wall','Wall','Fence'], tower:['','Lookout','Watch Tower','Watch Tower','Fort','Watch post'] };
const ERA6={ guard:{ledger:'Militia',venus:'Safety team',cbdc:'Police officer'}, archer:{ledger:'Ranger',venus:'Ranger',cbdc:'Riot police'}, barracks:{ledger:'Militia hall',venus:'Safety station',cbdc:'Police station'}, hut:{ledger:'Clinic',venus:'Health center',cbdc:'Clinic'}, shaman:{ledger:'Doctor',venus:'Doctor',cbdc:'Doctor'}, wall:{ledger:'Fence',venus:'Fence',cbdc:'Fence'}, tower:{ledger:'Watch post',venus:'Watch post',cbdc:'Camera post'} };
function applyEraNames(){ for(const k in ERA_NAMES){ const n=G.age===6?(ERA6[k]||{})[G.path]:ERA_NAMES[k][G.age]; if(!n) continue; if(BLD[k]) BLD[k].name=n; if(UNIT[k]) UNIT[k].name=n; } }
const _hudG=hud; hud=function(){ applyEraNames(); _hudG(); if(!G) return; const g=govNow(); const ageChip=[...$('#res').children].find(c=>/Age/.test(c.textContent)); if(ageChip){ ageChip.title=g.how; ageChip.innerHTML=`<b style="color:var(--gold)">${AGES[G.age].name}</b><small>·</small><b>${g.who}</b>`; }
  if(hasMoney()){ const e2=document.createElement('div'); e2.className='rc'; e2.title=`Tax rate, and villagers too poor to buy 3 loaves. Crimes so far: ${G.crimes||0} (caught ${G.caught||0}).`; e2.innerHTML=`<small>Tax</small><b>${taxRate()}%</b><small>Poor</small><b class="${(G.poorN||0)>3?'bad':''}">${G.poorN||0}</b>`; $('#res').appendChild(e2); } };
// villager card: savings and home
const _rpG=refreshPanel; refreshPanel=function(force){ _rpG(force); const u=G.sel.length===1?byId(G.sel[0]):null; if(!u||u.type!=='villager'||u.owner!=='p'||!hasMoney()) return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.gov')) return;
  const el=document.createElement('p'); el.className='gov'; const h=u.home&&byId(u.home); el.textContent=`Savings ${Math.round(u.sav||0)} coins${u.poor?' (poor)':''} · ${h?'owns a home':'no home of their own'}.`; pi.appendChild(el); };

// ---------- quiet village log (instead of pop-ups for everyday news) ----------
const VLOG=[]; function logEvt(t){ VLOG.push(`${Math.floor((G?G.t:0)/60)}m · ${t}`); if(VLOG.length>80) VLOG.shift(); logBtn.textContent=`Log (${VLOG.length})`; }
const logBtn=document.createElement('button'); logBtn.className='btn'; logBtn.id='logBtn'; logBtn.textContent='Log'; logBtn.title='Village news: births, families, homes, building, crime';
$('#tools').insertBefore(logBtn,$('#speed').nextSibling);
logBtn.onclick=()=>{ pause(true); modal(`<h2>Village log</h2><div class="codex" style="max-height:60vh;overflow:auto">${VLOG.slice().reverse().map(l=>`<div class="ce" style="grid-template-columns:1fr"><p>${l}</p></div>`).join('')||'<p>Nothing yet.</p>'}</div><div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`, el=>el.querySelector('#ok').onclick=closeModal); };
const _toastG=toast; toast=function(t){ if(/started a family|had a baby|grew up|started building|joined the archers|died of old age|built their own home/i.test(String(t))){ logEvt(String(t).replace(/<[^>]+>/g,'')); return; } _toastG(t); };

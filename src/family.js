/* ===================== CAUSE & EFFECT + FAMILIES =====================
   Villagers remember what the player decided and, later, say what it did to their lives.
   Observations only: they never tell the player what to do. */

// ---------- decision log ----------
function snap(){ return {t:G.t, P:G.P, house:G.house||400*G.P/100, loaves:G.loaves||10, trust:G.trust, happy:G.happy, elite:G.elite, privacy:G.privacy==null?null:G.privacy, debt:G.debt, idx:indexHouseShare(), rate:G.rate, purity:G.purity}; }
function recordDecision(k,extra,base){ if(!G) return; G.decisions=G.decisions||[]; const last=G.decisions[G.decisions.length-1];
  if(last && last.k===k && G.t-last.t<8){ Object.assign(last,extra||{}); return; } // one drag of a dial = one decision
  G.decisions.push({k,...(base||snap()),...(extra||{})}); if(G.decisions.length>12) G.decisions.shift(); }
for(const k in ACTIONS){ const orig=ACTIONS[k].run; ACTIONS[k].run=function(...a){ const before=snap(); const r=orig.apply(this,a); recordDecision(k==='goldstd'?(G.goldStd?'goldOn':'goldOff'):k,null,before); return r; }; }
const _finishB=finishBuilding; finishBuilding=function(b){ _finishB(b); if(b.owner==='p' && ['camera','smartgrid','cbdcledger','node','commons','earthship','automation','survey'].includes(b.type)) recordDecision('b_'+b.type); };
// dial moves (seen by the people watcher every 0.3s, before prices have reacted)
let dialSeen={purity:null,rate:null};
setInterval(()=>{ if(!G) return;
  if(dialSeen.purity!==null && G.purity!==dialSeen.purity) recordDecision(G.purity<dialSeen.purity?'debase':'restore',{to:G.purity});
  if(dialSeen.rate!==null && G.rate!==dialSeen.rate) recordDecision(G.rate>dialSeen.rate?'rateUp':'rateDown',{to:G.rate});
  dialSeen.purity=G.purity; dialSeen.rate=G.rate; },250);

const CAUSE={
  debase:d=>`Since the coins got thinner`, restore:d=>`Since the coins got their ${G.age===4?'gold':'silver'} back`,
  rateUp:d=>`Since rates went up to ${d.to}%`, rateDown:d=>`Since rates dropped to ${d.to}%`,
  print:d=>`Since the bank printed all those new notes`, cbprint:d=>`Since all that new money was printed`, qe:d=>`Since the big money-printing for the banks`,
  goldOn:d=>`Since we tied our money to gold`, goldOff:d=>`Since we left the gold standard`, loan:d=>`Since we took that loan`, deposit:d=>`Since we put metal in the vault`,
  expire:d=>`Since they gave us money that expires`, freeze:d=>`Since they froze those protesters' wallets`, caps:d=>`Since the spending caps came in`, offline:d=>`Since they allowed offline tokens`,
  b_camera:d=>`Since the cameras went up`, b_smartgrid:d=>`Since the smart meters went in`, b_cbdcledger:d=>`Since all money moved onto the central ledger`,
  b_node:d=>`Since we started running our own nodes`, b_commons:d=>`Since the Commons Hall opened`, b_earthship:d=>`Since the Earthships went up`, b_automation:d=>`Since the machines took over the factory work`, b_survey:d=>`Since the planners started counting everything`,
};
const f2=v=>(2*v/100).toFixed(2);
function effectLine(d,u){ const now=snap(); const bThen=f2(d.P), bNow=f2(now.P), pr=now.P/d.P; const sv=u.trait==='saver';
  const price = pr>1.08?`bread went from ${bThen} to ${bNow}`: pr<.95?`bread came down from ${bThen} to ${bNow}`:`bread has stayed around ${bNow}`;
  const pay = now.loaves<d.loaves-.7?` A day's pay buys ${now.loaves.toFixed(1)} loaves now, not ${d.loaves.toFixed(1)}.`: now.loaves>d.loaves+.7?` A day's pay buys ${now.loaves.toFixed(1)} loaves now.`:'';
  const save = pr>1.15&&sv?` My savings shrank and I didn't spend a coin.`: pr<.95&&sv?` My savings go further.`:'';
  switch(d.k){
    case 'debase': case 'print': case 'cbprint': case 'restore': case 'goldOn': case 'goldOff': case 'deposit':
      return `${CAUSE[d.k](d)}, ${price}.${pay||save||(d.k==='restore'&&pr<1?' Feels honest again.':'')}`;
    case 'qe': return `${CAUSE.qe(d)}, the Index got ${now.elite>d.elite+2?'stronger':'richer'} first. Then ${price}.${pay}`;
    case 'rateUp': return `${CAUSE.rateUp(d)}, ${price}${now.house<d.house*.93?`, and houses fell from ${fmt(Math.round(d.house))} to ${fmt(Math.round(now.house))}`:''}. ${now.happy<d.happy-4?'But two people at the workshop lost their jobs.':'Money feels harder to get.'}`;
    case 'rateDown': return `${CAUSE.rateDown(d)}, ${now.house>d.house*1.07?`houses went from ${fmt(Math.round(d.house))} to ${fmt(Math.round(now.house))}`:price}. ${now.elite>d.elite+2?'The people who already owned things did best.':'Everyone is borrowing.'}`;
    case 'loan': return now.debt>0?`${CAUSE.loan(d)}, we eat now and pay later. We still owe ${fmt(Math.round(now.debt))} food.`:`${CAUSE.loan(d)}... it's finally paid off.`;
    case 'expire': return `${CAUSE.expire(d)}, everyone spends fast and ${price}. Saving feels pointless.`;
    case 'freeze': return `${CAUSE.freeze(d)}, nobody protests anymore. Not because they agree.`;
    case 'caps': return `${CAUSE.caps(d)}, I can't buy meat this month. The ledger says I've had enough.`;
    case 'offline': return `${CAUSE.offline(d)}, I can pay without being watched. It feels like cash again.`;
    case 'b_camera': case 'b_smartgrid': case 'b_cbdcledger':
      return `${CAUSE[d.k](d)}, ${now.privacy!=null&&d.privacy!=null&&now.privacy<d.privacy-3?`privacy went from ${Math.round(d.privacy)} to ${Math.round(now.privacy)}. I think twice before buying anything.`:'I feel watched, even when I\'m not.'}`;
    case 'b_node': return `${CAUSE.b_node(d)}, nobody can change the money behind our backs. ${now.elite<d.elite-2?'The Index has less say over us.':'It\'s ours to check.'}`;
    case 'b_commons': return `${CAUSE.b_commons(d)}, ${now.idx<d.idx-.03?'some homes came back to families.':'the agents stopped knocking on our doors.'}`;
    case 'b_earthship': return `${CAUSE.b_earthship(d)}, my home makes its own water and power. No bill to anyone.`;
    case 'b_automation': return `${CAUSE.b_automation(d)}, I have time. I just don't always know what for.`;
    case 'b_survey': return `${CAUSE.b_survey(d)}, nothing runs short. But they know exactly what I use.`;
  } return ''; }
function causeThought(u){ const ds=(G.decisions||[]).filter(d=>G.t-d.t>15 && G.t-d.t<480 && CAUSE[d.k]); if(!ds.length) return '';
  const d=ds[Math.floor(Math.random()*ds.length)]; return effectLine(d,u); }

// ---------- families ----------
const KIDNAMES=`Pip Lu Moss Fig Tilly Bean Rue Sky Otto Juno Kit Wynn Nell Ari Bo Dot Finn Iggy`.split(' ');
const vill=()=>myVillagers().filter(v=>!v.leaving);
function partnerOf(u){ return u.partner?byId(u.partner):null; }
function familyBlock(){ // what stops a couple from having a child right now (null = nothing)
  if(G.res.food<=60) return `We'd like a child, but there's barely enough food.`;
  if(popUsed()>=popCap()) return `We'd like a child, but there's no room. The village needs another house.`;
  if(G.path==='venus'&&G.age===6) return (G.needs||0)<.85?`We'd like a child, but the planners say needs aren't met yet.`:null;
  if(G.age>=2 && (G.loaves||10)<8.5) return `We'd like a child, but a day's pay buys only ${(G.loaves||10).toFixed(1)} loaves.`;
  if(G.age>=5 && G.house && G.wage && G.house/G.wage>28) return `We'd like a child, but a house costs ${fmt(Math.round(G.house))}. That's ${Math.round(G.house/G.wage)} days' pay.`;
  if(G.age>=5 && indexHouseShare()>.3) return `We'd like a child, but we rent from a fund. They could raise it any time.`;
  if(G.path==='cbdc'&&G.age===6&&G.privacy<30) return `Not here. Not with every coin we spend watched.`;
  if(G.happy<45) return `Things feel too uncertain for a baby.`;
  return null; }
function familyTick(){ if(!G||G.age<1) return; G.famT=(G.famT||0)+1;
  // children eat
  const kids=vill().reduce((n,v)=>n+(v.kids||[]).length,0); if(kids && G.t%10<1) G.res.food=Math.max(0,G.res.food-kids*.3);
  // children grow up after ~3 game minutes
  for(const v of vill()) for(const k of [...(v.kids||[])]) if(G.t-k.born>300 && popUsed()<popCap()+3){
    v.kids=v.kids.filter(x=>x!==k); const c=addUnit('villager',v.x+6,v.y,'p'); c.name=k.name; c.bornBread=k.bread; c.parent=v.id;
    say(c,pick([`I'm grown now. Put me to work!`,`Mum, Dad, I'll take it from here.`]),3500); toast(`${k.name} grew up and joined the village.`); }
  if(G.famT%20) return;
  // pairing
  const single=vill().filter(v=>!partnerOf(v)); if(single.length>=2 && G.happy>40 && Math.random()<.5){ const a=pick(single), b=single.filter(x=>x!==a).sort((x,y)=>Math.hypot(x.x-a.x,x.y-a.y)-Math.hypot(y.x-a.x,y.y-a.y))[0];
    persona(a); persona(b); a.partner=b.id; b.partner=a.id; toast(`${a.name} and ${b.name} started a family.`); say(a,pick([`${b.name} and I are moving in together.`,`I'm starting a family with ${b.name}.`]),3500); }
  // babies
  for(const a of vill()){ const b=partnerOf(a); if(!b||a.id>b.id||b.leaving) continue; const n=(a.kids||[]).length+(b.kids||[]).length; if(n>=(typeof maxKids==='function'?maxKids():3)) continue;
    const block=familyBlock(); a.block=block; b.block=block; if(block||Math.random()>.25*(typeof fertBoost==='function'?fertBoost():1)||!birthAllowed()) continue;
    const taken=new Set([...G.ents.filter(e=>e.name).map(e=>e.name),...vill().flatMap(v=>(v.kids||[]).map(k=>k.name))]); const kn=KIDNAMES.filter(n=>!taken.has(n)); const kid={name:kn.length?pick(kn):pick(KIDNAMES)+' Jr', born:G.t, bread:G.age>=2?2*G.P/100:2}; (a.kids=a.kids||[]).push(kid); G.birthLog=G.birthLog||[]; G.birthLog.push(G.t); toast(`${a.name} and ${b.name} had a baby: ${kid.name}.`); say(a,pick([`Meet little ${kid.name}!`,`We had a baby. ${kid.name}.`]),3500); }
}
const _econTickF=econTick; econTick=function(){ _econTickF(); familyTick(); };
const _killUnitF=killUnit; killUnit=function(e){ if(e.kind==='unit'&&e.partner){ const p=byId(e.partner); if(p){ p.partner=null; if(e.kids&&e.kids.length){ p.kids=(p.kids||[]).concat(e.kids); } } } _killUnitF(e); };
function familyThought(u){ const p=partnerOf(u); const kids=[...(u.kids||[]),...((p&&p.kids)||[])]; if(!p&&!kids.length) return '';
  const bread=(2*G.P/100).toFixed(2), path=G.age===6?G.path:null;
  if(u.block && Math.random()<.6) return u.block;
  if(kids.length){ const k=kids[0].name;
    if(path==='cbdc') return pick([`I don't want ${k} growing up watched.`,`${k} asked why the shop said "not allowed".`]);
    if(path==='ledger') return pick([`I'm saving sats for ${k}. Nobody can print them away.`,`${k} will learn to check the ledger before learning to count.`]);
    if(path==='venus') return pick([`${k} will never know what rent is.`,`${k} asked who decides what we get. I didn't have an answer.`]);
    if(G.age>=2 && (G.chg10||0)>1) return `With ${kids.length>1?kids.length+' kids':k} to feed, bread at ${bread} really hurts.`;
    if(G.age>=2 && (G.loaves||10)<9) return `I work longer and ${k} still eats less than last year.`;
    return pick([`Prices are steady. We can plan for ${k}.`,`${k} took first steps today.`,`${k} wants to be a ${pick(['builder','baker','miner','farmer'])}.`]); }
  return pick([`${p.name} and I are saving for a family.`,`${p.name} says we're ready. I'm not sure.`]); }

// ---------- speak: cause & effect and family first, then the usual thoughts ----------
const _think=think; think=function(u){ const r=Math.random();
  if(r<.5){ const s=causeThought(u); if(s) return say(u,s,6500); }
  if(r<.8){ const s=familyThought(u); if(s) return say(u,s,5000); }
  return _think(u); };

// ---------- draw children beside a parent ----------
const _renderF=render; render=function(){ _renderF(); if(!G) return;
  for(const v of G.ents){ if(v.kind!=='unit'||!v.kids||!v.kids.length||v.owner!=='p') continue;
    v.kids.slice(0,2).forEach((k,i)=>{ const X=Math.round(v.x-G.cam.x-(v.face<0?-7:7)-(i*5)*(v.face<0?-1:1)), Y=Math.round(v.y-G.cam.y)+1; const bob=Math.floor(v.anim*1.3+i)%2;
      if(X<0||Y<0||X>VW||Y>VH) return; cx.fillStyle='rgba(0,0,0,.25)'; cx.fillRect(X-2,Y+3,5,1); cx.fillStyle='#2a1a10'; cx.fillRect(X-1,Y+1,1,2-bob); cx.fillRect(X+1,Y+1,1,1+bob);
      cx.fillStyle=AGES[G.age].cloth; cx.fillRect(X-2,Y-3,4,4); cx.fillStyle=v.skin||'#c99a6a'; cx.fillRect(X-1,Y-6,3,3); cx.fillStyle=v.hair||'#5a3a22'; cx.fillRect(X-1,Y-7,3,1); }); } };

// ---------- the villager card shows family ----------
const _refreshPanelF=refreshPanel; refreshPanel=function(force){ _refreshPanelF(force);
  if(G.sel.length!==1) return; const u=byId(G.sel[0]); if(!u||u.kind!=='unit'||u.type!=='villager'||u.owner!=='p') return;
  const pi=$('#panel .pi'); if(!pi||pi.querySelector('.fam')) return; const p=partnerOf(u); const kids=[...(u.kids||[]),...((p&&p.kids)||[])];
  const line=p?`Family: ${p.name}${kids.length?` + ${kids.map(k=>k.name).join(', ')}`:''}.`:'Single.';
  const el=document.createElement('p'); el.className='fam'; el.textContent=line; if(u.block) el.title=u.block; pi.appendChild(el); };

// at most ~6% of the village born per minute, and not too many children growing up at once
function birthAllowed(){ const pop=vill().length; G.birthLog=(G.birthLog||[]).filter(t=>G.t-t<60); const kidsN=vill().reduce((n,v)=>n+(v.kids||[]).length,0);
  return G.birthLog.length<Math.max(1,Math.ceil(pop*.06)) && kidsN<Math.max(2,Math.ceil(pop*.4)); }

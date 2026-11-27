/* ===================== RIVAL VILLAGES: SAME START, DIFFERENT MONEY =====================
   Two neighbouring villages start where you start and live through the same ages, but each sticks
   to one policy. Silverhold keeps sound money (full-silver coins, then gold, never printing).
   Printmark always takes the easy road: it thins its coins and prints. Greenvale protects its land
   first. They are simulated as whole economies (population, bread price, savings, trust, nature,
   army). You can compare them side by side, trade with them at a real exchange rate, receive their
   migrants, lose people to them, send gifts, and face raids from a desperate neighbour.
   Each rival is plain data with a policy function, so a real player could later take a rival's
   seat in multiplayer. */
const RIVAL_NAMES=[`Silverhold`,`Printmark`,`Greenvale`];
const RIVAL_POLICY={ sound:`Sound money: full-silver coins, then gold. Never prints.`, printer:`Easy money: thins its coins, then prints whenever it's short.`, green:`Land first: protects forests, fish and soil. Moderate money.` };
function newRival(name,style){ return {name,style,pop:8,food:200,coins:400,purity:100,printed:0,trust:60,happy:60,nature:style==='green'?95:85,army:2,rel:50,log:[],bread:2,t:0}; }
function rivalsInit(){ if(G.rivals) return; G.rivals=[newRival(RIVAL_NAMES[0],'sound'),newRival(RIVAL_NAMES[1],'printer'),newRival(RIVAL_NAMES[2],'green')]; G.rivalNext=G.t+120; }
function rLog(r,t){ r.log.push(t); if(r.log.length>8) r.log.shift(); }
function rivalTick(r){ r.t++; const age=G.age||1, A=Math.min(age,5);
  // money policy
  if(r.style==='printer'){
    if(age>=2&&age<=4&&r.t%12===0&&r.purity>20){ r.purity=Math.max(20,r.purity-8); r.coins+=200; r.happy+=2; r.army+=1; rLog(r,`${r.name} thinned its coins again. Silver in each coin: ${r.purity}%.`); }
    if(age>=5&&r.t%12===0){ r.printed+=400; r.coins+=400; r.happy+=2; r.army+=1; rLog(r,`${r.name} printed 400 new notes to pay its bills.`); } }
  if(r.style==='printer'&&r.trust<12&&r.bread>6&&(r.reformT||0)<r.t-30){ r.reformT=r.t; r.purity=100; r.printed=0; r.trust=35; r.happy=Math.max(10,r.happy-8); r.pop=Math.max(4,r.pop-2);
    rLog(r,`${r.name}'s money collapsed. It scrapped the old coins and issued a new one.`); toast(`${r.name}'s money collapsed. It is starting over with a new coin.`);
    lessonOnce('rivreform',`<b>Starting over.</b> When a currency collapses, governments often scrap it and issue a new one. In 1923 Germany replaced its worthless paper mark with the Rentenmark, at one new mark for a trillion old ones. Savers lost everything; borrowers' debts vanished.`); }
  if(r.style==='sound'&&r.t%9===0){ r.trust=Math.min(95,r.trust+2); }
  if(r.style==='green'&&r.t%9===0){ r.nature=Math.min(100,r.nature+2); }
  if(r.style!=='green'&&r.t%12===0) r.nature=Math.max(30,r.nature-(r.style==='printer'?4:2));
  // prices follow the money: less silver or more notes → more coins per loaf
  const inflation=(100/Math.max(10,r.purity))*(1+r.printed/(1500+r.pop*60));
  r.bread=+(2*inflation*(r.style==='green'?.95:1)).toFixed(2);
  if(r.style==='printer'&&inflation>1.3) r.trust=Math.max(5,r.trust-1.2);
  // living standards: wages lag prices; nature helps food
  const lag=Math.max(0,r.bread-2)*6; const natureBonus=(r.nature-60)/12;
  r.happy=clamp(r.happy+(60+natureBonus-lag-r.happy)*.12,5,95);
  r.food=Math.max(0,r.food+r.pop*(1.2+r.nature/200)-r.pop*1.1);
  const cap=10+A*8+(r.style==='green'&&A>=4?6:0)-(r.style==='green'&&A<=2?3:0);
  if(r.t%3===0){ if(r.happy>50&&r.trust>25&&r.food>r.pop*15&&r.pop<cap) r.pop++; else if((r.happy<35||r.bread>3.5||r.food<r.pop*3)&&r.pop>5) r.pop--; }
  r.army=Math.max(1,Math.min(r.army,Math.round(r.pop/2)+4)); }
function playerStats(){ return {name:`Your village`,pop:myVillagers().length,bread:+(typeof newsBread==='function'?newsBread():2*G.P/100).toFixed(2),trust:Math.round(G.trust),happy:Math.round(G.happy),nature:G.natureS??(typeof natureScore==='function'?natureScore():70),army:G.ents.filter(e=>e.owner==='p'&&(e.type==='guard'||e.type==='archer')).length}; }
// exchange rate: how many of their coins one of yours buys, from what bread costs in each place
const exRate=r=>+(r.bread/Math.max(.1,playerStats().bread)).toFixed(2);

/* ---------- events ---------- */
let offerEl=null, offerT=null;
function showOffer(title,text,btns){ if(!offerEl){ offerEl=document.createElement('div'); offerEl.id='offer'; offerEl.className='px'; document.querySelector('.stage').appendChild(offerEl); }
  offerEl.innerHTML=`<small>Neighbours</small><b>${title}</b><p>${text}</p><div class="of-b">${btns.map((b,i)=>`<button class="btn${i===0?' go':''}" data-o="${i}">${b[0]}</button>`).join('')}</div>`; offerEl.hidden=false;
  offerEl.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ const f=btns[+b.dataset.o][1]; offerEl.hidden=true; clearTimeout(offerT); f&&f(); });
  clearTimeout(offerT); offerT=setTimeout(()=>{ offerEl.hidden=true; },20000); }
function rivalEvent(){ const me=playerStats(); const rs=G.rivals; const r=pick(rs); const roll=Math.random();
  // migrants follow living standards
  const worse=rs.filter(x=>x.happy<me.happy-12&&x.pop>5); const better=rs.filter(x=>x.happy>me.happy+12);
  if(worse.length&&roll<.35){ const w=pick(worse); w.pop--; if(typeof ECHO_JOIN==='function') ECHO_JOIN(); toast(`A family arrived from ${w.name}. "Bread there costs ${w.bread.toFixed(2)}. We couldn't live on our wages."`); if(typeof logEvt==='function') logEvt(`A family moved here from ${w.name}, where bread costs ${w.bread.toFixed(2)}.`);
    lessonOnce('rivmig',`<b>People vote with their feet.</b> When money loses value, people leave for places where wages still buy bread. Millions left Venezuela after its currency collapsed in the late 2010s.`); return; }
  if(better.length&&roll<.5&&me.pop>8){ const b=pick(better); const v=myVillagers().filter(u=>!u.high&&u.job!=='attack'); if(v.length){ const u=pick(v); u.leaving=true; u.path=[]; b.pop++; toast(`${u.name||'A villager'} left for ${b.name}. "Life is easier there."`); if(typeof logEvt==='function') logEvt(`${u.name||'A villager'} moved to ${b.name}, where people are happier.`); } return; }
  // raids from a desperate, armed neighbour
  if(r.style==='printer'&&r.happy<35&&r.army>6&&r.rel<45&&roll<.75){ r.army-=3; G.warned=rnd(RAID_SIDES); if(typeof spawnRaid==='function') spawnRaid(); banner(`Raiders from ${r.name}! Their money is worthless and their soldiers are unpaid.`); rLog(r,`${r.name}'s unpaid soldiers raided your village.`);
    lessonOnce('rivraid',`<b>Unpaid soldiers.</b> When a government pays its army with money that keeps losing value, soldiers turn to plunder. In the 3rd century, as Rome's coins turned to copper, its armies repeatedly mutinied and made and unmade emperors.`); return; }
  // trade at the real exchange rate
  const rate=exRate(r); const theirs=Math.round(100*r.bread/2), yours=Math.max(10,Math.round(theirs/rate));
  if(G.res.money>=yours&&AGES[G.age].money){ showOffer(`Trade with ${r.name}`,`${r.name} offers 100 food for ${yours} of your ${resName('money')}. One of your coins buys ${rate} of theirs.`,
    [[`Accept`,()=>{ G.res.money-=yours; G.res.food+=100; r.rel=Math.min(100,r.rel+6); r.food=Math.max(0,r.food-100); rLog(r,`${r.name} sold you 100 food.`); toast(`Trade done with ${r.name}: +100 food.`); }],[`Decline`,()=>{}]]);
    if(rate>1.4) lessonOnce('rivfx',`<b>Exchange rates.</b> A coin that loses value buys less abroad too. When Printmark thins its coins, your sound coins buy more of theirs. In the 1990s many Latin Americans saved in US dollars instead of their own shrinking currencies, and Ecuador replaced its currency with the dollar in 2000.`); return; }
  // otherwise, news of their decisions
  const last=r.log[r.log.length-1]; if(last&&typeof logEvt==='function') logEvt(last); }
const _econRiv=econTick; econTick=function(){ _econRiv(); if(!G) return; rivalsInit(); const t=G.t|0;
  if(t%10===0) for(const r of G.rivals) rivalTick(r);
  if(G.t>=G.rivalNext&&$('#modal').hidden){ G.rivalNext=G.t+90+Math.random()*40; rivalEvent(); }
  if(t===300) lessonOnce('rivals',`<b>Your neighbours.</b> Silverhold, Printmark and Greenvale started exactly like you, but each sticks to one money policy. Open <b>Neighbours</b> in the top bar to compare bread prices, happiness and trust as the ages go by.`); };

/* ---------- the Neighbours screen ---------- */
function rivalsHtml(){ const me=playerStats(); const rows=[me,...G.rivals];
  const cell=(v,best,worst)=>`<td class="${v===best?'nb-good':v===worst?'nb-bad':''}">${v}</td>`;
  const line=(label,key,hi)=>{ const vals=rows.map(r=>typeof r[key]==='number'?Math.round(r[key]*(key==='bread'?100:1))/(key==='bread'?100:1):r[key]); const nums=vals.filter(v=>typeof v==='number'); const mx=Math.max(...nums), mn=Math.min(...nums); return `<tr><th>${label}</th>${vals.map(v=>cell(v,hi?mx:mn,hi?mn:mx)).join('')}</tr>`; };
  return `<span class="yr">Neighbours</span><h2>Same start, different money</h2>
  <table class="nb"><tr><th></th>${rows.map(r=>`<th>${r.name}</th>`).join('')}</tr>
   <tr><th>Policy</th><td>Your choices</td>${G.rivals.map(r=>`<td class="nb-pol">${RIVAL_POLICY[r.style]}</td>`).join('')}</tr>
   ${line(`People`,'pop',true)}${line(`Bread price`,'bread',false)}${line(`Happiness`,'happy',true)}${line(`Trust`,'trust',true)}${line(`Nature`,'nature',true)}${line(`Soldiers`,'army',true)}
   <tr><th>Friendship</th><td>—</td>${G.rivals.map(r=>`<td>${Math.round(r.rel)}</td>`).join('')}</tr>
   <tr><th>Exchange rate</th><td>1</td>${G.rivals.map(r=>`<td>${exRate(r)}</td>`).join('')}</tr>
   <tr><th>Latest</th><td>—</td>${G.rivals.map(r=>`<td class="nb-pol">${r.log.length?r.log[r.log.length-1]:`Nothing new.`}</td>`).join('')}</tr>
   <tr><th></th><td></td>${G.rivals.map((r,i)=>`<td><button class="btn" data-g="${i}">Send a gift (50 food)</button></td>`).join('')}</tr></table>
  <div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`; }
function openRivals(){ rivalsInit(); pause(true); modal(rivalsHtml(),wireRivals); }
function wireRivals(el){ el.querySelector('#ok').onclick=closeModal; el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{ const r=G.rivals[+b.dataset.g]; if(G.res.food<50){ toast(`Not enough food.`); return; } G.res.food-=50; r.food+=50; r.rel=Math.min(100,r.rel+12); rLog(r,`You sent ${r.name} 50 food as a gift.`); modal(rivalsHtml(),wireRivals); }); }
(function(){ const b=document.createElement('button'); b.className='btn'; b.id='rivBtn'; b.textContent='Neighbours'; b.title='Compare your village with Silverhold, Printmark and Greenvale';
  b.onclick=()=>{ if(G) openRivals(); }; const tools=$('#tools'); tools.insertBefore(b,$('#logBtn')?$('#logBtn').nextSibling:tools.firstChild); })();

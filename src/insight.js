/* ===================== INSIGHT · the player's character report, unlocked chapter by chapter =====================
   Everything the game has recorded about the player (each answer in the decision chain, quiz results,
   which systems the village drifted into, how riots were handled, crimes, debt, who owns the houses,
   acting on false news) is read back as a character report. It opens in five chapters, one per
   milestone (each new age, and the end of the game), so reaching the next age is also a reason to
   find out more about yourself. Each chapter starts with a short thinking test, partly built from
   the player's own decisions, and three chapters carry a deeper lesson on money and power:
   who is behind central banks, debt as leverage, and how the very rich pay less tax. Claims made by
   commentators are labelled as theirs and set beside what is documented and what critics say. */

/* ---------- reading the player ---------- */
const INS_KW={
  control:/ban|seiz|nationalis|full power|guards|crush|police|capital controls|close the|soldiers|forbid|arrest|exile/i,
  free:/legal|free|open|let them|market|vote|negotiate|commons|share|trade|council|choose/i,
  now:/print|borrow|loan|give in|pay them off|fast|quick|take the money|spend|debase|thin/i,
  later:/save|reserve|wait|slow|gold standard|plant|school|teach|invest in|build up|refuse/i,
  risk:/bitcoin|stake|shares|invest|gamble|bet|borrow|loan|lightning|experiment|legal tender|float/i,
  safe:/gold|dollar|peg|keep|refuse|stay|careful|no thanks|decline/i,
  take:/tax|take a cut|bond|slave|sell|pump it|evict|rent|look the other way|fee/i,
  give:/give|share|commons|help|feed|cooperative|non-profit|charity|free|gift|wergild|judges/i };
function insChoices(){ return (G.chain||[]).map(e=>e.choice||''); }
function insAxis(a,b){ const cs=insChoices(); let x=0,y=0; for(const c of cs){ if(INS_KW[a].test(c)) x++; if(INS_KW[b].test(c)) y++; } return [x,y]; }
function insTraits(){ const s=G.sys||{}, rq=(G.chain||[]).filter(e=>e.kind==='riot');
  const riotForce=rq.filter(e=>/guards/i.test(e.choice)).length, riotTalk=rq.filter(e=>/negotiate|give in/i.test(e.choice)).length;
  const pct=(x,y,bx=0,by=0)=>{ const X=x+bx, Y=y+by; return X+Y?Math.round(100*Y/(X+Y)):50; };
  let [c,f]=insAxis('control','free'); const control=100-pct(c+(s.state||0)/2+(s.cartel||0)/3+(s.tech||0)/3+riotForce*2, f+(s.market||0)/2+(s.commons||0)/2+riotTalk*2);
  let [n,l]=insAxis('now','later'); const later=pct(n+(G.riotGiveIn||0)*2+(G.notes>G.reserves*2?2:0), l+(G.vault&&Object.values(G.vault).some(v=>v>0)?2:0)+((G.camps||0)>0?1:0));
  let [r,sf]=insAxis('risk','safe'); const risk=100-pct(r+((G.stakes||0)>0?2:0), sf);
  let [t,g]=insAxis('take','give'); const give=pct(t+(G.bondLaw==='allowed'?3:0)+Math.max(0,(G.elite||20)-30)/10, g+(s.commons||0)/2);
  const ql=G.quizLog||[]; const learn=ql.length?Math.round(100*ql.reduce((a,b)=>a+b,0)/ql.length):null;
  const fooled=(G.chain||[]).filter(e=>e.kind==='news'&&/Believed/.test(e.choice)&&e.verdict==='false').length;
  const checked=(G.chain||[]).filter(e=>e.kind==='news'&&/Didn't/.test(e.choice)&&e.verdict==='false').length;
  return {control, later, risk, give, learn, fooled, checked, riotForce, riotTalk, n:(G.chain||[]).length}; }
const INS_ARCH=[
  {k:'strong', t:x=>x.control>=60&&x.later<50, n:`The Strongman`, d:`You reach for control and quick results. Order comes fast under you, but people stop telling you the truth.`},
  {k:'planner', t:x=>x.control>=60&&x.later>=50, n:`The Planner`, d:`You like control, and you use it for long-term goals. Your village is built to a design. The risk: plans can't see what people on the ground know.`},
  {k:'pioneer', t:x=>x.control<40&&x.risk>=60, n:`The Pioneer`, d:`You give people freedom and take big bets on new ideas. When it works, your village leaps ahead; when it fails, everyone feels it.`},
  {k:'steward', t:x=>x.control<40&&x.later>=55, n:`The Steward`, d:`You trust your people and think in decades. Growth is slower, but what you build tends to last.`},
  {k:'tycoon', t:x=>x.give<40&&x.risk>=55, n:`The Tycoon`, d:`You chase returns and let the strong keep what they win. The treasury grows; so does the gap between rich and poor.`},
  {k:'gardener', t:x=>x.give>=60&&x.later>=50, n:`The Gardener`, d:`You share and you plant for the future. People trust you, but you can be slow to defend what you've grown.`},
  {k:'pleaser', t:x=>x.control<45&&x.later<40, n:`The Crowd-pleaser`, d:`You give people what they want today. You're popular, but bills and problems pile up for later.`},
  {k:'prag', t:()=>true, n:`The Pragmatist`, d:`You don't stick to one style. You switch tools as the situation changes, which keeps you flexible, and sometimes hard to predict.`} ];
const insArch=x=>INS_ARCH.find(a=>a.t(x));

function insHabits(x){ const H=[]; const ch=G.chain||[];
  const fast=ch.filter(e=>INS_KW.now.test(e.choice||'')).length;
  if(fast>=3) H.push({n:`Reaching for the quick fix`, ev:`${fast} of your answers chose the fastest or cheapest option today.`, why:`Quick fixes often move the cost into the future: printed money comes back as higher prices, loans come back with interest.`, drill:`Before your next choice, ask: "And then what? And what happens after that?"`});
  if((G.riotGiveIn||0)>=2) H.push({n:`Rewarding the loudest`, ev:`You gave in to ${G.riotGiveIn} riots.`, why:`When pressure works, people learn to use pressure. Economists call this moral hazard.`, drill:`Ask: "What will people do next time if I say yes now?"`});
  if(x.riotForce>=2) H.push({n:`Force first`, ev:`You sent guards against your own people ${x.riotForce} times.`, why:`Force ends the noise, not the reason for it. Trust lost this way comes back slowly.`, drill:`Ask: "What is the crowd actually asking for, and is any of it fair?"`});
  if(x.fooled>=1) H.push({n:`Believing before checking`, ev:`You acted on ${x.fooled} news ${x.fooled>1?`stories that turned out to be false`:`story that turned out to be false`}.`, why:`False stories spread because they are exciting, not because they are true.`, drill:`Ask: "Who is the source, who benefits if I believe it, and can I check it somewhere else?"`});
  if(x.learn!=null&&x.learn<50&&(G.quizLog||[]).length>=4) H.push({n:`Rushing the details`, ev:`You got ${x.learn}% of the quick checks right on the first try.`, why:`Missing a detail is how people get fooled by numbers and headlines.`, drill:`Slow down for one more read of the question before you answer.`});
  const top=typeof sysTop==='function'?sysTop():null; if(top&&((G.sys||{})[top]||0)>=12) H.push({n:`One tool for every job`, ev:`Your choices kept leaning the same way: ${SYSN[top]}.`, why:`When we like one answer, we notice evidence for it and miss evidence against it. This is confirmation bias.`, drill:`Pick one decision and argue the opposite side as well as you can.`});
  if(!G.vault||!Object.values(G.vault).some(v=>v>0)) H.push({n:`No safety margin`, ev:`You haven't locked away any reserves in the Ledger.`, why:`Without a buffer, one bad harvest or raid turns into a crisis.`, drill:`Ask: "What is my plan if the worst week of the year happens now?"`});
  if(!H.length) H.push({n:`Weighing things up`, ev:`No strong bad habit showed in your choices so far.`, why:`Keep testing yourself: good habits slip when you're under pressure.`, drill:`Next time a choice looks obvious, find one reason it could be wrong.`});
  return H; }

/* ---------- thinking test questions ---------- */
const INS_THINK=[
  {q:`A bank's own report says low interest rates are good for everyone. What should a critical thinker ask first?`, o:[`Who benefits if people believe this?`,`How long is the report?`,`Does it have charts?`], a:0, w:`Start with incentives. Banks earn more when people borrow more, so their view may be honest but it isn't neutral.`},
  {q:`Printing money to pay everyone's debts makes people happy today. What should you ask next?`, o:[`What happens to prices next year?`,`Will they thank me?`,`Can I print it faster?`], a:0, w:`Second-order thinking: the first effect is relief, the second is often inflation.`},
  {q:`Villages with more banks are richer. Does that prove banks make villages rich?`, o:[`Yes, the numbers show it`,`No: rich villages may attract banks, so the cause could run the other way`,`Only if the banks are big`], a:1, w:`Two things moving together (correlation) doesn't show which causes which (causation).`},
  {q:`Someone disagrees with your decision. What's the strongest way to test your own view?`, o:[`Explain their argument at its best, then answer it`,`Find a weak version of their argument and beat that`,`Ignore them`], a:0, w:`This is called steelmanning. If your view survives the best counter-argument, it's worth more.`},
  {q:`A viral post says one family secretly owns every central bank. What do you do?`, o:[`Share it quickly`,`Check primary sources, like the central banks' own annual reports`,`Believe it if many people share it`], a:1, w:`Central banks publish who owns them. Many viral claims fall apart when you check the original documents.`},
  {q:`You've spent 300 coins on a mine that isn't working. Should you spend 100 more?`, o:[`Yes, or the 300 coins are wasted`,`Decide only on what the next 100 coins will bring`,`Always quit`], a:1, w:`The 300 coins are gone whatever you do. That pull to keep going is the sunk-cost trap.`},
  {q:`Every bitcoin millionaire you hear about bought early. Does that prove buying early always pays?`, o:[`Yes`,`No: you rarely hear from the people who lost`,`Only for bitcoin`], a:1, w:`Survivorship bias: the winners tell their story, the losers go quiet.`},
  {q:`An adviser earns a fee every time you trade. Why might they tell you to trade often?`, o:[`Because their pay depends on it`,`Because trading is always smart`,`Because the law says so`], a:0, w:`Follow the incentives. Advice can be sincere and still tilted by how the adviser is paid.`} ];

function insOwnQ(){ const ch=(G.chain||[]).filter(e=>(e.later||[]).length&&!(G.ins.usedQ||{})[e.t+'|'+e.id]); if(!ch.length) return null;
  const e=pick(ch); (G.ins.usedQ=G.ins.usedQ||{})[e.t+'|'+e.id]=1; const right=e.later[0];
  const pool=(G.chain||[]).filter(x=>x!==e).flatMap(x=>[...(x.later||[]),...(x.now||[])]).filter(t=>t&&t!==right);
  const fill=[`A wave of new families moved in from the coast.`,`The river flooded and washed away the mill.`,`Merchants from the east refused your coins.`,`Wolves came down from the hills.`];
  const wrong=[...new Set(pool)].sort(()=>Math.random()-.5).slice(0,2); while(wrong.length<2) wrong.push(fill[wrong.length+Math.floor(Math.random()*2)]);
  const o=[right,...wrong].sort(()=>Math.random()-.5);
  return {q:`At "${e.title}", you chose "${e.choice}". Which of these happened later because of it?`, o, a:o.indexOf(right), w:`Your decision log records it: "${right}". Big choices often show their results long after you make them.`, own:true}; }

/* ---------- lessons on money and power ---------- */
const INS_LESSON={
 cb:{t:`Who is behind the central bank?`, pages:[
  `<h3>The claim</h3><p>Simon Dixon, a former banker who became a bitcoin investor and wrote <i>Bank to the Future</i> (2012), argues three things: most money is created by private banks as debt; central banks exist mainly to protect that banking system; and if you follow who owns the big banks, you keep arriving at the same few giant investment firms. These are his arguments. Below is what can be checked, and what critics say.</p>`,
  `<h3>What is documented</h3><ul><li><b>Banks create most money.</b> When a bank makes a loan, it types new money into the borrower's account. The Bank of England confirmed this in 2014 ("Money creation in the modern economy").</li><li><b>The US Federal Reserve is a hybrid.</b> Its 12 regional banks are legally owned by member commercial banks, which must buy their stock. That stock can't be sold, pays a capped dividend, and doesn't give normal shareholder control. Member banks elect 6 of each regional bank's 9 directors. The Board of Governors in Washington is a government agency appointed by the President and confirmed by the Senate. Profits after dividends go to the Treasury.</li><li><b>Ownership differs by country.</b> The Bank of England has been state-owned since 1946. Japan's government holds 55% of the Bank of Japan; the rest trades on the stock market. Swiss National Bank shares are listed, mostly held by cantons and cantonal banks. The Bank of Italy is owned by Italian banks, insurers and pension funds. South Africa's Reserve Bank has private shareholders and no state stake.</li><li><b>The central banks' bank.</b> The Bank for International Settlements in Basel is owned by about 63 central banks and has legal immunities in Switzerland.</li><li><b>Who owns the big banks.</b> The largest shareholders of most big US banks are usually Vanguard, BlackRock and State Street. They hold the shares for millions of savers but vote them. Vanguard is also one of BlackRock's biggest shareholders.</li></ul>`,
  `<h3>How it connects, in Dixon's view</h3><p>When big banks get into trouble, central banks lend to them or buy their assets, as in 2008 and 2020. That protects banks' shareholders and lenders, while everyone else pays through bailouts or rising prices: "profits are private, losses are public". New money reaches banks and asset owners first, so they gain before prices rise. Economists call this the Cantillon effect.</p><h3>The other side</h3><p>Defenders say central bank independence stops politicians from printing money before elections, that the Fed's member-bank stock is more like a membership fee than ownership, and that index funds mostly own shares on behalf of pension savers. Critics on both the left and the right answer that independence also means less accountability to voters.</p>`,
  `<h3>Myth check</h3><p>A popular story says one banking family secretly owns every central bank. That is false, and it is an old conspiracy myth with antisemitic roots. Ownership is public: most central banks list their shareholders in their annual reports, and big banks list theirs in public filings.</p><h3>Check it yourself</h3><ul><li>Bank of England Quarterly Bulletin, 2014 Q1: "Money creation in the modern economy"</li><li>Federal Reserve FAQ: "Who owns the Federal Reserve?"</li><li>The BIS annual report: list of member central banks</li><li>Any big bank's annual proxy statement: its largest shareholders</li><li>Simon Dixon, <i>Bank to the Future</i>, for his full argument</li></ul>`],
  village:()=>`In your village: you issued ${Math.round(G.notes||0)} paper notes against ${Math.round(G.reserves||0)} in real reserves, and the Index fund owns ${Math.round(indexHouseShare()*100)}% of the houses.`,
  quiz:[{q:`According to the Bank of England (2014), where does most money in the economy come from?`, o:[`The central bank's printing presses`,`Commercial banks making loans`,`Gold mines`], a:1, w:`Most money is bank deposits, created when banks lend.`},
        {q:`Who legally owns the 12 regional US Federal Reserve banks?`, o:[`The President`,`Member commercial banks, through stock they can't sell`,`One private family`], a:1, w:`Member banks must hold the stock, but it carries capped dividends and limited control.`}]},
 debt:{t:`Debt as leverage`, pages:[
  `<h3>Leverage multiplies</h3><p>You buy a 100,000 house with 20,000 of your own money and an 80,000 loan. If the price rises 10%, your 20,000 becomes 30,000: a 50% gain. If it falls 10%, your 20,000 becomes 10,000: a 50% loss. If it falls 20%, you have nothing left and still owe the loan. That is what happened to millions of homeowners in 2008.</p>`,
  `<h3>Debt is power, in both directions</h3><p>An old saying, often credited to the oil billionaire J. Paul Getty: "If you owe the bank 100 dollars, that's your problem. If you owe the bank 100 million dollars, that's the bank's problem." Small borrowers are at the lender's mercy. Big enough borrowers, like the banks that were "too big to fail" in 2008, can make the lender, or the government, rescue them.</p><h3>Buying companies with their own debt</h3><p>In a leveraged buyout, investors borrow most of the price of a company, then make the company itself carry that debt. In 2005 Toys "R" Us was bought this way; it then paid around 400 million dollars a year in interest, and it went bankrupt in 2017.</p>`,
  `<h3>Countries and debt</h3><p>Lenders to countries often set conditions. Greece's rescue loans from 2010 to 2018 came with spending cuts and sales of state assets. In 2017 Sri Lanka leased its Hambantota port to a Chinese state company for 99 years while struggling with debts. Some call that a "debt trap"; researchers such as Deborah Brautigam argue the lease was Sri Lanka's own choice to raise cash and the trap story is overstated. The United States, whose dollar the world needs, can borrow unusually cheaply: a French minister called this its "exorbitant privilege" in the 1960s.</p>`,
  `<h3>Tool or trap?</h3><p>The rich tend to borrow cheaply against assets to buy more assets that grow. The poor tend to borrow expensively for things that lose value, like cars and consumer credit, or payday loans that can cost several hundred percent a year. The same tool builds wealth or drains it, depending on what it buys and what it costs.</p><h3>Ask yourself</h3><p>Who holds the leverage in this deal, me or the lender? What happens if prices fall instead of rise?</p>`],
  village:()=>`In your village: the village owes ${Math.round(G.debt||0)} in debt, and ${(G.chain||[]).filter(e=>/loan|borrow|credit/i.test(e.choice||'')).length} of your answers involved borrowing.`,
  quiz:[{q:`You put 20,000 down on a 100,000 house. Prices fall 10%. What happened to your 20,000?`, o:[`It fell 10%`,`It fell 50%`,`It grew`], a:1, w:`The loan doesn't shrink, so the whole 10,000 loss comes out of your 20,000.`},
        {q:`Why could the biggest banks in 2008 get rescued when small borrowers couldn't?`, o:[`Their failure would have hurt everyone, which gave them leverage`,`They had better lawyers`,`Rescues are random`], a:0, w:`When a borrower is big enough, the lender and the government can't afford to let them fail.`}]},
 tax:{t:`How the very rich pay less tax`, pages:[
  `<h3>Avoiding is not evading</h3><p>Tax evasion, like hiding income, is a crime. Tax avoidance, using the rules to pay less, is legal. Most of what follows is legal, which is exactly why it is debated.</p><h3>Wages versus wealth</h3><p>Most workers' money is wages, taxed every paycheck. Most billionaires' money is in shares that grow in value, and in most countries a rise in value isn't taxed until you sell.</p>`,
  `<h3>Buy, borrow, die</h3><p>1. Buy assets that grow. 2. Don't sell them; borrow against them at low interest instead. A loan isn't income, so it isn't taxed. 3. Pass them on at death. In the US, heirs get a "step-up in basis": the gain made during your life is never taxed.</p><p>In 2021 ProPublica, using leaked tax data, reported that the 25 richest Americans paid about 13.6 billion dollars in federal income tax from 2014 to 2018 while their wealth grew 401 billion: a "true tax rate" of 3.4%. Critics answer that growth in wealth isn't income, so the comparison is unfair. Both sides agree the law allows it.</p>`,
  `<h3>More tools</h3><ul><li><b>Lower rates on investment gains.</b> In the US the top rate on long-term gains is 20%, against 37% on wages. In 2011 Warren Buffett wrote that he paid 17.4% of his income in federal tax, a lower share than anyone else in his office.</li><li><b>Carried interest.</b> Many fund managers' pay is taxed as investment gains, not wages.</li><li><b>Profit shifting.</b> Companies book profits in low-tax countries, as with the "Double Irish" scheme, closed by 2020.</li><li><b>Offshore trusts and shell companies.</b> The Panama Papers (2016) and Pandora Papers (2021) showed how they are used, some legally, some to hide crimes. Economist Gabriel Zucman estimated that about 8% of the world's household financial wealth sits in tax havens.</li></ul>`,
  `<h3>The other side</h3><p>In the US the top 1% of earners pay around 40% of all federal income tax. In 1990 about a dozen European countries taxed wealth; by 2020 only a few still did, partly because rich people moved away or hid assets. So the real debate is not whether the rich pay tax, but what should be taxed: income, gains when sold, or wealth itself.</p><h3>Ask yourself</h3><p>Who writes the tax rules, and who pays for the lobbyists who influence them?</p>`],
  village:()=>`In your village: the elite's share of power is ${Math.round(G.elite||0)}, the tax rate is ${G.taxRate??10}%, and ${G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&e.bonded).length} people live in bondage.`,
  quiz:[{q:`In "buy, borrow, die", why does borrowing against shares avoid tax?`, o:[`Loans aren't counted as income`,`The bank pays the tax`,`Nobody checks`], a:0, w:`Only income and sales are taxed; a loan is neither.`},
        {q:`What is the difference between tax avoidance and tax evasion?`, o:[`There is none`,`Avoidance uses the rules and is legal; evasion breaks them and is a crime`,`Evasion is legal for companies`], a:1, w:`That's why avoidance is a political debate, while evasion is a police matter.`}]} };

/* ---------- chapters and milestones ---------- */
const INS_CH=[
  {id:'sketch', age:2, t:`Who you are so far`, lesson:null},
  {id:'chain', age:3, t:`What your choices caused`, lesson:'cb'},
  {id:'debt', age:4, t:`You and debt`, lesson:'debt'},
  {id:'tax', age:5, t:`You, wealth and fairness`, lesson:'tax'},
  {id:'full', age:6, t:`Your full analysis`, lesson:null} ];
const insInit=()=>{ G.ins=G.ins||{unl:{},done:{},q:[]}; return G.ins; };
function insUnlock(id){ const I=insInit(); if(I.unl[id]) return; I.unl[id]=G.t; I.q.push(id); }
const _econIns=econTick; econTick=function(){ _econIns(); if(!G||G.over) return; const I=insInit();
  for(const c of INS_CH) if(G.age>=c.age&&!I.unl[c.id]) insUnlock(c.id);
  const busy=!$('#modal').hidden||G.riot||G.ents.some(e=>e.type==='raider'&&e.owner==='enemy');
  if(I.q.length&&!busy&&G.t-(I.lastShow||-99)>20){ I.lastShow=G.t; insMilestone(I.q.shift()); } };
const _endGameIns=endGame; endGame=function(win){ const was=G.over; _endGameIns(win); if(was) return; insUnlock('full'); insInit().q=insInit().q.filter(x=>x!=='full');
  setTimeout(()=>{ const ch=$('#mbox .choices'); if(ch&&!ch.querySelector('#insEnd')){ const b=document.createElement('button'); b.className='btn go'; b.id='insEnd'; b.textContent=`Read your full character report`; b.onclick=()=>insTest('full'); ch.prepend(b); } },50); };

function insMilestone(id){ const c=INS_CH.find(x=>x.id===id); pause(true);
  modal(`<span class="yr">Milestone reached</span><h2>Chapter unlocked: ${c.t}</h2><p>Your character report has a new chapter, written from your own decisions${c.lesson?`, with a lesson on "${INS_LESSON[c.lesson].t}"`:''}. First, a three-question thinking test. Some questions are about what you actually did.</p>
    <div class="choices"><button class="btn go" id="go">Take the test ▶</button><button class="btn" id="later">Later (Log → You)</button></div>`,
    el=>{ el.querySelector('#go').onclick=()=>insTest(id); el.querySelector('#later').onclick=closeModal; }); }

function insQuestions(id){ const c=INS_CH.find(x=>x.id===id), I=insInit(); const qs=[]; const own=insOwnQ(); if(own) qs.push(own);
  const seen=I.thinkSeen=I.thinkSeen||[]; const fresh=INS_THINK.map((q,i)=>i).filter(i=>!seen.includes(i)); const pickT=()=>{ const pool=fresh.length?fresh:INS_THINK.map((q,i)=>i); const i=pool.splice(Math.floor(Math.random()*pool.length),1)[0]; seen.push(i); return INS_THINK[i]; };
  qs.push(pickT()); if(c.lesson) qs.push(pick(INS_LESSON[c.lesson].quiz)); while(qs.length<3) qs.push(pickT()); return qs.slice(0,3); }
function insTest(id){ pause(true); const qs=insQuestions(id); let i=0, score=0;
  const show=()=>{ const q=qs[i]; modal(`<span class="yr">Thinking test · ${i+1} / ${qs.length}</span><h2 class="ins-q">${escH(q.q)}</h2><div class="choices col">${q.o.map((o,k)=>`<button class="choice" data-o="${k}"><b>${escH(o)}</b></button>`).join('')}</div><p class="st-fb" id="fb"></p><div class="choices"><button class="btn go" id="nx" hidden>${i+1<qs.length?`Next ▶`:`See my score ▶`}</button></div>`,
    el=>{ let answered=false; el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ if(answered) return; answered=true; const k=+b.dataset.o, ok=k===q.a; if(ok) score++;
        b.classList.add(ok?'ok':'no'); if(!ok) el.querySelector(`[data-o="${q.a}"]`).classList.add('ok');
        el.querySelector('#fb').innerHTML=`<b>${ok?`Right.`:`Not quite.`}</b> ${escH(q.w)}`; el.querySelector('#nx').hidden=false; });
      el.querySelector('#nx').onclick=()=>{ i++; if(i<qs.length) show(); else done(); }; }); };
  const done=()=>{ const I=insInit(); I.done[id]={score, n:qs.length, t:G.t}; I.ct=I.ct||[]; I.ct.push(Math.round(100*score/qs.length));
    modal(`<span class="yr">Thinking test</span><h2>${score} / ${qs.length}</h2><p>${score===qs.length?`Sharp. You read the situation, not just the headline.`:score>=2?`Good. Read the explanations: each one is a habit you can practise.`:`Every expert started here. The explanations show the habit behind each answer.`}</p><div class="choices"><button class="btn go" id="rd">Read the chapter ▶</button></div>`,
      el=>el.querySelector('#rd').onclick=()=>insOpen(id)); };
  show(); }

/* ---------- the report ---------- */
function insBar(l,r,v){ return `<div class="ins-ax"><span>${l}</span><div class="ins-tr"><i style="left:${clamp(v,2,98)}%"></i></div><span>${r}</span></div>`; }
function insSketch(x){ const a=insArch(x); const top=typeof sysTop==='function'?sysTop():null;
  return `<div class="ins-arch"><small>Your style so far</small><b>${a.n}</b><p>${a.d}</p></div>
   ${insBar(`Freedom`,`Control`,x.control)}${insBar(`Now`,`Later`,x.later)}${insBar(`Careful`,`Risk-taking`,x.risk)}${insBar(`Keep`,`Share`,x.give)}
   <p class="ins-src"><span>Read from ${x.n} decisions.</span>${top?` <span>Your village leans toward: ${SYSN[top]}.</span>`:''}${x.learn!=null?` <span>Quick checks right on the first try: ${x.learn}%.</span>`:''}</p>`; }
function insChainHtml(){ const ch=(G.chain||[]); if(!ch.length) return `<p><i>No decisions recorded yet.</i></p>`;
  const first=ch[0].before, now=CH_STATS(); const d=(k,l)=>`<div><span>${l}</span><b>${first[k]}</b><i>→</i><b>${now[k]}</b></div>`;
  let swing=null, sv=0; for(let i=0;i<ch.length-1;i++){ const a=ch[i].before, b=ch[i+1].before; const v=(b.trust-a.trust)+(b.happy-a.happy); if(Math.abs(v)>Math.abs(sv)){ sv=v; swing=ch[i]; } }
  const links=ch.filter(e=>(e.later||[]).length).slice(-4).map(e=>`<li><b>${escH(e.choice)}</b> <small class="ins-t">${escH(e.title||"")}</small><br>→ <span>${escH(e.later[0])}</span></li>`).join('');
  return `<div class="st-delta">${d('pop',`People`)}${d('trust',`Trust`)}${d('happy',`Happiness`)}${d('money',`Treasury`)}</div>
   ${swing?`<p><b>Your biggest turning point:</b> <span class="ins-t">${escH(swing.choice)}</span> · <span class="ins-t">${escH(swing.title||'')}</span><br><span>${sv>0?`Trust and happiness went up by ${Math.abs(Math.round(sv))} points before your next decision.`:`Trust and happiness went down by ${Math.abs(Math.round(sv))} points before your next decision.`}</span></p>`:''}
   ${links?`<p><b>Choices that came back later:</b></p><ul class="ins-ul">${links}</ul>`:`<p>None of your choices has come back to bite you yet. Some take time.</p>`}`; }
function insHabitsHtml(x){ return insHabits(x).map(h=>`<div class="ins-h"><b>${h.n}</b><p><i>What we saw:</i> ${h.ev}</p><p><i>Why it matters:</i> ${h.why}</p><p class="ins-dr">Practise: ${h.drill}</p></div>`).join(''); }
function insLessonHtml(k,p){ const L=INS_LESSON[k]; return `<div class="ins-lz"><span class="yr">${L.t} · ${p+1} / ${L.pages.length}</span>${L.pages[p]}${p===L.pages.length-1?`<p class="ins-vil">${L.village()}</p>`:''}</div>`; }
function insCT(){ const c=insInit().ct||[]; return c.length?`Critical thinking: ${c.map(v=>v+'%').join(' → ')}`:''; }
let insPg=0;
function insOpen(id,pg){ pause(true); const I=insInit(); if(!I.unl[id]&&!(id==='full'&&G.over)) return insYou(); if(!I.done[id]) return insTest(id);
  const c=INS_CH.find(x=>x.id===id), x=insTraits(); insPg=pg||0; let body='';
  if(id==='sketch') body=insSketch(x)+`<h3>Your thinking habits</h3>`+insHabitsHtml(x).split('</div>').slice(0,2).join('</div>')+'</div>';
  if(id==='chain') body=insChainHtml();
  if(id==='debt') body=`<p>${INS_LESSON.debt.village()}</p>`+insBar(`Now`,`Later`,x.later)+insBar(`Careful`,`Risk-taking`,x.risk);
  if(id==='tax') body=`<p>${INS_LESSON.tax.village()}</p>`+insBar(`Keep`,`Share`,x.give)+insBar(`Freedom`,`Control`,x.control);
  if(id==='full') body=insSketch(x)+`<h3>What your choices caused</h3>`+insChainHtml()+`<h3>Your thinking habits</h3>`+insHabitsHtml(x)+`<p class="ins-src">${insCT()}</p>`;
  const L=c.lesson, np=L?INS_LESSON[L].pages.length:0;
  modal(`<span class="yr">Your character report · ${INS_CH.indexOf(c)+1} / ${INS_CH.length}</span><h2>${c.t}</h2>
    ${L&&insPg>0?insLessonHtml(L,insPg-1):body+(L?`<p class="ins-next">This chapter also has a lesson: <b>${INS_LESSON[L].t}</b></p>`:'')}
    <div class="choices">${L&&insPg>0?`<button class="btn" id="pp">◀</button>`:''}${L&&insPg<np?`<button class="btn go" id="np">${insPg===0?`Read the lesson ▶`:`▶`}</button>`:''}<button class="btn" id="you">All chapters</button><button class="btn" id="ok">Back to the game</button></div>`,
    el=>{ const q=s=>el.querySelector(s); if(q('#pp')) q('#pp').onclick=()=>insOpen(id,insPg-1); if(q('#np')) q('#np').onclick=()=>insOpen(id,insPg+1); q('#you').onclick=insYou; q('#ok').onclick=closeModal; }); }
const insAgeName=a=>AGES[a]?AGES[a].name:'';
function insYouHtml(){ const I=insInit(); return `<h2>Your character report</h2><p class="ins-src">Each new age unlocks a chapter, written from your own decisions. ${insCT()}</p><div class="ins-chs">${INS_CH.map((c,i)=>{ const u=!!I.unl[c.id]||(c.id==='full'&&G.over), d=I.done[c.id];
    return `<button class="ins-c${u?'':' lock'}" data-ch="${c.id}" ${u?'':'disabled'}><small>Chapter ${i+1}</small><b>${u?c.t:`Locked`}</b><span>${u?(d?`Test: ${d.score} / ${d.n}`:`Take the test to read it`):`Reach the ${insAgeName(c.age)} to unlock`}</span>${c.lesson&&u?`<em>${INS_LESSON[c.lesson].t}</em>`:''}</button>`; }).join('')}</div>`; }
function insYou(){ pause(true); modal(`<div class="log-tabs"><button class="btn" data-tab="events">Events</button><button class="btn" data-tab="chain">Decisions</button><button class="btn" data-tab="ledger">Ledger</button><button class="btn go" data-tab="you">You</button></div>`+insYouHtml()+`<div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`,
  el=>{ wireTabs(el); el.querySelector('#ok').onclick=closeModal; el.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>insOpen(b.dataset.ch)); }); }
const _wireTabsIns=wireTabs; wireTabs=function(el){ const bar=el.querySelector('.log-tabs'); if(bar&&!bar.querySelector('[data-tab="you"]')) bar.insertAdjacentHTML('beforeend',`<button class="btn" data-tab="you">You</button>`);
  _wireTabsIns(el); const y=el.querySelector('[data-tab="you"]'); if(y) y.onclick=insYou; };

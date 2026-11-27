/* ===================== OPEN LEDGER · the 2026 portal ===================== */
// Age 5 now ends at a portal instead of requiring nodes
AGES[5].sub = `The dollar century, 1944–2026`;
AGES[5].upNeed = ['commons'];
AGES[5].upText = `Needs a Commons Hall, 300 food, 225 wood, 1,500 dollars. Opens the 2026 portal.`;
QUESTS[5] = [
  {t:`Grey-suited Index agents buy your houses. Click one to refuse its offer`, done:()=>!!G.flags.refused},
  {t:`Build a Commons Hall to protect nearby houses`, done:()=>count('commons')>=1},
  {t:`Build a Bitcoin Node (useful if you pick the Open Ledger door)`, done:()=>count('node')>=1},
  {t:`Click the Town Center and open the 2026 portal`, done:()=>G.age>=6}];

// path-specific buildings
Object.assign(BLD, {
  survey:{name:`Resource Survey Center`, age:6, path:['venus'], w:3, h:3, hp:500, time:22, cost:{wood:150, metal:100}, icon:'globe', desc:`Tracks every resource and every need in the region. The heart of a resource-based economy.`, lesson:`<b>The Venus Project's first step:</b> survey all of Earth's resources, then design production to meet human needs directly, without money or markets.`},
  automation:{name:`Automated Factory`, age:6, path:['venus'], w:3, h:3, hp:500, time:24, cost:{metal:150, wood:60}, icon:'factory', usesEnergy:1, desc:`Robots make goods. Uses 1 energy. Frees villagers from work.`},
  habitat:{name:`Circular Habitat`, age:6, path:['venus'], w:3, h:3, hp:400, time:18, cost:{wood:80, metal:60}, pop:10, icon:'house', desc:`A ring of homes around shared gardens, as in Jacque Fresco's circular city designs. +10 population.`},
  vfarm:{name:`Vertical Farm`, age:6, path:['venus'], w:2, h:2, hp:250, time:14, cost:{metal:60}, icon:'grain', usesEnergy:1, desc:`Stacked indoor growing beds. Uses 1 energy. Steady food, no soil needed.`},
  learning:{name:`Learning Center`, age:6, path:['venus'], w:2, h:2, hp:300, time:16, cost:{wood:100}, icon:'temple', desc:`With work automated, people learn, invent and explore. Happiness up.`},
  cbdcledger:{name:`Central Digital Ledger`, age:6, path:['cbdc'], w:3, h:3, hp:900, time:24, cost:{metal:100, money:300}, icon:'bank', actions:['expire','freeze','caps','offline'], desc:`Every payment in your town passes through this one database. Money here can be programmed.`, lesson:`<b>A CBDC is digital cash issued directly by the central bank.</b> Whether it protects privacy depends entirely on how it's designed.`},
  smartgrid:{name:`Smart Meter Grid`, age:6, path:['cbdc'], w:2, h:2, hp:250, time:12, cost:{metal:60}, icon:'up', energy:2, desc:`+2 energy, and it reports everyone's usage. Privacy falls.`},
  camera:{name:`Surveillance Tower`, age:6, path:['cbdc'], w:1, h:1, hp:150, time:8, cost:{metal:30}, icon:'people', desc:`Watches the streets. Stops protests nearby, but people feel watched.`},
});
BLD.earthship.path=['ledger']; BLD.miner.path=['ledger'];
BUILD_ORDER.push('survey','automation','habitat','vfarm','learning','cbdcledger','smartgrid','camera');

Object.assign(ACTIONS, {
  expire:{label:`Expiring stimulus`, sub:`+600 credits that must be spent within 90 days. Prices rise.`, run(){ G.res.money+=600; G.pol+=4; G.happy+=4; G.privacy-=2; lessonOnce('expire',`<b>Programmable money</b> can be set to expire, forcing people to spend instead of save. Possible with a CBDC; impossible with cash or bitcoin.`); }},
  freeze:{label:`Freeze protesters' wallets`, sub:`Ends protests. Privacy −12, trust −8.`, run(){ G.privacy-=12; G.trust-=8; G.protest=0; G.flags.froze=true; lessonOnce('freeze',`<b>This has happened with bank accounts.</b> In February 2022 Canada used emergency powers to freeze the bank accounts of some convoy protesters. A CBDC would make such freezes instant.`); }},
  caps:{label:`Carbon spending caps`, sub:`Earth +6. Happiness −6, privacy −5.`, run(){ G.earth=Math.min(100,G.earth+6); G.happy-=6; G.privacy-=5; }},
  offline:{label:`Cash-like private tokens`, sub:`−200 credits. Privacy +15, control falls.`, run(){ if(!pay({money:200})) return; G.privacy=Math.min(100,G.privacy+15); G.flags.offline=true; lessonOnce('offline',`<b>Privacy by design.</b> Some proposed CBDCs, like the digital euro, promise offline payments with cash-like privacy. Critics ask how long such promises would last.`); }},
});

const PATHS = {
 ledger:{
  door:`The Open Ledger`, color:'#f7931a', tag:`Bitcoin + Blockchain Governance`,
  pitch:`Money nobody can print, accounts anyone can audit, rules changed only by broad consensus. Communities restore the land with clean energy, regenerative farms and Earthships.`,
  age:{n:6, name:`Age of the Open Ledger`, money:`Sats`, sub:`Door one · 2026–2050`, style:{wall:'#c48a5a',roof:'#5fa35a',trim:'#f7931a',dark:'#5a3a22'}, cloth:'#f7931a', tint:'rgba(160,255,170,0.04)'},
  quests:null, story:null, props:null,
  enter(){ G.res.money=Math.round(G.res.money/20); },
  won(){ return G.earth>=100 && indexHouseShare()<.2; },
 },
 venus:{
  door:`The Resource-Based Economy`, color:'#4fd1e8', tag:`The Venus Project`,
  pitch:`No money at all. Jacque Fresco's idea: survey Earth's resources, let automation produce what everyone needs, and share it. No prices, no profit, no debt.`,
  age:{n:6, name:`Age of Abundance`, money:null, sub:`Door two · 2026–2050`, style:{wall:'#e8f0f2',roof:'#4fd1e8',trim:'#2fae9e',dark:'#5a6a70'}, cloth:'#e8f0f2', tint:'rgba(180,240,255,0.06)'},
  quests:[
    {t:`Build a Resource Survey Center`, done:()=>count('survey')>=1},
    {t:`Build 2 Solar Arrays for energy`, done:()=>count('solar')>=2},
    {t:`Build an Automated Factory`, done:()=>count('automation')>=1},
    {t:`Build a Vertical Farm and a Circular Habitat`, done:()=>count('vfarm')>=1&&count('habitat')>=1},
    {t:`Build a Learning Center`, done:()=>count('learning')>=1},
    {t:`Meet 90% of everyone's needs`, done:()=>(G.needs||0)>=.9},
    {t:`Build the Polar Ice Lab`, done:()=>count('icelab')>=1},
    {t:`Restore Earth health to 100 with happiness 55+`, done:()=>G.earth>=100&&G.happy>=55}],
  story:[[`obol`,`Door two. Here I... don't exist. No money at all.`],[`ana`,`I'm Ana, a systems designer. We survey every resource, then design cities and factories to meet everyone's needs. No prices, no profit, no debt.`],[`obol`,`Watch two new meters: Needs met, and Planner power. Somebody still decides what the computers optimise for.`]],
  props:[
   {t:`What do people actually want?`, body:`The system gives everyone the same standard meals, clothes and homes. It's efficient, but some people want spicy food, some want to paint, some want a bigger workshop. Without prices, how does the planner find out?`,
    opts:[{l:`Let the planner decide what's optimal`, s:`Needs met +, happiness −10, Planner power +10.`, fx(){ G.happy-=10; G.elite+=10; G.needsBonus=(G.needsBonus||0)+.1; }},
          {l:`Create citizen feedback councils`, s:`Slower, but people are heard. Happiness +8, Planner power −5.`, fx(){ G.happy+=8; G.elite-=5; }}],
    lesson:`<b>The economic calculation problem.</b> Economists Ludwig von Mises and Friedrich Hayek argued that prices carry information about what people want and what things really cost. Without them, a planner is guessing. Supporters reply that modern data and sensors can fill the gap.`},
   {t:`Who programs the planner?`, body:`The engineers who built the resource system want sole control of its code, "to keep politics out of it".`,
    opts:[{l:`Engineers only`, s:`Fast decisions. Planner power +15.`, fx(){ G.elite+=15; }},
          {l:`Open source, public audits, rotating oversight`, s:`Planner power −10, trust +8.`, fx(){ G.elite-=10; G.trust+=8; }}],
    lesson:`<b>No system is free of politics.</b> Fresco argued that decisions could be derived from science. Critics point out that choosing what to optimise for is itself a value choice, and whoever controls the code holds power.`},
   {t:`Someone wants more than their share`, body:`A villager builds a private workshop with factory parts. Others are annoyed.`,
    opts:[{l:`Enforce equal allocation`, s:`Happiness −6.`, fx(){ G.happy-=6; G.elite+=5; }},
          {l:`Make more, so there's enough for everyone`, s:`−80 metal. Happiness +5.`, fx(){ G.res.metal=Math.max(0,G.res.metal-80); G.happy+=5; }}],
    lesson:`<b>The Venus Project bets on abundance:</b> if automation makes enough for everyone, there's little reason to hoard. Skeptics doubt everything can be made abundant, such as land with a view or a famous artist's time.`},
   {t:`A neighbouring town still uses money`, body:`Traders from a money-using town want your surplus food in exchange for silver.`,
    opts:[{l:`Trade with them`, s:`+150 metal. Some villagers start wanting money again.`, fx(){ G.res.metal+=150; G.happy-=3; }},
          {l:`Gift it, no strings`, s:`Trust +6.`, fx(){ G.trust+=6; }}],
    lesson:`<b>How do you get there from here?</b> A world without money would have to coexist with money-using societies during any transition. The Venus Project's documentary <i>The Choice Is Ours</i> (2016) makes the case for change; critics say the transition remains the missing piece.`}],
  enter(){ G.res.money=0; for(const h of houses()) h.owner='p'; G.elite=20; toast(`With money gone, the Index can't buy homes. Every house returns to its family.`); },
  tick(){ const a=count('automation'), v=count('vfarm'), f=G.ents.filter(e=>e.kind==='unit'&&e.job==='farm').length;
    const supply = a*4 + v*3 + count('regen')*2 + f*1 + count('survey')*2; const need = popUsed()*.6 + 3;
    G.needs = clamp(supply/need + (G.needsBonus||0), 0, 1.5);
    if(G.t%3<1){ if(energy()>=0){ G.res.wood+=a*2; G.res.metal+=a*1.5; G.res.food+=v*3; } }
    G.happy += (((G.needs-1)*25 + count('learning')*4 + count('habitat')*2 - Math.max(0,G.elite-40)*.3))*.01;
    G.elite = clamp(G.elite + .01, 0, 100); },
  won(){ return G.earth>=100 && (G.needs||0)>=.9 && G.happy>=55; },
 },
 cbdc:{
  door:`The Digital Control State`, color:'#e0524d', tag:`CBDC without privacy`,
  pitch:`Money stays, but it all lives in one central database. Payments are instant and taxes impossible to dodge. Money can also expire, be capped, or be frozen.`,
  age:{n:6, name:`Age of Digital Control`, money:`Credits`, sub:`Door three · 2026–2050`, style:{wall:'#3a4150',roof:'#1e2430',trim:'#e0524d',dark:'#11151c'}, cloth:'#2a2f38', tint:'rgba(110,130,200,0.12)'},
  quests:[
    {t:`Build the Central Digital Ledger`, done:()=>count('cbdcledger')>=1},
    {t:`Build a Smart Meter Grid and a Solar Array`, done:()=>count('smartgrid')>=1&&count('solar')>=1},
    {t:`Use one of the Ledger's programmable powers`, done:()=>G.privacy<70||!!G.flags.offline},
    {t:`Build a Regenerative Farm and an Upcycling Hub`, done:()=>count('regen')>=1&&count('recycler')>=1},
    {t:`Build the Polar Ice Lab`, done:()=>count('icelab')>=1},
    {t:`Restore Earth health to 100. How much privacy will be left?`, done:()=>G.earth>=100}],
  story:[[`obol`,`Door three. I'm still money, but now every coin is a line in one government database, and I can be programmed.`],[`index`,`EFFICIENCY IS UP 400%. TAX EVASION IS ZERO. PRIVACY IS AN OUTDATED SETTING.`],[`obol`,`Real central banks are testing digital currencies. Some designs protect privacy, some don't. This door shows what happens when they don't. Watch the Privacy meter.`]],
  props:[
   {t:`Programmable welfare`, body:`The ministry proposes that support payments can only be spent on "approved" items: food, rent, transit. No alcohol, no gambling, no donations to campaigns.`,
    opts:[{l:`Program the restrictions`, s:`Happiness −4, privacy −8, Elite +6.`, fx(){ G.happy-=4; G.privacy-=8; G.elite+=6; }},
          {l:`Keep money general-purpose`, s:`Trust +6.`, fx(){ G.trust+=6; }}],
    lesson:`<b>Programmable money can carry rules about how it's spent.</b> Supporters see targeted aid; critics see a tool for control.`},
   {t:`Negative interest on savings`, body:`To push people to spend during a slowdown, the central bank proposes charging a fee on digital balances. With cash gone, nobody can avoid it.`,
    opts:[{l:`Charge it`, s:`+300 credits to the state, prices rise, happiness −8.`, fx(){ G.res.money+=300; G.pol+=3; G.happy-=8; }},
          {l:`Don't`, s:`Trust +5.`, fx(){ G.trust+=5; }}],
    lesson:`<b>Cash sets a floor on interest rates,</b> because people can withdraw it. Several European central banks ran negative rates in the 2010s; a cashless CBDC would remove that floor.`},
   {t:`A social score`, body:`Link spending data to a "citizen score": good behaviour earns lower fees, bad behaviour higher ones.`,
    opts:[{l:`Introduce the score`, s:`Raiders and crime vanish. Privacy −20, happiness −10.`, fx(){ G.privacy-=20; G.happy-=10; G.elite+=8; }},
          {l:`Ban it by law`, s:`Privacy +8, trust +6.`, fx(){ G.privacy+=8; G.trust+=6; }}],
    lesson:`<b>Data plus money equals power.</b> Whoever can see every payment can reward and punish behaviour without passing a single new law.`},
   {t:`Allow cash and bitcoin alongside?`, body:`Citizens petition to keep paper cash and allow bitcoin, so people can opt out of the central ledger.`,
    opts:[{l:`Allow alternatives`, s:`Privacy +20, control falls. −200 credits in lost fees.`, fx(){ G.privacy+=20; G.res.money=Math.max(0,G.res.money-200); G.flags.offline=true; }},
          {l:`Only the digital credit`, s:`+200 credits. Privacy −10.`, fx(){ G.res.money+=200; G.privacy-=10; }}],
    lesson:`<b>Choice is the safeguard.</b> In January 2025 the US banned federal agencies from creating a retail CBDC; China's e-CNY, the Bahamas' Sand Dollar and the planned digital euro have gone the other way. Whether citizens can opt out shapes everything.`}],
  enter(){ G.privacy=70; G.protest=0; },
  tick(){ const cams=count('camera'), grid=count('smartgrid'), led=count('cbdcledger');
    G.privacy = clamp(G.privacy - (cams*.03 + grid*.015 + led*.02), 0, 100);
    G.happy += (-(Math.max(0,60-G.privacy))*.004 - cams*.01);
    if(G.privacy<40 && !G.flags.offline){ G.protest=(G.protest||0)+1; if(G.protest===20){ banner(`Protests! People want their privacy back. Freeze wallets, or offer private tokens at the Ledger.`); } if(G.protest>20){ G.happy-=.08; if(cams) G.protest=Math.max(0,G.protest-cams*.5); } }
    if(G.t%10<1) G.res.money+=Math.round(popUsed()*2); },
  won(){ return G.earth>=100; },
 },
};
const PATH_PORTRAITS = { ana:{name:`Ana, systems designer`, draw(x){ x.fillStyle='#0a0f1c'; x.fillRect(0,0,16,16); x.fillStyle='#2a1a14'; x.fillRect(3,1,10,6); x.fillStyle='#b07850'; x.fillRect(4,4,8,9); x.fillStyle='#1a1424'; x.fillRect(5,7,2,2); x.fillRect(9,7,2,2); x.fillRect(6,11,4,1); x.fillStyle='#4fd1e8'; x.fillRect(2,13,12,3); x.fillRect(3,6,1,1); }} };

// endings
function pathEnding(){ const p=G.path, idx=Math.round(indexHouseShare()*100), priv=Math.round(G.privacy||0), pp=Math.round(G.elite);
  if(p==='ledger') return `<span class="yr">2050 · door one</span><h2>The ice is coming back</h2><p>Earth health is 100. Homes belong to the people who live in them (the Index owns ${idx}%), and nobody can print your money.</p>
    <p class="fact">Strengths: money nobody can debase, open books, rules changed only by consensus. Weak spots: price swings, and the burden of being your own bank. This ending is a hopeful scenario, not a forecast.</p>`;
  if(p==='venus') return `<span class="yr">2050 · door two</span><h2>Abundance, by design</h2><p>Automation meets ${Math.round((G.needs||0)*100)}% of everyone's needs, Earth health is 100, and nobody has used money in years. Planner power ended at ${pp}.</p>
    <p class="fact">Strengths: no debt, no rent-seeking, production aimed at real needs. Weak spots: no Venus Project city has ever been built, economists doubt planning without prices can know what people want, and power concentrates in whoever runs the system.</p>`;
  return `<span class="yr">2050 · door three</span><h2>${priv<30?'A clean, quiet cage':'A careful digital state'}</h2><p>Earth health is 100 and the economy runs smoothly. Privacy ended at ${priv}.${priv<30?' Every purchase is recorded, every protest can be switched off with a click.':' You kept some ways for people to opt out.'}</p>
    <p class="fact">Strengths: instant payments, no tax evasion, precise policy. Weak spots: whoever controls the ledger can see, limit, expire or freeze anyone's money. Design choices, like offline privacy and keeping cash, decide which future you get.</p>`; }

const LEDGER6 = {age:AGES[6], quests:QUESTS[6], story:STORY[6]};
function applyPath(p){ const P=PATHS[p]; AGES[6]= p==='ledger'? LEDGER6.age : P.age; QUESTS[6]= P.quests||LEDGER6.quests; STORY[6]= P.story||LEDGER6.story; }
function openPortal(){ const nx=AGES[5]; if(!canAgeUp()){ toast(nx.upText); return; } pay(nx.up); G.portalSave=null; G.portalSave=JSON.stringify({...G, tiles:Array.from(G.tiles), uid}); showPortal(); }
let portalRAF=null;
function portalScene(c){ const x=c.getContext('2d'); let t=0; const doors=[['ledger',60],['venus',160],['cbdc',260]];
  const frame=()=>{ t++; for(let y=0;y<120;y++){ const f=Math.floor(y/15)/8; x.fillStyle=`rgb(${20+f*30|0},${10+f*12|0},${40+f*40|0})`; x.fillRect(0,y,320,1); }
    for(let i=0;i<40;i++){ if((i+(t>>3))%6){ x.fillStyle='rgba(255,255,230,.7)'; x.fillRect((i*97)%320,(i*41)%60,1,1); } }
    x.fillStyle='#1a1430'; x.fillRect(0,100,320,20);
    for(const [p,cxp] of doors){ const col=PATHS[p].color; const pulse=.5+.5*Math.sin(t/12+cxp);
      const g=x.createRadialGradient(cxp,66,2,cxp,66,40); g.addColorStop(0,col); g.addColorStop(1,'rgba(0,0,0,0)'); x.globalAlpha=.35+pulse*.3; x.fillStyle=g; x.fillRect(cxp-40,26,80,80); x.globalAlpha=1;
      x.fillStyle='#0b0f1a'; x.fillRect(cxp-17,34,34,68); x.fillStyle=col; x.fillRect(cxp-14,40,28,62); x.fillStyle='#0b0f1a'; x.fillRect(cxp-14,40,28,4); x.fillRect(cxp-14,40,4,8); x.fillRect(cxp+10,40,4,8);
      x.fillStyle='rgba(255,255,255,.55)'; for(let k=0;k<6;k++){ const a=t/20+k; x.fillRect(cxp+Math.cos(a)*9|0, 70+Math.sin(a*1.3)*20|0, 2, 2); } }
    x.fillStyle='#f4c542'; const ox=160+Math.sin(t/30)*4; x.fillRect(ox-4,104,8,8); x.fillStyle='#1a1424'; x.fillRect(ox-2,106,1,2); x.fillRect(ox+1,106,1,2);
    portalRAF=requestAnimationFrame(frame); }; frame(); }
function showPortal(){ pause(true);
  modal(`<span class="yr">2026 · the portal</span><h2>Three doors, three futures</h2><canvas id="portal" width="320" height="120" style="width:100%;image-rendering:pixelated;border:3px solid var(--edge)"></canvas>
    <p>The old money system is cracking. Where does your village go next? You can come back to this moment and try the other doors.</p>
    <div class="choices">${Object.entries(PATHS).map(([k,p])=>`<button class="choice" data-p="${k}" style="border-color:${p.color}"><b style="color:${p.color}">${p.door}</b><small>${p.tag}</small><small>${p.pitch}</small></button>`).join('')}</div>`,
    el=>{ portalScene(el.querySelector('#portal')); el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ cancelAnimationFrame(portalRAF); closeModal(); enterPath(b.dataset.p); }); }); }
function enterPath(p){ G.path=p; applyPath(p); G.age=6; G.qi=0; G.govIdx=0; G.govTimer=45; tileCache=null; bldCache={};
  G.P=100; G.Pc=100; G.coinF=1; G.wage=null; G.p10=[]; G.wageHist=[]; G.houseHist=[]; G.pol=0; G.priceHist=[100]; G.earth=Math.min(G.earth,35);
  PATHS[p].enter(); flashText(AGES[6].name); story(6); }
function backToPortal(){ const snap=G.portalSave; if(!snap) return; const s=JSON.parse(snap); uid=s.uid; delete s.uid; s.tiles=new Uint8Array(s.tiles); G=s; G.portalSave=snap; G.over=false; rebuildOcc(); tileCache=null; bldCache={}; applyPath('ledger'); showPortal(); }

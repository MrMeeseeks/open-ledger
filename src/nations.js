/* ===================== NATIONS · every game gets a different land, and choices push the village
   toward a different kind of economy =====================
   1) Each new game rolls a land: river valley, oil desert, cold north, rainforest, mountain
      kingdom or island. Each has things it's rich in and things it lacks. What you lack, you
      trade for (imports from the neighbours) or do without.
   2) From the Age of Coins on, an Export Works sells your land's special good to the world at a
      world price that swings. Rich exports draw foreign interest; too much can bring trouble.
   3) Crossroads: real turning points from history (oil, the petrodollar, chips, AI, planning,
      strongmen, cartels, bubbles, uranium, sanctions, foreign "liberators"), picked at random
      for your land. Each choice pushes your economy toward a system, and some come back later.
   4) The system you drift into (markets, a planned economy, a police state, a commons, a cartel
      state, or rule by machines) changes how the village works, and is shown in the top bar. */

const LANDS={
  valley:{n:`River Valley`, has:[`fresh water`,`farmland`], lacks:['metal'], exp:`Grain Wharf`, good:`grain`, foreign:0,
    d:`Good soil and a gentle river. Easy to feed people, but there is little metal in the ground.`},
  desert:{n:`Oil Desert`, has:[`oil`,`sunshine`], lacks:['water','wood'], exp:`Oil Wells`, good:`oil`, foreign:1,
    d:`Sand, sun and black oil seeping out of the ground. Water and wood are scarce. Powerful outsiders will want your oil.`},
  north:{n:`Cold North`, has:[`fresh water`,`timber`,`cold air`], lacks:['farmland'], exp:`Timber & Water Works`, good:`timber and water`, foreign:0,
    d:`Lakes, forests and long winters. Short summers mean poor harvests, but water and cold air are worth more than you think.`},
  jungle:{n:`Rainforest`, has:[`timber`,`herbs`,`rain`], lacks:['metal'], exp:`Spice & Timber Trade`, good:`spices and timber`, foreign:0,
    d:`Endless forest, rain and wild plants. Little metal. Some of those plants are worth a lot, and not always legally.`},
  mountain:{n:`Mountain Kingdom`, has:[`metal`,`uranium`], lacks:['farmland'], exp:`Uranium Mine`, good:`uranium`, foreign:1,
    d:`Ore and uranium in the rocks, thin soil on the slopes. Uranium can light cities or build bombs.`},
  island:{n:`Island Harbour`, has:[`fish`,`a harbour`], lacks:['wood','metal'], exp:`Harbour Trade`, good:`shipping`, foreign:0,
    d:`The sea on two sides. Little land, little wood or metal, so you must trade. Islands that trade well can become very rich.`},
};
const LACK_TXT={metal:`metal`, water:`fresh water`, wood:`wood`, farmland:`farmland`};
const SYSN={market:`Free market`, plan:`Planned economy`, state:`Police state`, commons:`Commons`, cartel:`Cartel state`, tech:`Machine rule`};
const landOf=()=>LANDS[G.land]||LANDS.valley;
const nLog=t=>{ if(typeof logEvt==='function') logEvt(t); };
function sysAdd(o){ G.sys=G.sys||{}; for(const [k,v] of Object.entries(o)) G.sys[k]=(G.sys[k]||0)+v; }
function sysTop(){ const s=G.sys||{}; const e=Object.entries(s).sort((a,b)=>b[1]-a[1]); if(!e.length||e[0][1]<6) return null; if(e[1]&&e[0][1]-e[1][1]<2) return null; return e[0][0]; }

/* ---------- 1. the land: rolled at a new game, applied to the map once ---------- */
const _newGameN=newGame; newGame=function(...a){ const r=_newGameN(...a); const ids=Object.keys(LANDS); G.land=ids[Math.floor(Math.random()*ids.length)]; G.landNew=1; G.sys={}; G.wp=100; return r; };
function dropRes(k,frac,test){ const rs=G.ents.filter(e=>e.kind==='res'&&e.k===k&&!e.rich&&!e.fish&&(!test||test(e))); for(const e of rs) if(Math.random()<frac) G.ents=G.ents.filter(x=>x!==e); }
function freeTile(x,y){ return x>0&&y>4&&x<MW-1&&y<MH-1&&!G.ents.some(e=>(e.kind==='res'||e.kind==='bld')&&x>=e.tx-1&&x<e.tx+e.w+1&&y>=e.ty-1&&y<e.ty+e.h+1); }
function lake(cx0,cy0,rx,ry){ for(let y=cy0-ry-1;y<=cy0+ry+1;y++) for(let x=cx0-rx-1;x<=cx0+rx+1;x++){ if(!freeTile(x,y)) continue; const d=((x-cx0)/rx)**2+((y-cy0)/ry)**2; const t=G.tiles[y*MW+x]; if(t===1||t===6||t===7) continue; if(d<=1) G.tiles[y*MW+x]=1; else if(d<=1.6) G.tiles[y*MW+x]=2; } }
function sprinkle(k,n,x0,y0,x1,y1,amt){ let c=0; for(let i=0;i<n*20&&c<n;i++){ const x=x0+Math.floor(Math.random()*(x1-x0)), y=y0+Math.floor(Math.random()*(y1-y0)); if(freeTile(x,y)&&passable(x,y)){ const r=addRes(k,x,y,amt); c++; if(k==='food') r.max=amt; } } return c; }
function applyLand(){ const L=G.land;
  if(L==='valley'){ dropRes('metal',.5); }
  if(L==='desert'){ for(let y=5;y<MH;y++) for(let x=0;x<38;x++){ const i=y*MW+x, t=G.tiles[i]; if((t===0||t===4)&&Math.sin(x*.5+y*.3)+Math.cos(y*.4)>-1.2) G.tiles[i]=2; }
    dropRes('wood',.7,e=>e.tx<38); dropRes('food',.5,e=>!e.fish); let n=0; for(let i=0;i<200&&n<7;i++){ const x=2+Math.floor(Math.random()*34), y=8+Math.floor(Math.random()*(MH-12)); if(G.tiles[y*MW+x]===2&&freeTile(x,y)){ G.tiles[y*MW+x]=9; n++; } } }
  if(L==='north'){ lake(6,30,3,2); lake(30,10,3,2); lake(34,40,2,2); sprinkle('wood',22,2,6,38,MH-2,100); }
  if(L==='jungle'){ for(let i=0;i<G.tiles.length;i++) if(G.tiles[i]===0&&Math.random()<.7) G.tiles[i]=4; sprinkle('wood',40,2,6,40,MH-2,100); dropRes('metal',.6);
    const trees=G.ents.filter(e=>e.kind==='res'&&e.k==='wood'); for(let i=0;i<6&&trees.length;i++){ const t=pick(trees); const s=freeSpot(t.tx-1,t.ty-1,t.tx+1,t.ty+1,10); if(s){ const r=addRes('herbs',s[0],s[1],30); r.plant='shroom'; r.max=30; } } }
  if(L==='mountain'){ sprinkle('metal',6,30,6,54,MH-4,300); let n=0; for(let i=0;i<300&&n<4;i++){ const y=8+Math.floor(Math.random()*(MH-12)); let x=40; while(x<MW-1&&!isMount(x,y)) x++; x-=2; if(x>30&&freeTile(x,y)&&passable(x,y)){ G.tiles[y*MW+x]=10; n++; } } }
  if(L==='island'){ for(let y=4;y<MH;y++) for(let x=0;x<3;x++) G.tiles[y*MW+x]=1; for(let y=MH-3;y<MH;y++) for(let x=0;x<MW;x++) if(G.tiles[y*MW+x]!==6) G.tiles[y*MW+x]=1; for(let y=4;y<MH-3;y++) G.tiles[y*MW+3]=2; for(let x=3;x<MW;x++) if(G.tiles[(MH-4)*MW+x]===0||G.tiles[(MH-4)*MW+x]===4) G.tiles[(MH-4)*MW+x]=2;
    G.ents=G.ents.filter(e=>!(e.kind==='res'&&(G.tiles[e.ty*MW+e.tx]===1))); dropRes('wood',.4); dropRes('metal',.5);
    let f=0; for(let y=8;y<MH-4;y+=3){ if(passable(3,y)){ const r=addRes('food',2,y,60); r.fish=true; r.max=60; f++; } } G.fish0=(G.fish0||0)+f; }
  rebuildOcc(); tileCache=null; G.forest0=Math.max(1,G.ents.filter(e=>e.kind==='res'&&e.k==='wood').length); }
const _buildTilesN=buildTiles; buildTiles=function(){ _buildTilesN(); if(!G||!tileCache) return; const x=tileCache.getContext('2d');
  for(let i=0;i<G.tiles.length;i++){ const t=G.tiles[i]; if(t!==9&&t!==10) continue; const X=(i%MW)*T, Y=Math.floor(i/MW)*T;
    if(t===9){ x.fillStyle='#d8c48a'; x.fillRect(X,Y,T,T); x.fillStyle='#1a1424'; x.fillRect(X+3,Y+5,10,6); x.fillRect(X+5,Y+4,6,8); x.fillStyle='#3a2f4a'; x.fillRect(X+5,Y+6,3,2); x.fillStyle='#6a5a8a'; x.fillRect(X+6,Y+6,1,1); }
    else { x.fillStyle='#8a8f80'; x.fillRect(X+2,Y+6,6,6); x.fillRect(X+8,Y+3,6,8); x.fillStyle='#7cff6a'; x.fillRect(X+4,Y+8,2,2); x.fillRect(X+10,Y+5,2,2); x.fillStyle='rgba(124,255,106,.25)'; x.fillRect(X+1,Y+2,14,11); } } };

/* ---------- 2. scarcity, imports, exports ---------- */
const _farmYieldN=farmYield; farmYield=function(f){ let m=1; const L=landOf(); const imp=G.imp||{};
  if(L.lacks.includes('water')&&!(imp.water>G.t)) m*=.7; if(L.lacks.includes('farmland')&&!(imp.farmland>G.t)) m*=.8; return _farmYieldN(f)*m; };
const IMPORT_FROM={water:`Greenvale`, farmland:`Greenvale`, wood:`Greenvale`, metal:`Silverhold`};
function importCost(){ return G.age>=2?{money:50+G.age*20}:{food:70}; }
for(const k of ['water','farmland','wood','metal']) ACTIONS['imp_'+k]={
  label:()=>k==='water'?`Import fresh water from ${IMPORT_FROM[k]}`:k==='farmland'?`Import grain from ${IMPORT_FROM[k]}`:`Import ${LACK_TXT[k]} from ${IMPORT_FROM[k]}`,
  sub:()=>`${costTxt(importCost())}. ${k==='water'||k==='farmland'?`Farms work normally for 4 minutes.`:`+150 ${LACK_TXT[k]}.`}`,
  need:()=>landOf().lacks.includes(k)&&!(k==='water'||k==='farmland'?(G.imp||{})[k]>G.t:false),
  run(){ if(G.embargo>G.t) return toast(`${IMPORT_FROM[k]} refuses to trade with you right now.`); if(!pay(importCost())) return; G.imp=G.imp||{};
    if(k==='water'||k==='farmland') G.imp[k]=G.t+240; else G.res[k]+=150; G.imports=(G.imports||0)+1;
    lessonOnce('imports',`<b>Nobody has everything.</b> No country has all it needs. Japan imports almost all its oil, Singapore buys much of its water from Malaysia, and Europe bought gas from Russia. Trade lets each place do what it's good at, but it also makes you depend on others, and they can use that against you.`); } };
BLD.tc.actions=[...(BLD.tc.actions||[]),'imp_water','imp_farmland','imp_wood','imp_metal'];
BLD.export={name:`Export Works`, age:2, w:2, h:2, hp:400, time:20, cost:{wood:150, metal:30}, icon:'market', desc:`Sells your land's special good to the world at the world price.`};
{ const i=BUILD_ORDER.indexOf('market'); BUILD_ORDER.splice(i>=0?i+1:BUILD_ORDER.length,0,'export'); }
function exportTick(t){ if(t%10) return; G.wp=clamp((G.wp||100)+(Math.random()-.5)*12+(100-(G.wp||100))*.05,40,220);
  const n=G.ents.filter(b=>b.type==='export'&&b.owner==='p'&&b.built>=1).length; if(!n) return; const L=landOf();
  let v=Math.round(4*n*G.wp/100*(L.foreign?1.6:1)*(G.libTake?.5:1)); if(G.sanction>G.t) v=Math.round(v*.4); G.res.money+=v; G.expTot=(G.expTot||0)+v;
  if(L.foreign) G.foreign=Math.min(100,(G.foreign||0)+.8*n);
  if(G.expTot>400) lessonOnce('dutch',`<b>The resource curse.</b> When one export brings easy money, other trades wither: the currency rises, farms and workshops can't compete, and power gathers around whoever controls the wells. Economists call it "Dutch disease", after the Netherlands' gas boom in the 1960s. Norway avoided the worst by saving its oil money in a fund for the future.`); }
const _gatherRateN=gatherRate; gatherRate=function(){ let m=1; const s=sysTop(); if(s==='plan') m*=.92; if(s==='tech') m*=1.15; if((G.expTot||0)>400&&!G.oilFund) m*=.94; return _gatherRateN()*m; };
function shockTick(t){ if(t%180||t<300) return; if(Math.random()<.3){ const up=Math.random()<.5; G.wp=clamp(G.wp*(up?1.8:.5),40,220);
  banner(up?`World prices for ${landOf().good} have shot up!`:`World prices for ${landOf().good} have collapsed.`);
  lessonOnce('oilshock',`<b>Price shocks.</b> In 1973 Arab oil producers cut supplies and the oil price quadrupled within months. In 1986 and again in 2014 it crashed. Countries that live on one export ride every swing: boom when prices soar, bust when they fall.`); } }

/* ---------- 3. crossroads: real turning points, picked at random for your land ---------- */
const XR=[
 { id:'x_oil', lands:['desert'], age:[2,3,4,5,6], title:`Oil under the sand`, watch:['coins','trust','happy'],
   scene:()=>`The black seeps are oil, and the world will pay for it. A foreign company offers to pump it for you, for a share. Others say the oil belongs to the people.`,
   choices:[ {l:`Save it in a fund for the future, like Norway`, s:`Slower money, lasting wealth.`, fx(){ G.oilFund=1; G.trust+=5; sysAdd({commons:2,plan:1}); }, out:()=>`Oil money goes into a fund. Your children's children will still get its interest.`},
    {l:`Let the foreign company pump it`, s:`Fast money. They keep most of it.`, fx(){ G.res.money+=250; G.elite+=6; G.foreign=(G.foreign||0)+15; sysAdd({market:2}); nLater(200,'bribes'); }, out:()=>`Money pours in. The company's men are seen dining with your officials.`},
    {l:`Nationalise it: the oil belongs to us`, s:`Outsiders won't like it.`, fx(){ G.trust+=6; G.happy+=4; G.foreign=(G.foreign||0)+30; sysAdd({state:1,plan:2}); nLater(240,'coup'); }, out:()=>`Crowds cheer. Far away, the company's owners call their government.`} ],
   plain:`Oil can make a country rich or ruin it. Norway saved its oil money in a fund now worth over a trillion dollars. Venezuela, with the world's largest oil reserves, spent its oil money and fell into hyperinflation when prices dropped. In 1951 Iran nationalised its oil; in 1953 Britain and the USA backed a coup that removed its prime minister, Mosaddegh.`,
   like:`Like winning the lottery: save it and it lasts, spend it and you may end up worse off.`,
   q:`How did Norway avoid the "oil curse"?`, opts:[`It sold all its oil at once`,`It saved oil money in a fund for the future`,`It banned oil`], a:1,
   why:[`Selling everything at once would crash the price and waste it.`,`Right. The fund turns a resource that runs out into savings that last.`,`Norway pumps plenty of oil. It just saves the money.`], idea:`Save the windfall`, remember:`A windfall saved lasts; a windfall spent can become a curse.` },
 { id:'x_petro', lands:['desert','valley','mountain'], age:[3,4,5,6], title:`Sell oil in whose money?`, watch:['coins','trust'],
   scene:()=>`A great power offers you protection: its soldiers will guard you if you sell your goods only in its currency, and keep your savings in its banks. Other nations are forming a bloc to trade in their own currencies instead.`,
   choices:[ {l:`Accept: their money, their protection`, s:`Safe, but they hold your savings.`, fx(){ G.raidTimer=(G.raidTimer||0)+300; G.res.money+=100; G.foreign=Math.max(0,(G.foreign||0)-10); sysAdd({market:2}); nLater(300,'freeze'); }, out:()=>`Raids slow down. Your savings sit in their banks, safe, as long as you stay friends.`},
    {l:`Join the bloc trading in its own currencies`, s:`Freedom, but the great power is angry.`, fx(){ G.trust+=3; sysAdd({state:1,plan:1}); nLater(150,'sanctions'); }, out:()=>`You sign with the bloc. The great power's newspapers start calling you dangerous.`},
    {l:`Trade with both, promise nothing`, s:`Clever, if it works.`, fx(){ sysAdd({market:1}); if(Math.random()<.5){ G.res.money+=60; toast(`Both sides court you with better deals.`); } else nLater(200,'sanctions'); }, out:()=>`You play both sides. It works until one of them makes you choose.`} ],
   plain:`In 1974 the USA and Saudi Arabia agreed that Saudi oil would be priced in dollars and the profits invested in US debt, in return for US protection. That helped keep the dollar the world's main money. Since the 2010s the BRICS countries and others have settled some trade in their own currencies, but the dollar is still used in most international payments.`,
   like:`Like a club that protects you, as long as you only shop with its card.`,
   q:`Why does it matter which currency oil is sold in?`, opts:[`It doesn't`,`Everyone who buys oil needs that currency, which makes it stronger and gives its issuer power`,`Oil is cheaper in dollars`], a:1,
   why:[`It matters a lot: demand for a currency is power.`,`Right. If the world needs your money to buy oil, your money is in demand everywhere.`,`The price is the same value; what changes is who benefits.`], idea:`Currency is power`, remember:`The money the world must use gives its issuer power.` },
 { id:'x_liberate', lands:['desert','mountain'], age:[4,5,6], need:()=>(G.foreign||0)>=35, title:`"We come to free you"`, watch:['coins','trust','happy'],
   scene:()=>`Warships of a great power appear off your coast. Their news says your rulers are cruel and they have come to free your people. Your own news says they have come for your ${landOf().good}. Last night their bombs hit your barracks. Both sides say the other is lying.`,
   choices:[ {l:`Follow the money: who gains if they win?`, s:`Check before you choose.`, fx(){ G.trust+=4; G.foreign=Math.max(0,(G.foreign||0)-20); sysAdd({commons:1}); G.res.money=Math.max(0,G.res.money-60); }, out:()=>`Your scribes find contracts already drafted: the "liberators'" companies would run the ${landOf().exp}. Some of your own rulers' crimes are real too. With the facts in hand, you rally allies and negotiate. They sail away with less than they wanted.`},
    {l:`Welcome the liberators`, s:`Peace, at a price.`, fx(){ G.libTake=1; G.elite+=8; G.trust-=6; sysAdd({market:1,state:1}); }, out:()=>`They install friendly rulers. Their companies take half of every export. The bombing stops, but the money goes abroad.`},
    {l:`Fight them`, s:`Costly. You keep what's yours.`, fx(){ G.res.money=Math.max(0,G.res.money-120); G.happy-=6; G.trust+=4; sysAdd({state:2}); if(typeof spawnRaid==='function'){ G.warned='north'; spawnRaid(); } }, out:()=>`Your soldiers fight. Many die on both sides. The warships leave, but the war has cost you dearly.`} ],
   plain:`Powerful countries have often given noble reasons for wars over resources. In 1953 the USA and Britain organised a coup in Iran after it nationalised its oil; the CIA admitted its role in 2013. In 2003 the USA invaded Iraq over weapons of mass destruction that were never found. Some interventions are argued to have saved lives, and some governments being attacked really are cruel. So ask who gains, and check what every side says.`,
   like:`Like a stranger who offers to "protect" your shop, and already has a key cut for your till.`,
   q:`What's the best first question when a war is sold as "liberation"?`, opts:[`Who will gain money or power if it happens?`,`Which side has the nicer flag?`,`What did my favourite news channel say?`], a:0,
   why:[`Right. Follow the money, then check the sources on all sides.`,`Flags tell you nothing about motives.`,`One channel is one side. Check several, and who owns them.`], idea:`Follow the money in war`, remember:`When a war is sold as rescue, ask who gains.` },
 { id:'x_chips', lands:['island','valley','north','mountain','desert','jungle'], age:[5,6], title:`Build a chip foundry?`, watch:['coins','trust'],
   scene:()=>`An engineer returns from abroad with a plan: a foundry that makes computer chips for the whole world. It will cost a fortune, and the state must back it for years before it pays.`,
   choices:[ {l:`Back it with state money`, s:`Expensive now, maybe huge later.`, fx(){ G.res.money=Math.max(0,G.res.money-200); G.chips=1; sysAdd({tech:3,plan:1}); nLater(240,'chipboom'); }, out:()=>`The foundry rises. For years it loses money. Then the world starts needing chips for everything.`},
    {l:`Let private investors decide`, s:`No risk to the treasury.`, fx(){ sysAdd({market:2}); if(Math.random()<.4){ G.chips=1; toast(`Investors backed the foundry after all.`); nLater(300,'chipboom'); } else toast(`Investors passed. The engineer went abroad again.`); }, out:()=>`It's up to the investors now.`},
    {l:`Just import chips`, s:`Cheap, but you depend on others.`, fx(){ G.res.money+=40; sysAdd({market:1}); }, out:()=>`Chips arrive by ship, cheaply, as long as the ships keep coming.`} ],
   plain:`In 1987 Taiwan's government helped Morris Chang found TSMC, a company that only makes chips designed by others. Today it makes most of the world's most advanced chips. That makes Taiwan so important to everyone that some call it a "silicon shield".`,
   like:`Like being the only bakery in town that can make a certain bread: everyone needs you.`,
   q:`Why can one chip maker matter to the whole world?`, opts:[`Chips are only for games`,`Almost everything modern needs advanced chips, and very few places can make them`,`Chips are cheap to make anywhere`], a:1,
   why:[`Chips run phones, cars, power grids and weapons.`,`Right. When something essential is made in only one place, that place gains power.`,`The most advanced chips are among the hardest things humans make.`], idea:`Being needed is power`, remember:`Make what everyone needs and few can make, and you matter.` },
 { id:'x_ai', lands:['island','valley','north','mountain','desert','jungle'], age:[5,6], need:()=>G.chips||(G.sys||{}).tech>=2, title:`The thinking machines`, watch:['coins','happy','trust'],
   scene:()=>`Your chip makers have built machines that can write, plan and see. Data halls full of them hum day and night, eating power${G.land==='north'?`, cooled cheaply by your cold air`:``}. Companies want to rent them. Workers wonder what they'll do.`,
   choices:[ {l:`Sell computing to the world`, s:`Huge profits. Huge power bills.`, fx(){ G.res.money+=300; G.elite+=8; sysAdd({tech:3,market:1}); nLater(200,'robots'); }, out:()=>`Your machines are rented by half the world. A few owners become fabulously rich.`},
    {l:`Regulate them and share the gains`, s:`Slower, fairer.`, fx(){ G.trust+=5; G.happy+=3; sysAdd({commons:2,tech:1}); }, out:()=>`The machines work for everyone, more slowly. A share of their profits goes to every household.`},
    {l:`Let the machines run the village`, s:`Efficient. Who's in charge?`, fx(){ sysAdd({tech:5}); G.trust-=4; nLater(150,'robots'); }, out:()=>`Decisions are faster now. Nobody is quite sure how they're made.`} ],
   plain:`NVIDIA began in 1993 making graphics chips for video games. Those chips turned out to be ideal for training AI, and by 2024 it was one of the most valuable companies in the world. Whoever owns the computing power, and the electricity and water it needs, gains a new kind of power.`,
   like:`Like owning every mill in the land when everyone suddenly needs flour.`,
   q:`Why did a video-game chip company become so valuable?`, opts:[`Games got expensive`,`Its chips were ideal for training AI, which everyone suddenly wanted`,`The government bought it`], a:1,
   why:[`Games were the start, not the reason for its later value.`,`Right. A tool built for one job became essential for a new one.`,`It's a private company.`], idea:`New tools, new power`, remember:`Owning the tools of a new age can make a few people very powerful.` },
 { id:'x_plan', lands:null, age:[3,4,5], title:`The state sets every price`, watch:['bread','food','happy'],
   scene:()=>`A bad harvest. Bread prices jump. A party of planners says: let the state decide what every farm grows and what everything costs. No more greed, no more chaos.`,
   choices:[ {l:`Let the planners run everything`, s:`Fixed prices. Will there be enough?`, fx(){ sysAdd({plan:4}); G.P=Math.max(60,G.P*.85); nLater(180,'famine'); }, out:()=>`Prices are frozen. Farms get quotas from the capital.`},
    {l:`Let prices rise; farmers will grow more`, s:`Painful now.`, fx(){ sysAdd({market:3}); G.happy-=4; G.res.food+=40; }, out:()=>`Bread is dear for a season. High prices pull grain in from everywhere, and next year farmers plant more.`},
    {l:`Feed the poor, leave prices free`, s:`Costs the treasury.`, fx(){ G.res.money=Math.max(0,G.res.money-80); G.happy+=4; sysAdd({commons:2,market:1}); }, out:()=>`Prices move, but nobody starves. The bill goes to the treasury.`} ],
   plain:`The Soviet Union planned its economy from Moscow for 70 years: factories hit quotas, but shops were often empty. China's Great Leap Forward (1958–1962) forced impossible farm quotas, and tens of millions died in the famine that followed. Prices carry information about what's scarce; when a planner fixes them, that information is lost.`,
   like:`Like one cook deciding the menu for a whole city without asking anyone what they're hungry for.`,
   q:`What do prices do that planners struggle to replace?`, opts:[`They make things expensive`,`They signal what's scarce and what people want`,`Nothing`], a:1,
   why:[`High prices hurt, but they also call for more supply.`,`Right. Prices are messages; planners have to guess.`,`Prices carry information millions of people act on.`], idea:`Prices are signals`, remember:`Fix the prices and you lose the signal.` },
 { id:'x_reform', lands:null, age:[4,5,6], need:()=>(G.sys||{}).plan>=3, title:`Open a market zone?`, watch:['coins','happy'],
   scene:()=>`Years of planning have kept everyone equal, and equally poor. A reformer proposes one special zone by the river where farmers and traders can sell freely and foreign firms can build factories.`,
   choices:[ {l:`Open the zone`, s:`"It doesn't matter if a cat is black or white."`, fx(){ sysAdd({market:3,plan:-1}); G.res.money+=150; G.elite+=5; nLater(200,'zoneboom'); }, out:()=>`Factories rise in the zone. Fishing huts become a city. Some people get rich far faster than others.`},
    {l:`Keep the plan`, s:`Equal and stable.`, fx(){ sysAdd({plan:2}); G.happy-=2; }, out:()=>`Nothing changes. The young start leaving for the neighbours.`} ],
   plain:`After 1978 Deng Xiaoping opened China to markets step by step. In 1980 the fishing town of Shenzhen became a Special Economic Zone; today it's a city of over 17 million. China's reforms lifted hundreds of millions of people out of poverty, while the Communist Party kept political control.`,
   like:`Like letting one stall in a strict school canteen sell what it likes, and watching the queue.`,
   q:`What did China's reforms after 1978 do?`, opts:[`Banned all trade`,`Let markets work in more and more places while the party kept control`,`Copied Norway`], a:1,
   why:[`They did the opposite.`,`Right. Markets grew, politics stayed in the party's hands.`,`China's path was its own.`], idea:`Markets inside a plan`, remember:`China mixed markets with one-party rule.` },
 { id:'x_strong', lands:null, age:[2,3,4,5,6], need:()=>G.trust<55||G.happy<45||(G.kills||0)>0, title:`A strongman offers order`, watch:['trust','happy','coins'],
   scene:()=>`Crime, protests and fear. A general stands up at the town centre: "Give me full power and I'll make this village safe and great again. No elections until the job is done."`,
   choices:[ {l:`Give him full power`, s:`Order, at what cost?`, fx(){ sysAdd({state:4}); G.trust+=6; G.happy-=4; nLater(240,'camps'); }, out:()=>`The streets are quiet. So are the newspapers. Some people disappear.`},
    {l:`Keep the councils, fix the problems`, s:`Slow and messy.`, fx(){ sysAdd({commons:2,market:1}); G.res.money=Math.max(0,G.res.money-50); G.trust+=2; }, out:()=>`You spend on guards and bread. It's slower, and you can still vote him out if he runs for office.`} ],
   plain:`After 1953 North and South Korea were equally poor. The North chose one family's rule and a planned economy; it now runs forced-labour camps and suffers famines. The South was ruled by generals for decades too, but opened to markets and became a democracy in 1987. Today South Korea's economy is many times larger.`,
   like:`Like giving one person every key in the house because you're scared of burglars.`,
   q:`What usually happens when one ruler gets unlimited power?`, opts:[`They give it back when the job is done`,`It's very hard to remove them, and dissent is silenced`,`Prices fall`], a:1,
   why:[`Few ever do.`,`Right. Without checks, power protects itself.`,`Economies under dictators often do worse over time.`], idea:`Checks on power`, remember:`Unlimited power rarely gives itself back.` },
 { id:'x_cartel', lands:['jungle','mountain','desert'], age:[3,4,5,6], title:`The herb that pays too well`, watch:['coins','trust','happy'],
   scene:()=>`A plant that grows wild here sells abroad for more than gold, and it's illegal there. Armed traders offer farmers ten times what grain pays. Some officials already take their money.`,
   choices:[ {l:`Ban it and send soldiers`, s:`War on the trade.`, fx(){ G.herbLaw='banned'; sysAdd({state:2}); G.res.money=Math.max(0,G.res.money-80); nLater(200,'cartelwar'); }, out:()=>`Soldiers burn fields. The traders buy guns.`},
    {l:`Legalise, tax and regulate it`, s:`Bring it into the light.`, fx(){ G.herbLaw='legal'; sysAdd({market:1,commons:1}); G.res.money+=60; G.trust+=2; }, out:()=>`The trade moves into shops that pay tax. The armed traders lose their best business. The neighbours aren't happy about it.`},
    {l:`Look the other way and take a cut`, s:`Easy money.`, fx(){ sysAdd({cartel:4}); G.res.money+=200; G.elite+=8; G.trust-=6; }, out:()=>`Money flows. So does fear. The traders now decide who gets elected.`} ],
   plain:`In the 1980s Colombia's Medellín cartel made billions smuggling cocaine to the USA, bribed and killed officials, and at times controlled whole regions. Bans can make a trade so profitable that criminals fight to control it, as Prohibition did with alcohol. Portugal took another route in 2001, treating drug use as a health problem instead of a crime.`,
   like:`Like a shop that's banned from opening: someone opens it in the alley anyway, and charges more.`,
   q:`Why can banning a popular product create powerful criminals?`, opts:[`Criminals are paid by the government`,`The ban makes the trade very profitable for anyone willing to break the law`,`Bans always work`], a:1,
   why:[`No: their money comes from customers.`,`Right. Risk raises prices, and profits buy guns and officials.`,`Bans reduce some use, but they rarely end a trade people want.`], idea:`Bans and black markets`, remember:`Ban something people want and its price, and its criminals, grow.` },
 { id:'x_bubble', lands:['island','valley','north'], age:[4,5,6], title:`Land prices to the moon`, watch:['coins','bread','happy'],
   scene:()=>`Your exports boomed for decades. Now land and shares rise every month. Banks lend to anyone who wants to buy, because prices "only go up". A rumour says the land under the palace is worth more than a whole foreign country.`,
   choices:[ {l:`Let it run: everyone's getting rich`, s:`Fun while it lasts.`, fx(){ G.res.money+=200; G.happy+=5; sysAdd({market:2}); nLater(160,'crash'); }, out:()=>`Everyone feels rich. Nobody wants to be the one who stops the party.`},
    {l:`Raise interest rates now`, s:`Ends the party early.`, fx(){ G.rate=(G.rate??3)+4; G.happy-=4; sysAdd({market:1,commons:1}); }, out:()=>`Borrowing gets expensive. Prices stop rising. People grumble, but the fall is gentle.`} ],
   plain:`Japan's exports made it rich after the war. By 1989 its land and share prices were so high that the land under the Imperial Palace in Tokyo was said to be worth more than all of California. The bubble burst in 1990, and Japan's economy barely grew for a decade, the "lost decade".`,
   like:`Like a game of musical chairs where everyone keeps buying chairs at higher prices.`,
   q:`What fed Japan's 1980s bubble?`, opts:[`Easy bank loans and the belief that prices only go up`,`Too few people`,`A tax on land`], a:0,
   why:[`Right. Cheap credit plus belief makes a bubble.`,`Population wasn't the cause.`,`Taxes would have slowed it down.`], idea:`Bubbles burst`, remember:`Cheap credit plus "prices only go up" ends in a crash.` },
 { id:'x_uranium', lands:['mountain'], age:[4,5,6], title:`What to do with the uranium?`, watch:['coins','trust','happy'],
   scene:()=>`Your miners dig up uranium. Engineers say it could light every home for a century. Generals say it could build a bomb no one would dare attack. Traders say: just sell it.`,
   choices:[ {l:`Build nuclear power plants`, s:`Cheap, clean power. Waste to store.`, fx(){ G.nuclear=1; G.happy+=3; sysAdd({tech:2,plan:1}); }, out:()=>`The lights stay on, the air stays clean. Somewhere, waste must be guarded for thousands of years.`},
    {l:`Build the bomb`, s:`No one will attack. Everyone will watch.`, fx(){ G.raidTimer=(G.raidTimer||0)+600; G.res.money=Math.max(0,G.res.money-200); sysAdd({state:3}); nLater(90,'sanctions'); }, out:()=>`Raiders stay away. Traders stay away too.`},
    {l:`Sell it abroad`, s:`Money now.`, fx(){ G.res.money+=220; G.foreign=(G.foreign||0)+15; sysAdd({market:2}); }, out:()=>`Buyers line up. You hope they only want it for power plants.`} ],
   plain:`France gets around 70% of its electricity from nuclear power, built after the 1973 oil shock. Countries that build nuclear weapons face sanctions and isolation, as North Korea and Iran have. Uranium is power in both senses.`,
   like:`Like finding a fire that can heat your home or burn down the street.`,
   q:`Why did France build so many nuclear plants after 1973?`, opts:[`To build bombs`,`To stop depending on imported oil after the oil shock`,`Uranium was free`], a:1,
   why:[`France's power plants were built for electricity.`,`Right. The oil shock showed how risky it was to depend on others for energy.`,`Uranium costs money too.`], idea:`Energy independence`, remember:`Depending on others for energy is a risk; countries pay a lot to avoid it.` },
 { id:'x_debt', lands:null, age:[3,4,5,6], need:()=>(G.debt||0)>0||G.res.money<80, title:`The foreign lender`, watch:['coins','happy','trust'],
   scene:()=>`The treasury is empty. A rich foreign fund offers a big loan, on conditions: cut spending on the poor, sell the public mills to private owners, and open your markets.`,
   choices:[ {l:`Take the loan and its conditions`, s:`Money now, belt-tightening.`, fx(){ G.res.money+=300; G.happy-=6; G.elite+=5; sysAdd({market:3}); }, out:()=>`The money arrives. Bread subsidies end. The rich do well; the poor protest.`},
    {l:`Refuse and default on old debts`, s:`Nobody will lend to you for years.`, fx(){ G.debt=0; G.trust-=6; G.embargo=G.t+240; sysAdd({state:1,commons:1}); }, out:()=>`You stop paying. Lenders and neighbours shut their doors for a while.`},
    {l:`Ask your own people to lend, with bonds`, s:`Slow, but you owe yourselves.`, fx(){ G.res.money+=120; G.trust+=3; sysAdd({commons:2}); }, out:()=>`Villagers buy bonds. You owe the money to your own people.`} ],
   plain:`Countries in trouble often borrow from the IMF, which lends on conditions such as spending cuts and selling state firms. Greece went through years of cuts after 2010. Argentina defaulted in 2001, then the biggest default ever, and was shut out of lending for years. Japan owes huge sums, but mostly to its own people.`,
   like:`Like a payday loan with a list of rules about how you must live.`,
   q:`Why does it matter who a country owes money to?`, opts:[`It doesn't`,`Foreign lenders can set conditions; owing your own people keeps the money and the decisions at home`,`Foreign loans are free`], a:1,
   why:[`It matters a great deal.`,`Right. Who holds your debt holds some power over you.`,`They come with interest and conditions.`], idea:`Who holds your debt`, remember:`Whoever holds your debt has a say in your future.` },
];
const XRBY={}; for(const s of XR){ s.need=s.need||(()=>true); XRBY[s.id]=s; }
STORIES.push(...XR.map(s=>({...s, need:()=>false})));
function xrEligible(s){ if((G.xrDone||{})[s.id]||(G.storyDone||{})[s.id]) return false; if(!s.age.includes(G.age)) return false; if(s.lands&&!s.lands.includes(G.land)) return false; try{ return s.need(); }catch(e){ return false; } }
function xrTick(t){ if(G.age<2||t<300||(G.xrNext&&G.t<G.xrNext)||!$('#modal').hidden||G.over) return; if((G.storyNext||0)-G.t<20&&(G.storyNext||0)>G.t) return;
  const el=XR.filter(xrEligible); if(!el.length) return; const s=pick(el); G.xrNext=G.t+220+Math.random()*80; (G.xrDone=G.xrDone||{})[s.id]=1; playStory(STORIES.find(x=>x.id===s.id)); }

/* ---------- 4. random follow-ups: the dice keep rolling ---------- */
function nLater(sec,k){ (G.nlater=G.nlater||[]).push({t:G.t+sec,k}); }
const NL={
  bribes(){ G.trust-=5; G.elite+=4; banner(`The oil company bribed your officials for a bigger share.`); nLog(`The foreign oil company was caught bribing officials.`); },
  coup(){ if(Math.random()<.5){ toast(`Foreign agents tried to stir up a coup. It failed.`); return; } G.trust-=10; G.happy-=6; sysAdd({state:2}); G.libTake=1; banner(`A coup! Foreign-backed officers seized the palace and handed the oil back to the company.`); nLog(`A foreign-backed coup took control of the oil.`); },
  freeze(){ if(Math.random()<.6) return; G.res.money=Math.max(0,G.res.money-150); banner(`Your protector froze your savings in its banks after a quarrel.`); lessonOnce('freeze',`<b>Frozen reserves.</b> Savings kept in another country's banks are only yours while that country agrees. In 2022 about half of Russia's foreign reserves were frozen by Western governments, and Afghanistan's reserves were frozen in 2021.`); },
  sanctions(){ G.sanction=G.t+300; G.embargo=G.t+180; banner(`Sanctions! The great power cut your banks off from world trade.`); nLog(`Sanctions cut the village off from world trade.`);
    lessonOnce('swift',`<b>Sanctions.</b> Most international payments go through a messaging network called SWIFT. Cutting a country's banks off from it, as with Iran in 2012 and many Russian banks in 2022, makes ordinary trade very hard. Sanctioned countries turn to barter, other currencies, gold or smuggling.`); },
  chipboom(){ G.res.money+=350; G.chips=1; banner(`The chip foundry is booming. The whole world needs your chips.`); },
  robots(){ const vs=freeV().slice(0,3); for(const u of vs){ u.state='strike'; u.strikeT=40; } G.happy-=6; banner(`Machines took over jobs at the mills. Workers are protesting.`);
    lessonOnce('robots',`<b>When machines take the jobs.</b> In 1811 English weavers called Luddites smashed the machines replacing them. Machines have destroyed jobs and created new ones ever since. The question is who owns the machines and who shares in what they make.`); },
  famine(){ if(Math.random()<.5){ toast(`The planners got this year's quotas right.`); G.res.food+=50; return; } G.res.food=Math.max(0,G.res.food-150); G.happy-=8; banner(`The quotas were wrong. Grain rotted in one place while people starved in another.`); nLog(`A famine followed the planners' quotas.`); },
  zoneboom(){ G.res.money+=250; G.elite+=5; banner(`The market zone is booming. A fishing village became a city.`); },
  camps(){ if(G.bondLaw==='allowed'||Math.random()<.5){ G.happy-=8; G.trust-=4; banner(`Critics of the general are being sent to labour camps.`); lessonOnce('camps',`<b>Labour camps.</b> Dictatorships often turn critics into unpaid workers: the Soviet Gulag held millions, and North Korea's camps still do. A police state and slavery often go together.`); } else toast(`The general kept order, and handed power back. That's rare.`); },
  cartelwar(){ G.kills=(G.kills||0)+1; G.trust-=6; G.happy-=6; banner(`The armed traders shot a judge who refused their bribes.`); if(typeof spawnRaid==='function'){ G.warned='south'; spawnRaid(); } },
  crash(){ G.res.money=Math.max(0,G.res.money-250); G.happy-=10; G.trust-=5; banner(`The bubble burst. Land and shares lost half their value overnight.`); nLog(`The land bubble burst.`); },
};
function laterTickN(){ if(!G.nlater||!G.nlater.length) return; const due=G.nlater.filter(l=>l.t<=G.t); G.nlater=G.nlater.filter(l=>l.t>G.t); for(const l of due) NL[l.k]&&NL[l.k](); }
function foreignTick(t){ if(t%60||G.age<3||(G.foreign||0)<60||Math.random()>.25) return; G.foreign-=15; if(typeof spawnRaid==='function'){ G.warned=pick(RAID_SIDES); spawnRaid(); }
  banner(`Armed groups, paid by outsiders who want your ${landOf().good}, are attacking.`);
  lessonOnce('proxy',`<b>Proxy wars.</b> When outside powers compete for a rich land, they often arm local groups instead of fighting each other directly. In the 1980s the USA, Pakistan and Saudi Arabia armed fighters against the Soviet army in Afghanistan; some of those weapons and fighters later turned on others. Riches attract guns.`); }

/* ---------- 5. the system you drift into ---------- */
const SYSLZ={
 market:`<b>A free-market economy.</b> Prices are set by buyers and sellers, and anyone can start a business. It grows fast and rewards risk, as in Hong Kong or the USA, but gaps between rich and poor grow too unless something checks them.`,
 plan:`<b>A planned economy.</b> The state owns the farms and factories and sets prices and quotas, as the Soviet Union and Mao's China did. It can build fast and keep prices fixed, but it misses what people actually want, and shortages follow.`,
 state:`<b>A police state.</b> One ruler or party controls everything: courts, news, money. North Korea is the extreme case. Order can come quickly; freedom, trust and growth usually go.`,
 commons:`<b>A commons.</b> Key things, like land, water or a fund, are shared and run for everyone, with markets for the rest. The Nordic countries mix markets with strong shared services; Norway's oil fund belongs to all its citizens.`,
 cartel:`<b>A cartel state.</b> Criminal traders control officials, judges and votes. Parts of Colombia in the 1980s, and some regions of Mexico today, show how drug money can capture a state.`,
 tech:`<b>Machine rule.</b> Machines and their owners decide more and more. Work gets faster, but if a few people own all the machines, they own the future. This one hasn't happened yet: you're seeing a possible future, not history.`};
function sysTick(t){ const s=sysTop(); if(s&&s!==G.sysShown){ G.sysShown=s; banner(`Your village is becoming a ${SYSN[s]}.`); nLog(`The village is becoming a ${SYSN[s]}.`); lessonOnce('sys_'+s,SYSLZ[s]); }
  if(t%10||!s) return; if(s==='market'){ G.res.money+=3; G.elite+=.1; } if(s==='plan'){ G.P+=(100-G.P)*.05; } if(s==='state'){ G.happy-=.15; G.res.money+=2; }
  if(s==='commons'){ G.happy+=.1; G.elite-=.1; } if(s==='cartel'){ G.res.money+=4; G.trust-=.1; if(Math.random()<.05) G.crimes=(G.crimes||0)+1; } if(s==='tech'){ G.happy-=.05; } }
const _hudNat=hud; hud=function(){ _hudNat(); if(!G||!G.land) return; const el=document.createElement('div'); el.className='rc'; const s=sysTop(); const L=landOf();
  el.title=`${L.n}. Rich in: ${L.has.join(', ')}. Short of: ${L.lacks.map(k=>LACK_TXT[k]).join(', ')}.${s?` Economy: ${SYSN[s]}.`:''}`;
  el.innerHTML=`<span style="color:#9ad0f0">⚑</span><b>${L.n}</b>${s?`<small>${SYSN[s]}</small>`:''}`; $('#res').appendChild(el); };

/* ---------- 6. hooks ---------- */
const _econN2=econTick; econTick=function(){ _econN2(); if(!G||G.over) return; const t=G.t|0;
  if(!G.land){ G.land='valley'; G.sys=G.sys||{}; } BLD.export.name=landOf().exp;
  if(G.landNew&&G.wildsInit){ G.landNew=0; applyLand(); const L=landOf();
    setTimeout(()=>{ if(!G) return; growCard(`Your land`,L.n,`Rich in ${L.has.join(', ')} · short of ${L.lacks.map(k=>LACK_TXT[k]).join(', ')}`,L.d); },1500);
    G.landLz=G.t+40; }
  if(G.landLz&&G.t>=G.landLz){ G.landLz=0; lessonOnce('land',`<b>Every land is different.</b> Your village sits in a ${landOf().n}. What a country has in the ground, and what it lacks, shapes its money, its friends and its enemies. Nobody starts equal: rich soil, oil, water or a good harbour change everything. What you lack you must trade for, or fight for.`); }
  exportTick(t); shockTick(t); xrTick(t); laterTickN(); foreignTick(t); sysTick(t); gClamp(); };

const _expandSouthN=expandSouth; expandSouth=function(){ if(G.land==='island') for(let y=MH-3;y<MH;y++) for(let x=4;x<39;x++) if(G.tiles[y*MW+x]===1) G.tiles[y*MW+x]=2; return _expandSouthN(); };

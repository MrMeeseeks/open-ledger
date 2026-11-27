/* ===================== MAKING · ores, the Codex of Making, power, companies, countries =====================
   1) Mining: a Mountain Mine (built against the mountain) is worked like a farm and produces metal
      forever. Every load of metal may turn up an ore: copper and tin first, then iron, silver,
      gold, coal, saltpetre, and in modern times silicon, lithium and rare earths. Ores are used to
      make things, or sold.
   2) The Codex of Making: about 45 things, from stone axes to AGI, in six ages. Each is locked until
      the village "discovers" it: the right ores found, the step before made, and an inspiration
      (a skilled villager, villagers who love a craft, an industry you encouraged, a building, a
      campaign). Weapons and armour change the village's power; tools, homes and industry change
      work, comfort and money. Some unlock new buildings: Factory, Corporate Tower, Data Centre.
   3) Companies: from the Age of Paper a Company House lets you found businesses as a sole
      proprietor, a partnership, a corporation, a non-profit, a co-operative or a cartel. Each form
      shares profit and risk differently.
   4) Countries: new crossroads drawn from real countries (dollarising, bitcoin as legal tender,
      instant payments, Islamic finance, capital controls, remittances), and a page that says which
      real country your village is coming to resemble. */

/* ---------- 1. mining and ores ---------- */
const ORES={copper:{n:`Copper`,age:1,w:5,p:3},tin:{n:`Tin`,age:1,w:3,p:4},iron:{n:`Iron`,age:2,w:5,p:4},silver:{n:`Silver`,age:2,w:2,p:10},gold:{n:`Gold`,age:2,w:1,p:18},
  coal:{n:`Coal`,age:3,w:5,p:3},saltpeter:{n:`Saltpetre`,age:3,w:2,p:6},silicon:{n:`Silicon`,age:5,w:4,p:6},lithium:{n:`Lithium`,age:5,w:2,p:12},rare:{n:`Rare earths`,age:5,w:1,p:20}};
const ORE_LZ={copper:`Copper was the first metal people learned to smelt, over 7,000 years ago. Soft, but it could be shaped into tools and coins.`,
  tin:`Mix nine parts copper with one part tin and you get bronze, harder than either. It was so important that an era is named after it.`,
  iron:`Iron ore is everywhere, but it needs a hotter fire. Once people mastered it, around 1200 BC, cheap iron tools and weapons spread fast.`,
  silver:`Silver became money across the ancient world. The Spanish silver mines of Potosí in the 1500s flooded Europe and China with coins.`,
  gold:`Gold doesn't rust and is rare. That is why it has been treasured, and used as money, for thousands of years.`,
  coal:`Coal burns hotter than wood. It powered the steam engines of the Industrial Revolution, and it still heats the planet.`,
  saltpeter:`Saltpetre is the key ingredient of gunpowder, invented in China in the 800s. Whoever had it, and guns, could beat armies of swords.`,
  silicon:`Silicon, refined from sand, is what computer chips are made of. The world's most valuable companies are built on it.`,
  lithium:`Lithium makes light, powerful batteries for phones and electric cars. Countries with lithium mines suddenly matter.`,
  rare:`Rare earths are 17 metals needed for magnets, motors and electronics. China mines and refines most of the world's supply.`};
BLD.mine={name:`Mountain Mine`, age:1, w:2, h:2, hp:400, time:16, cost:{wood:90}, farm:true, crop:'metal', icon:'store',
  desc:`Build it against the mountain. Villagers work it like a farm and dig metal forever. Miners find ores here more often.`,
  lesson:`<b>The mountain's riches.</b> Mines are where most of the world's metal comes from. A mine is capital: build it once and it produces for years, as long as people work it.`};
{ const i=BUILD_ORDER.indexOf('farm'); BUILD_ORDER.splice(i>=0?i+1:0,0,'mine'); }
const _canPlaceM=canPlace; canPlace=function(type,gx,gy){ if(!_canPlaceM(type,gx,gy)) return false;
  if(type==='mine'){ for(let y=gy-1;y<=gy+2;y++) for(let x=gx-1;x<=gx+2;x++) if(x>=0&&y>=0&&x<MW&&y<MH&&(G.tiles[y*MW+x]===MT||G.tiles[y*MW+x]===CAVE)) return true; return false; } return true; };
function oreFind(rich,who){ const pool=Object.entries(ORES).filter(([,o])=>o.age<=G.age); if(!pool.length) return; const sk=who?skillLv(who,'mining'):0;
  if(Math.random()>(rich?.35:.12)+sk*.04) return; let r=Math.random()*pool.reduce((a,[,o])=>a+o.w,0); let id=pool[0][0]; for(const [k,o] of pool){ r-=o.w; if(r<=0){ id=k; break; } }
  const n=1+Math.floor(Math.random()*(rich?3:2)); G.ores=G.ores||{}; G.oresFound=G.oresFound||{}; G.ores[id]=(G.ores[id]||0)+n;
  if(!G.oresFound[id]){ G.oresFound[id]=1; toast(`${who&&who.name?who.name:'A miner'} found ${ORES[id].n}! Open Log → Codex to see what it can make.`); if(typeof logEvt==='function') logEvt(`The first ${ORES[id].n.toLowerCase()} was found.`); lessonOnce('ore_'+id,`<b>${ORES[id].n}.</b> ${ORE_LZ[id]}`); } }
const _updM=updateUnit; updateUnit=function(u,dt){ const c0=u.carry?u.carry.n:0, k0=u.carry&&u.carry.k, st=u.state, tgt=u.target?byId(u.target):null; const r=_updM(u,dt);
  if(u.kind==='unit'&&u.owner==='p'&&k0==='metal'&&c0>0&&!u.carry){ oreFind(!!(tgt&&(tgt.rich||tgt.type==='mine'))||u.lastMine, u); u.lastMine=false; }
  if(u.state==='farm'&&tgt&&tgt.type==='mine') u.lastMine=true; return r; };

/* ---------- 2. the Codex of Making ---------- */
// i: inspiration, any one is enough. sk: a villager with that skill level; pa: villagers who love that craft; gr: an industry that grew; b: a building; cp: a campaign run; f: a test
const MK=[
 // Age 1 · Barter
 {id:'stone_axe',age:1,c:'tool',n:`Stone axes`,cost:{wood:20},i:[{sk:'wood',lv:1}],fx:{gather:.04},d:`Faster woodcutting and clearing.`,h:`Polished stone axes cleared Europe's forests for the first farms, about 6,000 years ago.`},
 {id:'spear',age:1,c:'weapon',n:`Hunting spears`,cost:{wood:30},i:[{sk:'forage',lv:1},{sk:'fish',lv:1}],fx:{power:1},d:`Power 1. Villagers and guards hit harder.`,h:`Spears are among the oldest weapons: wooden ones 300,000 years old were found in Germany.`},
 {id:'pots',age:1,c:'home',n:`Clay pots`,cost:{wood:15,food:10},i:[{pa:'bake'},{f:()=>G.land==='valley'}],fx:{food:1},d:`Food keeps longer: +1 food every 10 s.`,h:`Pottery let people store grain and oil, and trade them. Jars were early "containers" of value.`},
 {id:'loom',age:1,c:'home',n:`Hand looms`,cost:{wood:30},i:[{pa:'weave'}],fx:{happy:3},d:`Cloth for everyone. Happiness +3.`,h:`Weaving is at least 9,000 years old. Cloth was so valuable it was used as money in China and Africa.`},
 {id:'drums',age:1,c:'home',n:`Drums and flutes`,cost:{wood:15},i:[{pa:'music'}],fx:{happy:4},d:`Music after work. Happiness +4.`,h:`Bone flutes 40,000 years old show music is older than farming.`},
 {id:'kiln',age:1,c:'industry',n:`Kiln and bricks`,cost:{wood:40},i:[{sk:'build',lv:1}],fx:{build:.15},d:`Bricks: building and repairs 15% faster.`,h:`Fired bricks built the first cities of Mesopotamia and the Indus valley.`},
 {id:'copper_tools',age:1,c:'tool',n:`Copper tools`,cost:{wood:20},ores:{copper:5},i:[{sk:'mining',lv:1}],fx:{gather:.06},d:`Better tools: everyone gathers 6% faster.`,h:`Ötzi the Iceman, who died 5,300 years ago in the Alps, carried a copper axe.`},
 // Age 2 · Coins
 {id:'bronze',age:2,c:'tool',n:`Bronze tools`,cost:{wood:30},ores:{copper:8,tin:4},need:['copper_tools'],i:[{sk:'mining',lv:2},{gr:'smiths'}],fx:{gather:.08},d:`Hard, sharp tools: gathering 8% faster.`,h:`Tin was rare, so bronze needed long trade routes: some of the first international trade.`},
 {id:'bronze_sword',age:2,c:'weapon',n:`Bronze swords`,cost:{metal:30},ores:{copper:10,tin:5},need:['bronze','spear'],i:[{b:'barracks'},{gr:'smiths'}],fx:{power:2},d:`Power 2.`,h:`Bronze swords made professional soldiers possible, and so did the taxes to pay them.`},
 {id:'shields',age:2,c:'armour',n:`Bronze shields`,cost:{wood:30},ores:{copper:6,tin:3},need:['bronze'],i:[{b:'barracks'}],fx:{armour:1},d:`Armour 1: your fighters have 25% more health.`,h:`Greek hoplites fought in walls of shields; each citizen had to buy his own.`},
 {id:'plough',age:2,c:'tool',n:`Ox ploughs`,cost:{wood:60,metal:20},need:['copper_tools'],i:[{sk:'farm',lv:2}],fx:{farm:.15},d:`Farms yield 15% more.`,h:`The plough let one family feed several others, freeing people to become smiths, priests and traders.`},
 {id:'wheel',age:2,c:'industry',n:`Water wheels`,cost:{wood:80},need:['kiln'],i:[{gr:'mill'},{b:'canoe'},{sk:'build',lv:2}],fx:{gather:.05,food:1},d:`Mills grind grain: +5% work, +1 food every 10 s.`,h:`By 1086 England's Domesday Book counted over 5,000 water mills.`},
 {id:'scales',age:2,c:'industry',n:`Merchant's scales`,cost:{metal:10},ores:{silver:2},i:[{b:'market'},{gr:'changers'}],fx:{money:2},d:`Fair weights: +2 coins every 10 s from trade.`,h:`Cheating with scales was so common that ancient laws punished it as theft.`},
 {id:'abacus',age:2,c:'knowledge',n:`Abacus and ledgers`,cost:{wood:20},i:[{pa:'tinker'},{pa:'story'},{b:'temple'}],fx:{money:1,trust:2},d:`Better accounts: +1 coin every 10 s, trust +2.`,h:`Double-entry bookkeeping, spread from Venice in 1494, is still how every company keeps its books.`},
 {id:'iron_tools',age:2,c:'tool',n:`Iron tools`,cost:{wood:30},ores:{iron:8},need:['bronze'],i:[{sk:'mining',lv:3},{sk:'wood',lv:3}],fx:{gather:.1},d:`Cheap, strong tools: gathering 10% faster.`,h:`Iron was cheaper than bronze, so iron tools reached ordinary farmers, not only kings.`},
 {id:'iron_sword',age:2,c:'weapon',n:`Iron swords`,cost:{metal:40},ores:{iron:12},need:['iron_tools','bronze_sword'],i:[{b:'barracks'}],fx:{power:3},d:`Power 3.`,h:`Armies with iron weapons overran bronze-age kingdoms around 1200 BC.`},
 {id:'crossbow',age:2,c:'weapon',n:`Crossbows`,cost:{wood:40},ores:{iron:6},need:['iron_tools'],i:[{pa:'tinker'},{b:'tower'}],fx:{power:4},d:`Power 4. Easy to use: farmers could beat knights.`,h:`China used crossbows 2,400 years ago; a pope tried to ban them in 1139 for being too deadly.`},
 // Age 3 · Paper
 {id:'printing',age:3,c:'knowledge',n:`Printing press`,cost:{wood:60,metal:40},i:[{pa:'story'},{gr:'paper'}],fx:{trust:4,money:2},d:`Books and paper money: trust +4, +2 coins every 10 s.`,h:`Gutenberg's press (around 1450) made books cheap; paper money and newspapers followed.`},
 {id:'glass',age:3,c:'home',n:`Glass windows`,cost:{wood:40,metal:20},need:['kiln'],i:[{sk:'build',lv:3}],fx:{happy:3},d:`Light, warm homes: happiness +3.`,h:`In 1696 England taxed windows; people bricked them up, and "daylight robbery" got its name.`},
 {id:'steel',age:3,c:'industry',n:`Steel`,cost:{metal:30},ores:{iron:15,coal:10},need:['iron_tools'],i:[{sk:'mining',lv:3},{cp:'metal'}],fx:{gather:.08},d:`Steel tools: gathering 8% faster. Needed for blades and machines.`,h:`Bessemer's process (1856) made steel cheap, and with it railways, ships and skyscrapers.`},
 {id:'steel_blade',age:3,c:'weapon',n:`Steel blades`,cost:{metal:50},ores:{iron:10,coal:6},need:['steel','iron_sword'],i:[{b:'barracks'}],fx:{power:5},d:`Power 5.`,h:`Damascus and Japanese smiths made blades so good that their methods were secrets of state.`},
 {id:'plate',age:3,c:'armour',n:`Plate armour`,cost:{metal:60},ores:{iron:15,coal:5},need:['steel','shields'],i:[{b:'barracks'}],fx:{armour:2},d:`Armour 2: fighters have 50% more health.`,h:`A full suit of armour cost as much as a small farm. Only the rich could afford to be safe.`},
 {id:'compass',age:3,c:'knowledge',n:`Compass and charts`,cost:{metal:10},ores:{iron:4},i:[{gr:'shipyard'},{b:'canoe'}],fx:{money:3},d:`Ships trade further: +3 coins every 10 s.`,h:`The compass came from China; with it Europeans crossed oceans and built trading empires.`},
 {id:'gunpowder',age:3,c:'weapon',n:`Gunpowder`,cost:{metal:20},ores:{saltpeter:8,coal:6},need:['steel'],i:[{pa:'tinker'},{gr:'forgers'},{cp:'metal'}],fx:{power:6},d:`Power 6. The end of castles.`,h:`Invented in China in the 800s, gunpowder ended the age of knights and walls.`},
 {id:'musket',age:3,c:'weapon',n:`Muskets`,cost:{metal:40},ores:{iron:10,saltpeter:4},need:['gunpowder'],i:[{b:'barracks'}],fx:{power:8},d:`Power 8. Whoever has guns rules.`,h:`Gun-armed empires like the Ottomans, Mughals and Spain conquered huge lands in the 1500s.`},
 {id:'cannon',age:3,c:'weapon',n:`Cannons`,cost:{metal:80},ores:{iron:30,saltpeter:6},need:['musket'],i:[{b:'tower'}],fx:{power:9},d:`Power 9. Towers become fortresses.`,h:`In 1453 Ottoman cannons broke the walls of Constantinople that had stood for 1,000 years.`},
 // Age 4 · Gold
 {id:'steam',age:4,c:'industry',n:`Steam engine`,cost:{metal:80},ores:{iron:20,coal:20},need:['steel'],i:[{pa:'tinker'},{gr:'inventors'},{sk:'build',lv:3}],fx:{gather:.12},d:`Machines do the heavy work: gathering 12% faster.`,h:`James Watt's improved engine (1776) powered the Industrial Revolution.`},
 {id:'factory_sys',age:4,c:'industry',n:`The factory system`,cost:{wood:100,metal:60},need:['steam'],i:[{gr:'factory'},{pa:'weave'},{b:'company'}],unlock:'factory',d:`Unlocks the Factory building: companies produce far more.`,h:`Richard Arkwright's mill at Cromford (1771) brought workers and machines under one roof.`},
 {id:'rifle',age:4,c:'weapon',n:`Rifles`,cost:{metal:60},ores:{iron:15,coal:5},need:['musket','steel'],i:[{b:'barracks'}],fx:{power:11},d:`Power 11.`,h:`Rifled barrels made guns accurate at hundreds of metres, and made old tactics deadly.`},
 {id:'railway',age:4,c:'transport',n:`Railways`,cost:{wood:150,metal:80},ores:{iron:40,coal:30},need:['steam'],i:[{b:'market'},{cp:'metal'}],fx:{money:5,gather:.05},d:`Goods move fast: +5 coins every 10 s, work 5% faster.`,h:`Railway shares caused Britain's biggest bubble, the Railway Mania of the 1840s.`},
 {id:'telegraph',age:4,c:'knowledge',n:`Telegraph`,cost:{metal:30},ores:{copper:20},need:['steam'],i:[{pa:'story'},{b:'bank'}],fx:{trust:3,money:2},d:`News in minutes: trust +3, markets work better.`,h:`From 1866 a cable under the Atlantic let London and New York trade on the same news.`},
 {id:'electric',age:4,c:'industry',n:`Electricity`,cost:{metal:60},ores:{copper:30,coal:20},need:['steam'],i:[{pa:'tinker'},{sk:'build',lv:4}],fx:{gather:.08,happy:3},d:`Light and motors: work 8% faster, happiness +3.`,h:`Edison's Pearl Street station lit part of New York in 1882.`},
 {id:'vault',age:4,c:'knowledge',n:`Gold vault`,cost:{metal:40},ores:{gold:10},i:[{b:'bank'},{f:()=>G.goldStd}],fx:{trust:6},d:`Real gold behind your money: trust +6.`,h:`Under the gold standard, each banknote could be swapped for a fixed weight of gold.`},
 // Age 5 · Fiat
 {id:'armour_car',age:5,c:'weapon',n:`Armoured vehicles`,cost:{metal:120},ores:{iron:40,coal:20},need:['rifle','electric'],i:[{b:'barracks'}],fx:{power:14},d:`Power 14.`,h:`Tanks first rolled in 1916; machines began to decide wars.`},
 {id:'radio',age:5,c:'knowledge',n:`Radio`,cost:{metal:30},ores:{copper:15,silicon:4},need:['electric','telegraph'],i:[{pa:'music'},{pa:'story'}],fx:{trust:2,happy:3},d:`Voices in every home: happiness +3.`,h:`Radio made national leaders household voices; it spread music and propaganda alike.`},
 {id:'computer',age:5,c:'knowledge',n:`Computers`,cost:{metal:80},ores:{silicon:10,copper:10,rare:2},need:['electric'],i:[{pa:'tinker'},{b:'bank'}],fx:{money:5},d:`Calculation at machine speed: +5 coins every 10 s.`,h:`The transistor (1947) shrank computers from rooms to pockets.`},
 {id:'battery',age:5,c:'industry',n:`Lithium batteries`,cost:{metal:40},ores:{lithium:10},need:['electric'],i:[{pa:'tinker'},{f:()=>G.land==='mountain'}],fx:{gather:.05},d:`Stored power: work 5% faster.`,h:`Lithium-ion batteries went on sale in 1991; they power phones and electric cars.`},
 {id:'hq_sys',age:5,c:'industry',n:`The modern corporation`,cost:{metal:60},need:['computer'],i:[{b:'company'},{b:'bank'}],unlock:'hq',d:`Unlocks the Corporate Tower: corporations earn more and can sell shares.`,h:`Limited liability, made easy in Britain in 1855, let millions invest without risking everything they own.`},
 {id:'chips',age:5,c:'industry',n:`Microchips`,cost:{metal:60},ores:{silicon:20,rare:5},need:['computer'],i:[{f:()=>G.chips},{b:'export'},{pa:'tinker'}],fx:{money:6},d:`Everything gets smarter: +6 coins every 10 s.`,h:`A modern chip holds billions of transistors; only a handful of factories on Earth can make the best ones.`},
 {id:'drones',age:5,c:'weapon',n:`Drones`,cost:{metal:60},ores:{lithium:5,silicon:6},need:['chips','battery'],i:[{b:'barracks'}],fx:{power:18},d:`Power 18. Cheap machines beat expensive armies.`,h:`In recent wars, cheap drones have destroyed tanks worth millions.`},
 {id:'internet',age:5,c:'knowledge',n:`The internet`,cost:{metal:50},ores:{copper:20,silicon:5},need:['computer'],i:[{pa:'story'},{b:'node'}],fx:{money:4,trust:2},d:`The world connected: +4 coins every 10 s.`,h:`The web (1989) turned the internet into a marketplace, a library, and a stage for rumours.`},
 // Age 6 · the future
 {id:'datacentre',age:6,c:'industry',n:`Data centres`,cost:{metal:100},ores:{silicon:20,copper:20},need:['chips','internet'],i:[{f:()=>G.chips},{b:'hq'}],unlock:'datacenter',d:`Unlocks the Data Centre building: computing for rent.`,h:`Data centres already use around 1–2% of the world's electricity, and AI is pushing that up.`},
 {id:'ai',age:6,c:'knowledge',n:`AI models`,cost:{metal:80},ores:{rare:6},need:['datacentre'],i:[{b:'datacenter'}],fx:{gather:.15,money:6},d:`Machines that think: work 15% faster, +6 coins every 10 s.`,h:`Modern AI learns from huge amounts of text and data, on thousands of chips at once.`},
 {id:'robots',age:6,c:'industry',n:`Robots`,cost:{metal:100},ores:{lithium:8,rare:4},need:['ai','battery'],i:[{b:'factory'}],fx:{gather:.15,happy:-4},d:`Robots work all day: +15% work, but people worry about their jobs.`,h:`Factories in South Korea use about 1,000 robots for every 10,000 workers, the most in the world.`},
 {id:'ai_defence',age:6,c:'weapon',n:`AI defence grid`,cost:{metal:120},ores:{rare:6,silicon:10},need:['ai','drones'],i:[{b:'barracks'}],fx:{power:25},d:`Power 25.`,h:`Armies are racing to let machines spot and strike targets faster than any human can.`},
 {id:'agi',age:6,c:'knowledge',n:`AGI`,cost:{metal:200,money:500},ores:{rare:10,silicon:20},need:['ai','robots'],i:[{b:'datacenter'}],fx:{gather:.3,power:30},agi:1,d:`A mind beyond ours. Everything is automated, and the ending is open.`,h:`Nobody has built AGI yet. Whether it frees everyone or controls everything may depend on how it's built and who owns it.`},
];
const MKBY={}; for(const m of MK) MKBY[m.id]=m;
const MK_CAT={tool:`Tool`,weapon:`Weapon`,armour:`Armour`,home:`Home`,industry:`Industry`,transport:`Transport`,knowledge:`Knowledge`};
function inspOk(x){ if(x.sk) return myVillagers().some(u=>skillLv(u,x.sk)>=x.lv); if(x.pa) return !!(G.industries||{})[x.pa]||myVillagers().filter(u=>passionOf(u)===x.pa).length>=2;
  if(x.gr) return Object.values(G.grow||{}).some(g=>g.picks.includes(x.gr)); if(x.b) return G.ents.some(b=>b.kind==='bld'&&b.type===x.b&&b.owner==='p'&&b.built>=1); if(x.cp) return !!(G.campDone||{})[x.cp]; if(x.f) try{ return !!x.f(); }catch(e){ return false; } return false; }
function mkState(m){ if((G.made||{})[m.id]) return 'made'; if((G.found||{})[m.id]) return 'found'; return 'locked'; }
function mkReady(m){ if(m.age>G.age) return false; if((m.need||[]).some(n=>!(G.made||{})[n])) return false; if(Object.keys(m.ores||{}).some(o=>!(G.oresFound||{})[o])) return false; return (m.i||[]).some(inspOk); }
const INSP_TXT=x=>x.sk?`a villager skilled at ${SKN[x.sk].toLowerCase()}`:x.pa?`villagers who love ${(PASSIONS[x.pa]||{}).l||x.pa}`:x.gr?`the ${(GOPT[x.gr]||{}).n||x.gr} industry`:x.b?`${(BLD[x.b]||{}).name||x.b}`:x.cp?`a ${campLabel(x.cp).toLowerCase()} campaign`:`the right conditions`;
function mkTick(t){ if(t%5) return; G.found=G.found||{}; for(const m of MK){ if(G.found[m.id]||!mkReady(m)) continue; G.found[m.id]=1;
    const who=pick(myVillagers()); toast(who?`${who.name} has an idea: ${m.n} can now be made. Open Log → Codex.`:`The village has an idea: ${m.n} can now be made. Open Log → Codex.`); if(typeof logEvt==='function') logEvt(`Discovered: ${m.n}.`);
    lessonOnce('discover',`<b>Where inventions come from.</b> New things rarely come from nowhere. They need the right materials, the step before, and people with the skill and interest to try, often paid or encouraged by someone. What you build and fund shapes what your village invents.`); break; } }
function mkCostOk(m){ return canAfford(m.cost||{})&&Object.entries(m.ores||{}).every(([o,n])=>((G.ores||{})[o]||0)>=n); }
function mkMake(id){ const m=MKBY[id]; if(mkState(m)!=='found') return; if(!mkCostOk(m)){ toast(`Not enough materials yet.`); return; } if(!pay(m.cost||{})) return; for(const [o,n] of Object.entries(m.ores||{})) G.ores[o]-=n;
  G.made=G.made||{}; G.made[id]=1; applyMade(); if(m.unlock){ BLD[m.unlock].age=MK_UNLOCK_AGE[m.unlock]; refreshPanel(true); }
  toast(`Made: ${m.n}.`); if(typeof logEvt==='function') logEvt(`The village made ${m.n.toLowerCase()}.`); lessonOnce('mk_'+id,`<b>${m.n}.</b> ${m.h}`);
  if(m.c==='weapon') lessonOnce('arms',`<b>Power comes from tools.</b> Bronze beat stone, iron beat bronze, guns beat swords. Each leap gave some people power over others, and it cost money: weapons are paid for with taxes, debt or plunder.`);
  if(m.agi){ G.chips=1; if(typeof NL!=='undefined'&&!G.agiDone&&!G.agiStop){ if(typeof sysAdd==='function') sysAdd({tech:4}); G.agiRisk=G.agiRisk??.3; nLater(120,'agi'); banner(`AGI is switched on. Nothing will be the same.`); } } }
function applyMade(){ const M=G.made||{}; let pow=0, arm=0; for(const id in M){ const f=MKBY[id]&&MKBY[id].fx; if(!f) continue; if(f.power) pow=Math.max(pow,f.power); if(f.armour) arm=Math.max(arm,f.armour); }
  G.pow=pow; G.arm=arm; const am=1+pow*.08, hm=1+arm*.25;
  for(const u of G.ents) if(u.kind==='unit'&&u.owner==='p'&&['guard','archer','villager'].includes(u.type)&&!u.hero){ u.atkMul=am; const base=UNIT[u.type].hp; const want=Math.round(base*(u.type==='villager'?1:hm)); if(u.maxhp<want){ u.hp+=want-u.maxhp; u.maxhp=want; } } }
const mkSum=k=>Object.keys(G.made||{}).reduce((a,id)=>a+((MKBY[id]&&MKBY[id].fx&&MKBY[id].fx[k])||0),0);
const _gatherRateM=gatherRate; gatherRate=function(){ return _gatherRateM()*(1+mkSum('gather')); };
const _fyM=farmYield; farmYield=function(f){ return _fyM(f)*(1+mkSum('farm')); };
const _addUnitM=addUnit; addUnit=function(type,x,y,owner){ const u=_addUnitM(type,x,y,owner); if(G&&owner==='p'&&['guard','archer','villager'].includes(type)&&G.pow){ u.atkMul=1+G.pow*.08; if(type!=='villager'&&G.arm){ u.maxhp=u.hp=Math.round(u.maxhp*(1+G.arm*.25)); } } return u; };
function mkEcon(t){ if(t%10) return; const f=mkSum('food'), m=mkSum('money'); if(f) G.res.food+=f; if(m&&G.age>=2) G.res.money+=m; }
let _mkHappyLast=0; function mkMood(){ const h=mkSum('happy'), tr=mkSum('trust'); if(G._mkH!==h){ G.happy=clamp(G.happy+(h-(G._mkH||0)),0,100); G._mkH=h; } if(G._mkT!==tr){ G.trust=clamp(G.trust+(tr-(G._mkT||0)),0,100); G._mkT=tr; } }
// new buildings that the Codex unlocks
const MK_UNLOCK_AGE={factory:4,hq:5,datacenter:6};
BLD.factory={name:`Factory`, age:99, w:3, h:3, hp:700, time:28, cost:{wood:220, metal:100}, icon:'store', desc:`Each factory makes every company produce 50% more.`, lesson:`<b>Factories.</b> Putting machines and workers under one roof made goods far cheaper, and created a new class of factory workers and owners.`};
BLD.hq={name:`Corporate Tower`, age:99, w:2, h:3, hp:800, time:30, cost:{wood:200, metal:160}, icon:'bank', desc:`Corporations earn 30% more and can sell more shares.`};
BLD.datacenter={name:`Data Centre`, age:99, w:3, h:2, hp:600, time:30, cost:{metal:220, money:300}, icon:'bank', desc:`Computing for rent: +12 coins every 10 s, and the road to AI.`};
BLD.company={name:`Company House`, age:3, w:2, h:2, hp:500, time:22, cost:{wood:160, metal:40}, icon:'market', actions:['companies'], desc:`Found and run companies: sole proprietorships, partnerships, corporations, non-profits, co-operatives… or worse.`};
{ const i=BUILD_ORDER.indexOf('market'); BUILD_ORDER.splice(i>=0?i+1:BUILD_ORDER.length,0,'company','factory','hq','datacenter'); }
function mkRestore(){ for(const id in (G.made||{})){ const m=MKBY[id]; if(m&&m.unlock) BLD[m.unlock].age=MK_UNLOCK_AGE[m.unlock]; } applyMade(); }

/* ---------- 3. companies ---------- */
const FORMS={
 sole:{n:`Sole proprietorship`,cost:100,d:`You own it all and keep every coin of profit. But if it loses money, you pay: there is no limit to what you can lose.`,lz:`<b>Sole proprietorship.</b> The simplest business: one owner, all the profit, all the risk. Most small shops and farms in the world are run this way.`},
 partner:{n:`Partnership`,cost:60,d:`You and a villager share the cost, the profit and the losses, half each.`,lz:`<b>Partnership.</b> Two or more owners pool money and skills. Many law firms and early banks, like the Medici's, were partnerships.`},
 corp:{n:`Corporation`,cost:150,d:`Sell shares to raise money now. Shareholders get part of the profit. If it fails, you lose only what you put in.`,lz:`<b>Corporation.</b> A company is a legal "person" owned by shareholders. Limited liability means owners can lose only what they invested, which is why so many people dare to invest.`},
 nonprofit:{n:`Non-profit`,cost:50,d:`No owners and no profit: everything goes to its mission. The village grows happier and trusts more; donors cover the costs.`,lz:`<b>Non-profit.</b> Charities, hospitals, universities and open-source foundations: they can earn money, but can't hand profits to owners. Their "return" is the good they do.`},
 coop:{n:`Co-operative`,cost:80,d:`Owned by the people who work in it. Profits are shared among the workers. Steady, fair, slower to grow.`,lz:`<b>Co-operatives.</b> Mondragon in Spain is a federation of worker-owned co-ops employing about 70,000 people. Workers vote on decisions and share the profits.`},
 cartel:{n:`Cartel`,cost:0,d:`Huge, illegal profits. Crime rises, trust falls, and one day the law, or rivals, may come for it.`,lz:`<b>Cartels.</b> A cartel is a group that fixes prices or controls a trade, from OPEC's oil quotas to drug cartels. Illegal cartels earn enormous profits because they escape competition, and the law.`}};
const INDS=[{id:'food',n:`Food & bakeries`,r:6,need:null},{id:'craft',n:`Crafts & tools`,r:8,need:'copper_tools'},{id:'textile',n:`Textiles`,r:9,need:'loom'},{id:'forge',n:`Metal works`,r:12,need:'iron_tools'},
 {id:'print',n:`Printing & media`,r:12,need:'printing'},{id:'ship',n:`Shipping & trade`,r:14,need:'compass'},{id:'rail',n:`Railways`,r:20,need:'railway'},{id:'power',n:`Power & electricity`,r:22,need:'electric'},
 {id:'tech',n:`Computers & software`,r:28,need:'computer'},{id:'chips',n:`Microchips`,r:36,need:'chips'},{id:'ai',n:`Artificial intelligence`,r:48,need:'ai'}];
const indAvail=()=>INDS.filter(i=>!i.need||(G.made||{})[i.need]);
function coMult(c){ const f=G.ents.filter(b=>b.type==='factory'&&b.owner==='p'&&b.built>=1).reduce((a,b)=>a+(b.lvl||1),0); const hq=G.ents.some(b=>b.type==='hq'&&b.owner==='p'&&b.built>=1);
  return (1+f*.5)*(c.form==='corp'&&hq?1.3:1)*(G.made&&G.made.robots?1.3:1); }
function coTick(t){ if(t%30||!G.cos||!G.cos.length) return; for(const c of [...G.cos]){ const ind=INDS.find(i=>i.id===c.ind)||INDS[0]; let p=Math.round(ind.r*coMult(c)*(.7+Math.random()*.6)); c.last=p; c.age=(c.age||0)+1;
  const bad=Math.random()<({sole:.08,partner:.06,corp:.06,nonprofit:0,coop:.03,cartel:0})[c.form];
  if(c.form==='sole'){ if(bad){ const l=p*3; G.res.money=Math.max(0,G.res.money-l); c.last=-l; toast(`${c.name} had a bad year. As the sole owner, you paid its ${l} coins of losses yourself.`); } else G.res.money+=p; }
  else if(c.form==='partner'){ const pt=byId(c.partner); if(bad){ const l=Math.round(p*1.5); G.res.money=Math.max(0,G.res.money-l); c.last=-l; toast(`${c.name} lost money. You and your partner each paid half.`); } else { G.res.money+=Math.round(p/2); if(pt) pt.sav=(pt.sav||0)+Math.round(p/2); } }
  else if(c.form==='corp'){ if(bad){ c.bad=(c.bad||0)+1; c.last=0; if(c.bad>=3){ G.cos=G.cos.filter(x=>x!==c); toast(`${c.name} went bankrupt. Shareholders lost their shares, but limited liability means you lost only what you invested.`); continue; } toast(`${c.name} had a loss. Its share price fell, but your treasury is safe: limited liability.`); } else { c.bad=0; G.res.money+=Math.round(p*.55); G.elite=Math.min(100,(G.elite||0)+.2); } }
  else if(c.form==='nonprofit'){ c.last=0; G.happy=clamp(G.happy+1.5,0,100); G.trust=clamp(G.trust+1,0,100); }
  else if(c.form==='coop'){ G.res.money+=Math.round(p*.3); G.happy=clamp(G.happy+.8,0,100); for(const v of myVillagers().slice(0,6)) v.sav=(v.sav||0)+Math.round(p*.1); }
  else if(c.form==='cartel'){ p=Math.round(p*2.5); c.last=p; G.res.money+=p; G.trust=clamp(G.trust-1.5,0,100); G.crimes=(G.crimes||0)+1; if(typeof sysAdd==='function') sysAdd({cartel:.4});
    if(Math.random()<.12){ G.cos=G.cos.filter(x=>x!==c); G.res.money=Math.max(0,G.res.money-p*4); banner(`The law raided ${c.name}. Its money was seized and its bosses jailed.`); } } } }
const CO_NAMES=[`Hearth`,`Ironbridge`,`Riverside`,`Northstar`,`Goldleaf`,`Harbour`,`Summit`,`Lantern`,`Meadow`,`Anvil`];
const CO_SUF={sole:`& Sons`,partner:`Partners`,corp:`Corp.`,nonprofit:`Foundation`,coop:`Co-op`,cartel:`Syndicate`};
function coFound(form,ind){ G.cos=G.cos||[]; if(G.cos.length>=6) return toast(`Six companies is the most you can run.`); const F=FORMS[form]; const cost=form==='partner'?F.cost:F.cost;
  if(!pay({money:cost})) return; const c={form,ind,name:`${pick(CO_NAMES)} ${CO_SUF[form]}`,last:0,age:0};
  if(form==='partner'){ const p=pick(myVillagers().filter(v=>!v.bonded)); if(p){ c.partner=p.id; say(p,`Partners! Half the risk, half the reward.`,4000); } }
  if(form==='corp'){ const raised=200+Math.round(G.elite||0)*3; G.res.money+=raised; toast(`${c.name} sold shares and raised ${raised} coins from investors.`); }
  if(form==='cartel'){ if(typeof sysAdd==='function') sysAdd({cartel:2}); }
  G.cos.push(c); lessonOnce('form_'+form,F.lz); if(typeof logEvt==='function') logEvt(`Founded ${c.name} (${F.n.toLowerCase()}).`); }
ACTIONS.companies={label:`Run companies`,sub:()=>`${(G.cos||[]).length} running. Found a new one.`,run(){ openCompanies(); }};
function companiesHtml(){ const cos=G.cos||[]; const sel=G.coForm||'sole', ind=G.coInd||indAvail()[0].id;
  const list=cos.length?cos.map((c,i)=>`<tr><td><b>${escH(c.name)}</b><small>${FORMS[c.form].n} · ${(INDS.find(x=>x.id===c.ind)||{}).n}</small></td><td class="num ${c.last<0?'out':'in'}">${c.form==='nonprofit'?`helps the village`:`${c.last>=0?'+':''}${c.last} last year`}</td><td><button class="btn" data-close="${i}">Close</button></td></tr>`).join(''):`<tr><td colspan="3"><i>No companies yet.</i></td></tr>`;
  return `<span class="yr">Business</span><h2>Companies</h2><table class="co">${list}</table>
   <h3 class="co-h">Found a new company</h3><div class="cp-row co-forms"><b>Legal form:</b>${Object.entries(FORMS).map(([k,f])=>`<button class="btn${sel===k?' go':''}" data-form="${k}">${f.n}</button>`).join('')}</div><p class="co-d">${FORMS[sel].d}</p>
   <div class="cp-row"><b>Industry:</b>${indAvail().map(i=>`<button class="btn${ind===i.id?' go':''}" data-ind="${i.id}">${i.n}</button>`).join('')}</div>
   <div class="choices"><button class="btn go" id="coGo">Found it (${FORMS[sel].cost} ${resName('money')})</button><button class="btn" id="ok">Back to the game</button></div>`; }
function openCompanies(){ pause(true); modal(companiesHtml(),el=>{ el.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{ G.coForm=b.dataset.form; openCompanies(); }); el.querySelectorAll('[data-ind]').forEach(b=>b.onclick=()=>{ G.coInd=b.dataset.ind; openCompanies(); });
  el.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{ G.cos.splice(+b.dataset.close,1); openCompanies(); }); el.querySelector('#coGo').onclick=()=>{ coFound(G.coForm||'sole',G.coInd||indAvail()[0].id); openCompanies(); }; el.querySelector('#ok').onclick=()=>{ closeModal(); pause(false); }; }); }

/* ---------- 4. countries ---------- */
const XC=[
 { id:'x_dollar', lands:null, age:[4,5,6], title:`Use another country's money?`, watch:['coins','trust','bread'],
   scene:()=>`Your money keeps losing value and nobody trusts it. An adviser says: drop it and use the dollar, like Ecuador in 2000 and El Salvador in 2001. Prices would stop jumping, but you could never print money again.`,
   choices:[ {l:`Dollarise: use the dollar`, s:`Stable, but no more printing.`, fx(){ G.dollarized=1; G.trust+=8; G.P=Math.max(80,G.P*.9); sysAdd({market:2}); }, out:()=>`Prices calm down. But when a crisis comes, you can't print your way out: the dollar is run from far away.`},
    {l:`Peg your money to the dollar`, s:`Promise a fixed rate.`, fx(){ G.trust+=3; sysAdd({plan:1}); nLater(240,'pegbreak'); }, out:()=>`You promise one of your coins will always buy a fixed amount of dollars. Now you have to keep that promise.`},
    {l:`Keep your own money`, s:`Freedom to print, and to inflate.`, fx(){ sysAdd({state:1}); }, out:()=>`You keep control, and the temptation to print.`} ],
   plain:`El Salvador gave up its colón for the US dollar in 2001; Ecuador did the same in 2000 after its money collapsed. Dollarising stops inflation, but the country can no longer print money or set interest rates. Argentina tried a fixed peg instead (1991–2001); when it broke, savings were wiped out.`,
   like:`Like using a friend's bank card: steady, but they decide the rules.`, q:`What does a country give up when it dollarises?`, opts:[`Its flag`,`The power to print money and set its own interest rates`,`Its taxes`], a:1,
   why:[`Flags stay.`,`Right. Stability in exchange for control.`,`It still collects taxes.`], idea:`Dollarisation`, remember:`Using another country's money buys stability and gives up control.` },
 { id:'x_btcnation', lands:null, age:[6], need:()=>(G.made||{}).internet||G.path==='ledger'||G.age>=6, title:`Bitcoin as legal tender?`, watch:['coins','trust','happy'],
   scene:()=>`A young president proposes making bitcoin official money, next to the dollar, like El Salvador in 2021. Every citizen would get a free wallet with a bonus. The world's lenders warn against it. Bitcoin's price swings wildly.`,
   choices:[ {l:`Make bitcoin legal tender`, s:`Bold. Everyone must accept it.`, fx(){ G.btcNation=1; G.trust+=4; G.happy+=3; sysAdd({market:2,commons:1}); nLater(150,'btcswing'); nLater(320,'imf'); }, out:()=>`Tourists and bitcoiners arrive. A free wallet goes to every family. Many still prefer cash, and the price swings make the treasury nervous.`},
    {l:`Hold bitcoin in the treasury only`, s:`A strategic reserve.`, fx(){ G.btcReserve=1; G.res.money=Math.max(0,G.res.money-150); sysAdd({market:1}); nLater(200,'btcswing'); }, out:()=>`The treasury buys some bitcoin and keeps it, like a reserve of gold. Daily life doesn't change.`},
    {l:`Ban it`, s:`Control first.`, fx(){ G.btcBanned=1; sysAdd({state:2}); }, out:()=>`Bitcoin is banned. Some people keep using it quietly; the curious move away.`} ],
   plain:`In September 2021 El Salvador became the first country to make bitcoin legal tender, and gave each citizen a $30 wallet bonus. Use stayed low, and in 2025, as part of a $1.4 billion IMF loan, it made accepting bitcoin voluntary, while the government kept buying it. China banned bitcoin trading and mining in 2021. In 2025 the USA created a Strategic Bitcoin Reserve from coins it had seized.`,
   like:`Like a town deciding a new kind of money is official. Saying so is the easy part; getting people to use it is harder.`, q:`What happened in El Salvador after bitcoin became legal tender?`, opts:[`Everyone switched to bitcoin overnight`,`Use stayed low, and in 2025 accepting it became voluntary as part of an IMF deal`,`It was banned the next week`], a:1,
   why:[`Most people kept using dollars.`,`Right. A law can make money official; people decide whether to use it.`,`It wasn't banned.`], idea:`A bitcoin country`, remember:`Laws can make money official, but trust and habit decide what people really use.` },
 { id:'x_pix', lands:null, age:[5,6], title:`Free instant payments for all?`, watch:['coins','happy','trust'],
   scene:()=>`Card companies and banks charge fees on every payment, and many poor villagers have no bank account at all. The central bank could build its own instant payment system, free for everyone, like Brazil's Pix.`,
   choices:[ {l:`Build a public instant-payment system`, s:`Banks lose fees.`, fx(){ G.pix=1; G.happy+=4; G.trust+=3; G.elite=Math.max(0,(G.elite||0)-3); sysAdd({commons:2}); }, out:()=>`Within a year, street sellers and grandmothers pay each other instantly with a phone. The banks complain about lost fees.`},
    {l:`Leave payments to banks and card companies`, s:`Markets will sort it out.`, fx(){ G.elite+=3; sysAdd({market:2}); }, out:()=>`Payments stay convenient for the well-off, and costly for small shops.`} ],
   plain:`Brazil's central bank launched Pix in November 2020: instant, free payments by phone. Within three years it was used by most adults, more than cards. Public payment rails can cut costs for everyone, but they also give the state a view of more payments.`,
   like:`Like a free public road next to a toll road.`, q:`What did Brazil's Pix do?`, opts:[`Banned cash`,`Gave everyone free, instant payments run by the central bank`,`Created a new currency`], a:1, why:[`Cash still exists.`,`Right.`,`It's still the real; Pix is a way to move it.`], idea:`Public payment rails`, remember:`Who runs the payment system decides who pays fees, and who sees the payments.` },
 { id:'x_islamic', lands:null, age:[3,4,5,6], title:`Banking without interest?`, watch:['coins','trust'],
   scene:()=>`Devout villagers refuse to borrow or save at interest; they say it is forbidden. A scholar proposes banks that share profits and losses instead, like Islamic banks in Malaysia.`,
   choices:[ {l:`Allow profit-sharing banks`, s:`More people use banks.`, fx(){ G.islamic=1; G.trust+=4; sysAdd({commons:1,market:1}); }, out:()=>`Savers who never used banks bring their money. The bank shares the profit of each venture instead of charging interest.`},
    {l:`Only ordinary banks`, s:`Simpler.`, fx(){ G.happy-=2; sysAdd({market:1}); }, out:()=>`Many devout families keep their savings under the bed.`} ],
   plain:`Islamic finance avoids interest (riba). Instead, the bank and customer share profits and losses, or the bank buys and resells goods at a set markup. Malaysia opened its first Islamic bank in 1983, and Islamic banking now holds about two-fifths of its banking assets.`,
   like:`Like a partner who shares your shop's ups and downs instead of a lender who wants the same payment every month.`, q:`How do Islamic banks earn money without interest?`, opts:[`They don't earn money`,`By sharing profits and losses, or selling goods at an agreed markup`,`By printing money`], a:1, why:[`They are businesses and earn.`,`Right.`,`Banks can't print money.`], idea:`Islamic finance`, remember:`Finance can be built on shared risk instead of interest.` },
 { id:'x_controls', lands:null, age:[4,5,6], title:`Stop money leaving?`, watch:['coins','trust','happy'],
   scene:()=>`The rich are sending their money abroad, and your currency is falling. Planners want to cap how much anyone can move out of the country each year, as China does.`,
   choices:[ {l:`Impose capital controls`, s:`Stability, less freedom.`, fx(){ G.controls=1; G.trust-=2; G.elite=Math.max(0,(G.elite||0)-4); sysAdd({state:2,plan:1}); }, out:()=>`Money stays in. Savers are stuck with home banks and home property, and some find ways around the rules.`},
    {l:`Let money move freely`, s:`Freedom, more swings.`, fx(){ sysAdd({market:2}); if(Math.random()<.4){ G.res.money=Math.max(0,G.res.money-100); toast(`Money flowed out and the treasury had to defend the currency.`); } }, out:()=>`Money flows in and out with every rumour. Investors like the freedom.`} ],
   plain:`China limits each person to buying about $50,000 of foreign currency a year, and keeps tight control of money leaving. That helps steady the yuan and keeps savings at home, but limits people's choices. Many countries had similar controls until the 1980s.`,
   like:`Like a club where you can deposit any time but only withdraw a little each year.`, q:`Why do some countries use capital controls?`, opts:[`To stop people saving`,`To stop sudden floods of money leaving and crashing the currency`,`To raise taxes`], a:1, why:[`They want savings to stay at home.`,`Right.`,`That's a different tool.`], idea:`Capital controls`, remember:`Capital controls trade freedom for stability.` },
 { id:'x_remit', lands:null, age:[5,6], title:`Money from family abroad`, watch:['coins','happy'],
   scene:()=>`Many villagers have family working far away who send money home. Transfer companies keep up to a tenth of every payment in fees. In El Salvador, money from abroad is about a quarter of the whole economy.`,
   choices:[ {l:`Back a cheap phone transfer service`, s:`Fees fall.`, fx(){ G.happy+=4; G.res.money+=60; sysAdd({commons:1}); }, out:()=>`Fees drop. Families get more of each payment, and spend it in the village.`},
    {l:`Use bitcoin's Lightning network`, s:`Almost free, but volatile.`, fx(){ G.happy+=2; G.btcReserve=G.btcReserve||0; sysAdd({market:1}); if(Math.random()<.5){ G.res.money+=90; toast(`Transfers became almost free.`); } else toast(`Few families trusted the new app; most kept the old way.`); }, out:()=>`Some families switch to sending bitcoin over Lightning in seconds. Others don't trust it yet.`},
    {l:`Tax the transfers`, s:`Money for the treasury.`, fx(){ G.res.money+=120; G.happy-=4; sysAdd({state:1}); }, out:()=>`The treasury gains, and families lose a little more of every payment.`} ],
   plain:`Workers abroad send home over $800 billion a year. For countries like El Salvador, Honduras and Tajikistan, that is a fifth or more of the economy. Average fees are still around 6%: a hidden tax on the poor.`,
   like:`Like a toll on the road between you and your family.`, q:`Why do remittance fees matter so much?`, opts:[`They don't`,`They take a slice of money poor families depend on`,`They make transfers faster`], a:1, why:[`For poor families every percent counts.`,`Right.`,`Fees don't add speed.`], idea:`Remittances`, remember:`Cheaper ways to send money home can matter more than aid.` }];
XR.push(...XC); STORIES.push(...XC.map(s=>({...s, need:()=>false})));
for(const s of XC){ s.need=s.need||(()=>true); XRBY[s.id]=s; }
NL.pegbreak=function(){ if(Math.random()<.5){ toast(`The peg held. People trust it more each year.`); G.trust+=3; return; } G.res.money=Math.max(0,G.res.money-200); G.trust-=10; banner(`The peg broke. Your money crashed and savings lost value overnight.`); };
NL.btcswing=function(){ const up=Math.random()<.5; const d=Math.round(G.res.money*(up?.25:.2)); G.res.money=Math.max(0,G.res.money+(up?d:-d)); banner(up?`Bitcoin's price soared. The treasury's coins are worth ${d} more.`:`Bitcoin's price fell. The treasury's coins are worth ${d} less.`); nLater(240,'btcswing'); };
NL.imf=function(){ if(!G.btcNation) return; banner(`The world's lenders offer a big loan, if accepting bitcoin becomes voluntary.`); G.res.money+=300; G.btcVoluntary=1; };
// which real country does your village look like?
const COUNTRY=[
 {n:`El Salvador`,t:()=>G.btcNation?5:G.dollarized?2:0,d:`Dollarised in 2001, made bitcoin legal tender in 2021, made it voluntary in 2025 after an IMF deal, and kept buying it.`},
 {n:`Ecuador`,t:()=>G.dollarized?3:0,d:`Uses the US dollar since 2000, after its own money collapsed.`},
 {n:`Norway`,t:()=>(G.oilFund?4:0)+((G.sys||{}).commons||0)*.2,d:`Saves its oil money in a fund worth over a trillion dollars that belongs to every citizen.`},
 {n:`China`,t:()=>(G.controls?3:0)+((G.sys||{}).plan||0)*.3+((G.answered||{}).x_reform?2:0),d:`Markets inside one-party rule, capital controls, and world-leading factories.`},
 {n:`Taiwan`,t:()=>(G.chips?3:0)+((G.made||{}).chips?3:0),d:`Makes most of the world's most advanced chips.`},
 {n:`Malaysia`,t:()=>(G.islamic?4:0)+(G.land==='jungle'?1:0),d:`A leader in Islamic finance, palm oil and chip assembly.`},
 {n:`Brazil`,t:()=>(G.pix?4:0)+(G.land==='jungle'?1:0),d:`Rainforest, farm exports, and Pix, free instant payments for everyone.`},
 {n:`USA`,t:()=>((G.sys||{}).market||0)*.3+(G.btcReserve?1:0),d:`The dollar is the world's money; free markets, big companies, a Strategic Bitcoin Reserve.`},
 {n:`Switzerland`,t:()=>(G.goldStd?2:0)+(G.trust>80?2:0),d:`Stable money, trusted banks, and very low inflation for decades.`},
 {n:`Argentina`,t:()=>((G.purity??100)<70?3:0)+((G.notes||0)>500?2:0),d:`A century of inflation and broken pegs; people save in dollars.`},
 {n:`North Korea`,t:()=>((G.sys||{}).state||0)*.4+(G.bondLaw==='allowed'?1:0),d:`One family's rule, a planned economy, forced labour.`},
 {n:`Colombia (1980s)`,t:()=>((G.sys||{}).cartel||0)*.4,d:`Cartels grew so rich they challenged the state itself.`}];
function resembles(){ return COUNTRY.map(c=>({...c,s:(()=>{ try{ return c.t(); }catch(e){ return 0; } })()})).sort((a,b)=>b.s-a.s); }

/* ---------- 5. the Codex window (a tab in the Log window) ---------- */
let cxPage=1;
function codexHtml(){ const ages=[1,2,3,4,5,6]; const tab=cxPage;
  const head=`<div class="cx-tabs">${ages.map(a=>`<button class="btn${tab===a?' go':''}" data-cx="${a}">${AGES[a].name}</button>`).join('')}<button class="btn${tab==='ores'?' go':''}" data-cx="ores">Ores</button><button class="btn${tab==='land'?' go':''}" data-cx="land">Countries</button></div>`;
  if(tab==='ores'){ const O=G.ores||{}; return head+`<h2>Ores</h2><div class="cx-ores">${Object.entries(ORES).map(([k,o])=>{ const f=(G.oresFound||{})[k]; return `<div class="cx-o${f?'':' lk'}"><b>${f?o.n:`???`}</b><span>${f?fmt(O[k]||0):`not found`}</span>${f&&G.age>=2&&(O[k]||0)>=5?`<button class="btn" data-sell="${k}">Sell 5 · ${o.p*5}</button>`:''}<small>${f?ORE_LZ[k].split('.')[0]+'.':o.age<=G.age?`Keep mining, especially at the mountain.`:`Not until ${AGES[o.age].name}.`}</small></div>`; }).join('')}</div>`; }
  if(tab==='land'){ const r=resembles(); const top=r[0].s>0?r[0]:null; return head+`<h2>Your village and the world</h2><p class="cx-res">${top?`Your choices so far make your village most like <b>${top.n}</b>: ${top.d}`:`Your village doesn't look like any country yet. Your answers to the crossroads will decide.`}</p><div class="cx-ctry">${COUNTRY.map(c=>`<div><b>${c.n}</b><small>${c.d}</small></div>`).join('')}</div>`; }
  const items=MK.filter(m=>m.age===tab).map(m=>{ const s=m.age<=G.age?mkState(m):'locked'; const ok=s==='found'&&mkCostOk(m);
    const costs=[costTxt(m.cost||{}),...Object.entries(m.ores||{}).map(([o,n])=>`${n} ${((G.oresFound||{})[o]?ORES[o].n:'???').toLowerCase()}`)].filter(x=>x&&x!=='free').join(', ');
    const parts=s==='locked'&&m.age<=G.age?[...(m.need||[]).filter(n=>!(G.made||{})[n]).map(n=>MKBY[n].n),...Object.keys(m.ores||{}).filter(o=>!(G.oresFound||{})[o]).map(()=>`an undiscovered ore`)].concat((m.i||[]).some(inspOk)?[]:[`inspiration from ${INSP_TXT(m.i[0])}`]):[];
    const hint=s==='locked'?(m.age>G.age?`Reach ${AGES[m.age].name}.`:`<b class="cx-need">${`Needs:`}</b> `+parts.map(p=>`<span>${p}</span>`).join('<i class="ch-s"> · </i>')):'';
    return `<div class="cx-i ${s}"><small>${MK_CAT[m.c]}</small><b>${s==='locked'?`???`:m.n}</b><p>${s==='locked'?hint:m.d}</p>${s==='made'?`<span class="cx-ok">✓ Made</span>`:s==='found'?`<button class="btn${ok?' go':''}" data-make="${m.id}">Make · ${costs||'free'}</button>`:''}</div>`; }).join('');
  return head+`<h2>Codex of making · ${AGES[tab].name}</h2><p class="cx-pow">Power ${G.pow||0} · Armour ${G.arm||0} · ${Object.keys(G.made||{}).length} of ${MK.length} made</p><div class="cx-grid">${items}</div>`; }
function openCodex(){ pause(true); if(cxPage===1&&G.age>1) cxPage=G.age; modal(`<div class="log-tabs"><button class="btn" data-tab="events">Events</button><button class="btn" data-tab="chain">Decisions</button><button class="btn" data-tab="ledger">Ledger</button><button class="btn go" data-tab="codex">Codex</button></div>`+codexHtml()+`<div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`,
  el=>{ wireTabs(el); el.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>{ cxPage=isNaN(+b.dataset.cx)?b.dataset.cx:+b.dataset.cx; G._cxSet=1; openCodex(); });
    el.querySelectorAll('[data-make]').forEach(b=>b.onclick=()=>{ mkMake(b.dataset.make); openCodex(); });
    el.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{ const k=b.dataset.sell; G.ores[k]-=5; G.res.money+=ORES[k].p*5; openCodex(); });
    el.querySelector('#ok').onclick=()=>{ closeModal(); pause(false); }; }); }
const _wireTabsM=wireTabs; wireTabs=function(el){ const bar=el.querySelector('.log-tabs'); if(bar&&!bar.querySelector('[data-tab="codex"]')){ const ref=bar.querySelector('[data-tab="camp"]')||bar.querySelector('[data-tab="report"]'); const h=`<button class="btn" data-tab="codex">Codex</button>`; if(ref) ref.insertAdjacentHTML('beforebegin',h); else bar.insertAdjacentHTML('beforeend',h); }
  _wireTabsM(el); const c=el.querySelector('[data-tab="codex"]'); if(c) c.onclick=()=>{ if(!G._cxSet) cxPage=G.age; openCodex(); }; };
// campaigns count as inspiration
const _campStartM=campStart; campStart=function(k,sz){ _campStartM(k,sz); if(G.camp){ (G.campDone=G.campDone||{})[k]=1; } };
const _econM=econTick; econTick=function(){ _econM(); if(!G||G.over) return; const t=G.t|0; if(!G._mkInit){ G._mkInit=1; mkRestore(); } mkTick(t); mkEcon(t); mkMood(); coTick(t);
  if(t%10===0&&G.ents.some(b=>b.type==='datacenter'&&b.owner==='p'&&b.built>=1)) G.res.money+=12*G.ents.filter(b=>b.type==='datacenter'&&b.owner==='p'&&b.built>=1).length; };
const _loadM=load; load=function(...a){ const r=_loadM(...a); if(r&&G){ G._mkInit=0; } return r; };
if(typeof mpStats==='function'){ const _mpStatsM=mpStats; mpStats=function(){ return {..._mpStatsM(), power:G.pow||0}; }; }

// late additions get the same treatment as earlier stories: answered once, recorded in the chain, villagers react
for(const s of STORIES) if(XC.some(x=>x.id===s.id)) (s.choices||[]).forEach(c=>{ const f=c.fx; c.fx=function(){ (G.answered=G.answered||{})[s.id]=1; const i=chainAdd({kind:'crossroads',id:s.id,title:s.title,choice:c.l}); G._cap=i;
  try{ f.apply(this,arguments); runActs([['cheer',2]]); } finally{ G._cap=null; } try{ const o=typeof c.out==='function'?c.out():c.out; if(o) G.chain[G.chain.length-1].out=String(o).slice(0,300); }catch(e){} }; });
for(const t of ['mine','company','factory','hq','datacenter']) BLD[t].actions=[...(BLD[t].actions||[]).filter(a=>a!=='repair'&&a!=='upgrade'),'repair','upgrade'];
const _bldSpriteM=bldSprite; bldSprite=function(b){ if(b.type!=='mine'||b.built<1) return _bldSpriteM(b); const k='mine|'+(b.lvl||1); if(bldCache[k]) return bldCache[k];
  const W=BLD.mine.w*T, H=BLD.mine.h*T+12, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); const R=(a,b2,w,h,col)=>{ x.fillStyle=col; x.fillRect(a,b2,w,h); };
  R(0,H-30,W,28,'#6a6f60'); R(2,H-32,W-4,4,'#7e8474'); for(let i=0;i<6;i++) R(3+i*5,H-28+(i%3)*4,3,2,'#8a8f80');
  R(9,H-24,14,20,'#1a1424'); R(7,H-26,18,3,'#6a4a2a'); R(7,H-26,3,22,'#6a4a2a'); R(22,H-26,3,22,'#6a4a2a');
  R(11,H-8,10,4,'#5a5f6a'); R(12,H-9,8,2,'#8a8fa3'); R(11,H-4,2,2,'#2a2a2a'); R(19,H-4,2,2,'#2a2a2a'); R(13,H-11,3,2,'#c48a3a'); R(17,H-11,2,2,'#e0e0e0');
  if((b.lvl||1)>1){ R(1,H-40,2,14,'#5a3a22'); R(1,H-41,10,2,'#5a3a22'); R(9,H-39,1,8,'#c9b47a'); }
  bldCache[k]=c; return c; };

// villagers favour an unworked mine, above all when you ask for metal
const _findWorkM=findWork; findWork=function(u){ const want=(G.camp&&G.camp.k==='metal')||G.idlePref==='metal'; if(want||(G.idlePref||'auto')==='auto'){ const near=e=>Math.hypot((e.tx+1)*T-u.x,(e.ty+1)*T-u.y);
  const m=G.ents.filter(b=>b.type==='mine'&&b.owner==='p'&&b.built>=1&&G.ents.filter(w=>w.kind==='unit'&&w.target===b.id&&['farm','toFarm','farmReturn'].includes(w.state)).length<(b.lvl||1)+1).sort((a,b)=>near(a)-near(b))[0];
  if(m&&near(m)<45*T&&(want||Math.random()<.5)) return ['farm',m]; } return _findWorkM(u); };

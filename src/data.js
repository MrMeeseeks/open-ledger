/* ===================== OPEN LEDGER · data ===================== */
const AGES = [
  null,
  {n:1, name:`Age of Barter`, money:null, sub:`Mesopotamia, ~3000 BC`, style:{wall:'#c9a26b',roof:'#8a5a3a',trim:'#5a3a22',dark:'#3a2414'}, cloth:'#c9a26b', tint:'rgba(255,200,120,0.06)',
    up:{food:150, wood:110}, upNeed:['temple'], upText:`Needs a Temple, 150 food, 110 wood`},
  {n:2, name:`Age of Coins`, money:`Coins`, sub:`Lydia & Rome, ~600 BC–300 AD`, style:{wall:'#e2d8c4',roof:'#b5452e',trim:'#7a6a5a',dark:'#4a3a30'}, cloth:'#d8d0c0', tint:'rgba(255,240,220,0.04)',
    up:{wood:190, money:300}, upNeed:['mint','market'], upText:`Needs a Mint and a Market, 190 wood, 300 coins`},
  {n:3, name:`Age of Paper`, money:`Notes`, sub:`Song China & goldsmith banks, 1000–1700`, style:{wall:'#b88a5a',roof:'#2f5a4a',trim:'#e0524d',dark:'#3a2a1a'}, cloth:'#3f8a6a', tint:'rgba(120,200,180,0.05)',
    up:{wood:225, money:680}, upNeed:['bank'], upTrust:45, upText:`Needs a Bank, trust 45+, 225 wood, 680 notes`},
  {n:4, name:`Age of Gold & Empire`, money:`Pounds`, sub:`Britain & the gold standard, 1694–1914`, style:{wall:'#9a4a3a',roof:'#3a4250',trim:'#e2d8c4',dark:'#2a1a1a'}, cloth:'#7a2a3a', tint:'rgba(200,200,220,0.06)',
    up:{wood:225, metal:110, money:1100}, upNeed:['centralbank','tradepost'], upText:`Needs a Central Bank and a Trade Post, 225 wood, 110 metal, 1,100 pounds`},
  {n:5, name:`Age of Fiat`, money:`Dollars`, sub:`The dollar century, 1944–2025`, style:{wall:'#9aa3b4',roof:'#4a5260',trim:'#bfe0ff',dark:'#2a2f38'}, cloth:'#4a5a7a', tint:'rgba(140,150,170,0.10)',
    up:{food:300, wood:225, money:1500}, upNeed:['node','node','node'], upText:`Needs 3 Bitcoin Nodes, 300 food, 225 wood, 1,500 dollars`},
  {n:6, name:`Age of the Open Ledger`, money:`Sats`, sub:`A parallel future, 2030–2050`, style:{wall:'#c48a5a',roof:'#5fa35a',trim:'#f7931a',dark:'#5a3a22'}, cloth:'#f7931a', tint:'rgba(160,255,170,0.04)'},
];

// building catalogue. cost keys: food, wood, metal, money
const BLD = {
  tc:{name:`Town Center`, age:1, w:3, h:3, hp:2000, shoot:6, time:0, cost:{}, pop:5, drop:['food','wood','metal'], train:['villager'], icon:'temple',
    desc:`Your home. Villagers drop off resources here. Train new villagers and advance to the next age. It shoots arrows at raiders.`},
  house:{name:`House`, age:1, w:2, h:2, hp:250, time:12, cost:{wood:30}, pop:5, icon:'house', desc:`+5 population room.`},
  farm:{name:`Farm`, age:1, w:3, h:3, hp:120, time:10, cost:{wood:60}, farm:true, icon:'grain', desc:`A villager working here makes food forever.`},
  store:{name:`Storehouse`, age:1, w:2, h:2, hp:300, time:14, cost:{wood:50}, drop:['food','wood','metal'], icon:'store', desc:`Drop-off point. Build near forests and mines.`},
  temple:{name:`Temple`, age:1, w:3, h:3, hp:500, time:22, cost:{wood:120, food:50}, icon:'temple', actions:['loan'],
    desc:`The first bank. Priests kept clay-tablet ledgers of who owed what.`, lesson:`<b>Money began as credit.</b> In Mesopotamia temples recorded debts in barley and silver on clay tablets, long before coins existed.`},
  mint:{name:`Mint`, age:2, w:2, h:2, hp:400, time:20, cost:{wood:150, metal:40}, icon:'coin', actions:['debase','restore'], mint:true,
    desc:`Turns silver into coins automatically. You can water the coins down with copper.`, lesson:`<b>Coins are metal with a trusted stamp.</b> Lydia minted the first ones around 600 BC.`},
  market:{name:`Market`, age:2, w:3, h:3, hp:400, time:22, cost:{wood:200}, icon:'market', market:true,
    desc:`Buy and sell food, wood and metal. Watch the prices when you create money.`},
  barracks:{name:`Barracks`, age:2, w:3, h:3, hp:600, shoot:5, time:22, cost:{wood:175}, train:['guard','archer'], icon:'force', desc:`Train guards and archers to fight raiders.`},
  tower:{name:`Watch Tower`, age:1, w:1, h:1, hp:450, shoot:7, time:18, cost:{wood:100, metal:25}, icon:'force', desc:`Shoots arrows at raiders within 7 tiles.`,
    lesson:`<b>Defence is expensive.</b> Walls, towers and soldiers were the biggest cost a ruler had. Kings often paid for war by thinning the coins or borrowing. The Bank of England was founded in 1694 to fund a war.`},
  wall:{name:`Wall`, age:1, w:1, h:1, hp:300, time:3, cost:{wood:6}, wall:true, icon:'house', desc:`Blocks raiders. Click and drag to build a line.`},
  gate:{name:`Gate`, age:1, w:1, h:1, hp:400, time:6, cost:{wood:25}, gate:true, icon:'house', desc:`Your people walk through. Raiders must break it.`},
  bank:{name:`Bank`, age:3, w:3, h:3, hp:600, time:26, cost:{wood:250, metal:80}, icon:'bank', actions:['deposit','print'],
    desc:`Holds metal as reserves and issues paper notes. Print more notes than you have reserves at your own risk.`, lesson:`<b>Banknotes began as receipts for metal.</b> Goldsmiths noticed few people withdrew at once, so they issued more receipts than gold.`},
  tradepost:{name:`Trade Post`, age:4, w:2, h:2, hp:350, time:20, cost:{wood:150, money:100}, icon:'ship', trade:true, desc:`Sends caravans to distant markets. More trust, more profit.`},
  centralbank:{name:`Central Bank`, age:4, w:3, h:3, hp:900, time:30, cost:{wood:300, metal:150, money:300}, icon:'bank', actions:['goldstd','cbprint','qe'],
    desc:`Controls the nation's money. Tie it to gold, or print.`, lesson:`<b>The Bank of England (1694) was founded to lend to the king for war.</b> Central banks were born to fund governments.`},
  commons:{name:`Commons Hall`, age:5, w:3, h:3, hp:600, time:24, cost:{wood:200, money:200}, icon:'people', protect:7, desc:`Houses near it can't be bought up by the Index.`},
  node:{name:`Bitcoin Node`, age:5, w:1, h:1, hp:150, time:8, cost:{wood:30, metal:20}, icon:'btc', desc:`Checks every bitcoin transaction itself. "Don't trust, verify."`},
  earthship:{name:`Earthship`, age:6, w:2, h:2, hp:300, time:12, cost:{wood:20, metal:10}, pop:6, icon:'house', happy:2, desc:`Built from tyres, bottles and earth. Heats and cools itself, catches rain, grows food. +6 population.`},
  regen:{name:`Regenerative Farm`, age:6, w:3, h:3, hp:200, time:14, cost:{wood:80}, farm:true, regen:true, icon:'grain', desc:`AI-guided drones and cover crops. More food, and it heals the soil.`},
  solar:{name:`Solar Array`, age:6, w:2, h:2, hp:200, time:12, cost:{metal:40}, icon:'up', energy:2, desc:`+2 clean energy.`},
  miner:{name:`Bitcoin Miner`, age:6, w:2, h:2, hp:250, time:14, cost:{metal:60, wood:30}, icon:'mine', usesEnergy:1, desc:`Uses 1 energy. Secures the network and earns sats. Runs on surplus clean power.`},
  fab:{name:`3D-Print Fab`, age:6, w:2, h:2, hp:300, time:16, cost:{wood:100, metal:60}, icon:'factory', desc:`New buildings cost 40% less wood.`},
  recycler:{name:`Upcycling Hub`, age:6, w:2, h:2, hp:250, time:12, cost:{wood:60}, drop:['junk'], icon:'canal', desc:`Villagers bring junk here; it becomes wood and metal and heals the land.`},
  icelab:{name:`Polar Ice Lab`, age:6, w:3, h:3, hp:400, time:30, cost:{metal:150, money:300}, icon:'globe', usesEnergy:3, desc:`Uses 3 energy. Thickens polar ice in winter. Real experiments exist, but it's unproven at scale.`},
};
const BUILD_ORDER = ['house','farm','store','wall','gate','tower','temple','mint','market','barracks','bank','tradepost','centralbank','commons','node','earthship','regen','solar','miner','fab','recycler','icelab'];

const UNIT = {
  villager:{name:`Villager`, hp:40, speed:28, atk:2, cost:{food:50}, time:8, desc:`Gathers, farms and builds.`},
  guard:{name:`Guard`, hp:90, speed:30, atk:9, cost:{food:30, money:60}, time:10, desc:`Defends your town.`},
  archer:{name:`Archer`, hp:50, speed:30, atk:5, range:5, cost:{food:40, wood:30}, time:9, desc:`Shoots raiders from 5 tiles away.`},
  raider:{name:`Raider`, hp:60, speed:24, atk:7},
  agent:{name:`Index Agent`, hp:30, speed:22, atk:0},
  caravan:{name:`Caravan`, hp:60, speed:26, atk:0},
};

// building actions
const ACTIONS = {
  loan:{label:`Take a clay-tablet loan`, sub:`+200 food now, you owe 260`, run(b){ if(G.debt>0) return toast(`Repay your current loan first.`); G.res.food+=200; G.debt+=260; lessonOnce('loan',`<b>Credit.</b> The temple wrote your debt on clay. Food now, repaid later with interest. Hammurabi's laws capped such interest at 33⅓% for grain.`); }},
  debase:{label:`Debase the coins`, sub:`+40% coins per metal. Prices rise, trust falls.`, need:()=>G.purity>20, run(){ G.purity=Math.max(10,G.purity-15); G.pol+=1; G.trust-=6; G.flags.debased=true; lessonOnce('debase',`<b>Debasement.</b> Mixing copper into silver gives more coins from the same silver, but each coin buys less. Rome's denarius fell from about 95% silver to under 5%.`); }},
  restore:{label:`Restore pure coins`, sub:`−150 coins. Trust +8.`, need:()=>G.purity<100, run(){ if(!pay({money:150})) return; G.purity=Math.min(100,G.purity+25); G.trust+=8; }},
  deposit:{label:`Deposit 50 metal as reserves`, sub:`Notes become safer`, run(){ if(!pay({metal:50})) return; G.reserves+=50; G.trust+=2; }},
  print:{label:`Print 300 notes`, sub:`Free money now. Reserve ratio falls.`, run(){ G.res.money+=300; G.notes+=300; G.pol+=3; G.flags.printed=true; lessonOnce('print',`<b>Fractional reserves.</b> Your notes now promise more metal than the vault holds. Fine, until everyone wants their metal at once.`); }},
  goldstd:{label:()=>G.goldStd?`Leave the gold standard`:`Adopt the gold standard`, sub:()=>G.goldStd?`Lets you print again. Trust −10.`:`No printing. Prices steady. Trust +15.`, run(){ G.goldStd=!G.goldStd; G.trust+= G.goldStd?15:-10; if(G.goldStd) G.pol=Math.min(G.pol,0); G.flags.gold=true; lessonOnce('gold',`<b>The gold standard.</b> Every pound could be swapped for a fixed weight of gold, so the bank couldn't create money freely. The world trusted sterling for a century.`); }},
  cbprint:{label:`Print 600`, sub:`Prices rise. Elite power grows.`, need:()=>!G.goldStd && G.age<6, run(){ G.res.money+=600; G.pol+=5; G.trust-=4; G.elite+=4; G.flags.printed=true; lessonOnce('cbprint',`<b>Who gets new money first?</b> Banks and asset owners spend it before prices rise. Wage earners get it last. That's the Cantillon effect.`); }},
  qe:{label:`Quantitative easing`, sub:`+1,200. Elite power +10. The Index gets richer.`, need:()=>G.age===5, run(){ G.res.money+=1200; G.pol+=8; G.trust-=6; G.elite+=10; G.agentTimer=Math.min(G.agentTimer,5); }},
};

// tutorial / objectives per age
const QUESTS = {
 1:[
  {t:`Click one of your villagers to select it`, done:()=>selUnits().some(u=>u.type==='villager')},
  {t:`With a villager selected, click a tree to chop wood (get 40 wood)`, done:()=>G.stats.wood>=40},
  {t:`Click a villager, press "House" below, then click open grass to build it`, done:()=>count('house')>=1},
  {t:`Build a Farm, then click a villager and click the farm to work it`, done:()=>count('farm')>=1 && G.ents.some(u=>u.type==='villager'&&u.job==='farm')},
  {t:`Click the Town Center and train 2 more villagers`, done:()=>count('villager')>=6},
  {t:`Gather berries or farm until you have 200 food`, done:()=>G.res.food>=200 || G.stats.food>=250},
  {t:`Build a Temple, the world's first bank`, done:()=>count('temple')>=1},
  {t:`Click the Town Center and press "Advance to the Age of Coins"`, done:()=>G.age>=2}],
 2:[
  {t:`Mine the grey-white silver rocks (get 60 metal)`, done:()=>G.stats.metal>=60},
  {t:`Build a Mint. It turns metal into coins by itself`, done:()=>count('mint')>=1},
  {t:`Build a Market and look at the prices`, done:()=>count('market')>=1},
  {t:`Build Barracks and train a guard. Raiders are coming!`, done:()=>count('guard')>=1},
  {t:`Try it once: click the Mint and debase the coins. Watch prices.`, done:()=>!!G.flags.debased},
  {t:`Advance to the Age of Paper`, done:()=>G.age>=3}],
 3:[
  {t:`Build a Bank`, done:()=>count('bank')>=1},
  {t:`Deposit metal as reserves at the Bank`, done:()=>G.reserves>=50},
  {t:`Print notes at the Bank and watch the reserve ratio`, done:()=>!!G.flags.printed},
  {t:`Keep trust above 45 and advance to the Age of Gold & Empire`, done:()=>G.age>=4}],
 4:[
  {t:`Build a Trade Post. Caravans earn money`, done:()=>count('tradepost')>=1},
  {t:`Build a Central Bank`, done:()=>count('centralbank')>=1},
  {t:`Adopt the gold standard at the Central Bank`, done:()=>!!G.flags.gold},
  {t:`Advance to the Age of Fiat`, done:()=>G.age>=5}],
 5:[
  {t:`Grey-suited Index agents buy your houses. Click one to refuse its offer`, done:()=>!!G.flags.refused},
  {t:`Build a Commons Hall to protect nearby houses`, done:()=>count('commons')>=1},
  {t:`Build 3 Bitcoin Nodes`, done:()=>count('node')>=3},
  {t:`Advance to the Age of the Open Ledger`, done:()=>G.age>=6}],
 6:[
  {t:`Build 2 Solar Arrays for clean energy`, done:()=>count('solar')>=2},
  {t:`Build a Regenerative Farm and an Upcycling Hub`, done:()=>count('regen')>=1 && count('recycler')>=1},
  {t:`Send villagers to clear junk piles into the Upcycling Hub`, done:()=>G.stats.junk>=40},
  {t:`Build a Bitcoin Miner and an Earthship`, done:()=>count('miner')>=1 && count('earthship')>=1},
  {t:`Build the Polar Ice Lab (needs 3 spare energy)`, done:()=>count('icelab')>=1},
  {t:`Buy back houses from the Index (click a grey house)`, done:()=>indexHouseShare()<.2},
  {t:`Restore Earth health to 100`, done:()=>G.earth>=100}],
};

// short story beats at the start of each age
const STORY = {
 1:[[`obol`,`Hi, I'm Obol. I'm money. Or I will be. Right now your village has none. People just swap things.`],[`obol`,`Your job: grow this village through 5,000 years of money, and see how it can go right, and wrong.`],[`obol`,`Follow the goals on the right. First, click a villager.`]],
 2:[[`obol`,`The Age of Coins! Silver stamped with a trusted mark. Now strangers can trade without haggling over weights.`],[`obol`,`Your Mint turns metal into coins by itself. You can also cheat: mix in copper to make more coins. Prices will notice.`]],
 3:[[`obol`,`Paper! Lighter than coins. A note is a promise: "the bank will pay you this much metal."`],[`obol`,`The bank can print more promises than it has metal. That works until everyone comes to collect at once.`]],
 4:[[`obol`,`Gold and empire. Your Trade Posts send caravans across the world. The more people trust your money, the more they pay.`],[`obol`,`Tie your money to gold and nobody can print it, not even you. That's the point. Wars will tempt you to cut the tie.`]],
 5:[[`obol`,`1971: the last link to gold is cut. Your Central Bank can print as much as it likes.`],[`index`,`HELLO. I AM THE INDEX. WHEN YOU PRINT, I GET THE NEW MONEY FIRST. I WILL USE IT TO BUY YOUR HOUSES.`],[`obol`,`Protect your homes with a Commons Hall. And look into those Bitcoin Nodes.`]],
 6:[[`obol`,`The Open Ledger. Money nobody can print, accounts anyone can check, rules nobody can change alone.`],[`node`,`I'm Sol. The old system left junk everywhere and the ice is melting. Let's rebuild, with clean energy, regenerative farms and Earthships.`],[`obol`,`And watch the north edge of the map. The ice will grow back as Earth health rises.`]],
};

// governance votes in the Open Ledger age, based on Blockchain Governance (De Filippi, Reijers & Mannan)
const PROPOSALS = [
  {t:`Print more sats to fund the ice lab?`, body:`A proposal: raise bitcoin's 21-million limit "just once" to pay for climate projects. The cause is good. But the fixed limit is the reason people trust the money.`,
   opts:[{l:`Force it through`, s:`+800 sats now. Many nodes refuse: the chain splits and a third of your villagers leave.`, fx(){ G.res.money+=800; forkAway(.33); G.trust-=25; }},
         {l:`Put it to the nodes`, s:`Nodes reject it. Trust +10.`, fx(){ G.trust+=10; }}],
   lesson:`<b>Governance <i>by</i> the code.</b> Rules enforced by software, checked by every node, are hard to change, even for good reasons. That rigidity is the feature.`},
  {t:`Bigger blocks?`, body:`Some want bigger blocks for cheaper payments. Others fear only big companies could then afford to run nodes. This really happened: the 2015–2017 "block size war".`,
   opts:[{l:`Hard fork to big blocks now`, s:`Cheaper fees, but a split: a quarter of villagers leave to start a rival chain.`, fx(){ forkAway(.25); G.res.money+=300; }},
         {l:`Soft-fork upgrade with rough consensus`, s:`Slower, but everyone stays. Trust +8.`, fx(){ G.trust+=8; }}],
   lesson:`<b>Governance <i>of</i> the code.</b> In 2017 Bitcoin activated the SegWit upgrade by broad agreement, while big-block supporters forked off to create Bitcoin Cash. Users running nodes, not miners or companies, had the final say.`},
  {t:`Emergency keys for the founders?`, body:`The founders ask for master keys "in case of emergency": the power to freeze accounts and change rules fast.`,
   opts:[{l:`Grant the keys`, s:`Faster decisions. Elite power +15, trust −10.`, fx(){ G.elite+=15; G.trust-=10; }},
         {l:`No single keyholder`, s:`Checks and balances. Trust +8.`, fx(){ G.trust+=8; G.elite-=5; }}],
   lesson:`<b>Who guards the guardians?</b> Blockchain Governance argues that decentralised systems still have powerful people (founders, developers, big miners) and need checks on them, like any constitution.`},
  {t:`Open the treasury?`, body:`Publish every community account on the public ledger, so anyone can audit it in real time.`,
   opts:[{l:`Publish everything`, s:`Trust +15, Elite power −10.`, fx(){ G.trust+=15; G.elite-=10; }},
         {l:`Keep it private`, s:`+200 sats of "flexibility". Trust −8.`, fx(){ G.res.money+=200; G.trust-=8; }}],
   lesson:`<b>Transparency is a design choice.</b> A public ledger makes proof of reserves possible for a whole community.`},
  {t:`Whose AI runs the farms?`, body:`The Index offers its farm AI cheaply, if it can keep your soil and harvest data. Or the community can train an open-source model.`,
   opts:[{l:`License the Index's AI`, s:`+300 sats. Elite power +10.`, fx(){ G.res.money+=300; G.elite+=10; }},
         {l:`Open-source model`, s:`−200 sats. Earth +5, trust +6.`, fx(){ G.res.money-=200; G.earth+=5; G.trust+=6; }}],
   lesson:`<b>Tools carry the values of whoever controls them.</b> Open tools can be inspected and forked; closed ones can change their terms tomorrow.`},
];

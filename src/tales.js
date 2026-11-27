/* ===================== TALES · legends, children's stories, money puzzles, small celebrations =====================
   1) Eight new stories: one for the first sighting of each visitor from legend (each about evidence, risk or
      who owns what), and two about the village children (betting on frog races, a juice stand that loses money).
   2) Puzzles: short money-and-logic puzzles made fresh each time (barter chains, interest, price rises, best deal,
      who has least, doubling time). A puzzle chip appears on the map every few minutes. Solving one pays a small
      reward that grows with your streak; a miss shows the working. Skipping costs nothing.
   3) Small rewards and celebrations: each finished goal pays a little, and new ages, goals, inventions, report
      chapters and solved puzzles set off confetti. When the player has been idle for a while with free
      villagers, the Build button glows. */

/* ---------- 1) stories ---------- */
const kidName=()=>{ const ks=G.ents.flatMap(v=>v.kind==='unit'&&v.owner==='p'&&v.kids?v.kids.map(k=>k.name):[]); return ks.length?pick(ks):`A child`; };
const someVillager=()=>{ const v=myVillagers().filter(u=>u.name); return v.length?pick(v).name:`A woodcutter`; };
const coinsOr=(n,food)=>{ if(G.age>=2) G.res.money=Math.max(0,G.res.money+n); else G.res.food=Math.max(0,G.res.food+(food??n)); };
const TALE_STORY={
 bigfoot:{ id:'t_bigfoot', age:[1,2,3,4,5,6], need:()=>false, title:`Bigfoot at the forest edge`, watch:['happy','trust','food'],
  scene:()=>`${someVillager()} swears a giant hairy figure watched them from the trees, then walked away on two legs. Half the village wants to hunt it. The other half wants to sell tickets.`,
  choices:[ {l:`Send hunters to find it`, s:`Costs food. Maybe glory.`, fx(){ G.res.food=Math.max(0,G.res.food-40); G.happy+=3; }, out:()=>`The hunters came back three days later with muddy boots, a cast of a huge footprint and no Bigfoot. Now everyone has an opinion.`},
   {l:`Ask for evidence first`, s:`Slow, but fair.`, fx(){ G.trust+=4; }, out:()=>`You ask each witness to describe it alone. The stories don't match: brown or grey, two metres tall or four. You write it all down and wait.`},
   {l:`Sell Bigfoot tours to travellers`, s:`Money from a mystery.`, fx(){ coinsOr(70,80); G.trust-=2; }, out:()=>`Travellers come to see the forest where Bigfoot walks. Nobody sees it, but everybody buys a snack.`} ],
  plain:`Sightings of large ape-like creatures are reported all over the world, yet no body, bone or clear photo has ever been found. Scientists use a simple rule: extraordinary claims need extraordinary evidence. Legends can still be good business: Scotland's Loch Ness monster brings visitors and their money to the Highlands every year.`,
  like:`Like a rumour at school that everybody repeats and nobody actually saw.`,
  q:`What is the best first step when many people say they saw something amazing?`, opts:[`Believe it: that many people can't be wrong`,`Compare their accounts and look for physical evidence`,`Ignore everyone`], a:1,
  why:[`Many people can repeat the same rumour. Numbers alone aren't evidence.`,`Right. Separate accounts and physical traces are how you test a claim.`,`Ignoring them means you might miss something real. Check instead.`],
  idea:`Extraordinary claims need extraordinary evidence`, remember:`Lots of people repeating a story is not the same as strong evidence.` },
 stag:{ id:'t_stag', age:[2,3,4,5,6], need:()=>false, title:`The white stag`, watch:['happy','trust','coins'],
  scene:()=>`A white stag walks among the trees, and the forest seems to grow back faster wherever it goes. A merchant offers 200 coins for its hide.`,
  choices:[ {l:`Protect the woods it lives in`, s:`No money, more pride.`, fx(){ G.happy+=5; G.trust+=3; G.earth=Math.min(100,(G.earth||40)+3); }, out:()=>`The village declares the woods a sanctuary with its own rules. People are proud of it, and the forest stays thick.`},
   {l:`Hunt it and sell the hide`, s:`200 coins.`, fx(){ G.res.money+=200; G.happy-=6; G.earth=Math.max(0,(G.earth||40)-3); }, out:()=>`The hide sells well. The forest feels emptier, and the old ones say the village's luck left with the stag.`},
   {l:`Charge visitors to see it`, s:`A steady trickle of coins.`, fx(){ G.res.money+=60; G.earth=Math.max(0,(G.earth||40)-1); }, out:()=>`Visitors pay to walk quietly through the woods. Some leave litter; most leave coins.`} ],
  plain:`A forest that everyone uses and nobody owns is called a commons. Without rules, each person has a reason to take a bit more, until it's gone. Elinor Ostrom won the 2009 Nobel Prize in economics for showing that communities can look after commons well with rules they make themselves.`,
  like:`Like a shared fridge: it works if everyone follows the house rules, and it empties fast if nobody does.`,
  q:`What did Elinor Ostrom show about shared resources like forests?`, opts:[`They always get destroyed`,`Communities can manage them well with their own rules`,`Only governments can protect them`], a:1,
  why:[`She found many examples where they weren't.`,`Right. Local rules, watched by the users themselves, can protect a commons for centuries.`,`Governments can help, but she showed communities often do it better.`],
  idea:`Commons can be managed by their users`, remember:`Shared resources survive when the people who use them make and enforce the rules.` },
 serpent:{ id:'t_serpent', age:[3,4,5,6], need:()=>false, title:`A serpent in the river`, watch:['happy','trust','coins'],
  scene:()=>`Fishermen saw dark humps moving in the river and won't take their boats out. At the market, fish prices doubled overnight.`,
  choices:[ {l:`Hold a festival to calm the river`, s:`Costs food.`, fx(){ G.res.food=Math.max(0,G.res.food-30); G.happy+=5; }, out:()=>`Drums, lanterns and an offering of bread. The fishermen feel braver, and the boats are out again by morning.`},
   {l:`Send scholars to study it`, s:`Costs coins.`, fx(){ G.res.money=Math.max(0,G.res.money-30); G.trust+=5; }, out:()=>`The scholars come back with a drawing of a giant sturgeon, a fish that can grow longer than a canoe. The fear fades and fish prices fall back.`},
   {l:`Buy up the fish now and sell it later`, s:`Profit from the panic.`, fx(){ G.res.money+=80; G.trust-=4; G.elite=(G.elite||20)+2; }, out:()=>`You buy fish cheap from frightened sellers and sell it dear to hungry buyers. You profit, and people notice who profited.`} ],
  plain:`Fear moves prices. When people expect something bad, some sell in a panic and others hoard, so prices jump even when nothing real has changed. Rumours have crashed markets many times, and traders who stay calm, or who spread rumours on purpose, can profit from them.`,
  like:`Like everyone buying all the toilet paper because they heard others were buying toilet paper.`,
  q:`Why did fish prices double when nothing had happened to the fish?`, opts:[`The fish got better`,`Fear kept fishermen home, so there was less fish to sell`,`The king changed the price`], a:1,
  why:[`The fish were the same.`,`Right. Supply dropped because of fear, and prices rose.`,`Nobody set the price; the market did.`],
  idea:`Fear moves markets`, remember:`Prices can jump on a rumour long before anything real changes.` },
 griffin:{ id:'t_griffin', age:[4,5,6], need:()=>false, title:`A griffin over the mountains`, watch:['coins','trust','happy'],
  scene:()=>`Miners say a griffin guards a nest of gold high in the mountains. An adventurer asks you to pay for an expedition.`,
  choices:[ {l:`Pay for the expedition`, s:`100 coins. A gamble.`, fx(){ const pay=Math.min(100,G.res.money); G.res.money-=pay; G.taleWin=Math.random()<.45; if(G.taleWin) G.res.metal+=160; }, out:()=>G.taleWin?`The expedition finds no griffin, but it does find a rich vein of ore near the old nest. Your gamble paid off.`:`The expedition comes back cold and empty-handed. The adventurer says they need just one more trip.`},
   {l:`Look for the bones first`, s:`Cheap and careful.`, fx(){ G.trust+=3; G.res.metal+=40; }, out:()=>`Your scholars find huge old bones in the rocks: a beaked creature with four legs. Not a griffin, but it explains the stories. Collectors pay for the fossils.`},
   {l:`Leave the mountain alone`, s:`Nothing ventured.`, fx(){ G.happy+=2; }, out:()=>`The griffin, if there is one, keeps its gold. The miners keep telling the story.`} ],
  plain:`Ancient Greek writers described griffins guarding gold in the mountains of Central Asia. The historian Adrienne Mayor suggested the legend may come from fossils of Protoceratops, a beaked dinosaur, that gold prospectors found in the Gobi desert. Other scholars doubt it, but it shows how people explain strange evidence with the stories they already know.`,
  like:`Like finding a strange footprint and deciding which animal made it from the animals you already know.`,
  q:`What might explain the griffin legend, according to Adrienne Mayor?`, opts:[`Real griffins that died out`,`Dinosaur fossils found by gold prospectors`,`Very large eagles`], a:1,
  why:[`There's no evidence griffins ever lived.`,`Right. Beaked dinosaur skulls in gold country may have started the story.`,`Eagles don't have four legs.`],
  idea:`Legends can grow from real evidence`, remember:`People explain strange finds with the stories they already know.` },
 thunder:{ id:'t_thunder', age:[5,6], need:()=>false, title:`The thunderbird`, watch:['coins','trust','happy'],
  scene:()=>`Storm clouds gather, and people say a thunderbird circles above them. An insurer offers to cover every building against storm damage, for a fee.`,
  choices:[ {l:`Buy storm insurance for the village`, s:`120 coins now.`, fx(){ G.res.money=Math.max(0,G.res.money-120); G.insured=G.t+900; G.trust+=2; }, out:()=>`You pay the fee. If a storm wrecks a building in the next while, the insurer pays for repairs. If not, the fee is gone. That's the deal.`},
   {l:`Save a storm fund of your own`, s:`Lock away 80 coins.`, fx(){ G.res.money=Math.max(0,G.res.money-80); G.vault=G.vault||{}; G.vault.money=(G.vault.money||0)+80; G.trust+=4; }, out:()=>`You put 80 coins in the vault for bad days. No one else profits from your caution, but you carry all the risk yourselves.`},
   {l:`Do nothing. Storms pass.`, s:`Free, unless it isn't.`, fx(){ G.taleWin=Math.random()<.5; if(!G.taleWin){ const bs=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.type!=='tc'); const b=bs.length?pick(bs):null; if(b){ b.hp=Math.max(1,b.hp-b.maxhp*.5); G.taleHit=BLD[b.type].name; } } }, out:()=>G.taleWin?`The storm passes over. This time, doing nothing cost nothing.`:`Lightning strikes. The ${G.taleHit||'barn'} is badly damaged, and the repairs are all on you.`} ],
  plain:`Insurance pools risk: many people each pay a little, so the unlucky few can be paid a lot. Lloyd's of London began in the 1680s in a coffee house where ship owners and investors shared the risk of voyages. Insurers make money when they collect more in fees than they pay out, so they study risk very carefully.`,
  like:`Like everyone in class putting in one coin so whoever breaks a ruler can buy a new one.`,
  q:`How does insurance work?`, opts:[`The insurer stops storms`,`Many pay a little so the unlucky few get a lot`,`Everyone gets paid every year`], a:1,
  why:[`No one can stop storms.`,`Right. It spreads the cost of bad luck across many people.`,`Only the people who suffer a loss get paid.`],
  idea:`Insurance pools risk`, remember:`Insurance turns a big, uncertain loss into a small, certain fee.` },
 golem:{ id:'t_golem', age:[6], need:()=>false, title:`The crystal golem`, watch:['coins','trust','happy'],
  scene:()=>`A figure made of crystal walked out of the mountain caves, looked at the village and went back in. A tech company says it's a new kind of robot and wants to buy the whole mountain.`,
  choices:[ {l:`Sell the mountain to the company`, s:`300 coins, once.`, fx(){ G.res.money+=300; G.elite=(G.elite||20)+5; G.earth=Math.max(0,(G.earth||40)-4); }, out:()=>`The company pays well and fences the mountain off. Its trucks come and go. The village has money now, and a fence where its hills used to be.`},
   {l:`Keep it as a public park`, s:`No money, more joy.`, fx(){ G.happy+=5; G.trust+=3; }, out:()=>`The mountain stays open to everyone. Children climb to the caves on holidays, hoping to see the golem again.`},
   {l:`Rent mining rights for a share of profits`, s:`120 coins now, more over time.`, fx(){ G.res.money+=120; G.trust+=2; G.mineShare=(G.mineShare||0)+1; }, out:()=>`The company mines part of the mountain and pays the village a share every season. You keep the land; they do the work.`} ],
  plain:`Silicon, the stuff computer chips are made of, comes from ordinary sand and quartz. Who owns the land under a valuable resource decides who gets rich from it. Norway saved its oil money in a public fund now worth more than a trillion dollars, while in some other countries the same kind of wealth went to a few families.`,
  like:`Like finding gold in your school's playground: does it belong to the school, the finder or the company with the digger?`,
  q:`What did Norway do with its oil money?`, opts:[`Gave it all to the oil companies`,`Saved it in a public fund for its people`,`Spent it all in one year`], a:1,
  why:[`Norway kept most of it.`,`Right. The fund belongs to all Norwegians and pays for their future.`,`It saved it for the long term instead.`],
  idea:`Who owns resources decides who gets rich`, remember:`A resource can make a whole country rich, or just a few people, depending on who owns it.` },
 frogs:{ id:'t_frogs', age:[2,3,4,5,6], need:()=>typeof kidCount==='function'&&kidCount()>=2, title:`The great frog race`, watch:['coins','happy','trust'],
  scene:()=>`The children are racing frogs by the river, and grown-ups have started betting on them. ${kidName()} runs the betting and keeps a little of every bet.`,
  choices:[ {l:`Let them bet`, s:`Fun, for most.`, fx(){ G.res.money+=30; G.happy+=3; G.trust-=1; }, out:()=>`The bets grow bigger. The children learn fast that the one who runs the bets wins every day, even when their own frog loses.`},
   {l:`Keep the race, ban the betting`, s:`Fun without the money.`, fx(){ G.happy+=2; G.trust+=2; }, out:()=>`The race goes on with cheering instead of coins. The champion frog gets a crown made of leaves.`},
   {l:`Turn it into a lesson about odds`, s:`Teach them the maths.`, fx(){ G.trust+=3; G.happy+=1; }, out:()=>`You show the children how the betting cut adds up over many races. Two of them decide to run the bets themselves.`} ],
  plain:`Whoever runs a bet usually takes a small cut of every wager, so over many bets the house wins even when individual players sometimes do. Casinos and bookmakers are built on this "house edge". A roulette wheel keeps about 2.7% to 5.3% of everything bet over time, depending on the wheel.`,
  like:`Like a friend who charges a sweet for refereeing every game: they win every match without playing.`,
  q:`Over many bets, who usually comes out ahead?`, opts:[`The luckiest player`,`Whoever runs the bets and takes a cut`,`Everyone equally`], a:1,
  why:[`Luck evens out over many bets.`,`Right. That small cut on every bet is the house edge.`,`The cut means the bettors lose a little on average.`],
  idea:`The house always takes its cut`, remember:`Over many bets, the one who runs the game wins.` },
 stand:{ id:'t_stand', age:[2,3,4,5,6], need:()=>typeof kidCount==='function'&&kidCount()>=2, title:`The children's juice stand`, watch:['coins','happy','trust'],
  scene:()=>`${kidName()} and a friend set up a stand selling berry juice for 2 coins a cup. Each cup takes 3 coins of berries. They are very busy and very confused about why their money keeps shrinking.`,
  choices:[ {l:`Tell them to raise the price`, s:`Fewer customers, real profit.`, fx(){ G.res.money+=10; G.happy+=1; }, out:()=>`They charge 4 coins. Fewer people buy, but every cup now earns them a coin. The money stops shrinking.`},
   {l:`Help them buy berries in bulk`, s:`Lower costs.`, fx(){ G.res.money+=15; G.trust+=1; }, out:()=>`A big basket of berries costs much less per cup. At 2 coins a cup they finally make a small profit, and they keep their customers.`},
   {l:`Let them give it away`, s:`Friends, not profit.`, fx(){ G.happy+=4; G.res.money=Math.max(0,G.res.money-10); }, out:()=>`Free juice for everyone! The children are the most popular people in the village, for exactly as long as the berries last.`} ],
  plain:`Profit is what's left after costs. If something costs more to make than you charge, every sale loses money, however busy you are. A business can raise its price, cut its costs (for example by buying in bulk) or stop selling the thing that loses money.`,
  like:`Like selling sweets for less than you paid for them: the more you sell, the poorer you get.`,
  q:`Each cup costs 3 coins to make and sells for 2. What happens if they sell twice as many?`, opts:[`They make twice the profit`,`They lose twice as much`,`Nothing changes`], a:1,
  why:[`Each cup loses a coin, so more cups mean more loss.`,`Right. Losing 1 coin a cup, twice the cups is twice the loss.`,`Selling more makes the loss bigger.`],
  idea:`Profit is price minus cost`, remember:`If each sale loses money, selling more makes it worse.` } };
// wire them into the decision chain like the other stories, and let the children's ones come up by themselves
for(const s of Object.values(TALE_STORY)){ STORIES.push(s); (s.choices||[]).forEach(c=>{ const f=c.fx; c.fx=function(){ (G.answered=G.answered||{})[s.id]=1; let i=-1; if(typeof chainAdd==='function') i=chainAdd({kind:'story',id:s.id,title:s.title,choice:c.l}); f.apply(this,arguments); if(i>=0&&G.chain[i]) try{ G.chain[i].out=String(c.out()).slice(0,300); }catch(e){} }; }); }
function taleTick(){ if(!G||G.over||!G.taleQ||!G.taleQ.length) return; if(!$('#modal').hidden||G.riot||G.ents.some(e=>e.type==='raider')) return; if(G.t-(G.taleAt||0)<20) return;
  const k=G.taleQ.shift(); const s=TALE_STORY[k]; if(!s||(G.answered||{})[s.id]) return; G.taleAt=G.t; playStory(s); }

/* ---------- 2) puzzles ---------- */
const PZ_NAMES=()=>{ const n=myVillagers().map(u=>u.name).filter(Boolean); const fb=[`Ana`,`Bo`,`Cy`,`Dara`,`Eli`]; return [...new Set([...n,...fb])]; };
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function pzOpts(ans,spread){ const s=new Set([ans]); let g=0; while(s.size<4&&g++<50){ const d=rint(1,spread)*(Math.random()<.5?-1:1); const v=ans+d; if(v>0) s.add(v); } return [...s].sort(()=>Math.random()-.5); }
/* Village puzzles: every puzzle uses this village's real numbers, and the answer changes the game. */
const pzMoney=()=>G.age>=2&&AGES[G.age]&&AGES[G.age].money;
const pzK=()=>1+Math.min(4,Math.max(0,(G.puz.streak||0)))*.25; // streak makes rewards bigger
const PZ={
 trader:{chip:`🧩 A trader at the gate`, make(){ const b=10+10*G.age; let A,per,m,C,eA,eB,eC,g=0;
   do{ A=b*rint(3,5); per=b; m=rint(2,5); C=b*rint(5,9); eA=A; eB=per*m; eC=C/2; }while((eA===eB||eA===eC||eB===eC)&&g++<30);
   const ev=[eA,eB,eC], best=ev.indexOf(Math.max(...ev));
   return {q:`A trader offers your village a deal for wood. Which one gives you the most wood?`,
     o:[`${A} wood right now`,`${per} wood every minute for ${m} minutes`,`Toss a coin: ${C} wood, or nothing`], a:best, each:true,
     run(i){ if(i===0){ G.res.wood+=A; return `+${A} wood.`; } if(i===1){ G.pzDel={k:'wood',per,left:m,next:G.t+60}; return `The first ${per} wood arrives in a minute.`; } const win=Math.random()<.5; if(win) G.res.wood+=C; return win?`Heads! +${C} wood.`:`Tails. No wood this time.`; },
     w:`Now: ${A}. Over time: ${per} × ${m} = ${per*m}. The coin toss wins half the time, so it's worth ${C} ÷ 2 = ${C/2} on average.`}; }},
 winter:{chip:`🧩 Plan for winter`, ok:()=>G.age>=2&&popUsed()>=4, make(){ const pop=popUsed(), per=Math.max(1,Math.round(pop*2.4)), F=Math.max(per*2,Math.round(G.res.food)); const ans=Math.floor(F/per);
   return {q:`Winter is coming. You have ${F} food, and your ${pop} people eat about ${per} food a minute. If nobody farms, how many full minutes will the food last?`, o:pzOpts(ans,Math.max(2,Math.round(ans/3))), a:ans,
     win:()=>{ const f=Math.round(per*2*pzK()); G.res.food+=f; return `Your storekeeper digs a cold cellar. +${f} food.`; }, w:`${F} ÷ ${per} = ${(F/per).toFixed(1)}, so ${ans} full minutes.`}; }},
 captain:{chip:`🧩 The captain needs numbers`, ok:()=>G.age>=2, make(){ const n=rint(3,6+G.age), hp=UNIT.raider.hp, atk=UNIT.guard.atk, s=pick([10,15,20]); const ans=Math.ceil(n*hp/(atk*s));
   return {q:`Scouts see ${n} raiders coming. Each raider has ${hp} health. A guard hits for ${atk} once a second. How many guards beat them all within ${s} seconds?`, o:pzOpts(ans,2), a:ans,
     win:()=>{ const tc=tcP(); if(tc){ const g=addUnit('guard',(tc.tx+1)*T+8,(tc.ty+tc.h+1)*T+8,'p'); g.post={x:g.x,y:g.y}; } return `The captain trusts your plan and a volunteer joins the guard. +1 guard.`; },
     w:`Health to beat: ${n} × ${hp} = ${n*hp}. One guard in ${s} seconds: ${atk} × ${s} = ${atk*s}. ${n*hp} ÷ ${atk*s} = ${(n*hp/(atk*s)).toFixed(1)}, so you need ${ans}.`}; }},
 tax:{chip:`🧩 Count the taxes`, ok:()=>pzMoney()&&houses().filter(h=>h.owner!=='index').length>=2, make(){ const H=houses().filter(h=>h.owner!=='index').length, p=Math.max(1,Math.round(3*(G.trust/80)*((G.taxRate??10)/10))); const ans=H*p*6;
   return {q:`Each of your ${H} houses pays about ${p} coins of tax every 10 seconds. How many coins come in each minute?`, o:pzOpts(ans,Math.max(6,Math.round(ans/4))), a:ans,
     win:()=>{ const c=Math.round(ans*pzK()); G.res.money+=c; return `The tax collector finds a missed payment. +${c} coins.`; }, w:`${H} × ${p} = ${H*p} every 10 seconds. A minute has six of those: ${H*p} × 6 = ${ans}.`}; }},
 thief:{chip:`🧩 Who took the coins?`, ok:()=>myVillagers().filter(v=>v.name).length>=3, make(){ const [A,B,C]=PZ_NAMES().sort(()=>Math.random()-.5).slice(0,3); 
   return {q:`Someone stole from the village store. ${A} says: "I didn't." ${B} says: "${A} did it." ${C} says: "I didn't." Only one of them is telling the truth. Who took it?`, o:[A,B,C], a:2, text:true,
     win:()=>{ const v=Math.round((pzMoney()?40:30)*pzK()); if(pzMoney()) G.res.money+=v; else G.res.food+=v; return pzMoney()?`${C} gives the coins back. +${v} coins.`:`${C} gives the food back. +${v} food.`; },
     lose:()=>{ G.happy=Math.max(0,G.happy-2); return `The wrong person was blamed, and the village is a little upset.`; },
     w:`If ${A} did it, ${B} and ${C} both tell the truth: two truths. If ${B} did it, ${A} and ${C} tell the truth: two again. Only if ${C} did it is exactly one person (${A}) telling the truth.`}; }},
 prices:{chip:`🧩 Your prices are up`, ok:()=>pzMoney()&&G.P>=110, make(){ const pct=Math.round(G.P-100), ans=100+pct;
   return {q:`A cart of wood cost 100 coins when your village started using money. Prices in your village have gone up ${pct}% since then. What does the cart cost now?`, o:pzOpts(ans,Math.max(5,Math.round(pct/3))), a:ans,
     win:()=>{ const w=Math.round(40*pzK()); G.res.wood+=w; return `You buy before prices rise again. +${w} wood.`; }, w:`${pct}% of 100 is ${pct}, so 100 + ${pct} = ${ans}. Each time new money is printed or lent into being, this number climbs.`}; }},
 plan:{chip:`🧩 Plan the build`, ok:()=>G.res.wood>=costOf('farm').wood+2*costOf('house').wood, make(){ const W=Math.round(G.res.wood), h=costOf('house').wood, f=costOf('farm').wood; const ans=Math.floor((W-f)/h);
   return {q:`You have ${W} wood. A farm costs ${f} wood and a house costs ${h}. If you build one farm first, how many houses can you build with the wood left?`, o:pzOpts(ans,2), a:ans,
     win:()=>{ G.res.wood+=h; return `Good planning saves timber. +${h} wood, enough for one more house.`; }, w:`${W} − ${f} = ${W-f} left. ${W-f} ÷ ${h} = ${((W-f)/h).toFixed(1)}, so ${ans} houses.`}; }},
 market:{chip:`🧩 Market math`, ok:()=>pzMoney()&&G.ents.some(e=>e.type==='market'&&e.owner==='p'&&e.built>=1), make(){ const p=Math.max(10,Math.round(tradePrice('wood')*50)), p2=Math.round(p*1.1); const ans=p+p2;
   return {q:`At your market, 50 wood costs ${p} coins. After you buy, the price goes up 10%, to ${p2}. What do two loads of 50 wood cost in total?`, o:pzOpts(ans,Math.max(4,Math.round(p/5))), a:ans,
     win:()=>{ G.res.wood+=50; return `The trader likes a sharp buyer and adds a free load. +50 wood.`; }, w:`${p} + ${p2} = ${ans}. Buying lots at once pushes the price up. That's supply and demand.`}; }}
};
function pzPickKey(){ const ks=Object.keys(PZ).filter(k=>!PZ[k].ok||PZ[k].ok()); const last=G.puz.last; const c=ks.filter(k=>k!==last); return pick(c.length?c:ks); }
let pzChip=null;
(function(){ const st=document.querySelector('.stage'); if(!st) return; const b=document.createElement('button'); b.className='btn'; b.id='pzBtn'; b.title=`A puzzle about your village. Your answer changes the game.`; b.hidden=true; st.appendChild(b); b.onclick=()=>pzOpen(); pzChip=b; })();
function pzReady(){ if(!G||G.over) return; G.puz=G.puz||{n:0,streak:0,best:0,next:90};
  if(G.pzDel&&G.t>=G.pzDel.next){ const d=G.pzDel; G.res[d.k]+=d.per; d.left--; d.next=G.t+60; toast(`The trader's delivery: +${d.per} wood.`); if(d.left<=0) G.pzDel=null; }
  if(G.t>=G.puz.next&&pzChip&&pzChip.hidden){ G.puz.cur=pzPickKey(); pzChip.innerHTML=''; const s=document.createElement('span'); s.textContent=PZ[G.puz.cur].chip; pzChip.appendChild(s); pzChip.hidden=false; } }
function pzOpen(){ pause(true); const P=G.puz; let key=P.cur&&PZ[P.cur]&&(!PZ[P.cur].ok||PZ[P.cur].ok())?P.cur:pzPickKey(); const qz=PZ[key].make();
  const opts=qz.o; const ansIdx=qz.text||qz.each?qz.a:opts.indexOf(qz.a);
  modal(`<span class="yr"><span>Village puzzle</span>${P.streak?` · <span>streak ${P.streak}</span>`:''}</span><h2 class="ins-q">${escH(qz.q)}</h2><div class="choices col">${opts.map((o,i)=>`<button class="choice" data-o="${i}"><b>${escH(String(o))}</b></button>`).join('')}</div><p class="st-fb" id="fb"></p><div class="choices"><button class="btn go" id="pzOk" hidden>Back to the game</button><button class="btn" id="pzSkip">Not now</button></div>`,
   el=>{ let done=false; el.querySelector('#pzSkip').onclick=()=>{ closeModal(); };
     el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ if(done) return; done=true; const pickI=+b.dataset.o, ok=pickI===ansIdx; b.classList.add(ok?'ok':'no'); if(!ok) el.querySelector(`[data-o="${ansIdx}"]`).classList.add('ok');
       P.n++; P.last=key; pzChip.hidden=true; P.next=G.t+150;
       let eff=''; try{ if(qz.each) eff=qz.run(pickI); if(ok&&qz.win) eff=qz.win(); if(!ok&&qz.lose) eff=qz.lose(); }catch(e){}
       if(ok){ P.streak++; P.best=Math.max(P.best,P.streak); celebrate(); } else P.streak=0;
       el.querySelector('#fb').innerHTML=`<b>${ok?`Right!`:`Not the best answer.`}</b> <span>${escH(qz.w)}</span>${eff?`<br><span class="st-rem">${escH(eff)}</span>`:''}${ok&&P.streak>1?`<br><span class="st-rem">streak ${P.streak}</span>`:''}`;
       el.querySelector('#pzOk').hidden=false; el.querySelector('#pzSkip').hidden=true; el.querySelector('#pzOk').onclick=closeModal; }); }); }

/* ---------- 3) rewards and celebrations ---------- */
let CONF=[];
function celebrate(n=60){ const now=performance.now(); for(let i=0;i<n;i++) CONF.push({x:Math.random()*VW,y:-Math.random()*40,vx:(Math.random()-.5)*.8,vy:.6+Math.random()*1.2,c:pick(['#f4c542','#e0524d','#6cc070','#4fd1e8','#d9668f','#f7931a']),t:now}); if(CONF.length>300) CONF=CONF.slice(-300); }
const _renderTl=render; render=function(){ _renderTl(); if(!CONF.length) return; for(const p of CONF){ p.x+=p.vx; p.y+=p.vy; p.vx+=Math.sin((p.y+p.x)/20)*.03; cx.fillStyle=p.c; cx.fillRect(Math.round(p.x),Math.round(p.y),2,2); } CONF=CONF.filter(p=>p.y<VH+4); };
const _econTl=econTick; econTick=function(){ _econTl(); if(!G||G.over) return;
  if(G._tlAge!==G.age){ if(G._tlAge!=null&&G.age>G._tlAge){ celebrate(120); flashText(`${AGES[G.age].name}!`); } G._tlAge=G.age; G._tlQi=G.qi; }
  else if(G.qi>(G._tlQi||0)){ const n=G.qi-(G._tlQi||0); G._tlQi=G.qi; const w=15*G.age, f=15*G.age; G.res.wood+=w*n; G.res.food+=f*n; celebrate(40); const tc=tcP(); if(tc) floatText((tc.tx+1)*T,(tc.ty)*T,`+${w*n} wood +${f*n} food`); toast(`Goal done! +${w*n} wood, +${f*n} food.`); }
  else if(G.qi<(G._tlQi||0)) G._tlQi=G.qi;
  try{ taleTick(); pzReady(); }catch(e){}
  // nudge: free villagers and no input for a while → the Build button glows
  const idle=(performance.now()-(typeof LAST_USER!=='undefined'?LAST_USER:0))>30000; const fb=$('#freeBtn'); if(fb) fb.classList.toggle('nudge',idle&&freeVillagers().length>=2&&$('#modal').hidden); };
if(typeof mkMake==='function'){ const _mkMakeTl=mkMake; mkMake=function(id){ const before=Object.keys(G.made||{}).length; const r=_mkMakeTl(id); if(Object.keys(G.made||{}).length>before) celebrate(50); return r; }; }
if(typeof insUnlock==='function'){ const _insUnlockTl=insUnlock; insUnlock=function(id){ const had=!!((G.ins||{}).unl||{})[id]; _insUnlockTl(id); if(!had) celebrate(70); }; }
(function(){ const st=document.createElement('style'); st.textContent=`#pzBtn{position:absolute;left:10px;bottom:12px;z-index:3;background:#151d2ee6;border-color:var(--gold);color:var(--gold);animation:pzIn .4s ease-out} @keyframes pzIn{from{transform:translateY(8px);opacity:0}}
#freeBtn.nudge{animation:nudge 1.2s ease-in-out infinite} @keyframes nudge{50%{box-shadow:0 0 0 4px var(--gold);transform:scale(1.06)}}
body.phone #pzBtn{bottom:10px;min-height:40px}`; document.head.appendChild(st); })();

/* ---------- 4) market trading: coins finally buy things ----------
   A built Market lets the player buy wood, food or metal with coins, or sell spare food. Prices follow the
   village's price level, and each purchase pushes that good's price up a little (it drifts back over time),
   so players feel supply and demand in their own hands. */
const TRADE_BASE={wood:2,food:1.5,metal:4};
function tradePrice(k,sell){ G.heat=G.heat||{}; const p=TRADE_BASE[k]*(G.P||100)/100*(1+(G.heat[k]||0)*.04); return sell?Math.max(.3,p*.6):p; }
const mkt=()=>{ const b=G.ents.find(e=>e.id===G.sel[0]); return b&&b.type==='market'&&b.built>=1&&b.owner==='p'?b:null; };
for(const [k,lab] of [['wood',`Buy 50 wood`],['food',`Buy 50 food`],['metal',`Buy 50 metal`]]){
  ACTIONS['buy_'+k]={ label:lab, sub:()=>`${Math.ceil(tradePrice(k)*50)} coins. Each purchase pushes the price up.`, need:()=>!!mkt()&&G.age>=2,
    run(){ const c=Math.ceil(tradePrice(k)*50); if(G.res.money<c){ toast(`Not enough coins: 50 ${k} costs ${c} right now.`); return; } G.res.money-=c; G.res[k]+=50; G.heat[k]=(G.heat[k]||0)+1; floatText((mkt().tx+1)*T,mkt().ty*T,`+50 ${k}`);
      lessonOnce('trade',`<b>Supply and demand.</b> Each time you buy, there's a little less left to sell, so the price goes up. Stop buying and it drifts back down. That's how a market sets prices without anyone deciding them.`); } }; }
ACTIONS.sell_food={ label:`Sell 50 food`, sub:()=>`Get ${Math.floor(tradePrice('food',true)*50)} coins.`, need:()=>!!mkt()&&G.age>=2&&G.res.food>=50,
  run(){ const c=Math.floor(tradePrice('food',true)*50); G.res.food-=50; G.res.money+=c; G.heat.food=Math.max(0,(G.heat.food||0)-1); floatText((mkt().tx+1)*T,mkt().ty*T,`+${c}`); } };
if(BLD.market) BLD.market.actions=[...(BLD.market.actions||[]).filter(a=>!/^(buy_|sell_)/.test(a)),'buy_wood','buy_food','buy_metal','sell_food'];
const _econTr=econTick; econTick=function(){ _econTr(); if(G&&G.heat) for(const k in G.heat) G.heat[k]*=.985; };

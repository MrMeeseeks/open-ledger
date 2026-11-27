/* ===================== STORIES: LEARN BY DECIDING =====================
   Each big idea is a short story with a real choice. Flow: scene → your choice (real effects) →
   what happened (before/after numbers) → in plain words + an everyday comparison → one quick check
   (answer until right) → saved to the Journal. Plain words, one idea at a time. */
const V=(i)=>{ const vs=(G&&typeof myVillagers==='function'?myVillagers():[]).filter(v=>v.name); const fall=['Ada','Bram','Cira','Dov','Esme']; return vs[i%Math.max(1,vs.length)]?.name||fall[i%5]; };
const bread=()=>(2*G.P/100);
const breadSoon=()=> (G.age>=2&&G.age<=4) ? 2*(G.Pc||G.P)/100*100/Math.max(10,G.purity||100) : bread();
const WATCH={ bread:['Bread price',()=>breadSoon().toFixed(2)], coins:['Treasury',()=>fmt(Math.round(G.res.money))], food:['Food',()=>fmt(Math.round(G.res.food))], wood:['Wood',()=>fmt(Math.round(G.res.wood))],
  trust:['Trust',()=>Math.round(G.trust)], happy:['Happiness',()=>Math.round(G.happy)], tax:['Tax rate',()=>(G.taxRate??10)+'%'], rate:['Interest rate',()=>(G.rate??3)+'%'],
  elite:['Index power',()=>Math.round(G.elite)], privacy:['Privacy',()=>Math.round(G.privacy??0)], purity:['Silver in coins',()=>(G.purity??100)+'%'] };
function later(sec,kind,amt){ (G.pend=G.pend||[]).push({t:G.t+sec,kind,amt}); }

const STORIES=[
 { id:'barter', age:1, title:`Fish for a goat`, watch:['food','happy','trust'],
   scene:()=>`${V(0)} has fresh fish and wants a goat. ${V(1)} has a goat, but doesn't want fish: they want a clay pot. ${V(2)} makes pots, and wants fish. The fish will rot by tonight.`,
   choices:[ {l:`Walk the trade around: fish → pot → goat`, s:`Slow. Fish may spoil.`, fx(){ G.res.food=Math.max(0,G.res.food-20); G.happy+=2; }, out:()=>`It took all day. Some fish went bad on the way, but ${V(0)} got the goat.`},
     {l:`Agree on shells as a "middle thing" everyone accepts`, s:`Everyone must agree.`, fx(){ G.trust+=5; G.happy+=4; G.flags.shells=1; }, out:()=>`${V(0)} sells fish for shells, then buys the goat with shells. Done before lunch.`},
     {l:`Give up`, s:``, fx(){ G.happy-=4; G.res.food=Math.max(0,G.res.food-30); }, out:()=>`The fish rots. Nobody gets what they wanted.`} ],
   plain:`Barter only works when both people want exactly what the other has. That's rare. Money is a "middle thing" everyone agrees to accept, so you can sell to one person and buy from another.`,
   like:`Like a gift card the whole town accepts: you don't need the goat owner to want your fish.`,
   q:`What problem does money solve?`, opts:[`It makes things free`,`You no longer need the other person to want exactly what you have`,`It makes food last longer`], a:1,
   why:[`Nothing becomes free: you still give something.`,`Right. Money is the middle step: sell to anyone, buy from anyone.`,`Money doesn't stop fish rotting. It just makes the trade faster.`],
   idea:`Money solves barter's problem`, remember:`Money is a "middle thing" everyone accepts.` },
 { id:'credit', age:1, title:`Food now, pay at harvest`, watch:['food','trust','happy'],
   scene:()=>`Winter came early. ${V(3)}'s family has no food left. They promise to pay back 60 food after the harvest. The temple can write the promise on a clay tablet.`,
   choices:[ {l:`Lend 50 food, written on a clay tablet`, s:`Paid back later.`, fx(){ G.res.food=Math.max(0,G.res.food-50); later(120,'food',60); G.trust+=3; }, out:()=>`The family survives winter. The tablet says: "owes 60 food at harvest". In two minutes, they'll pay it back.`},
     {l:`Lend 50 food on a handshake`, s:`Nothing written down.`, fx(){ G.res.food=Math.max(0,G.res.food-50); later(120,'food',30); G.trust-=3; }, out:()=>`Nobody wrote it down. By harvest, people argue about how much was owed. You'll get some back.`},
     {l:`Refuse`, s:``, fx(){ G.happy-=6; }, out:()=>`The family goes hungry. The neighbours remember.`} ],
   plain:`Before coins, people kept track of who owed what, on clay tablets in ancient Mesopotamia. That written promise was a kind of money: something you could count on. Debt is older than coins.`,
   like:`Like a tab at a café: you eat now, and the café writes down what you owe.`,
   q:`What did the clay tablet do?`, opts:[`Turned clay into food`,`Recorded a promise so everyone could trust it`,`Made the debt disappear`], a:1,
   why:[`Clay can't become food.`,`Right. Writing it down made the promise reliable.`,`It did the opposite: it made the debt clear.`],
   idea:`Money began as credit`, remember:`A written promise (a debt) worked as money before coins existed.` },
 { id:'commons', age:[1,2,3], need:()=>G.ents.some(e=>e.fish), title:`The fish nobody owns`, watch:['food','trust'],
   scene:()=>`The river's fish belong to no one. Every family thinks: "If I don't catch them, someone else will." ${V(1)} says the fish are getting smaller and fewer.`,
   choices:[ {l:`Agree on a catch limit together`, s:`Less food now.`, fx(){ G.trust+=4; for(const f of G.ents) if(f.fish) f.amt=Math.min(f.max||60,f.amt+15); G.fishRule=1; }, out:()=>`Everyone fishes a little less. The fish come back, and the river feeds the village for years.`},
     {l:`Catch as much as you can`, s:`More food now.`, fx(){ G.res.food+=60; for(const f of G.ents) if(f.fish) f.amt=Math.max(2,Math.floor(f.amt*.4)); }, out:()=>`A big feast tonight. But the river is nearly empty, and fish only breed back if enough are left.`} ],
   plain:`When something is shared and free, each person gains by taking more, but together they can destroy it. This is called the "tragedy of the commons". Shared rules, like limits and seasons, can save it.`,
   like:`Like a shared pizza: if everyone grabs fast so they don't miss out, it's gone in a minute.`,
   q:`How do communities save a shared resource?`, opts:[`Everyone takes as much as possible`,`They agree on limits together`,`They ignore it`], a:1,
   why:[`That's exactly how it gets destroyed.`,`Right. Shared rules protect shared things.`,`Ignoring it lets the race to grab continue.`],
   idea:`Shared resources need shared rules`, remember:`Free-for-all → it runs out. Agreed limits → it lasts.` },
 { id:'coins', age:2, title:`Is this silver real?`, watch:['trust','happy'],
   scene:()=>`A trader from the coast won't take ${V(0)}'s silver. "How do I know it's pure? I'd have to weigh and test every piece." Trade at the market has stopped.`,
   choices:[ {l:`Stamp every piece at the Mint with the village mark`, s:`Needs everyone to trust the stamp.`, fx(){ G.trust+=6; G.flags.stamped=1; }, out:()=>`With a trusted stamp, people count coins instead of weighing them. Trade speeds up.`},
     {l:`Weigh and test every trade`, s:`Slow.`, fx(){ G.happy-=3; }, out:()=>`It works, slowly. Every trade becomes an hour of arguing.`} ],
   plain:`A coin is a piece of metal plus a promise: the stamp says "this is real, and this much". Lydia, in today's Turkey, made the first coins around 600 BC for exactly this reason.`,
   like:`Like a brand you trust: you don't test every bottle, you trust the label.`,
   q:`Why stamp coins?`, opts:[`To make them heavier`,`So people trust the amount without weighing it`,`Because it looks nice`], a:1,
   why:[`The stamp adds no weight.`,`Right. The stamp is a promise people can rely on.`,`It's about trust, not looks.`],
   idea:`Coins = metal + a trusted stamp`, remember:`A coin's stamp is a promise about what's inside.` },
 { id:'debase', age:2, need:()=>count('mint')>0, title:`The king needs an army`, watch:['bread','coins','purity','trust','tax'],
   scene:()=>`Raiders are coming. The King needs 300 coins for soldiers, but the treasury is short. The royal minter whispers: "We could mix copper into the silver. More coins from the same silver. Nobody will notice... at first."`,
   choices:[ {l:`Thin the coins (silver down to 60%)`, s:`More coins, fast.`, fx(){ G.purity=Math.min(G.purity,60); G.res.money+=300; G.flags.debased=1; }, out:()=>`You pay the soldiers. But look at the bread price: each coin now holds less silver, so the baker wants more of them.`},
     {l:`Raise taxes for a while`, s:`People will grumble.`, fx(){ G.res.money+=200; G.happy-=6; G.taxRate=(G.taxRate??10)+5; }, out:()=>`People grumble, but every coin is still honest. Bread stays the same price.`},
     {l:`Borrow 300 from a merchant (pay back 400 later)`, s:`Debt.`, fx(){ G.res.money+=300; later(180,'money',-400); }, out:()=>`You pay the soldiers now. In three minutes, 400 coins must go back to the merchant.`} ],
   plain:`If you put less silver in each coin, you can make more coins. But a coin is only worth what's in it and what people trust. More, weaker coins means each one buys less, so prices go up. That's inflation. Rome did this until its silver coin was almost pure copper.`,
   like:`Like watering down juice to fill more cups: more cups, but each one is weaker.`,
   q:`The king thins the coins. What happens to the price of bread?`, opts:[`It goes down`,`It goes up`,`Nothing changes`], a:1,
   why:[`Weaker coins buy less, not more.`,`Right. Each coin is worth less, so you need more of them for the same loaf.`,`People notice the coins are weaker, and prices adjust.`],
   idea:`Thinner coins → higher prices`, remember:`More, weaker money means each coin buys less. That's inflation.` },
 { id:'jar', age:[2,3,4,5], need:()=>bread()>2.6, title:`Grandma's jar of coins`, watch:['bread'],
   scene:()=>`${V(2)}'s grandmother saved 100 coins in a jar for twenty years. Today she opens it to buy bread. Bread used to cost 2.00. Now it costs ${bread().toFixed(2)}. Her 100 coins once bought 50 loaves. Now they buy ${Math.floor(100/bread())}.`,
   choices:[ {l:`Keep saving in coins`, s:``, fx(){}, out:()=>`The jar keeps shrinking in what it can buy, even though the number on it never changes.`},
     {l:`Buy something that holds its value: tools, land, metal`, s:``, fx(){ G.happy+=2; }, out:()=>`Things people always need tend to keep their value when coins lose theirs. That's why people buy land and gold when prices rise.`} ],
   plain:`When prices rise, money sitting in a jar loses buying power, even though the number stays the same. Savers lose. People who own things, or who owe money, lose less. Wages usually catch up late.`,
   like:`Like an ice cube in a warm room: it's still there, just smaller every day.`,
   q:`Prices doubled. Grandma still has 100 coins. What happened?`, opts:[`She is richer`,`She can buy half as much`,`Nothing`], a:1,
   why:[`The number didn't grow; the prices did.`,`Right. Same coins, half the bread.`,`Something did happen: her savings lost half their power.`],
   idea:`Inflation shrinks savings`, remember:`Same number of coins, fewer things you can buy.` },
 { id:'poverty', age:[2,3,4,5,6], need:()=>(G.poorN||0)>0||(G.crimes||0)>0, title:`The bread thief`, watch:['trust','happy','coins','tax'],
   scene:()=>`${V(4)} was caught stealing bread. They have two hungry children. Bread costs ${bread().toFixed(2)}, and a day's pay buys only ${(G.loaves||10).toFixed(1)} loaves.`,
   choices:[ {l:`Punish harshly, as a warning`, s:``, fx(){ G.happy-=4; G.trust+=1; }, out:()=>`People are scared for a while. But prices are still high, and next month someone else steals.`},
     {l:`Hand out bread to the poor`, s:`Costs the treasury.`, fx(){ const c=Math.min(G.res.money,Math.round(60*bread())); G.res.money-=c; G.happy+=5; for(const v of myVillagers()) if(v.poor) v.sav=(v.sav||0)+bread()*12; }, out:()=>`Fewer people go hungry, and fewer steal. Rome did this: free grain for about 200,000 citizens.`},
     {l:`Lower taxes so pay goes further`, s:`Treasury gets less.`, fx(){ G.taxRate=Math.max(0,(G.taxRate??10)-5); G.happy+=3; }, out:()=>`Families keep more of their pay. Over time, fewer fall into poverty.`} ],
   plain:`When prices rise faster than pay, more people fall into poverty, and some steal to survive. Punishment can scare people, but fixing the cause (prices, wages, food) usually cuts crime more.`,
   like:`Like mopping the floor while the tap is still running.`,
   q:`What most reduces crime caused by poverty?`, opts:[`Only harsher punishment`,`Fixing what makes people poor`,`Nothing can`], a:1,
   why:[`Fear alone doesn't fill empty stomachs.`,`Right. Remove the cause and the crime drops.`,`Many places have cut crime by cutting poverty.`],
   idea:`Poverty drives crime`, remember:`Fix the cause (prices, pay, food), not only the symptom.` },
 { id:'receipts', age:3, title:`The goldsmith's receipts`, watch:['trust','coins'],
   scene:()=>`Carrying metal is heavy and risky. The goldsmith ${V(1)} offers: "Leave your metal in my vault. I'll give you a paper receipt. Anyone holding it can collect the metal." Soon people trade the receipts themselves.`,
   choices:[ {l:`Use the paper receipts`, s:``, fx(){ G.trust+=3; G.flags.receipts=1; }, out:()=>`Trade gets easier: paper is light, and everyone knows it can be swapped for metal.`},
     {l:`Keep carrying metal`, s:`Heavy and risky.`, fx(){ G.happy-=2; if(Math.random()<.5){ G.res.money=Math.max(0,G.res.money-50); } }, out:()=>`It's slow, and a bag of coins went missing on the road.`} ],
   plain:`Paper money began as a receipt for real metal in a vault. People traded the paper because it was easier, trusting they could swap it for metal any time.`,
   like:`Like a coat-check ticket: the ticket isn't the coat, but it gets you the coat.`,
   q:`What was early paper money?`, opts:[`Art`,`A receipt for metal kept in a vault`,`A gift from the king`], a:1,
   why:[`It wasn't decoration; it was a claim.`,`Right. Paper stood for metal you could collect.`,`It came from goldsmiths, not as a gift.`],
   idea:`Paper money began as receipts`, remember:`A banknote was a claim on real metal.` },
 { id:'fractional', age:3, need:()=>count('bank')>0, title:`More promises than metal`, watch:['coins','trust'],
   scene:()=>`The goldsmith notices: people rarely come for their metal, maybe one in ten at a time. "I could print extra receipts and lend them out with interest. Free money!" The vault holds ${Math.max(100,Math.round(G.reserves||100))} in metal.`,
   choices:[ {l:`Print three times more receipts than metal`, s:`Lots of lending.`, fx(){ G.res.money+=600; G.notes=(G.notes||0)+600; G.pol+=2; later(45,'run',1); }, out:()=>`Lending booms... Watch out: in a little while a rumour will start.`},
     {l:`Keep one receipt for every piece of metal`, s:`Slower growth.`, fx(){ G.trust+=6; }, out:()=>`Growth is slower, but every receipt is real. Nobody worries.`},
     {l:`Print a little extra (half as much again)`, s:`A middle path.`, fx(){ G.res.money+=200; G.notes=(G.notes||0)+200; }, out:()=>`Some extra lending, some risk. Most days nobody notices.`} ],
   plain:`When a bank lends out more receipts than it has metal, it's fine as long as not everyone comes at once. If people panic and all come together, the bank can't pay: a bank run. This is called fractional reserve banking, and it's still how banks work today.`,
   like:`Like musical chairs: ten people, three chairs. Fine while the music plays. Chaos when it stops.`,
   q:`Why does a bank run happen?`, opts:[`The bank has too much metal`,`Everyone asks for their money at once, but the bank lent most of it out`,`Metal goes bad`], a:1,
   why:[`Too much metal would make it safe.`,`Right. The money isn't all there, so a rush breaks the bank.`,`Metal doesn't spoil; trust does.`],
   idea:`Banks lend more than they hold`, remember:`Fine until everyone asks at once: that's a bank run.` },
 { id:'kingsborrow', age:3, title:`The emperor's loan`, watch:['coins','elite','trust'],
   scene:()=>`The ruler wants a new palace and a bigger army. The bankers say: "We'll lend you 500. In return, we want to collect the taxes on river trade."`,
   choices:[ {l:`Accept the loan`, s:``, fx(){ G.res.money+=500; G.elite+=8; }, out:()=>`The palace rises. But the bankers now take a cut of every boat, and they'll want more say next time.`},
     {l:`Refuse`, s:``, fx(){ G.happy-=2; }, out:()=>`No palace. But the kingdom answers to no lender.`} ],
   plain:`Rulers who borrow come to depend on their lenders, and lenders gain power: they shape laws, collect taxes or win special rights. Many banking families grew powerful this way.`,
   like:`Like borrowing from a friend who then gets a say in how you spend your weekends.`,
   q:`What did the bankers get?`, opts:[`Nothing`,`Power over part of the kingdom's income`,`A palace`], a:1,
   why:[`Lenders rarely lend for nothing.`,`Right. Lending to rulers buys influence.`,`The ruler got the palace; the bankers got the river taxes.`],
   idea:`Lending to rulers buys power`, remember:`Whoever finances the ruler gains a say over the ruler.` },
 { id:'parliament', age:4, title:`No new tax without us`, watch:['tax','trust','happy'],
   scene:()=>`The Crown wants to double taxes for a war. Merchants and landowners protest: "We pay, so we should agree. Let Parliament vote."`,
   choices:[ {l:`Let Parliament vote`, s:`Passes only if trust is high.`, fx(){ if(G.trust>50){ G.taxRate=(G.taxRate??10)+5; G.trust+=4; G._parl='passed'; } else G._parl='failed'; }, out:()=>G._parl==='passed'?`Parliament agrees. Taxes rise, but people accept them because they had a say.`:`Parliament votes no. The war will have to be cheaper.`},
     {l:`Raise taxes by royal order`, s:``, fx(){ G.taxRate=(G.taxRate??10)+10; G.trust-=12; G.happy-=8; }, out:()=>`You get the money, and riots in the streets.`} ],
   plain:`In England, after 1689, the monarch couldn't raise taxes without Parliament's consent. Control over money moved from one ruler to elected representatives. That's a big step from kings toward presidents.`,
   like:`Like a shared household budget: big spending needs everyone's OK.`,
   q:`Why did Parliament matter so much?`, opts:[`It printed coins`,`Taxes needed its consent`,`It owned all the gold`], a:1,
   why:[`It didn't print money.`,`Right. Whoever controls taxes holds real power.`,`It didn't own the gold.`],
   idea:`Whoever controls taxes holds power`, remember:`No taxation without consent turned kings into constitutional rulers.` },
 { id:'goldstd', age:4, title:`War and the gold promise`, watch:['coins','trust','bread'],
   scene:()=>`Every pound can be swapped for gold at the bank. That keeps prices steady. Now war is coming. The government wants to print money for the army, but the gold promise forbids it.`,
   choices:[ {l:`Keep the gold standard`, s:`Steady prices.`, fx(){ G.goldStd=true; G.trust+=5; }, out:()=>`Prices stay steady. The army stays small.`},
     {l:`Suspend it and print`, s:`Money now.`, fx(){ G.goldStd=false; G.res.money+=800; G.pol+=5; }, out:()=>`The army is paid. Over the next minutes, prices start to climb.`} ],
   plain:`Tying money to gold stops governments printing at will, which keeps prices stable. But in wars and crises, governments often break the link so they can print. Britain left gold in 1914 and for good in 1931; the US cut the last link in 1971.`,
   like:`Like a spending limit on a card: it keeps you safe, until you badly want to go over it.`,
   q:`What does a gold standard do?`, opts:[`Lets governments print freely`,`Limits how much money can be created`,`Makes gold cheap`], a:1,
   why:[`It does the opposite.`,`Right. It's a brake on printing.`,`It doesn't change gold's price that way.`],
   idea:`Gold standard = a brake on printing`, remember:`Money tied to gold can't be printed at will.` },
 { id:'cantillon', age:5, title:`Who gets the new money first?`, watch:['coins','elite','bread'],
   scene:()=>`The central bank creates 1,000 new dollars. It doesn't land on everyone. First it goes to banks and big investors. ${V(0)} the banker gets it on Monday. ${V(1)} the farmer's pay rises... next year.`,
   choices:[ {l:`Create the 1,000`, s:``, fx(){ G.res.money+=1000; G.pol+=6; G.elite+=8; }, out:()=>`The banker buys houses before prices rise. By the time the farmer's pay goes up, rent and bread already cost more.`},
     {l:`Don't create it`, s:``, fx(){ G.trust+=3; }, out:()=>`No new money. Prices stay calmer, but there's less to spend in a crisis.`} ],
   plain:`New money reaches some people first. They spend it while prices are still low. By the time it reaches everyone else, prices have risen. This is called the Cantillon effect: printing quietly moves wealth toward those closest to the money.`,
   like:`Like a fountain: the top bowls fill first; the bottom gets whatever is left, later.`,
   q:`Who benefits most from newly created money?`, opts:[`Whoever gets it first`,`Whoever gets it last`,`Everyone equally`], a:0,
   why:[`Right. They spend it before prices rise.`,`Last in line pays the higher prices.`,`It doesn't arrive at the same time for everyone.`],
   idea:`New money helps those closest to it`, remember:`First to get new money wins; last pays higher prices.` },
 { id:'rates', age:5, title:`The interest rate dial`, watch:['rate','bread','happy'],
   scene:()=>`Prices are climbing fast. The central bank can raise interest rates: loans get expensive, people borrow and spend less, and prices calm down. But some businesses will close.`,
   choices:[ {l:`Raise rates to 12%`, s:`Fight inflation.`, fx(){ G.rate=12; }, out:()=>`Borrowing slows. Prices calm down over the next minutes, but people struggle and some lose jobs.`},
     {l:`Keep rates low at 1%`, s:`Cheap loans.`, fx(){ G.rate=1; }, out:()=>`Borrowing is cheap, so houses and shares climb fast. Prices keep rising.`},
     {l:`Middle: 5%`, s:``, fx(){ G.rate=5; }, out:()=>`A bit of both: prices rise slower, and borrowing stays possible.`} ],
   plain:`Interest is the price of borrowing money. High rates slow borrowing and spending, which cools prices but slows the economy. Low rates do the opposite. In 1980 the US raised rates to about 20% to crush inflation.`,
   like:`Like the brake and the gas pedal of the economy.`,
   q:`Raising interest rates usually...`, opts:[`Speeds up inflation`,`Slows borrowing and cools prices`,`Makes loans cheaper`], a:1,
   why:[`It's the brake, not the gas.`,`Right. Expensive loans mean less spending and calmer prices.`,`Higher rates make loans more expensive.`],
   idea:`Interest rates steer the economy`, remember:`High rates = brake. Low rates = gas.` },
 { id:'mortgage', age:5, title:`The 30-year promise`, watch:['rate'],
   scene:()=>`${V(2)} and ${V(3)} want a home costing ${fmt(housePriceFor())}. They have only a fifth saved. The bank offers a mortgage: borrow the rest and pay it back over 30 years, with ${(G.rate??3)}% interest.`,
   choices:[ {l:`Take the mortgage`, s:``, fx(){}, out:()=>`They move in now. Over 30 years they'll pay back about ${fmt(Math.round(housePriceFor()*.8*(1+(G.rate??3)/100*15)))}, far more than they borrowed. If rates rise or they lose income, they could lose the house.`},
     {l:`Keep saving and rent`, s:``, fx(){}, out:()=>`No debt, but rent goes to someone else, and house prices may rise faster than their savings.`} ],
   plain:`A mortgage lets you live in a house now and pay for decades. You pay interest, so the total is far more than the price. If payments become too heavy, the bank can take the house (foreclosure). That happened to millions in 2008.`,
   like:`Like buying in instalments: you get it now, but pay extra for the wait.`,
   q:`Why is a mortgage risky?`, opts:[`Houses disappear`,`If you can't keep up payments, the bank can take the house`,`It's free money`], a:1,
   why:[`Houses stay; ownership can change.`,`Right. Miss payments and you can lose the home.`,`It's a loan with interest, not free money.`],
   idea:`Mortgage = home now, debt for decades`, remember:`You pay much more than the price, and can lose the house if you fall behind.` },
 { id:'index', age:5, title:`The fund that owns the street`, watch:['elite','happy'],
   scene:()=>`A giant investment fund, "the Index", is buying houses on your street and renting them back. It manages the savings of millions of ordinary people. ${V(4)} now pays rent to it.`,
   choices:[ {l:`Build a Commons Hall so homes stay with families`, s:`Costs resources.`, fx(){ G._commonsHint=1; G.elite=Math.max(0,G.elite-3); }, out:()=>`Families nearby are protected. Press the Commons Hall in the build menu to put one up.`},
     {l:`Let the market decide`, s:``, fx(){ G.elite+=5; }, out:()=>`More homes go to the fund. Rents rise. The fund's voice in the village grows.`} ],
   plain:`A few giant fund managers (BlackRock, Vanguard, State Street) manage trillions of dollars of ordinary people's savings, and are top shareholders in most big companies. They vote those shares. Ownership can concentrate even when the money belongs to many.`,
   like:`Like a few people holding everyone's voting cards at every big meeting.`,
   q:`Whose money do the giant funds mostly manage?`, opts:[`Their own`,`Ordinary people's savings`,`The government's`], a:1,
   why:[`Most of it isn't theirs.`,`Right. But they cast the votes that come with it.`,`It's mostly private savings, like pensions.`],
   idea:`Ownership concentrates in a few funds`, remember:`Many people's money, a few people's votes.` },
 { id:'prohibition', age:[2,3,4,5,6], need:()=>(G.res.herbs||0)>0&&count('market')>0, title:`The banned herb`, watch:['trust','coins'],
   scene:()=>`The council argues about the forest herbs. ${V(0)}: "Ban them and they'll disappear!" ${V(1)}: "Ban them and they'll just go underground."`,
   choices:[ {l:`Ban the herbs`, s:``, fx(){ G.herbLaw='banned'; }, out:()=>`Prices triple. Smugglers get rich, and the village collects no tax on it.`},
     {l:`Legalise and tax them`, s:``, fx(){ G.herbLaw='legal'; }, out:()=>`Herbs are sold openly at the market. Prices fall, and the treasury gets a tax.`} ],
   plain:`Banning something people want doesn't remove the demand. Prices go up, criminals take over the trade, and the state collects no tax. US alcohol Prohibition (1920–1933) is the classic example.`,
   like:`Like hiding the cookie jar: the cookies are still wanted; people just get sneakier.`,
   q:`What usually happens when a wanted product is banned?`, opts:[`The demand vanishes`,`A black market grows and prices rise`,`It gets cheaper`], a:1,
   why:[`People still want it.`,`Right. The trade moves underground.`,`Risk makes it more expensive, not less.`],
   idea:`Bans create black markets`, remember:`Ban a wanted thing → prices up, crime in charge, no tax.` },
 { id:'industry', age:[1,2,3,4,5], need:()=>Object.keys(G.industries||{}).length>0, title:`From hobby to business`, watch:['wood','coins'],
   scene:()=>`${V(2)} has been making things for fun on free afternoons. Neighbours started paying for them. Now ${V(2)} wants to open a workshop and take on two helpers.`,
   choices:[ {l:`Lend them 60 wood to build`, s:`An investment.`, fx(){ G.res.wood=Math.max(0,G.res.wood-60); later(150,'money',80); G.happy+=3; }, out:()=>`The workshop opens. In a couple of minutes, it pays something back to the village.`},
     {l:`Tax the new business right away`, s:``, fx(){ G.res.money+=20; G.happy-=2; }, out:()=>`A little tax now, but the workshop grows slower.`},
     {l:`Leave them alone`, s:``, fx(){}, out:()=>`They grow at their own pace.`} ],
   plain:`New industries are born when people have spare time and spare money: a hobby becomes something others pay for, then a business that employs others. It happens most when basic needs are met and prices are stable enough to plan.`,
   like:`Like a lemonade stand that grows into a shop.`,
   q:`What does a new industry need to start?`, opts:[`A war`,`Spare time, people who want it, and stable conditions`,`Higher taxes`], a:1,
   why:[`Wars usually crush small businesses.`,`Right. Time, demand and stability.`,`Taxes don't create demand.`],
   idea:`Industries grow from spare time`, remember:`Needs met + stable prices → hobbies become jobs.` },
 { id:'crisis', age:[2,3,4,5], need:()=>(G.floodHouses||0)>0||(G.events&&G.events.flood>0)||(G.outbreaks||[]).length>1, title:`Who pays for the disaster?`, watch:['food','coins','bread'],
   scene:()=>`Disaster has struck: fields ruined, families hungry. The village needs about 200 food to get through. How do you pay for it?`,
   choices:[ {l:`Borrow (pay back 250 later)`, s:`The future pays.`, fx(){ G.res.food+=200; later(180,'food',-250); }, out:()=>`Everyone eats now. In three minutes, 250 food must be paid back.`},
     {l:`Print money and buy food`, s:`Everyone pays through prices.`, fx(){ G.res.food+=200; G.pol+=6; if(G.age>=2&&G.age<=4) G.purity=Math.max(10,G.purity-10); }, out:()=>`Food arrives today. Over the next minutes, prices rise for everyone.`},
     {l:`Share what's left (ration)`, s:`Everyone pays now.`, fx(){ G.happy-=5; G.trust+=3; }, out:()=>`Everyone eats a little less for a while. Nobody owes anything later.`} ],
   plain:`Disasters force a choice. Borrow, and the future pays. Print, and savers and wage earners pay through higher prices. Share, and everyone pays a little right now. Someone always pays.`,
   like:`Like a family emergency: use the credit card, or ask everyone to cut back.`,
   q:`Printing money to pay for a disaster mostly costs...`, opts:[`Nobody`,`Everyone, through higher prices`,`Only the rich`], a:1,
   why:[`There's no free money.`,`Right. Printing spreads the cost through inflation.`,`Higher prices hit everyone, often the poor hardest.`],
   idea:`Every crisis is paid by someone`, remember:`Borrow = the future pays. Print = everyone pays in prices. Share = we pay now.` },
 { id:'disease', age:[1,2,3,4,5,6], need:()=>(G.outbreaks||[]).length>0, title:`Why did the cough start?`, watch:['happy'],
   scene:()=>`A cough is spreading through the village. ${V(3)} lives in a crowded house next to the animal pen. The shaman says: "Sickness travels where people and animals crowd together."`,
   choices:[ {l:`Build more houses and move the pen away`, s:`Space.`, fx(){ G.happy+=2; }, out:()=>`Less crowding: the next outbreak spreads slower.`},
     {l:`Ignore it`, s:``, fx(){}, out:()=>`Crowded homes keep passing the cough along.`} ],
   plain:`Most infectious diseases came after people started farming: from animals people lived with, like measles from cattle and flu from birds, and from crowded, dirty villages. Survivors become immune, so later waves are weaker.`,
   like:`Like a cold in a packed classroom: the closer everyone is, the faster it spreads.`,
   q:`Why did diseases spread more after farming began?`, opts:[`People got lazier`,`Crowding and living close to animals`,`Bread is unhealthy`], a:1,
   why:[`Laziness has nothing to do with germs.`,`Right. Crowds and animals spread germs.`,`It's not the bread itself.`],
   idea:`Crowds and animals spread disease`, remember:`Space, clean water, healers and immunity slow outbreaks.` },
 { id:'btc', age:6, path:'ledger', title:`Nobody can print more`, watch:['trust','coins'],
   scene:()=>`Your village now uses bitcoin. Its rules say only 21 million will ever exist, and thousands of computers (nodes) check every payment. ${V(0)} asks: "So nobody can water it down? Not even a king?"`,
   choices:[ {l:`Run your own node and hold your own keys`, s:`More responsibility.`, fx(){ G.trust+=5; }, out:()=>`You can check the rules yourself. Nobody can freeze or thin your money, but if you lose your keys, there's no bank to call.`},
     {l:`Leave your coins with a big exchange company`, s:`Easier.`, fx(){ if(Math.random()<.4){ const l=Math.round(G.res.money*.3); G.res.money-=l; G._exLoss=l; } }, out:()=>G._exLoss?`The exchange collapsed and ${fmt(G._exLoss)} was lost, as happened when FTX failed in 2022.`:`It's easy, for now. But you're trusting a company again, like trusting a bank.`} ],
   plain:`Bitcoin has a fixed supply set in open rules that anyone's computer can check, so no one can print more. That protects savings from being watered down. The trade-offs: prices swing a lot, and if you lose your keys or trust the wrong company, nobody can undo it.`,
   like:`Like a board game where the rule book is public and every player checks every move.`,
   q:`Why can't anyone print more bitcoin?`, opts:[`A company boss decides`,`The supply limit is in rules that everyone's computers check`,`It's made of gold`], a:1,
   why:[`There's no boss who can change it alone.`,`Right. Open rules, checked by thousands.`,`It's digital, not metal.`],
   idea:`Fixed supply + open rules`, remember:`Nobody can water it down, but you must guard your own keys.` },
 { id:'cbdc', age:6, path:'cbdc', title:`The frozen wallet`, watch:['privacy','trust'],
   scene:()=>`Your village runs on digital money issued by the State. ${V(1)} gave money to a protest. This morning their wallet says: "Account frozen."`,
   choices:[ {l:`Keep the freeze: order comes first`, s:``, fx(){ G.privacy=Math.max(0,(G.privacy??60)-10); }, out:()=>`The protests stop. So does a lot of honest talk.`},
     {l:`Unfreeze it and add privacy rules`, s:``, fx(){ G.privacy=Math.min(100,(G.privacy??60)+10); G.trust+=3; }, out:()=>`People trust the system more, but it's harder to catch real criminals.`} ],
   plain:`Digital money from a central bank can be programmed: it can expire, be limited to certain shops, or be frozen. That can stop crime, but it can also be used to control people. In 2022, Canada froze the bank accounts of some protesters using emergency powers. Privacy depends on how the system is designed.`,
   like:`Like a gift card the issuer can switch off at any time.`,
   q:`What's the biggest risk of programmable money?`, opts:[`It's too slow`,`Whoever controls it can limit or freeze your spending`,`It's printed on paper`], a:1,
   why:[`Speed isn't the issue.`,`Right. Control over money is control over people.`,`It's fully digital.`],
   idea:`Programmable money can control people`, remember:`Convenient, but whoever holds the switch holds power.` },
 { id:'venus', age:6, path:'venus', title:`Who decides what you need?`, watch:['happy'],
   scene:()=>`There's no money here. The planning system shares everything by need. ${V(2)} wants paint to make art. The planner's numbers say paint is "low priority" this month.`,
   choices:[ {l:`Trust the planner`, s:``, fx(){ G.elite+=4; }, out:()=>`The system runs smoothly, but people's wants that don't fit its numbers get ignored.`},
     {l:`Let people vote on priorities`, s:``, fx(){ G.happy+=3; }, out:()=>`Slower, noisier, but people feel heard.`},
     {l:`Bring back prices just for luxuries`, s:``, fx(){ G.happy+=2; }, out:()=>`Basic needs stay free; extras get a price, which tells the planners what people want.`} ],
   plain:`Without prices, someone (or some system) must decide what to make and who gets it. Economists call this the calculation problem: prices carry information about what people want and what's scarce. Planning can meet basic needs well, but struggles with millions of different wants.`,
   like:`Like a family planning meals without asking anyone what they're hungry for.`,
   q:`What job do prices do?`, opts:[`Nothing useful`,`They signal what people want and what's scarce`,`They make things free`], a:1,
   why:[`They do a lot quietly.`,`Right. Prices are information.`,`Prices are the opposite of free.`],
   idea:`Prices carry information`, remember:`A price is a message: "people want this" or "this is scarce".` },
];

// ---------- the story player ----------
function storyEligible(s){ if((G.storyDone||{})[s.id]) return false; const ages=Array.isArray(s.age)?s.age:[s.age]; if(!ages.includes(G.age)) return false; if(s.path&&G.path!==s.path) return false; if(s.need&&!s.need()) return false; return true; }
// a quiz explanation without its leading "Right.", translated as one whole sentence first so it matches its translation
function whyText(w){ const t=typeof tr==='function'?tr(w):w; return /^Right. /.test(w)?t.replace(/^[^.!。]*[.!。]s*/,''):t; }
function playStory(s){ pause(true); const before={}; for(const k of s.watch||[]) before[k]=WATCH[k][1]();
  const page1=()=>modal(`<span class="yr">Story · ${AGES[G.age].name}</span><h2>${s.title}</h2>
    <div class="dlg"><canvas width="16" height="16" id="por"></canvas><div><div class="who">Obol</div><p>${s.scene()}</p></div></div>
    ${s.watch&&s.watch.length?`<p class="st-watch">${s.watch.map(k=>`<span>${WATCH[k][0]}: <b>${before[k]}</b></span>`).join('')}</p>`:''}
    <p class="st-ask">What do you do?</p><div class="choices">${s.choices.map((c,i)=>`<button class="choice" data-c="${i}"><b>${c.l}</b>${c.s?`<small>${c.s}</small>`:''}</button>`).join('')}</div>`,
    el=>{ PORTRAIT.obol.draw(el.querySelector('#por').getContext('2d')); el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ const c=s.choices[+b.dataset.c]; c.fx(); G.trust=clamp(G.trust,0,100); G.happy=clamp(G.happy,0,100); page2(c); }); });
  const page2=(c)=>{ const after={}; for(const k of s.watch||[]) after[k]=WATCH[k][1](); const out=typeof c.out==='function'?c.out():c.out;
    modal(`<span class="yr">What happened</span><h2>${s.title}</h2><p>${out}</p>
      ${s.watch&&s.watch.length?`<div class="st-delta">${s.watch.map(k=>`<div><span>${WATCH[k][0]}</span><b>${before[k]}</b><i>→</i><b class="${before[k]!==after[k]?'chg':''}">${after[k]}</b></div>`).join('')}</div>`:''}
      <div class="st-plain"><b>In plain words</b><p>${s.plain}</p></div><div class="st-like"><b>It's like...</b><p>${s.like}</p></div>
      <div class="choices"><button class="btn go" id="st-next">Quick check ▶</button></div>`, el=>el.querySelector('#st-next').onclick=()=>page3(c)); };
  let tries=0; const page3=(c)=>{ modal(`<span class="yr">Quick check</span><h2>${s.q}</h2><div class="choices">${s.opts.map((o,i)=>`<button class="choice" data-o="${i}"><b>${o}</b></button>`).join('')}</div><p id="st-fb" class="st-fb"></p>`,
      el=>el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.o; tries++; const fb=el.querySelector('#st-fb');
        if(i===s.a){ (G.quizLog=G.quizLog||[]).push(tries===1?1:0); G.storyDone=G.storyDone||{}; G.storyDone[s.id]={first:tries===1, choice:s.choices.indexOf(c), t:Math.round(G.t)}; b.classList.add('ok');
          fb.className='st-fb ok'; fb.innerHTML=`<b>✓ Correct.</b> <span>${whyText(s.why[i])}</span><br><span class="st-rem">Remember: ${s.remember}</span><br><button class="btn go" id="st-done">Add to my Journal ✓</button>`; el.querySelector('#st-done').onclick=()=>{ closeModal(); toast(`New in your Journal: ${s.idea}`); updateJournalBtn(); };
          el.querySelectorAll('[data-o]').forEach(x=>x.disabled=true); }
        else { b.classList.add('no'); b.disabled=true; fb.className='st-fb no';
          const reveal=()=>{ G.storyDone=G.storyDone||{}; G.storyDone[s.id]={first:false, choice:s.choices.indexOf(c), t:Math.round(G.t), helped:true}; (G.quizLog=G.quizLog||[]).push(0);
            el.querySelectorAll('[data-o]').forEach(x=>{ x.disabled=true; if(+x.dataset.o===s.a) x.classList.add('ok'); }); fb.className='st-fb ok';
            fb.innerHTML=`<b>The answer:</b> <span>${s.opts[s.a]}</span>. <span>${whyText(s.why[s.a])}</span><br><span class="st-rem">Remember: ${s.remember}</span><br><button class="btn go" id="st-done">Add to my Journal ✓</button>`;
            el.querySelector('#st-done').onclick=()=>{ closeModal(); toast(`New in your Journal: ${s.idea}`); updateJournalBtn(); }; };
          if(tries>=2) reveal(); else { fb.innerHTML=`<b>Not quite.</b> ${s.why[i]} <span class="st-try">Try once more, or</span> <button class="btn" id="st-show">Show me the answer</button>`; fb.querySelector('#st-show').onclick=reveal; } } })); };
  page1(); }
// one story at a time, every couple of minutes, never during another pop-up or a disaster
const _econStory=econTick; econTick=function(){ _econStory(); if(!G) return;
  for(const p of [...(G.pend||[])]) if(G.t>=p.t){ G.pend=G.pend.filter(x=>x!==p);
    if(p.kind==='food') G.res.food=Math.max(0,G.res.food+p.amt); if(p.kind==='money') G.res.money=Math.max(0,G.res.money+p.amt);
    if(p.kind==='run' && $('#modal').hidden && typeof bankRun==='function') bankRun();
    if(p.amt<0) toast(`Payment due: ${-p.amt} ${p.kind==='food'?'food':resName('money')} paid back.`); else if(p.kind!=='run') toast(`Repaid to you: ${p.amt} ${p.kind==='food'?'food':resName('money')}.`); }
  if(G.storyOff) return; if(G.t<(G.storyNext??25)) return; if(!$('#modal').hidden||paused||(typeof WX!=='undefined'&&WX)) return;
  const s=STORIES.find(storyEligible); if(!s) return; G.storyNext=G.t+150; playStory(s); };

// ---------- Journal ----------
const jBtn=document.createElement('button'); jBtn.className='btn'; jBtn.id='journalBtn'; jBtn.title='Big ideas you have understood';
$('#tools').insertBefore(jBtn,$('#help'));
function updateJournalBtn(){ const n=Object.keys((G&&G.storyDone)||{}).length; jBtn.textContent=`Journal ${n}/${STORIES.length}`; }
setInterval(updateJournalBtn,1500);
jBtn.onclick=()=>{ pause(true); const done=(G.storyDone||{}); const n=Object.keys(done).length;
  const rows=STORIES.map(s=>{ const d=done[s.id]; return d?`<div class="ce"><b>✓ <span>${s.title}</span></b><p><span style="color:var(--gold)">${s.idea}.</span> ${s.remember}<br><small style="color:var(--dim)">It's like: ${s.like}</small></p></div>`:`<div class="ce" style="opacity:.45"><b>? ${(Array.isArray(s.age)?s.age:[s.age]).map(a=>AGES[a]?AGES[a].name.replace('Age of ',''):'').filter(Boolean)[0]||''}${s.path?' · '+s.path:''}</b><p>Not discovered yet.</p></div>`; }).join('');
  modal(`<h2>My Journal</h2><p>You understand <b>${n}</b> of <b>${STORIES.length}</b> big ideas about money, power and people. New ones come as stories while you play.</p>
    <div class="codex" style="max-height:55vh;overflow:auto">${rows}</div>
    <div class="choices"><button class="btn" id="stoff">${G.storyOff?'Turn stories back on':'Pause new stories'}</button><button class="btn go" id="ok">Back to the game</button></div>`,
    el=>{ el.querySelector('#ok').onclick=closeModal; el.querySelector('#stoff').onclick=()=>{ G.storyOff=!G.storyOff; closeModal(); }; }); };
// the goals box shows story progress for this age
const _hudStory=hud; hud=function(){ _hudStory(); if(!G) return; const here=STORIES.filter(s=>(Array.isArray(s.age)?s.age:[s.age]).includes(G.age)&&(!s.path||s.path===G.path)); const d=here.filter(s=>(G.storyDone||{})[s.id]).length;
  const q=$('#quests'); if(q&&here.length) q.insertAdjacentHTML('beforeend',`<div class="q"><i>¶</i><span>Stories this age: ${d}/${here.length}. Check your Journal.</span></div>`); };

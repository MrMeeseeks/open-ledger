/* Echoes of history: one short, real moment from history that matches what the player just chose.
   Shown quietly: a small line under a story's result, under a puzzle's answer, and now and then in the Obol box.
   A story entry is either one line, or a list with one line per choice (same order as the choices). */
const HIST={
 barter:[`In Yap, in the Pacific, people used giant stone discs as money. They were too heavy to move, so everyone just remembered who owned which.`,
  `Cowrie shells were money across Africa, India and China for over 2,000 years. Many Chinese characters about money, like "buy" and "wealth", still contain the sign for a shell.`,
  `Many small villages in history never needed money. People gave, and remembered who owed whom.`],
 credit:[`In Mesopotamia, about 5,000 years ago, debts of barley were written on clay tablets. Thousands still survive in museums.`,
  `Medieval England kept debts on "tally sticks": a notched stick split in two, one half for each side. Only the two halves fit together.`,
  `Kings of ancient Babylon sometimes cancelled farmers' debts after bad harvests, so families wouldn't be sold into slavery.`],
 commons:[`Lobster fishers in Maine, USA, set their own rules for who fishes where, and the lobsters are still plentiful. Elinor Ostrom won a Nobel Prize in 2009 for studying groups like them.`,
  `In 1992 Canada closed its Grand Banks cod fishery after centuries of fishing. About 30,000 people lost their jobs, and the cod still haven't fully come back.`],
 coins:[`The first known coins were made in Lydia, in today's Türkiye, about 2,600 years ago. They were stamped with a lion's head.`,
  `For centuries before coins, traders in Mesopotamia weighed silver on scales. The shekel began as a weight, not a coin.`],
 debase:[`Henry VIII of England put so much copper in his silver coins that the copper showed through on his own nose. People called him "Old Coppernose".`,
  `In 1215, English barons angry at King John's heavy taxes made him sign the Magna Carta, which limited what a king could take.`,
  `Italian bankers like the Medici lent to kings for centuries. When a king couldn't pay, sometimes the bank went broke instead.`],
 jar:[`In Germany in 1923, prices doubled every few days. Savings that could buy a house in 1914 couldn't buy a loaf of bread.`,
  `In Zimbabwe around 2008, prices rose so fast that people swapped cash for goats, grain and US dollars as soon as they could.`],
 poverty:[`In 1700s England, over 200 crimes, even small thefts, could be punished by death. Theft stayed common anyway.`,
  `In 1795 the English district of Speenhamland began topping up poor families' wages, based on the price of bread.`,
  `In 1381, a harsh new tax on every adult in England sparked the Peasants' Revolt. Thousands marched on London.`],
 receipts:[`China's Song dynasty made the world's first government paper money, about 1,000 years ago. Merchants in Sichuan started it because iron coins were too heavy.`,
  `Marco Polo was amazed by China's paper money. Most of Europe kept carrying metal for hundreds more years.`],
 fractional:[`In 1720, John Law's bank in France printed far more notes than it had gold. When people rushed to cash in, the bank collapsed.`,
  `The Bank of Amsterdam, founded in 1609, kept full metal behind its money for a long time. Traders all over Europe trusted it.`,
  `Most banks today keep only a small slice of deposits as cash. Deposit insurance exists to stop everyone rushing to the door at once.`],
 kingsborrow:[`Spain's King Philip II borrowed so much from Genoese bankers that Spain stopped paying its debts four times during his reign.`,
  `Prussia's kings saved a war chest of silver in peacetime, so they needed fewer loans when wars came.`],
 parliament:[`In 1689 England's Bill of Rights said the king couldn't tax without Parliament. Lenders trusted England more, and it could borrow more cheaply than France.`,
  `France's kings taxed for 175 years without calling the people's assembly. By 1789, debt and anger led to the French Revolution.`],
 goldstd:[`Britain kept the pound tied to gold from 1821 to 1914. Prices rose and fell over that century, but ended close to where they started.`,
  `In World War I most countries left the gold standard to pay for the war. Germany's printing helped lead to its 1923 hyperinflation.`],
 cantillon:[`When Spain shipped tons of American silver home in the 1500s, prices across Europe rose for a century. Those who spent it first got richer; workers fell behind.`,
  `Richard Cantillon, an Irish-French banker, explained this "first to the new money" effect in the 1730s.`],
 rates:[`When US interest rates hit about 20% around 1981, home builders mailed pieces of wood to the central bank in protest. Inflation came down anyway.`,
  `Japan kept interest rates near zero for most of the years after 1999. Prices stayed flat, but growth stayed slow too.`,
  `Most central banks today aim for prices to rise about 2% a year, and move their rates a little at a time.`],
 mortgage:[`In 2008, millions of US homeowners couldn't pay their mortgages. Banks that had lent too freely collapsed, and the crisis spread worldwide.`,
  `In Germany and Switzerland, about half of all people rent their homes, and that's seen as completely normal.`],
 index:[`Vienna has built and owned homes since the 1920s. Today about half of its people live in city or co-op housing.`,
  `Since the 2010s, big investment firms in the US have bought hundreds of thousands of family homes to rent out.`],
 prohibition:[`The USA banned alcohol from 1920 to 1933. Drinking went underground, and gangsters like Al Capone grew rich.`,
  `In 2001 Portugal stopped jailing people for carrying small amounts of drugs and treated it as a health problem. Drug deaths fell.`],
 industry:[`In 1976, Muhammad Yunus lent 27 dollars to 42 women in a village in Bangladesh. It grew into Grameen Bank, lending small sums to millions.`,
  `When taxes on small businesses are high, many hide. In lots of countries, most small shops still work "off the books".`,
  `Britain's first factories in the 1700s grew with little government help, but also with little protection for workers, including children.`],
 crisis:[`After the 1906 San Francisco earthquake, banker A.P. Giannini set up a desk on the docks and lent to people rebuilding. His bank later became Bank of America.`,
  `Zimbabwe printed money in the 2000s to pay its bills. By 2008 it printed a 100-trillion-dollar note.`,
  `Britain rationed food during World War II. Many poor families ate a healthier diet than before the war.`],
 disease:[`In 1854 London, doctor John Snow mapped cholera deaths around one water pump. When its handle was removed, the cases dropped.`,
  `In the 1918 flu, cities that closed schools and gatherings early, like St. Louis, had fewer deaths than cities that waited, like Philadelphia.`],
 btc:[`Bitcoin's first block, in 2009, contained a newspaper headline about banks being rescued by the government.`,
  `In 2014 Mt. Gox, then the biggest Bitcoin exchange, lost about 850,000 of its customers' bitcoins. They waited about ten years to get some back.`],
 cbdc:[`In 2022 Canada froze the bank accounts of some protesters under emergency powers. People argued about it for years.`,
  `Sweden is one of the most cashless countries, yet in 2024 it told households to keep some cash at home for emergencies.`],
 venus:[`The Soviet Union set prices for millions of goods from offices in Moscow. Shops often ran out of some things and piled up others nobody wanted.`,
  `In 1989 Porto Alegre in Brazil began letting residents vote on part of the city budget. Thousands of cities have copied the idea.`,
  `From 1978 China let farmers sell their extra crops at market prices, while basics stayed planned. Food output jumped.`],
 hunt:[`In 1800 North America had billions of passenger pigeons. Hunting wiped them out: the last one, Martha, died in a zoo in 1914.`,
  `Yellowstone, the world's first national park in 1872, became a refuge for the last wild herd of American bison.`],
 forest:[`Since 2007, Africa's Great Green Wall project has been planting trees across the Sahel to stop the desert spreading.`,
  `Easter Island lost nearly all its trees after people arrived. Without big trees, building canoes for deep-sea fishing became hard.`],
 soil:[`Ancient Amazon peoples made "terra preta", black soil mixed with charcoal and waste. It's still rich today, hundreds of years later.`,
  `In the 1930s, US farmers ploughed up the prairie grass. Dry winds blew the bare soil away in giant storms: the Dust Bowl.`],
 climate:[`In 1987 the world agreed to ban the gases that were thinning the ozone layer. The hole is slowly healing.`,
  `About 1,100 years ago, the Maya faced long droughts. Many of their great cities were abandoned.`],
 rivermoves:[`The Dutch have managed their rivers and the sea with dikes for about 800 years. Around a quarter of the Netherlands is below sea level.`,
  `For over 5,000 years, Egyptian farmers planted in the fresh mud the Nile left behind after each year's flood.`],
 floodplain:[`Ancient Egyptian villages sat on higher ground, with the fields on the flood plain below.`,
  `In 2005 Hurricane Katrina flooded about 80% of New Orleans, much of it built on low land behind walls of earth.`],
 canal:[`China's emperors used forced labour to dig the Grand Canal. It's the longest canal in the world, and boats still use it.`,
  `In Valencia, Spain, a Water Tribunal of farmers has met every Thursday outside the cathedral for about 1,000 years to settle water arguments.`],
 bees:[`People in ancient Egypt kept bees in clay pipes over 4,000 years ago.`,
  `A cave painting in Spain, about 8,000 years old, shows a person climbing a rope to take honey from a wild nest.`],
 diet:[`Early farmers were often shorter and had worse teeth than the hunter-gatherers before them, because they ate mostly grain.`,
  `Ireland in the 1840s depended mostly on one crop, the potato. When a disease struck it, about a million people died.`],
 immunity:[`In 1796 Edward Jenner noticed that milkmaids who'd had cowpox didn't catch smallpox. That led to the first vaccine.`,
  `In 1665 the English village of Eyam shut itself off during the plague to protect nearby towns. Many villagers died, but the plague didn't spread.`],
 migrants:[`In 1685 Prussia invited French Protestants fleeing persecution. About 20,000 came and helped build Berlin's crafts and trade.`,
  `In 1939 the ship St. Louis, carrying over 900 Jewish refugees, was turned away by Cuba, the US and Canada. Many of its passengers later died in the Holocaust.`],
 dunbar:[`Göbekli Tepe in Türkiye, a huge stone temple, was built about 11,500 years ago, before farming. It may have helped strangers work together.`,
  `Scientist Robin Dunbar found that people can keep about 150 close relationships. Many villages and army units have split near that size.`],
 defense:[`Venice paid for its navy with taxes and loans from its own citizens. It stayed independent for about 1,000 years.`,
  `In the 200s, Roman emperors kept thinning their coins to pay soldiers. Soon soldiers wanted to be paid in food and goods instead.`,
  `Switzerland still has a citizen army: many people train as soldiers and keep their gear at home.`],
 demographic:[`France has supported families with childcare and payments for decades, and has one of Europe's higher birth rates.`,
  `South Korea now has the world's lowest birth rate, under one child per woman.`],
 raise:[`Amish communities still raise a whole barn in one day, with neighbours working together for free.`,
  `As families moved to cities in the 1800s, many lost the neighbours who used to help. Clubs and unions grew to fill the gap.`],
 funeral:[`Some of the oldest known graves, in Qafzeh cave in Israel, are about 100,000 years old.`,
  `In Varanasi, India, Hindu families have cremated their dead on the banks of the Ganges for thousands of years.`,
  `Woodland burials, under a tree instead of a stone, have grown popular in Germany and the UK since the 1990s.`],
 shaman:[`In many cultures, healers and storytellers held a group's knowledge of plants, stars and history.`,
  `From the 1400s to the 1700s, Europe's witch trials killed tens of thousands of people, many of them village healers.`],
 temple:`Stonehenge was built in stages starting about 5,000 years ago. People travelled hundreds of kilometres to gather there.`,
 faithpower:[`In 380, Rome made Christianity its official religion. Church and state stayed tied together in Europe for centuries.`,
  `In 1791 the USA's First Amendment kept church and government separate.`],
 medicine:[`Willow bark was used for pain in ancient Sumer and Egypt. A chemical based on it became aspirin in 1897.`,
  `Quinine, from the bark of a South American tree known to Andean healers, became the main malaria medicine for 300 years.`],
 venom:`A medicine for high blood pressure was developed from the venom of a Brazilian pit viper.`,
 forks:`In 2017 Bitcoin users argued over block size. One group split off and made a new coin, Bitcoin Cash.`,
 negrates:[`In 2014 the European Central Bank set a negative interest rate. Some banks began charging big savers to keep their money.`,
  `When Japan tried negative rates in 2016, many people kept more cash at home, and sales of home safes jumped.`],
 transition:`Cuba used two currencies from 1994 to 2021: one for locals, and one tied to the dollar for trade.`,
 t_frogs:`Many governments run lotteries. On average they keep about half of what people spend on tickets.`,
 t_stand:`Amazon lost money for years before its first full year of profit in 2003.`
};
const PZ_ECHO={
 trader:[`Osaka's Dojima Rice Exchange, from 1730, let traders agree today on rice prices for later. It was one of the first futures markets.`,
  `Silk Road merchants weighed today's deal against what goods would fetch months later, at the far end of the road.`],
 winter:[`Ancient Egypt stored grain from good harvests in huge granaries to feed people in bad years.`,
  `In the Arctic, on Norway's Svalbard islands, a seed vault stores seeds from almost every country, just in case.`],
 captain:[`A Roman soldier ate about a kilo of grain a day, and army planners counted every sack.`,
  `In the 1850s, Florence Nightingale used charts to prove that more soldiers were dying of disease than of wounds.`],
 tax:[`Ancient Egypt measured each year's Nile flood with "nilometers" to set that year's grain tax.`,
  `Britain's 1696 window tax charged houses by their windows. People bricked windows up to pay less; you can still see them today.`],
 thief:[`In ancient Athens, juries of hundreds of citizens, picked by lot, judged each case.`,
  `Fingerprints first helped solve a murder in Argentina in 1892.`],
 prices:[`In Germany in 1923, a loaf of bread went from 250 marks in January to 200 billion marks in November.`,
  `In 301, Roman emperor Diocletian set maximum prices by law. Goods vanished from the markets instead.`],
 plan:[`The pyramids of Giza were planned so carefully that their sides face north, south, east and west almost exactly.`,
  `Many medieval cathedrals took over 100 years to build. Their builders planned work they would never see finished.`],
 market:[`In Amsterdam in 1637, a single tulip bulb could sell for more than a house. Then prices crashed in a few days.`,
  `Adam Smith's 1776 book "The Wealth of Nations" explained how prices guide buyers and sellers.`]
};
const BLD_ECHO={
 farm:`Farming began about 11,000 years ago in the Fertile Crescent, in today's Iraq, Syria and Türkiye. Wheat and barley came first.`,
 house:`Çatalhöyük in Türkiye was a town 9,000 years ago with almost no streets. People walked across the roofs and climbed in through the top.`,
 store:`The Romans kept grain in huge stone warehouses called horrea, with raised floors to keep it dry.`,
 temple:`In Mesopotamia, temples were also the first banks: they stored grain and silver, and kept records of loans.`,
 mint:`Early Chinese coins had a square hole in the middle, so people could carry them on a string.`,
 market:`Istanbul's Grand Bazaar, started in 1455, has over 4,000 shops and is still open today.`,
 barracks:`Sparta trained its boys as soldiers from the age of seven.`,
 tower:`China's Great Wall had thousands of watchtowers. Guards used smoke by day and fire by night to send warnings.`,
 wall:`The walls of Jericho are among the oldest town walls known, about 10,000 years old.`,
 bank:`The oldest bank still open, Monte dei Paschi in Siena, Italy, was founded in 1472.`,
 tradepost:`The Silk Road linked China and the Mediterranean for over 1,500 years. Ideas, religions and diseases travelled along with the silk.`,
 centralbank:`Sweden's Riksbank, founded in 1668, is the oldest central bank still working.`,
 commons:`In Swiss villages, some meadows and forests have been owned and shared by the community for over 700 years.`,
 node:`Satoshi Nakamoto, Bitcoin's creator, has never been identified, and stopped writing in 2011.`,
 solar:`In 1954, Bell Labs in the US made the first practical solar cell. It turned about 6% of sunlight into power.`,
 regen:`The Three Sisters, corn, beans and squash grown together, fed many Native American peoples for centuries. Each plant helps the others.`,
 earthship:`Earthships, homes built from tyres, bottles and earth, were invented in New Mexico in the 1970s by architect Michael Reynolds.`,
 pen:`Sheep and goats were among the first animals people kept, about 10,000 years ago in the Middle East.`
};
const echoPick=v=>Array.isArray(v)?v[Math.floor(Math.random()*v.length)]:v;
const echoHtml=t=>`<div class="st-echo"><b>🌍 <span>Meanwhile in history</span></b><p>${t}</p></div>`;

/* 1) stories: under "It's like...", the line that matches the choice the player made */
let ECHO_S=null, ECHO_C=0, ECHO_M=0;
const _psEcho=playStory; playStory=function(s){ const m0=ECHO_M, r=_psEcho.apply(this,arguments); if(ECHO_M!==m0){ ECHO_S=s; ECHO_C=0; } return r; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#mbox [data-c]'); if(b) ECHO_C=+b.dataset.c; },true);
const _modalEcho=modal; modal=function(html,wire){ ECHO_M++; return _modalEcho(html, el=>{ if(wire) wire(el); try{ echoStory(el); }catch(e){} }); };
function echoStory(el){ const like=el.querySelector('.st-like'); if(!like||!ECHO_S||el.querySelector('.st-echo')) return;
  const v=HIST[ECHO_S.id]||DECL[ECHO_S.id]; if(!v) return; const t=Array.isArray(v)?v[Math.min(ECHO_C,v.length-1)]:v;
  const sd=G.declSeen=G.declSeen||{}, d=DECL[ECHO_S.id]; if(d&&!sd[ECHO_S.id]&&Math.random()<.5){ sd[ECHO_S.id]=1; like.insertAdjacentHTML('afterend',declHtml(echoPick(d))); } else like.insertAdjacentHTML('afterend',echoHtml(t)); (G.echoSeen=G.echoSeen||{})[ECHO_S.id]=1; }

/* 2) puzzles: after the answer, a moment from history about the same kind of problem */
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#mbox [data-o]'); if(!b||!G||!G.puz) return;
  setTimeout(()=>{ const fb=$('#mbox #fb'), ok=$('#mbox #pzOk'); if(!fb||!ok||ok.hidden||fb.querySelector('.st-echo-i')) return;
    const v=PZ_ECHO[G.puz.last]; if(!v) return; fb.insertAdjacentHTML('beforeend',`<br><span class="st-echo-i">🌍 <span>${echoPick(v)}</span></span>`); },0); });

/* 3) the Obol box: when you finish a new kind of building and Obol has been quiet for a while, one line from history */
let ECHO_LT=0; const _lessonEcho=lesson; lesson=function(h){ if(G) ECHO_LT=G.t; return _lessonEcho.apply(this,arguments); };
const _econHist=econTick; econTick=function(){ _econHist(); if(!G||G.over) return; G.echoB=G.echoB||{};
  if(G.t-ECHO_LT<30||G.t<(G.echoNext||0)||!$('#modal').hidden) return;
  const b=G.ents.find(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1&&BLD_ECHO[e.type]&&!G.echoB[e.type]); if(!b) return;
  G.echoB[b.type]=1; G.echoNext=G.t+120; lesson(`<span class="echo-amb">🌍 <span>${BLD_ECHO[b.type]}</span></span>`); };

(function(){ const st=document.createElement('style'); st.textContent=`
.st-echo{margin:.55em 0 .2em;padding:.35em .7em;border-left:2px solid #6b8fb3;opacity:.82;font-size:.86em}
.st-echo b{font-weight:600;color:#9fc3e6;font-size:.92em;letter-spacing:.02em} .st-echo p{margin:.15em 0 0;font-style:italic}
.st-echo-i{display:inline-block;margin-top:.45em;font-size:.86em;font-style:italic;opacity:.8;color:#cfe2f5}
.st-echo.decl{border-left-color:#b39a6b} .st-echo.decl b{color:#e6cf9f} html[dir=rtl] .st-echo.decl{border-right-color:#b39a6b}
.echo-amb{font-style:italic;color:#cfe2f5}
html[dir=rtl] .st-echo{border-left:0;border-right:2px solid #6b8fb3}`; document.head.appendChild(st); })();

/* "Turned out to be true": secrets that were later proven by released files, courts or official hearings.
   Only proven cases, each with where the proof came from. Sometimes shown instead of the history line. */
const DECL={
 cantillon:`In 1910, a few top bankers and a US senator met in secret on Jekyll Island, posing as duck hunters, and drafted the plan for the Federal Reserve. Some of them admitted it years later.`,
 goldstd:`In 1933 a US presidential order made Americans hand most of their gold to the government at a fixed price. Soon after, the government raised the price of gold by about 70%.`,
 rates:`In 2012, big banks were caught secretly rigging LIBOR, an interest rate behind trillions of dollars of loans. They paid billions in fines to US and UK regulators.`,
 fractional:`In 2016, Wells Fargo was found to have opened millions of accounts customers never asked for, just to hit sales targets. US regulators fined it heavily.`,
 mortgage:`After 2008, big US banks were found to have signed thousands of home-loss papers without checking them. In 2012 they agreed to a 25-billion-dollar settlement.`,
 cbdc:[`In 2013, files leaked by Edward Snowden showed the US NSA was collecting the phone records of millions of Americans. A US court later ruled the program illegal.`,
  `From 1956 to 1971, the FBI secretly spied on US civil-rights groups, including Martin Luther King Jr. It came out when activists took files from an FBI office in 1971.`],
 disease:`From 1932 to 1972, US health officials watched hundreds of Black men in Tuskegee, Alabama, go untreated for syphilis, even after a cure existed. A whistleblower exposed it in 1972.`,
 diet:`In 1967 the sugar industry secretly paid Harvard scientists to play down sugar's link to heart disease and blame fat instead. Researchers found the letters in 2016.`,
 medicine:`From 1953 the CIA's MKUltra program secretly tested drugs like LSD on people, some without their consent. US Senate hearings confirmed it in 1977.`,
 prohibition:`During Prohibition, the US government had poison added to industrial alcohol, knowing that bootleggers stole it to sell as drink. Thousands of people died.`,
 defense:[`The second Gulf of Tonkin attack in 1964, used to pull the US deeper into the Vietnam War, never happened. NSA papers released in 2005 showed it.`,
  `In 1962, US military chiefs proposed Operation Northwoods: staging fake attacks to justify a war with Cuba. President Kennedy rejected it. The plan was released in 1997.`,
  `In 1990 a girl told the US Congress she saw soldiers pull babies from hospital incubators in Kuwait. She turned out to be the Kuwaiti ambassador's daughter, coached by a PR firm.`],
 climate:`Exxon's own scientists predicted in the late 1970s and 1980s, quite accurately, how much the planet would warm. In public the company cast doubt for decades. Its internal papers came out in 2015.`,
 industry:[`A 1969 tobacco company memo said "Doubt is our product". The industry knew smoking caused cancer and paid for research to confuse the public. Courts made the papers public in 1998.`,
  `For decades, makers of leaded petrol insisted it was safe while paying for the studies that said so. Lead was finally removed from petrol worldwide in 2021.`],
 parliament:`In 1972, men working for President Nixon's re-election broke into the other party's offices at the Watergate building. His own tapes proved he helped cover it up, and he resigned in 1974.`,
 kingsborrow:`In the 1980s, US officials secretly sold weapons to Iran and used the money to fund rebels in Nicaragua, breaking US law. It came out in the 1987 Iran-Contra hearings.`
};
const declHtml=t=>`<div class="st-echo decl"><b>📂 <span>Turned out to be true</span></b><p>${t}</p></div>`;

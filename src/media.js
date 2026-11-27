/* ===================== THE NEWS: CHECK THE SOURCE =====================
   Every couple of minutes a piece of news arrives from an outlet of the era: the town crier, the
   king's herald, pamphlets, newspapers, TV, influencers, independent bloggers, state broadcasters.
   Each one pushes the village toward a decision. Some news is true, some is half-true spin, some is
   false. Before acting the player can ask three questions: who is behind it, who gains if you
   believe it, and what do the numbers say (the game's own data). Acting on false news costs; ignoring
   true news costs too. The point is not "trust nobody" but "check, then decide". */
const pctI=()=>typeof indexHouseShare==='function'?Math.round(indexHouseShare()*100):0;
const newsBread=()=>typeof breadSoon==='function'?breadSoon():2*G.P/100;
const NEWS=[
 { id:'crier_raid', ages:[1,2,3,4,5,6], outlet:`The Town Crier`, head:()=>`Raiders are massing in the hills! Double the guard tax now!`,
   owner:`Paid by the captain of the guard.`, gain:`The captain: a bigger budget and more men under his command.`,
   numbers:()=>`Scouts' report: the next raid is expected in about ${Math.max(0,Math.round(G.raidTimer||0))} seconds.`,
   truth:()=>(G.raidTimer||999)<70?'true':'false', push:`Raise the guard tax`,
   act(){ G.taxRate=(G.taxRate??10)+5; G.res.money+=60; G.happy-=3; }, actTrue:`The raiders came, and the extra guards were ready.`, actFalse:`No raid came. The captain kept the bigger budget anyway.`,
   onTrueAct(){ G.happy+=4; }, onFalseAct(){ G.trust-=2; }, ignoreTrue:`The raid hit while the guard was thin.`, onIgnoreTrue(){ G.happy-=3; G.res.food=Math.max(0,G.res.food-30); },
   lesson:`Fear sells, and it funds budgets. But some warnings are real. Checking the scouts' report told you which this was.` },
 { id:'gossip_well', ages:[1,2], outlet:`Village gossip`, head:()=>`The newcomers poisoned the well! That's why people are sick!`,
   owner:`Nobody in particular. It spreads because it's exciting and gives fear a face.`, gain:`Nobody, except whoever wants the newcomers' land.`,
   numbers:()=>`Healers' notes: sickness this season matches crowding and animals, not the well. The newcomers drink from it too.`,
   truth:()=>'false', push:`Drive the newcomers out`,
   act(){}, actFalse:`The newcomers left. The sickness didn't. Now there are fewer hands for the harvest.`, onFalseAct(){ G.trust-=5; G.happy-=3; if(typeof ECHO_LEAVE==='function') ECHO_LEAVE(); },
   lesson:`During the Black Death (1348–49) Jews were falsely accused of poisoning wells, and whole communities were massacred. Blaming outsiders is one of the oldest propaganda tricks.` },
 { id:'elders_flood', ages:[1,2,3], outlet:`The Elders' Council`, head:()=>`The river will flood this season. Move the grain uphill.`,
   owner:`The elders. They gain nothing from moving grain except safety.`, gain:`Everyone, if it's true. Moving grain costs a day's work.`,
   numbers:()=>`Forest left along the river: ${Math.round((G.cover??1)*100)}%. Fewer trees means faster, bigger floods.`,
   truth:()=>(G.cover??1)<.85||(G.warm||0)>.6?'true':'false', push:`Move the grain uphill`,
   act(){ G.res.food=Math.max(0,G.res.food-10); }, actTrue:`High water came. The grain stayed dry.`, onTrueAct(){ G.res.food+=50; }, actFalse:`No flood this time. A day of hauling grain, for nothing.`, onFalseAct(){},
   ignoreTrue:`The flood took the low storehouse's grain.`, onIgnoreTrue(){ G.res.food=Math.max(0,G.res.food-50); },
   lesson:`Not every official warning is propaganda. Weather services' storm forecasts save thousands of lives every year. Distrusting everyone is as easy to exploit as trusting everyone.` },
 { id:'herald_coins', ages:[2,3], outlet:`The King's Herald`, head:()=>`Our coins are as pure as ever! Prices are steady!`,
   owner:`The King. He controls the Mint.`, gain:`The King: if nobody notices thinner coins, he can keep minting more.`,
   numbers:()=>`Silver in each coin: ${G.purity??100}%. Bread now: ${newsBread().toFixed(2)}.`,
   truth:()=>(G.purity??100)>=95?'true':'false', push:`Keep saving in coins`,
   act(){}, actTrue:`The coins really were honest. Your savings held.`, onTrueAct(){ G.trust+=2; }, actFalse:`Your savings melted while the Herald said all was well.`, onFalseAct(){ G.happy-=4; G.trust-=4; },
   lesson:`Roman emperors kept stamping proud faces and slogans on coins while the silver drained out of them. The stamp said one thing; the metal said another.` },
 { id:'herald_tax', ages:[2,3,4], outlet:`The King's Herald`, head:()=>`A small, temporary tax to build roads for everyone!`,
   owner:`The Crown's treasury.`, gain:`The treasury. "Temporary" taxes rarely end on time.`,
   numbers:()=>`Treasury: ${fmt(Math.round(G.res.money))}. Index power: ${Math.round(G.elite||0)}. Roads built last year: none.`,
   truth:()=>'spin', push:`Accept the "temporary" tax`,
   act(){ G.taxRate=(G.taxRate??10)+5; G.res.money+=100; }, actFalse:`Some road got built. The tax never went away.`, onFalseAct(){ G.happy-=3; },
   lesson:`Britain's income tax was introduced in 1799 as a temporary measure to pay for the war against Napoleon. It is still collected today.` },
 { id:'gazette_bank', ages:[3,4], outlet:`The Gazette`, head:()=>`Our banks are rock solid. Deposit all your metal!`,
   owner:`Funded by the banking families.`, gain:`The banks: more metal in the vault means more notes they can lend out.`,
   numbers:()=>`Reserve ratio: ${G.notes?Math.round((G.reserves||0)/G.notes*100):100}% of notes backed by metal.`,
   truth:()=>!G.notes||(G.reserves||0)/G.notes>=.5?'true':'false', push:`Deposit metal at the bank`,
   act(){ const m=Math.min(G.res.metal,40); G.res.metal-=m; G.reserves=(G.reserves||0)+m; }, actTrue:`The bank was sound. Your metal is safe and earns interest.`, onTrueAct(){ G.res.money+=40; }, actFalse:`The bank was thin. A wobble started, and your metal is stuck inside.`, onFalseAct(){ G.trust-=5; G.happy-=3; },
   lesson:`A newspaper funded by banks will rarely warn you about banks. In March 2007 the US Fed chair said the subprime problem "seems likely to be contained". A year later the system nearly collapsed.` },
 { id:'pamphlet_run', ages:[3,4,5], outlet:`An anonymous pamphlet`, head:()=>`THE BANK IS BROKE! Withdraw everything before it's too late!`,
   owner:`Unsigned. A rival bank across the river printed it.`, gain:`The rival bank, if your bank collapses and customers move.`,
   numbers:()=>`Reserve ratio: ${G.notes?Math.round((G.reserves||0)/G.notes*100):100}% of notes backed by metal.`,
   truth:()=>G.notes&&(G.reserves||0)/G.notes<.3?'true':'false', push:`Withdraw everything`,
   act(){}, actTrue:`You got out before the doors closed.`, onTrueAct(){ G.res.metal+=40; }, actFalse:`There was no crisis, until everyone ran. The panic cost the village dearly.`, onFalseAct(){ G.res.money=Math.max(0,G.res.money-150); G.trust-=6; },
   ignoreTrue:`The bank failed with your money inside.`, onIgnoreTrue(){ G.res.money=Math.max(0,G.res.money-100); },
   lesson:`Rumours can sink a bank in hours. In 2023 Silicon Valley Bank lost $42 billion in a single day as fear spread through group chats. The fix isn't ignoring warnings: it's checking the reserves yourself.` },
 { id:'press_war', ages:[4], outlet:`The Daily Trumpet`, head:()=>`The enemy attacked our ship! A quick war will make us rich!`,
   owner:`A press baron who also owns shares in the cannon works.`, gain:`Arms makers and the paper itself: war headlines sell papers.`,
   numbers:()=>`Harbour report: the ship's boiler exploded. No enemy ship was seen.`,
   truth:()=>'false', push:`Declare war`,
   act(){ G.res.money=Math.max(0,G.res.money-300); }, actFalse:`The war dragged on. The cannon works got rich. The village got poorer.`, onFalseAct(){ G.happy-=6; G.elite=(G.elite||0)+5; },
   lesson:`In 1898 Hearst's newspapers blamed Spain for sinking the USS Maine ("Remember the Maine!") and helped push the US into war. Later investigations pointed to an internal explosion. In 1964 a second "attack" in the Gulf of Tonkin that justified escalating the Vietnam War never happened.` },
 { id:'paper_gold', ages:[4,5], outlet:`The Financial Times of the Realm`, head:()=>`Leaving gold is only temporary, and will make everyone richer.`,
   owner:`Close to the Central Bank and the government.`, gain:`The government: freedom to print without limits.`,
   numbers:()=>`Gold standard: ${G.goldStd?'on':'off'}. Bread now: ${newsBread().toFixed(2)}.`,
   truth:()=>'spin', push:`Support leaving gold`,
   act(){ G.goldStd=false; G.res.money+=400; G.pol=(G.pol||0)+4; }, actFalse:`Easy money now. Prices have been climbing ever since.`, onFalseAct(){ G.happy-=2; },
   lesson:`In 1971 President Nixon announced he was "temporarily" suspending the dollar's link to gold. It was never restored. Since 1913 the dollar has lost about 97% of its buying power.` },
 { id:'scandal_true', ages:[4,5], outlet:`The Morning Post`, head:()=>`The royal treasurer has been taking bribes from the Index.`,
   owner:`A large, established newspaper. Its reporters spent a year on the story.`, gain:`The paper gains readers. The treasurer loses everything if it's true.`,
   numbers:()=>`Treasury ledgers: ${fmt(Math.round(40+(G.elite||0)*3))} coins missing. Index power: ${Math.round(G.elite||0)}.`,
   truth:()=>'true', push:`Open an investigation`,
   act(){ G.res.money=Math.max(0,G.res.money-30); }, actTrue:`The investigation found the bribes. The treasurer resigned, and the Index lost a friend inside.`, onTrueAct(){ G.trust+=5; G.elite=Math.max(0,(G.elite||0)-6); },
   ignoreTrue:`Nothing was done. The bribes continued.`, onIgnoreTrue(){ G.elite=(G.elite||0)+4; G.trust-=3; },
   lesson:`Big newspapers can also expose the powerful. In 1972–74 two Washington Post reporters uncovered the Watergate scandal, and President Nixon resigned. Judge the evidence, not the logo.` },
 { id:'tv_inflation', ages:[5,6], outlet:`Channel 1 News`, head:()=>`Experts agree: inflation is transitory. Nothing to worry about.`,
   owner:`Owned by a media group whose biggest shareholder is the Index.`, gain:`The Index: low rates keep cheap loans flowing into houses it buys.`,
   numbers:()=>`Bread now: ${newsBread().toFixed(2)}. Interest rate: ${G.rate??3}%.`,
   truth:()=>newsBread()<2.6?'true':'false', push:`Keep interest rates low`,
   act(){ G.rate=Math.min(G.rate??3,2); }, actTrue:`Prices really did settle. Cheap loans helped families.`, onTrueAct(){ G.happy+=3; }, actFalse:`Prices kept climbing. Cheap loans pushed house prices up too, and the Index bought more.`, onFalseAct(){ G.elite=(G.elite||0)+5; G.happy-=4; G.pol=(G.pol||0)+3; },
   lesson:`In 2021 central bankers and many outlets called rising inflation "transitory". By late 2021 the word was dropped, and inflation went on to hit 40-year highs in 2022.` },
 { id:'tv_housing', ages:[5], outlet:`Property Hour TV`, head:()=>`House prices only go up! Borrow as much as you can and buy now!`,
   owner:`Sponsored by mortgage lenders and estate agents.`, gain:`Lenders earn interest on every loan, and agents earn on every sale.`,
   numbers:()=>`Interest rate: ${G.rate??3}%. A house costs ${typeof housePriceFor==='function'?fmt(Math.round(housePriceFor())):'?'}. Index owns ${pctI()}% of homes.`,
   truth:()=>'spin', push:`Encourage families to borrow big`,
   act(){ G.res.money+=100; }, actFalse:`Prices rose for a while, then fell. Families with big loans owed more than their homes were worth.`, onFalseAct(){ G.happy-=5; G.elite=(G.elite||0)+4; },
   lesson:`Before 2007 it was common wisdom that US house prices never fall nationwide. From 2006 to 2012 they fell by about a quarter, and millions lost their homes.` },
 { id:'influencer', ages:[5,6], outlet:`@MoonBro, influencer (2 million followers)`, head:()=>`This new coin will go 100×! Put the whole treasury in!`,
   owner:`Paid by the company that made the coin. He didn't say so.`, gain:`The coin's creators, who sell their own coins to the people who buy in.`,
   numbers:()=>`Coin age: 3 weeks. Who holds most of it: its creators. Code published: no.`,
   truth:()=>'false', push:`Buy the coin with treasury money`,
   act(){ G._coinLoss=Math.round(G.res.money*.4); G.res.money-=G._coinLoss; }, actFalse:`The creators sold. The coin crashed to nothing. The treasury is down 40%.`, onFalseAct(){ G.happy-=3; },
   lesson:`In 2022 the US SEC fined Kim Kardashian $1.26 million for promoting a crypto token on Instagram without saying she was paid $250,000 for it. If a promoter won't say who pays them, assume someone does.` },
 { id:'blogger_true', ages:[5,6], outlet:`An independent blogger`, head:()=>`One fund now owns a big share of the homes in this village.`,
   owner:`Funded by small donations from readers. Says so on her page.`, gain:`She gains readers if she's right, and loses them if she's caught making things up.`,
   numbers:()=>`Town records: the Index owns ${pctI()}% of homes.`,
   truth:()=>pctI()>=5?'true':'false', push:`Back a Commons Hall to protect homes`,
   act(){ G.res.money=Math.max(0,G.res.money-60); }, actTrue:`The records proved her right. Neighbours rallied, and the fund stopped buying nearby.`, onTrueAct(){ G.elite=Math.max(0,(G.elite||0)-5); G.trust+=3; }, actFalse:`The numbers didn't back her up this time. Money spent on a problem you didn't have yet.`, onFalseAct(){},
   ignoreTrue:`The fund kept buying while nobody listened.`, onIgnoreTrue(){ G.elite=(G.elite||0)+4; },
   lesson:`Small, independent sources can be right when big ones are silent. In 2014 the independent group Bellingcat used public photos to trace the missile launcher that shot down flight MH17. Small isn't proof either: check their evidence too.` },
 { id:'state_cash', ages:[6], doors:['cbdc'], outlet:`State Broadcasting`, head:()=>`Cash is dirty and used by criminals. Switch to digital credits only!`,
   owner:`The State, which runs the digital ledger.`, gain:`The State: every payment becomes visible and controllable.`,
   numbers:()=>`Privacy: ${Math.round(G.privacy??60)}. Big money laundering cases in the records: mostly through banks, not cash.`,
   truth:()=>'spin', push:`Ban cash`,
   act(){ G.res.money+=150; }, actFalse:`Crime didn't vanish. Privacy did.`, onFalseAct(){ G.privacy=Math.max(0,(G.privacy??60)-12); G.happy-=3; },
   lesson:`Most large-scale money laundering moves through banks, not suitcases of cash. In 2012 HSBC paid $1.9 billion over failures that let drug cartels launder money through its accounts.` },
 { id:'forum_cap', ages:[6], doors:['ledger'], outlet:`An open forum post`, head:()=>`Developers are secretly raising the 21 million cap! Sell everything!`,
   owner:`An anonymous account, three days old.`, gain:`Whoever bought cheap from the people who panicked.`,
   numbers:()=>`Read the code yourself: the supply limit is unchanged. Nodes would reject any change anyway.`,
   truth:()=>'false', push:`Sell the treasury's sats`,
   act(){}, actFalse:`You sold low. The cap never changed. Someone else bought your sats cheap.`, onFalseAct(){ G.res.money=Math.max(0,G.res.money-120); },
   lesson:`On an open system anyone can check the rules themselves, so false rumours don't last long. But they last long enough to profit from people who don't check.` },
 { id:'tobacco', ages:[4,5], outlet:`The Health Gazette`, head:()=>`New study: herb smoke is perfectly safe, even for children!`,
   owner:`The study was paid for by the herb-selling companies.`, gain:`The sellers: more customers, fewer rules.`,
   numbers:()=>`Healers' records: coughs are more common among heavy smokers.`,
   truth:()=>'false', push:`Drop all warnings and rules on herbs`,
   act(){ G.res.money+=80; }, actFalse:`Sales rose. So did coughs.`, onFalseAct(){ G.happy-=4; },
   lesson:`In 1954 tobacco companies ran "A Frank Statement to Cigarette Smokers" in hundreds of US newspapers and funded research to cast doubt on cancer links. Always ask who paid for the study.` }
];
const MEDIA_V={true:[`TRUE`,'#6cc070'],spin:[`HALF-TRUE SPIN`,'#f4c542'],false:[`FALSE`,'#e0524d']};
function newsFits(n){ const ages=n.ages; if(!ages.includes(G.age)) return false; if(n.doors&&!n.doors.includes(G.path)) return false; return true; }
function playNews(n){ pause(true); G.media=G.media||{seen:0,fooled:0,wise:0,checks:0}; G.media.seen++; const asked=new Set();
  modal(`<span class="yr">News · ${n.outlet}</span><h2>${n.head()}</h2>
    <p class="st-ask">Before you act, check the source:</p>
    <div class="ck"><button class="btn" data-k="owner">Who is behind it?</button><button class="btn" data-k="gain">Who gains if you believe it?</button><button class="btn" data-k="numbers">Check the numbers</button></div>
    <div class="ck-a"></div>
    <div class="choices"><button class="choice" data-a="1"><b>${n.push}</b><small>Act on the news</small></button><button class="choice" data-a="0"><b>Don't act on it</b><small>Carry on as before</small></button></div>`,
  el=>{ const box=el.querySelector('.ck-a');
    el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const k=b.dataset.k; if(asked.has(k)) return; asked.add(k); b.disabled=true; G.media.checks++;
      const t={owner:n.owner,gain:n.gain,numbers:n.numbers()}[k]; const lab={owner:`Who is behind it?`,gain:`Who gains?`,numbers:`The numbers`}[k];
      box.insertAdjacentHTML('beforeend',`<p><b>${lab}</b> ${t}</p>`); });
    el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>newsResult(n,b.dataset.a==='1',asked.size)); });
}
function newsResult(n,acted,checks){ const v=n.truth(); let out, good;
  if(acted){ n.act&&n.act(); if(v==='true'){ out=n.actTrue; n.onTrueAct&&n.onTrueAct(); good=true; } else { out=n.actFalse; n.onFalseAct&&n.onFalseAct(); good=false; } }
  else { if(v==='true'&&n.ignoreTrue){ out=n.ignoreTrue; n.onIgnoreTrue&&n.onIgnoreTrue(); good=false; } else if(v==='true'){ out=`You let it pass. It was true, but nothing much depended on it.`; good=true; } else { out=`You didn't take the bait. Good call.`; good=true; } }
  G.trust=clamp(G.trust,0,100); G.happy=clamp(G.happy,0,100); if(good) G.media.wise++; else G.media.fooled++;
  const [vl,vc]=MEDIA_V[v];
  modal(`<span class="yr">News · ${n.outlet}</span><h2>${n.head()}</h2>
    <p class="st-verdict" style="border-color:${vc};color:${vc}">This was: <b>${vl}</b></p>
    <p>${out}</p>
    <div class="ck-a"><p><b>Who is behind it?</b> ${n.owner}</p><p><b>Who gains?</b> ${n.gain}</p><p><b>The numbers</b> ${n.numbers()}</p></div>
    <div class="st-plain"><b>In real life</b><p>${n.lesson}</p></div>
    <p class="st-watch"><span>Checks you made: <b>${checks}/3</b></span><span>Good calls: <b>${G.media.wise}</b></span><span>Fooled: <b>${G.media.fooled}</b></span></p>
    <div class="choices"><button class="btn go" id="ok">Back to the village ▶</button></div>`,
    el=>el.querySelector('#ok').onclick=()=>closeModal());
  if(typeof logEvt==='function') logEvt(`${n.outlet}: "${n.head()}" (${vl}) ${out}`);
  lessonOnce('media',`<b>Check the source.</b> Every message has someone behind it. Ask three things: who is saying it, who gains if you believe it, and can you check the numbers yourself? Some news is true, some is spin, some is false. Believing everything and believing nothing both make you easy to steer.`); }
const _econNews=econTick; econTick=function(){ _econNews(); if(!G||G.t<200||!$('#modal').hidden) return; if(G.t<(G.newsNext??240)) return; if((G.storyNext??0)-G.t<25&&(G.storyNext??0)>G.t) return;
  const pool=NEWS.filter(newsFits).filter(n=>!(G.newsSeen||[]).includes(n.id)); if(!pool.length) return; const n=pick(pool);
  (G.newsSeen=G.newsSeen||[]).push(n.id); G.newsNext=G.t+170; playNews(n); };

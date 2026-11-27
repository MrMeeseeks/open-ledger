/* ===================== CONSEQUENCES: STORY CHOICES ECHO LATER =====================
   Every story choice now has a second, delayed consequence that lands one to three minutes later,
   in the world: food, coins, trust, the Index, newcomers, people leaving. A card names the story
   and the choice that caused it, so cause and effect stay linked. Pending echoes are stored as plain
   ids (story, choice) so they survive saving. */
const ECHO_LEAVE=()=>{ const v=myVillagers().filter(u=>!u.high&&u.job!=='attack'); if(v.length>6){ const u=pick(v); u.leaving=true; u.path=[]; return u.name||''; } return ''; };
const ECHO_JOIN=()=>{ const tc=G.ents.find(e=>e.type==='tc'&&e.owner==='p'); if(!tc) return; const u=addUnit('villager',(tc.tx+1)*T,(tc.ty+tc.h+1)*T,'p'); if(typeof persona==='function') persona(u); u.born=G.t-Math.random()*300; };
const mod=(k,d,lo=0,hi=100)=>{ G[k]=clamp((G[k]??(k==='privacy'?60:0))+d,lo,hi); };
const res=(k,d)=>{ G.res[k]=Math.max(0,(G.res[k]||0)+d); };
const ECHO={
 barter:[[90,()=>mod('trust',2),`People still talk about the long walk. Some start using shells anyway.`],[90,()=>{mod('happy',3);res('food',30);},`Shells are now the village's money. Market day brings in extra food.`],[90,()=>{mod('happy',-3);res('food',-30);},`With no easy way to trade, families stopped specialising. Less gets made.`]],
 credit:[[150,()=>mod('trust',4),`Written tablets became a habit. People lend to each other more freely now.`],[150,()=>{mod('trust',-3);mod('happy',-2);},`The handshake debt still causes fights between two families.`],[100,()=>{const n=ECHO_LEAVE(); mod('happy',-2);},`The hungry family packed up and left the village.`]],
 commons:[[120,()=>{for(const f of G.ents) if(f.fish) f.amt=Math.min(f.max||60,f.amt+20); res('food',40);},`The fish are back. Nets come home full again.`],[120,()=>{for(const f of G.ents) if(f.fish) f.amt=Math.max(1,Math.floor(f.amt*.5)); res('food',-40);},`Fishermen came back with empty nets. The river is fished out.`]],
 coins:[[100,()=>{res('money',80);mod('trust',2);},`Traders from the coast now come every week to use your stamped coins.`],[100,()=>{res('money',-40);mod('happy',-2);},`The coast traders went to a town with stamped coins instead.`]],
 debase:[[120,()=>{mod('trust',-6);mod('happy',-4);},`Traders now discount your thin coins, and prices have kept climbing.`],[120,()=>{G.taxRate=Math.max(0,(G.taxRate??10)-5);mod('trust',4);},`The war tax was lifted. People remember the coins stayed honest.`],[200,()=>mod('elite',5,0,100),`The merchant who lent you the coins now asks the king for favours.`]],
 jar:[[90,()=>mod('happy',-2),`Grandma's jar buys even less this season.`],[90,()=>res('metal',20),`The tools Grandma bought still work, and are worth more than her coins.`]],
 poverty:[[100,()=>{mod('trust',-2);res('money',-30);},`The fear faded, but prices didn't. The thefts are back.`],[100,()=>{mod('happy',3);mod('trust',2);},`Fewer thefts this season. The bread line is shorter.`],[100,()=>mod('happy',3),`Families saved more, and two are building homes sooner.`]],
 receipts:[[100,()=>res('money',100),`Paper made trade easy. The market is busier than ever.`],[100,()=>res('money',-60),`Another bag of coins was stolen on the road.`]],
 fractional:[[150,()=>mod('elite',4,0,100),`Lenders grew rich on the extra receipts, and nervous.`],[120,()=>{mod('trust',5);res('metal',40);},`Your bank is known as the safest around. Deposits flow in.`],[120,()=>res('money',80),`The little extra lending paid off, this time.`]],
 kingsborrow:[[120,()=>{mod('elite',8,0,100);res('money',-150);},`The bankers now keep the river tolls and have a seat at court.`],[120,()=>mod('trust',3),`With no debts, the treasury still answers only to you.`]],
 parliament:[[120,()=>{res('money',150);mod('trust',2);},`Because Parliament agreed, people paid. Fewer dodge the tax.`],[120,()=>{res('money',-100);mod('trust',-4);},`Merchants hid their goods. Tax collections fell.`]],
 goldstd:[[150,()=>{mod('trust',5);mod('happy',2);},`Prices stayed steady. Savers trust the pound more than ever.`],[150,()=>{G.pol=(G.pol||0)+4;mod('happy',-4);},`The war ended, but prices kept climbing.`]],
 cantillon:[[120,()=>{mod('elite',6,0,100);mod('happy',-4);},`The banker bought three houses with the new money. Rents rose.`],[120,()=>mod('happy',3),`Wages kept pace with prices this year.`]],
 rates:[[120,()=>{mod('happy',-4);mod('trust',3);G.pol=Math.max(0,(G.pol||0)-4);},`Inflation cooled, but two workshops closed.`],[120,()=>{mod('elite',6,0,100);G.pol=(G.pol||0)+3;},`A housing boom: the Index bought more homes with cheap loans.`],[120,()=>mod('trust',2),`Prices calmed a little, and loans are still possible.`]],
 mortgage:[[150,()=>{ if((G.rate??3)>6) mod('happy',-4); else mod('happy',3); },`The mortgage family checks the interest rate every month now.`],[150,()=>{mod('happy',-3);mod('elite',3,0,100);},`The rent went up again.`]],
 index:[[120,()=>{mod('elite',-6,0,100);mod('trust',3);},`Neighbours organised. The fund stopped buying homes nearby.`],[120,()=>{mod('elite',6,0,100);mod('happy',-3);},`The fund bought two more homes on the street.`]],
 prohibition:[[120,()=>{mod('trust',-4);res('money',-50);},`A smuggler gang now runs the herb trade, and a guard took a bribe.`],[120,()=>{res('money',120);mod('happy',2);},`The herb tax paid for a new well.`]],
 industry:[[120,()=>{mod('happy',3);res('money',60);},`The workshop now employs three villagers.`],[120,()=>{res('money',-30);mod('happy',-2);},`The workshop moved to the next village, where taxes were lower.`],[150,()=>res('money',40),`The workshop grew slowly, but it's still open.`]],
 crisis:[[200,()=>mod('trust',-2),`The lenders want interest on the next loan too.`],[150,()=>{G.pol=(G.pol||0)+4;mod('happy',-3);},`Prices kept rising for months after the printing.`],[120,()=>mod('trust',5),`Sharing pulled people together. They remember who helped.`]],
 disease:[[120,()=>mod('happy',2),`The next cough spread slower in the roomier houses.`],[120,()=>mod('happy',-4),`The cough came back, and two more people fell ill.`]],
 btc:[[120,()=>{ if(Math.random()<.7) mod('trust',3); else res('money',-50); },`Running your own node means your own rules, and your own keys to keep safe.`],[120,()=>mod('happy',-3),`The exchange froze withdrawals for a week.`]],
 cbdc:[[120,()=>{mod('happy',-4);mod('privacy',-5);},`People stopped talking openly. Fewer new ideas this season.`],[120,()=>{mod('trust',3);mod('happy',2);},`A crook slipped through once, but the town breathes easier.`]],
 venus:[[120,()=>mod('happy',-4),`Two artists left for the town that still uses money.`],[120,()=>mod('happy',3),`The votes found what people really wanted.`],[120,()=>mod('happy',2),`Luxury prices told the planners to make more paint.`]],
 hunt:[[150,()=>res('food',-30),`No deer were seen this season. Hunters came home empty.`],[150,()=>res('food',40),`Fawns at the forest edge: the deer are back.`]],
 forest:[[150,()=>mod('happy',2),`The new trees held the riverbank in the last rain.`],[150,()=>res('food',-30),`Mud from the bare hills clogged the river. Fishing fell off.`]],
 soil:[[150,()=>res('food',60),`The regenerative field now outgrows the others.`],[150,()=>res('food',-40),`The tired field gave its smallest harvest yet.`]],
 climate:[[150,()=>{G.carbon=Math.max(0,(G.carbon||0)-3);mod('happy',2);},`A slightly milder summer this year.`],[150,()=>{G.carbon=(G.carbon||0)+3;mod('happy',-3);},`Another heatwave. The old people stay indoors.`]],
 rivermoves:[[120,()=>mod('trust',2),`Engineers have drawn plans for the river.`],[120,()=>res('food',50),`The new riverbank gave a rich harvest.`]],
 floodplain:[[150,()=>mod('happy',3),`High water came, and the homes uphill stayed dry.`],[150,()=>{res('wood',-60);mod('happy',-4);},`Floodwater reached the bank houses. Repairs cost wood.`]],
 canal:[[150,()=>{mod('elite',5,0,100);res('food',40);},`The canal works. The ruler now commands a big workforce, and likes it.`],[150,()=>{res('food',50);mod('trust',3);},`The water council runs smoothly. Every field gets its share.`]],
 bees:[[150,()=>res('food',60),`Farms near the hives grew more fruit.`],[150,()=>res('food',-40),`With no bees, the orchard gave little fruit.`]],
 diet:[[150,()=>mod('happy',3),`Fewer people fell sick this season.`],[150,()=>mod('happy',-4),`A fever hit the grain-only families hardest.`]],
 immunity:[[120,()=>res('food',40),`The survivors kept the fields going.`],[120,()=>res('food',-50),`Fields went untended while everyone hid.`]],
 migrants:[[120,()=>{ECHO_JOIN();mod('happy',2);},`The newcomers' grown son joined the village.`],[120,()=>res('food',-40),`The empty fields were never worked.`]],
 dunbar:[[150,()=>mod('trust',4),`Festivals brought the east and west ends together.`],[150,()=>{mod('trust',-4);mod('happy',-3);},`A feud split the village. Fewer people help each other now.`]],
 defense:[[150,()=>mod('happy',2),`The new guards stopped raiders at the edge of the fields.`],[150,()=>{mod('happy',-3);mod('trust',-3);},`Bread still costs more than before the soldiers were paid.`],[150,()=>mod('happy',3),`Farmers drove off raiders with spears. The village is proud.`]],
 demographic:[[150,()=>mod('happy',3),`A small baby boom: families feel secure enough for another child.`],[150,()=>mod('happy',-2),`The village is greying. Fewer young hands in the fields.`]],
 raise:[[150,()=>{res('wood',60);mod('trust',2);},`The couple you helped raised a barn for someone else.`],[150,()=>mod('trust',-3),`Nobody helped the next family either.`]],
 funeral:[[90,()=>mod('trust',2),`The ritual brought the family comfort, and the village closer.`],[90,()=>mod('trust',2),`The ritual brought the family comfort, and the village closer.`],[90,()=>mod('trust',2),`The ritual brought the family comfort, and the village closer.`]],
 shaman:[[150,()=>{res('food',30);mod('happy',2);},`The shaman's vision warned of high water. People moved their grain in time.`],[150,()=>mod('happy',-3),`Two more gatherers walked into the forest and stayed there.`]],
 temple:[[150,()=>{ECHO_JOIN();mod('trust',2);},`Pilgrims settled near the stones. The village grew.`],[150,()=>mod('trust',1),`The stones stay the shamans' place. Visitors still come at night.`]],
 faithpower:[[150,()=>{res('money',100);mod('elite',4,0,100);},`Tithes filled the treasury, but the priests want a say now.`],[150,()=>mod('trust',-3),`The faith grows in secret. It doesn't pray for you.`]],
 medicine:[[120,()=>mod('happy',3),`Willow bark became the village's fever cure.`],[120,()=>mod('happy',-3),`A fever lingered longer without any remedies.`]],
 venom:[[120,()=>mod('happy',2),`The healer now treats bites faster.`],[120,()=>mod('trust',1),`Nobody got bitten. Caution has its rewards.`]],
 forks:[[150,()=>mod('trust',4),`Thousands of ordinary nodes keep the rules honest.`],[150,()=>mod('elite',6,0,100),`Three big companies now run most nodes, and they want rule changes.`]],
 negrates:[[150,()=>{mod('elite',5,0,100);mod('happy',-3);},`Savers fled into land and houses. The Index got richer.`],[150,()=>mod('trust',3),`Savings stayed safe. People still have a way out.`]],
 transition:[[150,()=>mod('elite',3,0,100),`Coins started circulating inside the village again.`],[150,()=>{res('metal',-30);mod('happy',-2);},`Tools only the neighbours make are running short.`]]
};
// wire: each story choice schedules its echo
for(const s of STORIES){ const E=ECHO[s.id]; if(!E) continue; s.choices.forEach((c,i)=>{ const e=E[i]; if(!e) return; const f=c.fx; c.fx=function(){ f.call(this); (G.echo=G.echo||[]).push({t:G.t+e[0],sid:s.id,ci:i}); }; }); }
let echoEl=null, echoT=null;
function showEcho(title,choice,msg){ if(!echoEl){ echoEl=document.createElement('div'); echoEl.id='echo'; echoEl.className='px'; document.querySelector('.stage').appendChild(echoEl); }
  echoEl.innerHTML=`<small>Consequence</small><b>${title}</b><i>${choice}</i><p>${msg}</p>`; echoEl.hidden=false; echoEl.classList.remove('show'); void echoEl.offsetWidth; echoEl.classList.add('show');
  clearTimeout(echoT); echoT=setTimeout(()=>{ echoEl.hidden=true; },9000); }
const _econEcho=econTick; econTick=function(){ _econEcho(); if(!G||!G.echo||!G.echo.length) return;
  for(const p of [...G.echo]) if(G.t>=p.t){ if(!$('#modal').hidden) continue; G.echo=G.echo.filter(x=>x!==p); const s=STORIES.find(x=>x.id===p.sid), e=ECHO[p.sid]&&ECHO[p.sid][p.ci]; if(!s||!e) continue;
    e[1](); G.trust=clamp(G.trust,0,100); G.happy=clamp(G.happy,0,100);
    showEcho(s.title,s.choices[p.ci].l,e[2]); if(typeof logEvt==='function') logEvt(e[2]); break; } };

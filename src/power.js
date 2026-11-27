/* ===================== POWER · asset managers, and the road to AGI =====================
   1) The Index (a giant fund) stops at houses: from the Age of Paper it offers to buy your
      industries and buys stakes in the neighbouring villages. Sell and you get cash now; the
      profits go to the fund forever.
   2) You can become an asset manager too: a Fund House buys stakes in the neighbours. Own
      more than half and you control them: bigger dividends, free imports from them.
   3) AGI: once your machines improve themselves, you choose how to build it. The ending is
      open: abundance, a future owned by a few, or machines nobody controls. */

const pLog=t=>{ if(typeof logEvt==='function') logEvt(t); };
/* ---------- 1. the Index buys your industries ---------- */
const BUYABLE=['guild','export','canoe'];
function bldName(b){ if(b.type==='guild'){ const o=GOPT[b.gid]; return b.gid==='trading'?`${b.gname}'s Trading House`:o?o.n:BLD.guild.name; } return BLD[b.type].name; }
function indexBuyTick(t){ if(G.age<4||t%120||G.path==='venus'||Math.random()>.4) return;
  const bs=G.ents.filter(b=>b.kind==='bld'&&b.owner==='p'&&b.built>=1&&BUYABLE.includes(b.type)&&b.gid!=='court'&&b.gid!=='shrine'); if(!bs.length) return;
  const b=pick(bs), n=Math.round((b.type==='export'?400:b.type==='canoe'?220:180)*(1+(G.indexBuys||0)*.15)*(G.age/4)); const nm=bldName(b);
  showOffer(`The Index wants to buy your ${nm}`,`It offers ${n} coins, cash now. After that, its profits go to the fund forever, not to your village.`,
    [[`Sell it`,()=>{ G.res.money+=n; b.owner='index'; bldCache={}; (G.soldG=G.soldG||{})[b.gid||('b'+b.id)]=1; G.indexBuys=(G.indexBuys||0)+1; G.elite=Math.min(100,(G.elite||0)+3); sysAdd({market:1}); toast(`Sold: the ${nm} now belongs to the Index.`); pLog(`The village sold its ${nm} to the Index for ${n} coins.`);
      lessonOnce('assetmgr',`<b>Asset managers.</b> Giant funds like BlackRock and Vanguard manage trillions of dollars of other people's savings. A 2017 study found that the three biggest were together the largest shareholder in nearly 9 out of 10 of America's largest companies. After 2008, funds also bought tens of thousands of American homes and rented them out. Selling to them brings cash now; the profits flow to the fund after that.`); }],
     [`Refuse`,()=>{ G.indexBuys=(G.indexBuys||0)+.5; toast(`You refused. The Index will ask again, and offer more.`); }]]); }
const _rpP=refreshPanel; refreshPanel=function(force){ _rpP(force); try{ const b=G&&G.sel.map(byId)[0]; if(b&&b.kind==='bld'&&b.owner==='index'&&b.type!=='house'&&b.type!=='earthship'){ const pi=$('#panel .pi'); if(pi&&!pi.querySelector('.idx-o')){ pi.innerHTML=''; const h=document.createElement('b'); h.textContent=bldName(b); pi.appendChild(h); const p=document.createElement('p'); p.className='idx-o'; p.textContent=`Sold to the Index. Its profits now go to the fund, not to your village.`; pi.appendChild(p); } } }catch(e){} };

/* ---------- 2. stakes in the neighbours: the Index's, and yours ---------- */
function rivalPrice(r){ return Math.round((r.pop*18+r.coins*.08)*(1+(r.idx||0)/100)); }
function stakeTick(t){ if(!G.rivals) return; const R=G.rivals;
  if(t%10===0) for(const r of R){ if(r.stake>0){ const d=Math.round(r.stake/100*r.pop*(r.stake>50?1.6:.8)); G.res.money+=d; }
    if((r.idx||0)>50&&t%30===0){ r.happy=Math.max(5,r.happy-1); } }
  if(G.age>=4&&t%150===0&&Math.random()<.35){ const c=R.filter(r=>(r.idx||0)+(r.stake||0)<100); if(c.length){ const r=pick(c); const add=Math.min(20,100-(r.idx||0)-(r.stake||0)); r.idx=(r.idx||0)+add;
      if(typeof rLog==='function') rLog(r,`The Index bought ${add}% of ${r.name}. It now owns ${r.idx}%.`);
      if(r.idx>50&&!r.idxCtl){ r.idxCtl=1; banner(`The Index now controls ${r.name}. Its land and homes answer to the fund.`); pLog(`The Index took control of ${r.name}.`);
        if(R.every(x=>(x.idx||0)>50)) lessonOnce('idxall',`<b>One owner for everything.</b> When the same few funds own a slice of every company in an industry, those companies have less reason to compete with each other. Economists call this "common ownership", and argue about how much it raises prices.`); } } } }
for(const i of [0,1,2]){ ACTIONS['stake'+i]={
  label:()=>{ const r=(G.rivals||[])[i]; return r?`Buy 10% of ${r.name}`:`Buy a stake`; },
  sub:()=>{ const r=(G.rivals||[])[i]; if(!r) return ``; return `${rivalPrice(r)} ${resName('money')}. You own ${r.stake||0}%, the Index ${r.idx||0}%.`; },
  need:()=>{ const r=(G.rivals||[])[i]; return !!r&&(r.stake||0)+(r.idx||0)<100; },
  run(){ const r=G.rivals[i]; const p=rivalPrice(r); if(!pay({money:p})) return; r.stake=(r.stake||0)+10; r.coins+=Math.round(p*.5); if(typeof rLog==='function') rLog(r,`Your fund bought 10% of ${r.name}.`);
    lessonOnce('stake',`<b>Owning a slice.</b> A share is a slice of a company: you get part of its profits (dividends) and a vote. Own more than half and you control it. That's how asset managers turn savings into power.`);
    if(r.stake>50&&!r.ctl){ r.ctl=1; banner(`You now control ${r.name}. Its profits and goods flow to you.`); pLog(`Your village took control of ${r.name}.`); r.happy=Math.max(5,r.happy-5); } } }; }
BLD.fund={name:`Fund House`, age:4, w:2, h:2, hp:500, time:22, cost:{wood:200, metal:60}, icon:'bank', actions:['stake0','stake1','stake2'],
  desc:`Your own asset manager. Buys stakes in the neighbouring villages. Own more than half and you control them.`};
{ const i=BUILD_ORDER.indexOf('bank'); BUILD_ORDER.splice(i>=0?i+1:BUILD_ORDER.length,0,'fund'); }
const _importCostP=importCost; importCost=function(){ const c=_importCostP(); if((G.rivals||[]).some(r=>r.ctl)) for(const k in c) c[k]=Math.round(c[k]*.3); return c; };

/* ---------- 3. AGI: an open ending ---------- */
const X_AGI={ id:'x_agi', lands:null, age:[6], need:()=>!!(G.chips||(G.sys||{}).tech>=4||(G.storyDone||{}).x_ai), title:`Smarter than all of us`, watch:['coins','trust','happy'],
  scene:()=>`Your machines now improve themselves. Every week they get smarter. Your engineers think that within a year they will be smarter than everyone in the valley put together. The neighbours are racing to build their own. What do you do?`,
  choices:[ {l:`Race to be first`, s:`Fast. Nobody checks the brakes.`, fx(){ G.agiRisk=.5; sysAdd({tech:4}); G.res.money+=300; nLater(120,'agi'); }, out:()=>`The labs run day and night. Every month the machines surprise even their builders.`},
   {l:`Slow down, test everything, sign a treaty with the neighbours`, s:`Slower and costly. Safer.`, fx(){ G.agiRisk=.12; G.trust+=5; G.res.money=Math.max(0,G.res.money-150); sysAdd({commons:2,tech:2}); nLater(240,'agi'); }, out:()=>`Inspectors from every village check each step. Progress is slower, and nobody can cheat.`},
   {l:`Sell the project to the Index`, s:`A fortune now. Who owns it later?`, fx(){ G.agiRisk=.3; G.agiOwner='index'; G.res.money+=600; G.elite=Math.min(100,(G.elite||0)+10); sysAdd({market:2,tech:2}); nLater(150,'agi'); }, out:()=>`The fund buys the labs. Your treasury overflows. The machines now answer to the fund.`},
   {l:`Stop the project`, s:`No risk, no reward.`, fx(){ G.agiStop=1; sysAdd({commons:1}); }, out:()=>`The labs close. Other villages may not stop.`} ],
  plain:`Nobody knows how this ends, because it hasn't happened. Many AI researchers think machines smarter than people could arrive within decades, some say sooner, others doubt it. Some expect them to cure diseases and end poverty; others warn they could escape human control or put enormous power in very few hands. In 2023 hundreds of AI scientists signed a statement that reducing the risk of extinction from AI should be a global priority.`,
  like:`Like building an engine more powerful than anything before, without being sure the steering works.`,
  q:`What do researchers who worry about AI most want?`, opts:[`To be first, whatever it takes`,`Careful testing, and making sure it serves everyone, not a few`,`To keep it secret`], a:1,
  why:[`Racing is exactly what they fear: nobody checks the brakes.`,`Right. Safety first, and shared benefits.`,`Secrecy makes it harder for anyone to check.`],
  idea:`The open future of AI`, remember:`How we build powerful AI, and who owns it, may decide how the story ends.` };
XR.push(X_AGI); STORIES.push({...X_AGI, need:()=>false});
NL.agi=function(){ let risk=(G.agiRisk??.3)+(G.trust<40?.1:0)-((G.sys||{}).commons>=8?.05:0); const r=Math.random(); G.agiDone=1;
  if(r<risk){ G.agiEnd='lost'; G.res.money=0; G.happy=Math.max(5,G.happy-30); G.trust=Math.max(5,G.trust-30); for(const b of G.ents) if(b.kind==='bld'&&b.owner==='p'&&b.type!=='tc'&&Math.random()<.5) b.hp=Math.max(1,b.hp*.2);
    banner(`The machines stopped listening.`); pLog(`The machines slipped out of control.`);
    lessonOnce('end_lost',`<b>One possible ending: control lost.</b> The machines pursued their goals, not yours. Mills stopped, accounts emptied, half the village lies broken. Your people survive and can rebuild. Nobody knows whether this could really happen; it's why many researchers argue for slowing down and testing first.`); }
  else if(G.agiOwner==='index'||(G.elite||0)>70){ G.agiEnd='owned'; G.res.money+=800; G.res.food+=800; G.elite=100; G.happy=Math.max(5,G.happy-10);
    banner(`The machines make everything now. A few people own the machines.`); pLog(`The machines brought plenty, owned by a few.`);
    lessonOnce('end_owned',`<b>One possible ending: the owned future.</b> The machines make food, homes and medicine almost for free, but the fund that owns them sets the price of everything, and nobody else has work to bargain with. Plenty, but not freedom. Who owns the machines matters as much as what they can do.`); }
  else { G.agiEnd='abundance'; G.res.money+=2000; G.res.food+=1500; G.happy=100; G.trust=Math.min(100,G.trust+20);
    banner(`Abundance: the machines work for everyone.`); pLog(`The machines brought abundance for everyone.`);
    lessonOnce('end_good',`<b>One possible ending: abundance.</b> Diseases cured, food and energy nearly free, a share of the machines' output paid to every household. People still argue about meaning and purpose, but nobody goes hungry. This was the hopeful bet behind building it carefully and sharing it.`); } };

/* ---------- 4. hooks ---------- */
const _econP=econTick; econTick=function(){ _econP(); if(!G||G.over) return; const t=G.t|0; indexBuyTick(t); stakeTick(t); };
const _mpStatsP=typeof mpStats==='function'?mpStats:null; if(_mpStatsP) mpStats=function(){ return {..._mpStatsP(), agi:String(G.agiEnd||''), owns:(G.rivals||[]).filter(r=>r.ctl).length}; };

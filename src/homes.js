/* ===================== HOMES AND FAMILIES, THE ERA'S WAY =====================
   For most of history neighbours built homes together from village timber; buying with savings came
   with towns and markets; mortgages with interest are a 20th-century invention. Family size also
   follows the era: large families early, fewer children once a society is richer. */
function maxKids(){ if(G.age<=2) return 5; if(G.age<=4) return 4; return 2; }
function fertBoost(){ G.deathLog=(G.deathLog||[]).filter(t=>G.t-t<180); const births=(G.birthLog||[]).length; return G.deathLog.length>births+1?1.8:1; }
// redefine the birth limit: after a wave of deaths, more babies (as after real plagues)
birthAllowed=function(){ const pop=vill().length; G.birthLog=(G.birthLog||[]).filter(t=>G.t-t<60); const kidsN=vill().reduce((n,v)=>n+(v.kids||[]).length,0); const boost=fertBoost()>1;
  return G.birthLog.length<Math.max(2,Math.ceil(pop*(boost?.15:.1))) && kidsN<Math.max(4,Math.ceil(pop*(boost?.8:.6))); };
const _killHm=killUnit; killUnit=function(e){ if(e.kind==='unit'&&e.owner==='p'&&e.type==='villager'&&e.hp<=0){ G.deathLog=G.deathLog||[]; G.deathLog.push(G.t); } _killHm(e); };
const _econHm=econTick; econTick=function(){ _econHm(); if(!G) return; if(G.age>=5) lessonOnce('demo',`<b>Richer, smaller families.</b> As countries grow richer, families have fewer children: more babies survive, children cost more to raise, and pensions replace children as old-age support. In this era families have at most two children.`);
  if((G.t|0)%10===0 && (G.age<=2 || (G.age===6&&G.path==='venus'))) communityHomes(); };

// barter, early coins, and the Venus future: neighbours raise homes together from village wood
function communityHomes(){ const home=homeType(), cost=costOf(home);
  for(const a of workers()){ const p=a.partner?byId(a.partner):null; if(!p||a.id>p.id||(a.home&&byId(a.home))) continue; if(!spare(cost,3)||G.res.wood<150||G.t<(G.raiseT||0)) return; G.raiseT=G.t+60; const s=findSpot(home,4,13); if(!s) return;
    pay(cost); const h=addBld(home,s[0],s[1],'p',0); h.auto=1; h.family=a.name+' & '+p.name; a.home=p.home=h.id; const helpers=workers().filter(v=>v!==a&&v!==p&&v.state==='idle').slice(0,2); _command([a,p,...helpers],h,h.tx,h.ty);
    if(typeof logEvt==='function') logEvt(`Neighbours helped ${a.name} and ${p.name} raise their home.`); say(a,pick([`The whole village came to help. Our own home!`,`We built it together. That's how it's done.`]),4500);
    lessonOnce('raise',`<b>Building together.</b> For most of history nobody "bought" a house. Neighbours raised homes together from shared timber, and the favour was repaid later. Buying homes with money came much later, with towns and markets.`); return; } }

// households: wages, tax, bread, savings; homes bought with savings (paper & gold) or on a mortgage (fiat & the CBDC future)
householdTick=function(){ if(!hasMoney()) return; const tr=taxRate()/100, b=breadP(); let taxIn=0;
  for(const v of workers()){ const working=!((v.state==='idle'||v.stroll)&&!v.job); const wage=(G.wage||20)/6*(working?1:.5), kids=((v.kids||[]).length)*.3;
    taxIn+=wage*tr; v.sav=(v.sav||0)+wage*(1-tr)-b*(.6+kids); if(v.sav<0) v.sav=0; v.poor=v.sav<b*3; }
  G.res.money+=Math.round(taxIn*(G.age===6&&G.path==='cbdc'?1.15:1)); G.taxLast=Math.round(taxIn);
  if(G.age<=2) return; const mortgageEra = G.age===5 || (G.age===6&&G.path==='cbdc');
  for(const a of workers()){ const p=a.partner?byId(a.partner):null; if(!p||a.id>p.id) continue; const h=a.home&&byId(a.home);
    // paying off a mortgage
    if(h && a.debt>0){ const pay1=a.debt*Math.max(0,G.rate||0)/100/30 + a.price*.006; const have=(a.sav||0)+(p.sav||0);
      if(have>=pay1){ const fromA=Math.min(a.sav,pay1); a.sav-=fromA; p.sav=Math.max(0,p.sav-(pay1-fromA)); a.debt=Math.max(0,a.debt-a.price*.006); a.missed=0;
        if(a.debt===0){ if(typeof logEvt==='function') logEvt(`${a.name} and ${p.name} paid off their mortgage.`); say(a,`The house is finally ours. No more payments!`,4000); } }
      else { a.missed=(a.missed||0)+1; if(a.missed===2) say(a,pick([`We missed another payment. The bank sent a letter.`,`Rates went up and our payment doubled.`]),4500);
        if(a.missed>=4){ h.owner='index'; bldCache={}; a.debt=0; a.missed=0; a.home=p.home=null; G.foreclosures=(G.foreclosures||0)+1; if(typeof logEvt==='function') logEvt(`${a.name} and ${p.name} lost their home to the bank. A fund bought it.`); say(a,`We lost the house. Now we rent it from a fund.`,5000);
          lessonOnce('foreclose',`<b>Mortgages and foreclosure.</b> The 30-year mortgage spread in the US after 1934. It let families buy homes with a small deposit, but it ties them to interest rates. In 2007–2008 millions could not keep up their payments, foreclosures spread, and a global financial crisis followed. Funds then bought many of those homes.`); } }
      continue; }
    if(h) continue; const price=housePriceFor(); const have=(a.sav||0)+(p.sav||0);
    const canBuy = mortgageEra ? have>=price*.2 : have>=price;
    if(canBuy){ const s=findSpot(homeType(),4,13); if(!s) continue; const down=mortgageEra?price*.2:price; const pa=Math.min(a.sav,down/2); a.sav-=pa; p.sav=Math.max(0,p.sav-(down-pa));
      const hb=addBld(homeType(),s[0],s[1],'p',0); hb.auto=1; hb.family=a.name+' & '+p.name; a.home=p.home=hb.id; _command([a,p],hb,hb.tx,hb.ty);
      if(mortgageEra){ a.debt=price*.8; a.price=price; say(a,`We put down ${Math.round(down)} and the bank lent us ${Math.round(price*.8)}. Thirty years of payments!`,5000); if(typeof logEvt==='function') logEvt(`${a.name} and ${p.name} bought a home with a mortgage of ${Math.round(price*.8)}.`); }
      else { say(a,pick([`We saved ${price} coins. Our own home at last!`,`Years of saving. Now we build.`]),4500); if(typeof logEvt==='function') logEvt(`${a.name} and ${p.name} built their own home for ${price} coins.`); }
      lessonOnce('ownhome',`<b>Saving for a home.</b> Families build homes from their savings: wages minus tax minus bread. When house prices rise faster than wages (inflation, cheap loans, funds buying homes), saving takes longer, families crowd together, and some fall into poverty.`); }
    else if(G.t%60<1 && Math.random()<.15){ const need=mortgageEra?price*.2:price; say(a,`${mortgageEra?'The deposit is':'A house costs'} ${Math.round(need)}. We have ${Math.round(have)}. ${need>have*4?'We will never afford it.':'Getting closer.'}`,4500); } } };
// the villager sheet shows a mortgage
const _renderSheetHm=renderSheet; renderSheet=function(){ _renderSheetHm(); const u=sheetFor?byId(sheetFor):null; if(!u||!u.debt) return; const dl=sheet.querySelector('dl'); if(dl) dl.insertAdjacentHTML('beforeend',`<dt>Mortgage</dt><dd>${Math.round(u.debt)} left${u.missed?` · ${u.missed} missed payment${u.missed>1?'s':''}`:''}</dd>`); };

// ---------- replacement births: families keep having children at about the death rate, even when crowded ----------
// (growth beyond replacement still needs food and room; see birthAllowed)
{ const _econRep=econTick; econTick=function(){ _econRep(); if(!G||(G.t|0)%30!==0) return; const vs=vill(); if(vs.length<2) return;
    const L=63/(YEARS_PER_SEC*60);                       // average adult life, in game minutes
    G.repl=(G.repl||0)+vs.length*.5/L*(G.res.food>0?1:.3)*(G.age>=5?.9:1.05);
    const couples=vs.filter(a=>{ const b=a.partner?byId(a.partner):null; return b&&a.id<b.id&&((a.kids||[]).length+(b.kids||[]).length)<maxKids()+1; });
    while(G.repl>=1 && couples.length){ G.repl-=1; const a=pick(couples); const taken=new Set(vs.flatMap(v=>(v.kids||[]).map(k=>k.name))); const kn=KIDNAMES.filter(n=>!taken.has(n));
      (a.kids=a.kids||[]).push({name:kn.length?pick(kn):pick(KIDNAMES)+' Jr', born:G.t, bread:G.age>=2?2*G.P/100:2}); G.birthLog=G.birthLog||[]; G.birthLog.push(G.t); }
    if(G.repl>3) G.repl=3; }; }
birthAllowed=function(){ const pop=vill().length; G.birthLog=(G.birthLog||[]).filter(t=>G.t-t<60); const kidsN=vill().reduce((n,v)=>n+(v.kids||[]).length,0); const boost=fertBoost()>1;
  return G.birthLog.length<Math.max(1,Math.ceil(pop*(boost?.08:.05))) && kidsN<Math.max(4,Math.ceil(pop*(boost?.7:.5))); };

/* ---------- Prices box + money dial ---------- */
let econSig='';
function teachOnce(k,html){ if(G.lessons[k]) return; G.lessons[k]=1; lesson(html); }
function sparkSVG(h,col){ if(!h||h.length<2) return ''; const mx=Math.max(...h), mn=Math.min(...h);
  return `<svg viewBox="0 0 56 12" width="56" height="12"><polyline fill="none" stroke="${col}" stroke-width="1.5" points="${h.map((v,i)=>`${(i/(h.length-1)*56).toFixed(1)},${(11-(v-mn)/Math.max(1e-6,mx-mn)*10).toFixed(1)}`).join(' ')}"/></svg>`; }
function dialMode(){ const a=G.age; if(a===1) return 'none'; if(a<=4) return 'coin'; if(a===5) return 'rate'; return G.path==='cbdc'?'rate':G.path==='venus'?'venus':'btc'; }
function coinYield(){ return Math.round(20*(1+(100-G.purity)/100*2.7)); }
function econBox(){
  const E=$('#econ'); const m=dialMode(); const hasMint=count('mint')>0; const metal=G.age===4?'gold':'silver';
  const sig=[m,G.age,G.path,hasMint].join('|');
  if(sig!==econSig){ econSig=sig;
    let dial='';
    if(m==='none') dial=`<p>No money yet. People swap goods directly. Coins arrive in the Age of Coins.</p>`;
    else if(m==='coin') dial= hasMint ? `<label for="dialIn">${metal==='gold'?'Gold':'Silver'} in each coin <b id="dialV"></b></label><input id="dialIn" type="range" min="10" max="100" step="5"><p id="dialP"></p>` : `<p><b>Build a Mint</b> to choose how much ${metal} goes into each coin. Then drag the dial and watch bread prices react.</p>`;
    else if(m==='rate') dial=`<label for="dialIn">Interest rate <b id="dialV"></b></label><input id="dialIn" type="range" min="${G.age===6?-5:0}" max="${G.age===6?10:20}" step="0.5"><p id="dialP"></p>`;
    else if(m==='btc') dial=`<p><b>No dial.</b> Nobody can make more than 21 million bitcoin, so there is nothing to turn. Prices drift slowly down as the village makes more.</p>`;
    else dial=`<p><b>No money, no prices.</b> The question here is not "what does it cost?" but "is there enough, and who decides?"</p>`;
    E.innerHTML=`<h3>Prices <span id="inflT"></span></h3>
      <div class="pr"><small>Bread</small><b id="pB"></b><span id="sB"></span></div>
      <div class="pr"><small>A house</small><b id="pH"></b><span id="sH"></span></div>
      <div class="pr"><small>Day's wage</small><b id="pW"></b><em id="pL"></em></div>
      <div class="dial">${dial}</div>`;
    const inp=E.querySelector('#dialIn');
    if(inp && m==='coin'){ inp.value=G.purity; inp.oninput=()=>{ const v=+inp.value, old=G.purity; G.purity=v;
      if(v<old){ G.flags.debased=true; G.trust=clamp(G.trust-(old-v)*.12,0,100); teachOnce('debase',`<b>Debasement.</b> Mixing copper into silver gives more coins from the same silver, but each coin buys less. Rome's denarius fell from about 95% silver to under 5%, and prices rose many times over.`); }
      else teachOnce('restore',`<b>Sound coins.</b> More ${metal} per coin means fewer coins from the Mint, but each one buys more. Byzantium's gold solidus kept its weight for about 700 years and was trusted from Spain to China.`);
      econDyn(); }; }
    if(inp && m==='rate'){ inp.value=G.rate; inp.oninput=()=>{ G.rate=+inp.value;
      if(G.rate<0) teachOnce('nirp',`<b>Negative rates.</b> The ECB, Japan and Switzerland pushed rates below zero between 2014 and 2022. With digital-only money, savers can't escape into cash.`);
      else if(G.rate>=10) teachOnce('volcker',`<b>Fighting inflation.</b> In 1980 US Fed chair Paul Volcker raised rates to about 20%. Inflation fell from about 14% to 3%, but unemployment passed 10%. Expensive money hurts; cheap money inflates.`);
      else if(G.rate<=1) teachOnce('zirp',`<b>Near-zero rates.</b> Rates sat near zero from 2009 to 2015 and again in 2020–21. Borrowing was cheap, so houses and shares soared. People who already owned assets gained most.`);
      econDyn(); }; }
  }
  econDyn();
}
function econDyn(){ const E=$('#econ'); if(!E.firstChild) return; const m=dialMode(); const noMoney=m==='venus'||m==='none';
  const set=(id,t,cls)=>{ const el=E.querySelector('#'+id); if(el){ el.textContent=t; if(cls!==undefined) el.className=cls; } };
  if(noMoney){ ['pB','pH','pW'].forEach(i=>set(i,'—')); set('pL',''); set('inflT',m==='venus'?'money retired':'no money yet'); }
  else { const bread=2*G.P/100, inf=G.infl||0, lv=G.loaves||10;
    set('pB',bread.toFixed(2), inf>2?'bad':inf<-.3?'good':''); set('pH',fmt(Math.round(G.house||400*G.P/100))); set('pW',(G.wage||20).toFixed(1));
    set('pL',`buys ${lv.toFixed(1)} loaves`, lv<9?'bad':'');
    const c=G.chg10||0; set('inflT',`${c>=0?'+':''}${Math.abs(c)<10?c.toFixed(1):Math.round(c)}% in 10s`, inf>2?'bad':inf<-.3?'good':'');
    const sB=E.querySelector('#sB'), sH=E.querySelector('#sH'); if(sB) sB.innerHTML=sparkSVG(G.priceHist,'#f4c542'); if(sH) sH.innerHTML=sparkSVG(G.houseHist,'#e0a070'); }
  const inp=E.querySelector('#dialIn'); if(!inp) return;
  if(m==='coin'){ if(document.activeElement!==inp) inp.value=G.purity; set('dialV',G.purity+'%'); set('dialP',`Mint makes ${coinYield()} coins per 2 metal. `); }
  if(m==='rate'){ if(document.activeElement!==inp) inp.value=G.rate; set('dialV',G.rate+'%'); set('dialP', G.rate<0?`Below zero: savings shrink every second.`: G.rate<3?`Cheap loans: houses and the Index grow fast.`: G.rate>8?`Prices calm down, but people struggle.`:`Raise it to fight inflation. Lower it for easy loans.`); }
}

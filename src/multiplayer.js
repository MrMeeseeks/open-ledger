/* ===================== MULTIPLAYER: REAL PLAYERS IN ONE WORLD =====================
   Everyone who opens this game (signed in, shared at Contributor or above) can join one shared
   world. Each player's village publishes its numbers to `players/<their id>`: age, people, bread
   price, happiness, trust, nature, soldiers and money policy. Everyone sees everyone else on the
   Neighbours screen next to the AI villages. Players act on each other through `mail/<their id>`
   (each player writes only their own outbox): gifts, trade offers paid at the real exchange rate
   between the two villages' money, and raiders. Joining is opt-in. Text from other players is
   escaped before it reaches the page. Without the shared store (a local copy, a signed-out visitor)
   the game plays as before. */
const MP={db:null,uid:null,status:'off',joined:false,vname:'',players:{},done:new Set(),seen:0,out:[],queue:Promise.resolve(),last:'',lastRaid:{}};
const escH=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const numIn=(v,lo,hi,d=0)=>{ v=Number(v); return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d; };
const lsG=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, lsS=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
(async function(){ if(typeof claude==='undefined'||!claude||!claude.use){ MP.status='none'; return; }
  let db=null,user=null; try{ [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); }catch(e){}
  const uid=user?await user.id():null; if(!db||!uid){ MP.status='none'; return; }
  MP.db=db; MP.uid=uid; MP.status='ready'; MP.joined=lsG('ol-mp-'+uid)==='1'; MP.vname=lsG('ol-mpname-'+uid)||''; MP.seen=+(lsG('ol-mpseen-'+uid)||Date.now());
  try{ const mine=await db.doc('mail/'+uid).get(); if(mine.exists) MP.out=((mine.data().msgs)||[]).slice(-20); }catch(e){}
  db.collection('players').onSnapshot(s=>{ const o={}; for(const d of s.docs) if(d.id!==uid) o[d.id]=d.data(); MP.players=o; mpRefresh(); }, ()=>{ MP.status='error'; mpRefresh(); });
  db.collection('mail').onSnapshot(s=>{ for(const d of s.docs){ if(d.id===uid) continue; for(const m of ((d.data()||{}).msgs||[])) mpReceive(d.id,m); } }, ()=>{});
})();
const myVName=()=>MP.vname||`Village ${String(MP.uid||'').slice(-4)}`;
const myPolicy=()=>{ const p=[]; if((G.purity??100)<95) p.push(`thins its coins`); if(G.goldStd) p.push(`gold standard`); if((G.notes||0)>(G.reserves||0)*2) p.push(`prints notes`); if((G.rate??3)<=1) p.push(`cheap loans`); if((G.taxRate??10)>=20) p.push(`high taxes`); return p.join(', ')||`steady`; };
function mpStats(){ const s=playerStats(); return {v:myVName(),age:G.age|0,pop:s.pop|0,bread:+s.bread||2,happy:Math.round(s.happy),trust:Math.round(s.trust),nature:Math.round(s.nature),army:s.army|0,policy:myPolicy(),land:String(G.land||''),updated:Date.now()}; }
function mpWrite(){ if(!MP.db||!MP.joined) return; const st=mpStats(); const key=JSON.stringify({...st,updated:0}); if(key===MP.last) return; MP.last=key;
  MP.queue=MP.queue.then(()=>MP.db.doc('players/'+MP.uid).set(st)).catch(()=>{}); }
function mpSend(to,type,extra){ if(!MP.db||!MP.joined) return; const m={id:Math.random().toString(36).slice(2,10),to,type,from:myVName(),ts:Date.now(),...extra};
  MP.out=[...MP.out,m].slice(-20); const msgs=MP.out; MP.queue=MP.queue.then(()=>MP.db.doc('mail/'+MP.uid).set({msgs})).catch(()=>{}); }
function mpReceive(sender,m){ if(!m||m.to!==MP.uid||!MP.joined||!G) return; const ts=numIn(m.ts,0,9e15); if(ts<=MP.seen-1||MP.done.has(m.id)) return; MP.done.add(m.id);
  if(ts>MP.seen){ MP.seen=ts; lsS('ol-mpseen-'+MP.uid,String(ts)); }
  const who=escH(String(m.from||'').slice(0,24)||'Someone'); const myBread=+playerStats().bread||2;
  if(m.type==='gift'){ const f=Math.round(numIn(m.food,0,100)); G.res.food+=f; toast(`${who} sent you ${f} food as a gift.`); logEvt&&logEvt(`${who} sent you ${f} food.`); }
  else if(m.type==='offer'){ const n=Math.round(numIn(m.coins,1,5000,50)), theirBread=numIn(m.bread,.1,1000,2);
    showOffer(`Trade offer from ${who}`,`${who} offers 100 food for ${n} of your ${resName('money')}. Bread costs ${theirBread.toFixed(2)} there and ${myBread.toFixed(2)} here.`,
      [[`Accept`,()=>{ if(G.res.money<n){ toast(`Not enough ${resName('money')}.`); mpSend(sender,'refund',{}); return; } G.res.money-=n; G.res.food+=100; mpSend(sender,'paid',{coins:n,bread:myBread}); toast(`Trade done with ${who}: +100 food.`); }],
       [`Decline`,()=>mpSend(sender,'refund',{})]]); }
  else if(m.type==='paid'){ const n=numIn(m.coins,0,5000), theirBread=numIn(m.bread,.1,1000,2); const worth=Math.round(n*myBread/theirBread); G.res.money+=worth;
    toast(`${who} paid ${Math.round(n)} of their coins. At the exchange rate that's ${worth} of yours.`);
    lessonOnce('mpfx',`<b>Real exchange rates.</b> Your trading partner paid in their own money. What it is worth to you depends on what it buys: if bread costs more there, each of their coins buys less, so you get fewer of yours. That is how currencies are valued against each other.`); }
  else if(m.type==='refund'){ G.res.food+=100; toast(`${who} declined your trade. Your 100 food came back.`); }
  else if(m.type==='raid'){ if((MP.lastRaid[sender]||0)>Date.now()-300000) return; MP.lastRaid[sender]=Date.now(); const r0=G.ents.filter(e=>e.type==='raider').length; G.warned=rnd(RAID_SIDES); if(typeof spawnRaid==='function') spawnRaid(); if(G.ents.filter(e=>e.type==='raider').length>r0){ banner(`Raiders sent by ${who}!`); logEvt&&logEvt(`${who} sent raiders against you.`); } else toast(`${who} sent raiders, but they turned back: your village is too small to be worth raiding.`); } }
const _econMP=econTick; econTick=function(){ _econMP(); if(G&&MP.joined&&(G.t|0)%20===0) mpWrite(); };

/* ---------- on the Neighbours screen ---------- */
const mpOnline=p=>Date.now()-numIn(p.updated,0,9e15)<5*60000;
function mpHtml(){
  if(MP.status!=='ready'&&MP.status!=='error') return `<div class="mp"><b>Real players</b><p>Multiplayer works on the published game for signed-in players the owner has shared it with as Contributors.</p></div>`;
  if(!MP.joined) return `<div class="mp"><b>Real players</b><p>Join the shared world to see other players' villages here, trade with them, send gifts, or send raiders. Your village's numbers (people, bread price, trust and so on) become visible to them.</p>
    <div class="mp-row"><input id="mpName" maxlength="24" placeholder="Name your village" value="${escH(MP.vname)}"><button class="btn go" id="mpJoin">Join the shared world</button></div></div>`;
  const ps=Object.entries(MP.players).filter(([,p])=>p&&numIn(p.updated,0,9e15)>Date.now()-86400000).sort((a,b)=>numIn(b[1].updated,0,9e15)-numIn(a[1].updated,0,9e15)).slice(0,12);
  const rows=ps.map(([id,p])=>`<tr class="${mpOnline(p)?'':'mp-off'}"><td>${escH(String(p.v||'').slice(0,24))}${mpOnline(p)?' <i>●</i>':''}${(typeof LANDS!=='undefined'&&Object.prototype.hasOwnProperty.call(LANDS,p.land))?`<small class="mp-land"> · ${LANDS[p.land].n}</small>`:''}</td><td>${numIn(p.age,1,6,1)}</td><td>${numIn(p.pop,0,999)}</td><td>${numIn(p.bread,0,9999).toFixed(2)}</td><td>${numIn(p.happy,0,100)}</td><td>${numIn(p.trust,0,100)}</td><td>${numIn(p.nature,0,100)}</td><td>${numIn(p.army,0,999)}</td><td class="nb-pol">${escH(String(p.policy||'').slice(0,40))}</td>
     <td class="mp-act"><button class="btn" data-mg="${escH(id)}">Gift 50 food</button><button class="btn" data-mt="${escH(id)}">Trade</button><button class="btn" data-mr="${escH(id)}">Send raiders</button></td></tr>`).join('');
  return `<div class="mp"><b>Real players <span>· you are ${escH(myVName())}</span></b>${ps.length?`<table class="nb"><tr><th>Village</th><th>Age</th><th>People</th><th>Bread price</th><th>Happiness</th><th>Trust</th><th>Nature</th><th>Soldiers</th><th>Policy</th><th></th></tr>${rows}</table>`:`<p>No other players yet. Share the game with friends as Contributors and they will appear here.</p>`}
    <div class="mp-row"><button class="btn" id="mpLeave">Leave the shared world</button></div></div>`; }
const _rivalsHtmlMP=rivalsHtml; rivalsHtml=function(){ return _rivalsHtmlMP().replace('<div class="choices">',mpHtml()+'<div class="choices">'); };
const _wireRivalsMP=wireRivals; wireRivals=function(el){ _wireRivalsMP(el); MP.open=true;
  const j=el.querySelector('#mpJoin'); if(j) j.onclick=()=>{ const v=(el.querySelector('#mpName').value||'').replace(/[<>]/g,'').trim().slice(0,24); MP.vname=v; lsS('ol-mpname-'+MP.uid,v); MP.joined=true; lsS('ol-mp-'+MP.uid,'1'); MP.last=''; mpWrite(); modal(rivalsHtml(),wireRivals); };
  const l=el.querySelector('#mpLeave'); if(l) l.onclick=()=>{ MP.joined=false; lsS('ol-mp-'+MP.uid,'0'); if(MP.db) MP.queue=MP.queue.then(()=>MP.db.doc('players/'+MP.uid).delete()).catch(()=>{}); modal(rivalsHtml(),wireRivals); };
  el.querySelectorAll('[data-mg]').forEach(b=>b.onclick=()=>{ if(G.res.food<50){ toast(`Not enough food.`); return; } G.res.food-=50; mpSend(b.dataset.mg,'gift',{food:50}); toast(`Gift sent.`); });
  el.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{ const p=MP.players[b.dataset.mt]; if(!p) return; if(G.res.food<100){ toast(`Not enough food.`); return; } const ask=Math.max(10,Math.round(100*numIn(p.bread,.1,1000,2)/2));
    G.res.food-=100; mpSend(b.dataset.mt,'offer',{coins:ask,bread:+playerStats().bread||2}); toast(`Offer sent: 100 food for ${ask} of their coins. The food comes back if they decline.`); });
  el.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{ if(G.res.money<150){ toast(`Sending raiders costs 150 ${resName('money')}.`); return; } G.res.money-=150; mpSend(b.dataset.mr,'raid',{}); toast(`Raiders are on their way.`);
    lessonOnce('mpraid',`<b>War costs the attacker too.</b> You paid 150 to send raiders, and your neighbour will remember. Trade, gifts and raids all change how others treat you: trust between villages is a kind of wealth.`); }); };
const _closeModalMP=closeModal; closeModal=function(){ MP.open=false; _closeModalMP(); };
function mpRefresh(){ if(MP.open&&!$('#modal').hidden&&$('#mbox').querySelector('.mp')&&!document.activeElement?.closest?.('.mp')) modal(rivalsHtml(),wireRivals); }

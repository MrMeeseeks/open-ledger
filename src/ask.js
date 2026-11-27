/* Ask Obol: the player types or speaks a question ("What is the NSA?") and Obol answers in plain words,
   in the game's language, knowing what the player just saw. A spoken question gets a spoken answer.
   Uses Claude when the page runs on claude.ai; elsewhere a small built-in glossary answers instead. */
const ASK={open:false, log:[], busy:false, voice:false, d:null, t:null, s:null, ctl:null, said:''};
const ASK_LANG={en:'English',fa:'Persian (Farsi), written in Persian script',es:'Spanish'};
const ASK_GLOSS=[
 [['nsa','national security agency'],`The NSA (National Security Agency) is the US spy agency that listens to and decodes communications: phone calls, emails, internet traffic. In 2013 Edward Snowden showed it was collecting records on millions of ordinary Americans.`],
 [['cia'],`The CIA (Central Intelligence Agency) is the US agency that gathers secrets about other countries and runs secret operations abroad.`],
 [['fbi'],`The FBI (Federal Bureau of Investigation) is the US national police. It investigates serious crimes and spying inside the country.`],
 [['libor'],`LIBOR was an interest rate that big London banks reported every day. Trillions of dollars of loans were based on it, so when banks secretly rigged it, millions of people paid the wrong amount.`],
 [['inflation'],`Inflation means prices rising over time, so each coin buys less. It often happens when more money is made faster than more goods are made.`],
 [['interest','interest rate'],`Interest is the price of borrowing money: you pay back more than you borrowed. The interest rate says how much more, per year.`],
 [['central bank','federal reserve','fed'],`A central bank is the bank behind a country's money. It decides how much money exists and sets the main interest rate. In the US it's called the Federal Reserve.`],
 [['gold standard'],`Under a gold standard, each bill could be traded for a fixed amount of gold, so the government couldn't print freely. The US fully left it in 1971.`],
 [['bitcoin'],`Bitcoin is digital money with no central bank. Thousands of computers keep the same public record of who owns what, and only 21 million will ever exist.`],
 [['cbdc','central bank digital currency'],`A CBDC is digital money made directly by a central bank. It can be convenient, but if designed badly, the government can see and control every payment.`],
 [['mortgage'],`A mortgage is a big loan to buy a home, paid back over many years with interest. If you stop paying, the bank can take the home.`],
 [['debase','debasement'],`Debasing a coin means mixing cheap metal into it so you can make more coins from the same silver. People notice, and prices rise.`],
 [['tax','taxes'],`Taxes are money people pay to the government to fund shared things like roads, schools and defence.`],
 [['declassified','classified'],`Classified means kept secret by a government. Declassified means it has been officially released, so anyone can now read it.`],
 [['conspiracy','conspiracy theory'],`A conspiracy is a secret plan by a group to do something harmful. Some turned out true and were proven with documents. Many others never had evidence. The test is proof: records, courts, or official hearings.`],
 [['whistleblower'],`A whistleblower is someone inside an organisation who reveals wrongdoing to the public, often at great personal risk.`],
 [['hyperinflation'],`Hyperinflation is extremely fast inflation, when prices double in days or weeks. It happened in Germany in 1923 and Zimbabwe around 2008.`],
 [['barter'],`Barter means swapping goods directly, like fish for a goat, without money.`],
 [['ledger'],`A ledger is a record book of who owns what and who owes whom.`],
 [['commons'],`The commons are things a community shares, like a forest, fishing waters or a meadow.`]
];
function askGloss(q){ const s=' '+q.toLowerCase().replace(/[^a-z0-9 ]/g,' ')+' '; for(const [ks,a] of ASK_GLOSS) if(ks.some(k=>s.includes(' '+k+' '))) return a; return null; }
function askContext(){ const c=[]; try{ c.push(`The player is in the game age "${AGES[G.age].name}".`);
  const ls=$('#lesson'); if(ls&&ls.textContent) c.push(`Obol's box currently says: "${ls.textContent.slice(0,300)}"`);
  if(typeof ECHO_S!=='undefined'&&ECHO_S) c.push(`The last story the player played was "${ECHO_S.title}".`);
  const mb=$('#mbox'); if(mb&&!$('#modal').hidden) c.push(`On screen right now: "${mb.textContent.replace(/\s+/g,' ').slice(0,600)}"`);
 }catch(e){} return c.join('\n'); }
function askSystem(){ return `You are Obol, the friendly talking coin in "Open Ledger", a strategy game for ages 13 and up about 5,000 years of money, trade, government and trust.
The player asks you questions while playing, often about a word, an organisation or an event they just read in the game (for example "What is the NSA?").
Answer in ${ASK_LANG[LANG]||'English'}, whatever language the question is in.
Rules: 2 to 4 short sentences, plain words a 13-year-old understands. Spell out any acronym. Add one everyday comparison only if it helps. Plain text only, no markdown, no lists, no links.
Be accurate. If something is disputed or unproven, say so clearly and separate what has been proven (documents, courts, official hearings) from what has not. Never present a conspiracy theory as fact.
If the question has nothing to do with the game, still answer briefly if it's appropriate for a teenager. Kindly decline anything harmful.
What the player has on screen:
${askContext()}`; }

/* ---------- the panel ---------- */
let askEl=null;
function askBuild(){ if(askEl) return askEl; askEl=document.createElement('div'); askEl.id='askBox'; askEl.className='px'; askEl.hidden=true;
  askEl.innerHTML=`<div class="ask-h"><b>🪙 <span>Ask Obol</span></b><button class="ask-x" id="askX" aria-label="Close">×</button></div>
   <div class="ask-log" id="askLog" aria-live="polite"><p class="ask-tip">Ask about any word, place or event in the game. Try: What is the NSA?</p></div>
   <div class="ask-row"><input id="askIn" type="text" maxlength="300" autocomplete="off">
   <button class="btn ask-mic" id="askMic" title="Speak your question" aria-label="Speak your question" hidden>🎙️</button><button class="btn go" id="askGo" aria-label="Ask">➤</button></div>
   <label class="ask-voice" id="askVoiceL" hidden><input type="checkbox" id="askVoice"> <span>Read answers aloud</span></label>`;
  askEl.querySelector('#askIn').placeholder=`Type a question`;
  document.body.appendChild(askEl);
  const inp=askEl.querySelector('#askIn');
  for(const ev of ['keydown','keyup','keypress']) inp.addEventListener(ev,e=>{ e.stopPropagation(); if(ev==='keydown'&&e.key==='Enter'){ e.preventDefault(); askSend(inp.value,false); } if(ev==='keydown'&&e.key==='Escape') askToggle(false); });
  askEl.querySelector('#askGo').onclick=()=>askSend(inp.value,false);
  askEl.querySelector('#askX').onclick=()=>askToggle(false);
  askEl.querySelector('#askMic').onclick=askMic;
  const vc=askEl.querySelector('#askVoice'); vc.checked=localStorage.getItem('openledger-askvoice')==='1'; vc.onchange=()=>localStorage.setItem('openledger-askvoice',vc.checked?'1':'0');
  askCaps(); return askEl; }
function askToggle(on){ const el=askBuild(); ASK.open=on==null?el.hidden:on; el.hidden=!ASK.open; const b=$('#askBtn'); if(b) b.classList.toggle('on',ASK.open);
  if(ASK.open) setTimeout(()=>el.querySelector('#askIn').focus(),30); else { if(ASK.d&&ASK.d.active()) ASK.d.stop().catch(()=>{}); if(ASK.t) try{ ASK.t.stop(); }catch(e){} } }
function askLine(cls,text){ const log=$('#askLog'); const tip=log.querySelector('.ask-tip'); if(tip) tip.remove();
  const p=document.createElement('p'); p.className=cls; p.textContent=text; log.appendChild(p); log.scrollTop=log.scrollHeight; return p; }

/* ---------- capabilities: Claude for answers, dictation for the mic, a voice for spoken answers ---------- */
function askCaps(){ if(!(window.claude&&claude.use)) return;
  claude.use('sample').then(s=>{ ASK.s=s; }).catch(()=>{});
  claude.use('dictation').then(d=>{ if(!d) return; ASK.d=d; const mic=$('#askMic'); if(mic) mic.hidden=false;
    d.onPartial(({text})=>{ const inp=$('#askIn'); if(inp) inp.value=(ASK.said+' '+text).trim(); });
    d.onFinal(({text})=>{ ASK.said=(ASK.said+' '+text).trim(); const inp=$('#askIn'); if(inp) inp.value=ASK.said; });
    d.onState(({state,reason})=>{ const mic=$('#askMic'); if(mic) mic.classList.toggle('rec',state==='listening'||state==='starting');
      if(state==='idle'){ if(reason==='not_granted'){ if(mic) mic.hidden=true; return; } const q=($('#askIn')||{}).value||''; if(q.trim()&&(reason==='stopped'||reason==='viewer_stopped'||reason==='time_limit')) askSend(q,true); } }); }).catch(()=>{});
  claude.use('tts').then(t=>{ if(!t) return; ASK.t=t; const l=$('#askVoiceL'); if(l) l.hidden=false; }).catch(()=>{}); }
function askMic(){ const d=ASK.d; if(!d) return; if(d.active()){ d.stop().catch(()=>{}); return; }
  ASK.said=''; $('#askIn').value=''; if(ASK.t) try{ ASK.t.stop(); }catch(e){}
  d.start({language:LANG}).catch(e=>{ if(e&&e.code==='not_granted'){ $('#askMic').hidden=true; toast(`The microphone is off. You can still type your question.`); } }); }

/* ---------- asking ---------- */
async function askSend(q,spoken){ q=String(q||'').trim(); if(!q||ASK.busy) return; const inp=$('#askIn'); inp.value=''; ASK.said='';
  askLine('ask-q',q); const a=askLine('ask-a',`…`); ASK.busy=true; $('#askGo').disabled=true;
  let answer='';
  try{
    if(ASK.s){ if(ASK.ctl) ASK.ctl.abort(); ASK.ctl=new AbortController();
      const msgs=[]; for(const [qq,aa] of ASK.log.slice(-4)){ msgs.push({role:'user',content:qq},{role:'assistant',content:aa}); }
      msgs.push({role:'user',content:q}); msgs[0]={role:'user',content:askSystem()+'\n\nPlayer: '+msgs[0].content};
      const r=await ASK.s(msgs,{modelTier:'quick',cache:false,signal:ASK.ctl.signal,onText:({text})=>{ a.textContent=text; $('#askLog').scrollTop=1e9; }});
      answer=(r&&r.text||'').trim(); }
    else { answer=askGloss(q)||`I can only look up a few words when the game runs outside Claude. Try: NSA, CIA, inflation, interest, central bank, Bitcoin, LIBOR, declassified.`; }
  }catch(e){ answer=e&&e.code==='rate_limited'?`Lots of questions! Give me a few seconds, then ask again.`:e&&e.code==='not_granted'?(askGloss(q)||`Answers from Claude are switched off for this game. Try a simple word like NSA or inflation.`):(askGloss(q)||`I couldn't answer that just now. Try again in a moment.`); }
  a.textContent=answer||`…`; ASK.busy=false; $('#askGo').disabled=false; $('#askLog').scrollTop=1e9;
  if(answer&&ASK.s) ASK.log.push([q,answer]); if(ASK.log.length>8) ASK.log.shift();
  G&&(G.asked=(G.asked||0)+1);
  const vc=$('#askVoice'); if(ASK.t&&answer&&(spoken||(vc&&vc.checked))) ASK.t.speak(answer.slice(0,1990),{language:LANG}).catch(()=>{});
  if(!spoken) inp.focus(); }

/* ---------- toolbar button ---------- */
(function(){ const t=$('#tools'); if(!t) return; const b=document.createElement('button'); b.className='btn'; b.id='askBtn'; b.title=`Ask Obol a question`;
  const s=document.createElement('span'); s.textContent=`🎙️ Ask`; b.appendChild(s); b.onclick=()=>askToggle(); t.insertBefore(b,$('#popBtn')||$('#help')||null);
  const st=document.createElement('style'); st.textContent=`
#askBox{position:fixed;right:12px;bottom:64px;width:min(340px,calc(100vw - 24px));max-height:min(60vh,460px);display:flex;flex-direction:column;z-index:60;background:#1a1424;border:2px solid #7a5a12;border-radius:6px;box-shadow:0 6px 24px #0009;color:#f3ead2}
#askBox[hidden]{display:none}
.ask-h{display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border-bottom:1px solid #3a2f48} .ask-h b{color:#f4c542}
.ask-x{background:none;border:0;color:#cbbfa6;font-size:20px;cursor:pointer;line-height:1}
.ask-log{flex:1 1 auto;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:6px;min-height:70px}
.ask-log p{margin:0;font-size:13.5px;line-height:1.4;white-space:pre-wrap} .ask-tip{opacity:.7;font-style:italic}
.ask-q{align-self:flex-end;background:#3a2f48;padding:5px 8px;border-radius:8px 8px 2px 8px;max-width:85%}
.ask-a{background:#2a2333;padding:6px 9px;border-radius:8px 8px 8px 2px;border-left:2px solid #f4c542}
html[dir=rtl] .ask-q{align-self:flex-start} html[dir=rtl] .ask-a{border-left:0;border-right:2px solid #f4c542}
.ask-row{display:flex;gap:5px;padding:7px;border-top:1px solid #3a2f48}
.ask-row input{flex:1;min-width:0;background:#0f0c16;color:#f3ead2;border:1px solid #4a3d5c;border-radius:4px;padding:6px 8px;font:inherit;font-size:14px}
.ask-mic.rec{background:#7a1f1f;border-color:#e0524d;animation:askp 1s infinite} @keyframes askp{50%{box-shadow:0 0 0 4px #e0524d55}}
.ask-voice{display:flex;gap:6px;align-items:center;padding:0 9px 7px;font-size:12px;opacity:.85}
#askBtn.on{border-color:#f4c542;color:#f4c542}
body.phone #askBox{bottom:auto;top:56px;max-height:55vh}`; document.head.appendChild(st); })();

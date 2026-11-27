/* ===================== UX · readable labels, accessibility, phones =====================
   1) Peek: any button whose words are cut off ("Upgrade to level 2 · 8…") shows its full text in a
      little card while the mouse is over it (or it has keyboard focus, or a finger presses and holds),
      and the card goes away when the pointer leaves.
   2) Accessibility: dialogs are announced as dialogs and take focus, Esc closes a dialog that has a
      "back to the game" button, messages are read out by screen readers, tiny labels are a bit bigger,
      and touch screens get bigger buttons.
   3) Phones: the side column (goals, Obol, minimap, prices) becomes a drawer, the toolbar folds into
      a ☰ menu, resources sit on one scrolling row, and the map gets the rest of the screen, held
      upright or sideways. Touch adds a box-select button and two-finger pinch to zoom. */

/* ---------- styles ---------- */
(function(){ const st=document.createElement('style'); st.textContent=`
#peek{position:fixed;z-index:40;max-width:min(320px,calc(100vw - 16px));padding:6px 9px;background:#0b0f1a;border:2px solid var(--gold);box-shadow:3px 3px 0 #04070f;color:var(--text);font-size:13px;line-height:1.35;pointer-events:none;white-space:normal}
#peek b{display:block;color:var(--gold);font-family:var(--f-label);font-size:11px;margin-bottom:2px}
.act b{font-size:max(.56rem,10px)} .rc small,.pr small{font-size:max(.55rem,9.5px)} .dial label{font-size:max(.56rem,10px)}
body.touch .btn{min-height:38px;padding-inline:10px} body.touch .act{min-height:44px} body.touch .choice{min-height:46px}
#menuBtn,#sideBtn,#selBtn{display:none}
/* phones */
body.phone{padding:4px max(4px,env(safe-area-inset-right,0px)) max(4px,env(safe-area-inset-bottom,0px)) max(4px,env(safe-area-inset-left,0px))}
body.phone .app{grid-template-rows:auto minmax(0,1fr) auto;gap:5px}
body.phone .top{align-items:stretch}
body.phone #res{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:3px} body.phone #res::-webkit-scrollbar{display:none}
body.phone #res>*{flex:none}
body.phone #tools{display:none}
body.phone #menuBtn{display:grid;place-items:center;min-width:44px;font-size:18px;padding:0}
body.phone.menu-open #tools{display:flex;position:fixed;z-index:30;top:52px;right:8px;flex-direction:column;align-items:stretch;gap:6px;padding:8px;max-height:calc(100vh - 70px);overflow:auto;width:min(240px,80vw)}
body.phone.menu-open #tools .btn{min-height:44px;text-align:start}
body.phone .main{grid-template-columns:minmax(0,1fr);position:relative}
body.phone .side{position:absolute;top:0;right:0;bottom:0;z-index:12;width:min(290px,86vw);background:var(--night);padding:4px;overflow-y:auto;transform:translateX(calc(100% + 12px));transition:transform .2s ease-out;box-shadow:-6px 0 0 #04070fcc}
body.phone.side-open .side{transform:none}
body.phone .side #econ{flex:none;display:grid;min-height:150px} body.phone .side #quests{flex:none;overflow:visible}
body.phone .side #lessonBox{flex:none;min-height:110px;max-height:40vh}
body.phone .bottom{grid-template-columns:minmax(0,1fr)}
body.phone #panel{min-height:0;padding:5px}
body.phone #sideBtn,body.phone #selBtn{display:block;position:absolute;z-index:3;top:10px;background:#151d2ee6;min-height:40px}
body.phone #sideBtn{right:10px} body.phone #selBtn{left:auto;right:96px}
body.phone #selBtn.on{background:var(--gold);color:#140e1c}
body.phone #freeBtn{min-height:40px}
body.phone #toast{top:auto;bottom:calc(var(--botH,120px) + 10px);max-width:calc(100vw - 24px)}
body.phone #banner{top:58px}
body.phone .mbox{padding:12px;gap:10px} body.phone .mbox h2{font-size:1rem}
body.phone #rotate{display:none!important}
/* phone held sideways: little height, so a slim bottom bar with one scrolling row of actions */
body.phone.land .bottom{height:92px}
body.phone.land #panel{gap:6px} body.phone.land .pi{flex:0 0 120px;min-width:0}
body.phone.land .acts{display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;align-items:stretch}
body.phone.land .acts>*{flex:0 0 150px} body.phone.land .acts .tabs{flex:0 0 auto;display:flex;gap:4px}
/* phone held upright: the actions get two columns under the map */
body.phone.port .bottom{height:min(38vh,300px)}
body.phone.port #panel{flex-direction:column;align-items:stretch;overflow:auto}
body.phone.port .pi{flex:none;max-height:none;min-width:0}
body.phone.port .acts{grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible;max-height:none}
`; document.head.appendChild(st); })();

/* ---------- 1) peek at cut-off labels ---------- */
const PEEK=document.createElement('div'); PEEK.id='peek'; PEEK.hidden=true; PEEK.setAttribute('aria-hidden','true'); document.body.appendChild(PEEK);
let peekEl=null, peekHold=null;
const peekTarget=t=>t&&t.closest&&t.closest('.act,.btn,.vbtn,.choice,.ins-c,button');
function peekCut(el){ if(!el) return false; if(el.scrollWidth>el.clientWidth+1) return true; return [...el.querySelectorAll('b,small,span')].some(c=>c.scrollWidth>c.clientWidth+1); }
function peekShow(el){ if(!el||!peekCut(el)){ peekHide(); return; } peekEl=el;
  const b=el.querySelector('b'), s=el.querySelector('small'); const head=b?b.textContent.trim():''; const rest=s?s.textContent.trim():el.textContent.trim().replace(head,'').trim();
  PEEK.innerHTML=''; if(head&&rest){ const h=document.createElement('b'); h.textContent=head; PEEK.appendChild(h); PEEK.appendChild(document.createTextNode(rest)); } else PEEK.textContent=el.textContent.trim().replace(/\s+/g,' ');
  PEEK.hidden=false; const r=el.getBoundingClientRect(), p=PEEK.getBoundingClientRect(); let x=r.left+r.width/2-p.width/2, y=r.top-p.height-6; if(y<4) y=r.bottom+6;
  PEEK.style.left=clamp(x,6,innerWidth-p.width-6)+'px'; PEEK.style.top=clamp(y,4,innerHeight-p.height-4)+'px'; }
function peekHide(){ PEEK.hidden=true; peekEl=null; }
document.addEventListener('pointerover',e=>{ if(e.pointerType==='touch') return; const el=peekTarget(e.target); if(el!==peekEl) peekShow(el); });
document.addEventListener('pointerout',e=>{ if(!peekEl) return; if(!peekEl.contains(e.relatedTarget)) peekHide(); });
document.addEventListener('focusin',e=>{ const el=peekTarget(e.target); if(el&&el.matches(':focus-visible')) peekShow(el); });
document.addEventListener('focusout',()=>peekHide());
document.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch') { peekHide(); return; } const el=peekTarget(e.target); clearTimeout(peekHold); if(el) peekHold=setTimeout(()=>peekShow(el),450); },true);
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{ clearTimeout(peekHold); if(e.pointerType==='touch'&&peekEl) setTimeout(peekHide,1600); },true));
addEventListener('scroll',peekHide,true);

/* ---------- 2) accessibility ---------- */
(function(){ const m=$('#modal'), mb=$('#mbox'); m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true');
  for(const id of ['toast','banner','hint']){ const e=document.getElementById(id); if(e){ e.setAttribute('role','status'); e.setAttribute('aria-live','polite'); } }
  const l=$('#lesson'); if(l) l.setAttribute('aria-live','polite');
  $('#res').setAttribute('aria-label','Resources'); $('#panel').setAttribute('aria-label','Commands'); const mi=$('#mini'); if(mi){ mi.setAttribute('role','img'); mi.setAttribute('aria-label','Minimap: click to move the view'); }
  let last=null; new MutationObserver(()=>{ if(m.hidden){ if(last&&document.contains(last)) try{ last.focus({preventScroll:true}); }catch(e){} last=null; return; }
    if(!last){ last=document.activeElement; } const h=mb.querySelector('h2'); if(h){ h.id=h.id||'mboxTitle'; m.setAttribute('aria-labelledby',h.id); }
    if(!mb.contains(document.activeElement)){ const f=mb.querySelector('.choice,button.go,button,input,textarea'); if(f) try{ f.focus({preventScroll:true}); }catch(e){} } }).observe(m,{attributes:true,attributeFilter:['hidden'],childList:false});
  new MutationObserver(()=>{ if(!m.hidden&&!mb.contains(document.activeElement)){ const f=mb.querySelector('.choice,button.go,button'); if(f) try{ f.focus({preventScroll:true}); }catch(e){} } const h=mb.querySelector('h2'); if(h){ h.id=h.id||'mboxTitle'; m.setAttribute('aria-labelledby',h.id); } }).observe(mb,{childList:true});
  document.addEventListener('keydown',e=>{ if(m.hidden) return;
    if(e.key==='Escape'){ const back=mb.querySelector('#ok,#later'); if(back){ e.preventDefault(); back.click(); } }
    if(e.key==='Tab'){ const fs=[...mb.querySelectorAll('button:not([disabled]),input,textarea,select,a[href]')].filter(x=>x.offsetParent); if(!fs.length) return; const a=fs[0], z=fs[fs.length-1];
      if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } } });
  if(matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch'); })();

/* ---------- 3) phones ---------- */
(function(){ const top=document.querySelector('.top'), stage=document.querySelector('.stage'), side=document.querySelector('.side'), bottom=document.querySelector('.bottom'), econ=$('#econ');
  const mk=(id,txt,title,parent,before)=>{ const b=document.createElement('button'); b.className='btn'; b.id=id; b.textContent=txt; b.title=title; b.setAttribute('aria-label',title); parent.insertBefore(b,before||null); return b; };
  const menu=mk('menuBtn','☰',`Menu`,top); menu.classList.add('px'); menu.setAttribute('aria-expanded','false');
  const sideB=mk('sideBtn',`Goals`,`Goals, Obol, map and prices`,stage); sideB.setAttribute('aria-expanded','false');
  const selB=mk('selBtn',`Select`,`Box select: drag a box around units`,stage); selB.setAttribute('aria-pressed','false');
  const close=()=>{ document.body.classList.remove('menu-open','side-open'); menu.setAttribute('aria-expanded','false'); sideB.setAttribute('aria-expanded','false'); };
  menu.onclick=e=>{ e.stopPropagation(); const o=!document.body.classList.contains('menu-open'); close(); document.body.classList.toggle('menu-open',o); menu.setAttribute('aria-expanded',String(o)); };
  sideB.onclick=e=>{ e.stopPropagation(); const o=!document.body.classList.contains('side-open'); close(); document.body.classList.toggle('side-open',o); sideB.setAttribute('aria-expanded',String(o)); };
  selB.onclick=e=>{ e.stopPropagation(); SELMODE=!SELMODE; selB.classList.toggle('on',SELMODE); selB.setAttribute('aria-pressed',String(SELMODE)); if(SELMODE) toast(`Drag a box around villagers or soldiers to select them.`); };
  $('#tools').addEventListener('click',e=>{ if(e.target.closest('button')) setTimeout(close,50); });
  document.addEventListener('pointerdown',e=>{ if(!document.body.classList.contains('phone')) return; if(document.body.classList.contains('menu-open')&&!e.target.closest('#tools,#menuBtn')) close(); if(document.body.classList.contains('side-open')&&!e.target.closest('.side,#sideBtn')) close(); },true);
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  function apply(){ const w=innerWidth, h=innerHeight; const phone=Math.min(w,h)<=520||(w<=760&&h>w); const land=phone&&w>h;
    const B=document.body.classList; const was=B.contains('phone'); B.toggle('phone',phone); B.toggle('land',land); B.toggle('port',phone&&!land);
    if(phone&&econ.parentElement!==side) side.appendChild(econ); if(!phone&&econ.parentElement!==bottom){ bottom.appendChild(econ); close(); }
    if(phone!==was||true){ document.body.style.setProperty('--botH',(bottom.getBoundingClientRect().height|0)+'px'); }
    if(phone) document.body.classList.add('rot-ok'); requestAnimationFrame(()=>{ try{ fitView(); }catch(e){} }); }
  addEventListener('resize',apply); addEventListener('orientationchange',()=>setTimeout(apply,200)); apply(); })();

/* ---------- touch: two fingers pinch to zoom ---------- */
(function(){ const pts=new Map(); let d0=0;
  cv.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch') return; pts.set(e.pointerId,[e.clientX,e.clientY]); if(pts.size===2){ drag=null; const [a,b]=[...pts.values()]; d0=Math.hypot(a[0]-b[0],a[1]-b[1]); e.stopImmediatePropagation(); } },true);
  cv.addEventListener('pointermove',e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,[e.clientX,e.clientY]); if(pts.size<2) return; e.stopImmediatePropagation(); drag=null;
    const [a,b]=[...pts.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(d0&&Math.abs(d-d0)>8){ const r=cv.getBoundingClientRect(); zoomBy(d0/d,((a[0]+b[0])/2-r.left)/r.width,((a[1]+b[1])/2-r.top)/r.height); d0=d; } },true);
  const up=e=>{ if(!pts.has(e.pointerId)) return; const two=pts.size>=2; pts.delete(e.pointerId); if(two){ drag=null; e.stopImmediatePropagation(); } if(pts.size<2) d0=0; };
  cv.addEventListener('pointerup',up,true); cv.addEventListener('pointercancel',up,true); })();

/* ===================== LAYOUT · tall screens and phones =====================
   1) On tall containers (a tablet held upright), the map view gets taller instead of being
      letterboxed with black bars.
   2) On a phone held upright the game is too narrow to play: a full-screen card asks the player
      to turn the phone sideways (they can choose to carry on anyway). */
const _fitViewL=fitView; fitView=function(){ const st=cv.parentElement; const w=st.clientWidth-6, h=st.clientHeight-6;
  if(w>=60&&h>=60&&Math.round(VH*w/h)<200){ VH=clamp(Math.round(200*h/w),270,MH*T); } return _fitViewL(); };
(function(){ const d=document.createElement('div'); d.id='rotate'; d.className='px';
  d.innerHTML=`<div class="rot-ic">📱↻</div><b>Turn your phone sideways</b><p>Open Ledger is a strategy game: it needs a wide screen. Hold your phone sideways, or play on a tablet or computer.</p><button class="btn" id="rotGo">Play anyway</button>`;
  document.body.appendChild(d); d.querySelector('#rotGo').onclick=()=>{ document.body.classList.add('rot-ok'); try{ sessionStorage.setItem('ol-rot','1'); }catch(e){} };
  try{ if(sessionStorage.getItem('ol-rot')) document.body.classList.add('rot-ok'); }catch(e){} })();

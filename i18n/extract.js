const BS=String.fromCharCode(92);const fs=require('fs'),path=require('path');const R='../src/';
const files=['data.js','paths.js','engine.js','view.js','econ.js','people.js','family.js','passions.js','nature.js','heroes.js','autobuild.js','weather.js','wilds.js','river.js','health.js','governance.js','ui2.js','homes.js','canals.js','recovery.js','spirit.js','stories.js','stories2.js','highs.js','consequences.js','reciprocity.js','media.js','rivals.js','multiplayer.js','growth.js','nations.js','power.js','saves.js','cloud.js','deeds.js','ledger.js','chain.js','pacing.js','special.js','craft.js','making.js','defend.js','riots.js','insight.js','vivid.js','tales.js','ux.js','layout.js','demolish.js','flow.js','echoes.js','ask.js','report.js'];
// scan JS source for string literals; returns templates with {n} for ${}
function scan(src){const out=[];let i=0;const n=src.length;
 function readStr(q){// at opening quote
  let s='',k=0;i++;while(i<n){const c=src[i];
   if(c===BS){const d=src[i+1];s+= d==='n'?'\n':d;i+=2;continue}
   if(c===q){i++;break}
   if(q==='`'&&c==='$'&&src[i+1]==='{'){i+=2;let depth=1;while(i<n&&depth){const e=src[i];if(e==='{'){depth++;i++}else if(e==='}'){depth--;i++}else if(e==='"'||e==="'"||e==='`'){readStr(e)}else if(e==='/'&&src[i+1]==='/'){while(i<n&&src[i]!=='\n')i++}else i++;}
     s+='{'+(k++)+'}';continue}
   s+=c;i++;}
  out.push(s);}
 while(i<n){const c=src[i];
  if(c==='/'&&src[i+1]==='/'){while(i<n&&src[i]!=='\n')i++;continue}
  if(c==='/'&&src[i+1]==='*'){i=src.indexOf('*/',i+2);if(i<0)break;i+=2;continue}
  if(c==='"'||c==="'"||c==='`'){readStr(c);continue}
  // regex literal heuristic: skip /.../ after ( , = : [ ! & | ? { } ; or return
  if(c==='/'){let j=i-1;while(j>=0&&/\s/.test(src[j]))j--;if(j<0||/[(,=:\[!&|?{};+\-*%<>~^]/.test(src[j])||/return$/.test(src.slice(Math.max(0,j-5),j+1))){i++;while(i<n&&src[i]!=='/'){if(src[i]===BS)i++;else if(src[i]==='['){while(i<n&&src[i]!==']'){if(src[i]===BS)i++;i++}}i++}i++;continue}}
  i++;}
 return out;}
const segs=new Map();
function addSeg(t,src){t=t.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();
 // strip leading/trailing punctuation-only placeholders
 if(!t) return; if(!/[A-Za-z]{2}/.test(t)) return;
 if(/^\{\d+\}$/.test(t)) return;
 if(/^\[|="|\||^canvas\[|^style=/.test(t)) return;
 if(!/ /.test(t)&&new Set(t).size<=4&&t.length>=6) return;
 if(/^(Ada|Bram|Cira|Dov|Esme|Obol|IX|Jr|Esc|Shift|ON|OFF)$/.test(t)) return;
 if(/=>|;\s*\w|rgba?\(|\d+px|^#|^\.|^[a-z0-9_-]+$|[a-z][A-Z]\w*\(|^[a-z_]+\.[a-z]/.test(t) && !/ [a-z]+ /.test(t)) return;
 if(/^[a-z][\w-]*(\s[a-z][\w-]*)*$/.test(t) && t.split(' ').length<=2 && !/ /.test(t)) return; // lower single ids
 if(/^(px|mono|bold|normal|center|left|right|top|hidden|block|none|flex|grid|auto)\b/.test(t)) return;
 if(/[{}]/.test(t.replace(/\{\d+\}/g,''))) return;
 if(/^[\w-]+:[\w-]/.test(t)&&!/ /.test(t)) return;
 if(!segs.has(t)) segs.set(t,src);}
function addLit(s,src){ for(const m of s.matchAll(/(?:title|aria-label)="([^"]+)"/g)) addSeg(m[1],src); // split by html tags
 if(/^[\s\S]*<\/?[a-z][^>]*>/i.test(s)){ for(const p of s.split(/<[^>]*>/)) addSeg(p,src); }
 else addSeg(s,src);}
for(const f of files){for(const s of scan(fs.readFileSync(R+f,'utf8'))) addLit(s,f);}
const sh=fs.readFileSync(R+'shell.html','utf8');
const [markup,...scripts]=sh.split('<script>');
const body=markup.slice(markup.indexOf('</style>')+8);
for(const p of body.split(/<[^>]*>/)) addSeg(p,'shell');
for(const m of body.matchAll(/(?:title|aria-label)="([^"]+)"/g)) addSeg(m[1],'shell');
for(const sc of scripts) for(const s of scan(sc.split('</script>')[0])) addLit(s,'shell.js');
const rows=[...segs].map(([k,f],i)=>'k'+i+'\t'+f+'\t'+k);
fs.writeFileSync('keys.tsv',rows.join('\n'));
console.log(rows.length, rows.reduce((a,r)=>a+r.split('\t')[2].split(' ').length,0),'words');
{const fz=fs.readFileSync('keys.frozen.tsv','utf8').split('\n').filter(Boolean); const have=new Set(fz.map(l=>l.split('\t')[2])); let nx=Math.max(...fz.map(l=>+l.split('\t')[0].slice(1)))+1; const add=[];
for(const [k,f] of segs) if(!have.has(k)) add.push('k'+(nx++)+'\t'+f+'\t'+k);
if(add.length) fs.appendFileSync('keys.frozen.tsv','\n'+add.join('\n')); console.log('new keys',add.length); fs.writeFileSync('new.tsv',add.join('\n'));}

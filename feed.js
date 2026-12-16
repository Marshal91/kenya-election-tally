// Reads the CSV feed, and overlays figures typed in on this device (kept in this browser only).
(()=>{
const cfg=window.TALLY,PAL=['#d0a000','#1f6fd1','#d1491f','#7a3fc0','#0f8a7a','#c2357a','#6b7a12','#555f73'];
const subs={meta:null,results:null};let meta={list:[]},rows={};
function parse(t){const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];
 if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}
 else if(x=='"')q=true;else if(x==','){r.push(c);c=''}else if(x=='\n'){r.push(c);R.push(r);r=[];c=''}else if(x!='\r')c+=x}
 if(c!==''||r.length){r.push(c);R.push(r)}return R}
const norm=s=>String(s).toUpperCase().replace(/[^A-Z]/g,'');
function load(text){
 const R=parse(text.replace(/^﻿/,'')),head=R.shift()||[],col=n=>head.indexOf(n);
 const from=col('Registered')+1,to=col('Total valid');
 if(col('Constituency')<0||from<1||to<from)throw new Error('the feed columns do not match the template');
 const names=head.slice(from,to);
 meta={list:names.map((n,i)=>({id:'c'+i,name:n,party:cfg.parties[n]||'',color:cfg.colors[n]||PAL[i%PAL.length]}))};
 const code={};for(const [k,v] of Object.entries(D.cn))code[norm(v[1])]=k;code.DIASPORA='x1';code.PRISONS='x2';
 const next={},bad=[];
 for(const r of R){const name=r[col('Constituency')]||'',cells=names.map((_,i)=>(r[from+i]||'').trim());
  if(cells.every(v=>v===''))continue;
  const k=code[norm(name)],num=v=>v===''?0:Number(String(v).replace(/,/g,''));
  if(!k){bad.push(name+': unknown constituency');continue}
  const pct=cells.some(v=>v.endsWith('%')),tv=(r[to]||'').trim();let valid=num(tv.replace('%',''));
  let n=cells.map(v=>num(v.replace('%','')));const rej=num((r[col('Rejected')]||'').trim());
  if(tv.endsWith('%')){if(!D.cn[k]||!(valid>=0&&valid<=100)){bad.push(name+': turnout must be 0 to 100%, for a constituency');continue}valid=Math.max(0,Math.round(valid*D.cn[k][2][8]/100)-rej)}
  if([...n,valid,rej].some(v=>!Number.isFinite(v)||v<0)){bad.push(name+': not a valid number');continue}
  if(pct){const s=n.reduce((a,b)=>a+b,0);if(s>100.001){bad.push(name+': percentages exceed 100%');continue}
   if(!valid){bad.push(name+': percentages need Total valid');continue}n=n.map(p=>Math.floor(p*valid/100))}
  const sum=n.reduce((a,b)=>a+b,0);valid=Math.max(valid,sum);
  if(D.cn[k]&&valid+rej>D.cn[k][2][8]){bad.push(name+': more ballots than registered voters');continue}
  next[k]={votes:Object.fromEntries(n.map((v,i)=>['c'+i,v])),valid,rejected:rej,status:r[col('Status')]||'',source:r[col('Source')]||'',at:r[col('Updated')]||''}}
 rows=next;return bad}
const KEY='kenya-tally-manual';let mine={cands:null,rows:{}},stored=true;
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.rows)mine=s}catch(e){}
const count=()=>Object.keys(mine.rows).length;
function note(){const n=count(),any=n||mine.cands;
 document.getElementById('reset').hidden=!any;
 document.getElementById('mine').textContent=any?`This view includes your own ${n?n+(n==1?' entry':' entries'):'candidate changes'}. Only you can see ${n==1||!n?'it':'them'}; the public site is unchanged.`+(stored?'':' This browser cannot store them, so they will be lost on reload.'):''}
function emit(){subs.meta&&subs.meta({exists:true,data:()=>mine.cands?{list:mine.cands}:meta,metadata:{fromCache:false}});
 const all={...rows,...mine.rows};subs.results&&subs.results({docs:Object.entries(all).map(([id,d])=>({id,data:()=>d}))});note()}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(mine));stored=true}catch(e){stored=false}emit()}
async function tick(){const el=document.getElementById('fd');
 try{const u=cfg.feedUrl+(cfg.feedUrl.includes('?')?'&':'?')+'t='+Date.now();
  const res=await fetch(u,{cache:'no-store'});if(!res.ok)throw new Error('HTTP '+res.status);
  const bad=load(await res.text());emit();
  el.textContent='Feed checked '+new Date().toLocaleTimeString()+(bad.length?` · ${bad.length} row(s) rejected: ${bad.slice(0,3).join('; ')}`:'')}
 catch(e){el.textContent='Could not update from the feed ('+e.message+'). Showing the last data received.'}
 setTimeout(tick,cfg.refreshSeconds*1000)}
const db={
 doc:path=>({onSnapshot:f=>{subs.meta=f},
  set:async v=>{if(path=='meta/candidates')mine.cands=v.list;else mine.rows[path.split('/')[1]]=v;keep()},
  delete:async()=>{delete mine.rows[path.split('/')[1]];keep()}}),
 collection:()=>({onSnapshot:f=>{subs.results=f;tick()}})};
let armed=false;
document.getElementById('edit').onclick=e=>{const on=document.body.classList.toggle('edit');e.target.setAttribute('aria-pressed',on);
 e.target.textContent=on?'Close manual entry':'Enter figures manually';
 if(on&&document.getElementById('vt').getAttribute('aria-pressed')!='true')document.getElementById('vt').click()};
document.getElementById('reset').onclick=e=>{if(!armed){armed=true;e.target.textContent='Tap again to discard';return}
 armed=false;e.target.textContent='Discard my entries';mine={cands:null,rows:{}};keep()};
const downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.download=filename;a.click();URL.revokeObjectURL(a.href)}};
window.claude={use:async n=>n=='db'?db:downloads};
})();

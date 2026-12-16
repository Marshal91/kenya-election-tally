// Reads a CSV feed and hands it to the map as read-only data.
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
  const pct=cells.some(v=>v.endsWith('%'));let valid=num((r[to]||'').trim());
  let n=cells.map(v=>num(v.replace('%','')));const rej=num((r[col('Rejected')]||'').trim());
  if([...n,valid,rej].some(v=>!Number.isFinite(v)||v<0)){bad.push(name+': not a valid number');continue}
  if(pct){const s=n.reduce((a,b)=>a+b,0);if(s>100.001){bad.push(name+': percentages exceed 100%');continue}
   if(!valid){bad.push(name+': percentages need Total valid');continue}n=n.map(p=>Math.floor(p*valid/100))}
  const sum=n.reduce((a,b)=>a+b,0);valid=Math.max(valid,sum);
  if(D.cn[k]&&valid+rej>D.cn[k][2][8]){bad.push(name+': more ballots than registered voters');continue}
  next[k]={votes:Object.fromEntries(n.map((v,i)=>['c'+i,v])),valid,rejected:rej,status:r[col('Status')]||'',source:r[col('Source')]||'',at:r[col('Updated')]||''}}
 rows=next;return bad}
const snapMeta=()=>({exists:true,data:()=>meta,metadata:{fromCache:false}});
const snapRows=()=>({docs:Object.entries(rows).map(([id,d])=>({id,data:()=>d}))});
async function tick(){const el=document.getElementById('fd');
 try{const u=cfg.feedUrl+(cfg.feedUrl.includes('?')?'&':'?')+'t='+Date.now();
  const res=await fetch(u,{cache:'no-store'});if(!res.ok)throw new Error('HTTP '+res.status);
  const bad=load(await res.text());subs.meta&&subs.meta(snapMeta());subs.results&&subs.results(snapRows());
  el.textContent='Feed checked '+new Date().toLocaleTimeString()+(bad.length?` · ${bad.length} row(s) rejected: ${bad.slice(0,3).join('; ')}`:'')}
 catch(e){el.textContent='Could not update from the feed ('+e.message+'). Showing the last data received.'}
 setTimeout(tick,cfg.refreshSeconds*1000)}
const db={doc:()=>({onSnapshot:f=>{subs.meta=f}}),collection:()=>({onSnapshot:f=>{subs.results=f;tick()}})};
const downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.download=filename;a.click();URL.revokeObjectURL(a.href)}};
window.claude={use:async n=>n=='db'?db:downloads};
})();

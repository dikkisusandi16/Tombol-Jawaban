/* CARI JAWABAN ALFA - script pencarian.
   Butuh bank.js (data soal) dimuat lebih dulu. Dipakai oleh index.html. */
const D=window.BANK||{S:[],B:[]},S=D.S,B=D.B;if(!B.length)document.addEventListener('DOMContentLoaded',()=>{document.getElementById('out').innerHTML='<div class="empty">⚠️ File bank.js tidak ditemukan. Letakkan bank.js dalam folder yang sama dengan index.html.</div>'});
const $=id=>document.getElementById(id);
const N=s=>String(s).toLowerCase().replace(/_/g,'').replace(/[\u2026]/g,' ').replace(/[^a-z0-9\u00c0-\uffff]+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const canon=s=>{const n=N(s);if(['benar','true','ya','betul'].includes(n))return'T';if(['salah','false','tidak'].includes(n))return'F';return null};
const L5='ABCDEFGH';
function parseBlock(txt){let lines=txt.replace(/Question\s*\d+\s*(Select one:?)?/gi,' ').replace(/Select one:?/gi,' ').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
let stem=[],opts=[],cur=-1;
for(const ln of lines){const m=ln.match(/^\(?([A-Ha-h])[\.\)]\s*(.*)$/);
if(m&&m[1].toUpperCase()===L5[opts.length]&&(opts.length>0||m[1].toUpperCase()==='A')){opts.push(m[2]);cur=opts.length-1}
else if(cur>=0)opts[cur]+=' '+ln;else stem.push(ln)}
let s=stem.join(' ').trim();
if(!opts.length){const m=s.match(/^([\s\S]*?)\s*:\s+([^]+;[^]+)$/);if(m){const o=m[2].split(';').map(x=>x.trim()).filter(Boolean);if(o.length>=2){s=m[1].trim();opts=o}}}
return{stem:s,opts}}
function parseAll(t){const parts=t.split(/^\s*(?:SOAL|NO|NOMOR)\s*\.?\s*(\d+)\s*[:.)]?\s*$/im);
if(parts.length<3)return[{n:1,...parseBlock(t)}];const r=[];for(let i=1;i<parts.length;i+=2)r.push({n:+parts[i],...parseBlock(parts[i+1]||'')});return r.filter(x=>x.stem)}
const exact=new Map(),inv=new Map(),toks=[];
B.forEach((e,i)=>{const k=N(e[0]);(exact.get(k)||exact.set(k,[]).get(k)).push(i);const t=new Set(k.split(' ').filter(w=>w.length>2));toks.push(t);t.forEach(w=>(inv.get(w)||inv.set(w,[]).get(w)).push(i))});
$('st').innerHTML=`<b>📚 ${B.length.toLocaleString('id')} soal unik</b><b>🗂️ ${S.length} sumber</b>`;
const optKey=o=>o.map(N).sort().join('|');
function fuzzy(p,thr){thr=thr==null?.7:thr;const q=new Set(N(p.stem).split(' ').filter(w=>w.length>2));if(!q.size)return[];const sc=new Map();
q.forEach(w=>{const l=inv.get(w);if(!l)return;const idf=Math.log(1+B.length/l.length);l.forEach(i=>sc.set(i,(sc.get(i)||0)+idf))});
const r=[...sc.entries()].sort((a,b)=>b[1]-a[1]).slice(0,150).map(([i])=>{const t=toks[i];let c=0;q.forEach(w=>t.has(w)&&c++);let d=2*c/(q.size+t.size);
if(p.opts.length&&B[i][1].length){const a=new Set(B[i][1].map(N));d=d*.8+.2*p.opts.filter(x=>a.has(N(x))).length/Math.max(p.opts.length,B[i][1].length)}return[i,d]});
return r.sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=thr).slice(0,3)}
function solve(p){let cands,kind,pct=100;const ex=exact.get(N(p.stem));
if(ex){cands=ex;kind='exact'}else{const f=fuzzy(p);if(!f.length)return{nf:1};cands=f.map(x=>x[0]);kind='fuzzy';pct=Math.round(f[0][1]*100)}
const ok=optKey(p.opts),same=cands.some(i=>optKey(B[i][1])===ok);
if(!p.opts.length){const g={};cands.forEach(i=>B[i][2].forEach(([t,s])=>{const c=canon(t)||N(t);g[c]=g[c]||{t:canon(t)==='T'?'Benar':canon(t)==='F'?'Salah':t,n:0};g[c].n+=s.length}));
const l=Object.values(g).sort((a,b)=>b.n-a.n);return{kind,pct,tf:l[0].t,alt:l.slice(1).map(x=>x.t),conf:l.length>1,sure:l.length===1&&kind==='exact'}}
const score=o=>{let s=0,pre=0;const no=N(o);cands.forEach(i=>{const w=optKey(B[i][1])===ok?3:1;B[i][2].forEach(([t,src])=>{const nt=N(t);if(nt===no)s+=w*src.length;else if(nt.length>=4&&no.startsWith(nt))pre+=w*src.length*.5})});return s||pre*.01};
const sc=p.opts.map(score);const mx=Math.max(...sc);
if(mx<=0){const bank=B[cands[0]][2].map(a=>a[0]).join(' / ');return{kind,pct,miss:bank}}
const top=sc.map((s,i)=>[s,i]).filter(x=>x[0]===mx).map(x=>x[1]);const alt=sc.map((s,i)=>[s,i]).filter(x=>x[0]>0&&x[0]<mx).map(x=>x[1]);
return{kind,pct,top,alt,conf:top.length>1||alt.length>0,sure:kind==='exact'&&same&&!top.length>1&&!alt.length&&top.length===1,opts:p.opts}}
let res=[];
function run(){const t=$('q').value.trim();if(!t){$('out').innerHTML='<div class="empty">📋 Silakan tempel soal terlebih dahulu.</div>';return}
const ps=parseAll(t);res=ps.map(p=>{let r=solve(p);if(r.kind==='fuzzy')r={nf:1};return{p,r}});paint(1);aiFill()}
function paint(first){const c={ex:0,fz:0,gone:0,cf:0,ai:0};
res.forEach(({r})=>{if(r.nf||r.miss!==undefined){if(r.ai)c.ai++;else c.gone++}else{r.kind==='exact'?c.ex++:c.fz++;if(r.conf)c.cf++}});
const key=res.map(({p,r})=>{const a=r.nf||r.miss!==undefined?(r.ai?aiShort(r.ai,p)+' 🤖':'?'):r.tf?r.tf:L5[r.top[0]]+(r.top.length>1?'/'+r.top.slice(1).map(i=>L5[i]).join('/'):'');return[p.n,a]});
const msg=c.gone===0&&c.ai===0?'🎉 Semua soal ditemukan di kisi-kisi.':c.gone===0?`🤖 ${c.ai} soal tidak ada di kisi-kisi dan dijawab AI.`:`ℹ️ ${c.gone} soal belum terjawab (tidak ada di kisi-kisi dan AI belum menjawab).`;
let h=`<div class="score"><div class="sc ok"><b>🎯 ${c.ex}</b><span>KISI-KISI 100%</span></div><div class="sc ai"><b>🤖 ${c.ai}</b><span>DIJAWAB AI</span></div><div class="sc no"><b>🤷 ${c.gone}</b><span>BELUM ADA</span></div><div class="sc cf"><b>⚠️ ${c.cf}</b><span>KONFLIK</span></div></div><div class="note">📊 ${res.length} soal diperiksa: <b>${c.ex}</b> dijawab dari kisi-kisi (100% sama persis), <b>${c.ai}</b> oleh AI.<br>${msg}</div>`;
h+='<div class="key">'+key.map(k=>`<span>${k[0]}. ${esc(k[1])}</span>`).join('')+'</div>';
h+=res.map(({p,r})=>{const head=`<div class="no1">📝 SOAL ${p.n}</div><div class="q">${esc(p.stem)}</div>`;
if((r.nf||r.miss!==undefined)&&r.ai)return aiCard(head,p,r);
if(r.nf)return`<div class="card res no">${head}<div class="it"><div class="lt x">🤷</div><div><div class="at">Soal ini tidak ada di kisi-kisi</div><div class="meta">Periksa kembali kalimat soal atau tempel ulang dengan teks yang lengkap.</div></div></div></div>`;
const tag=r.kind==='exact'?'<span class="badge ok">🎯 sama persis 100%</span>':`<span class="badge wa">🧐 mirip ${r.pct}%, mohon diperiksa kembali</span>`;
const cf=r.conf?' <span class="badge wa">⚠️ konflik</span>':'';
if(r.tf)return`<div class="card res ${r.conf?'wa':'ok'}">${head}<div class="it"><div class="lt ${r.conf?'w':''}">${r.tf==='Benar'?'✅':r.tf==='Salah'?'❌':'•'}</div><div><div class="at">${esc(r.tf)}</div>${tag}${cf}${r.conf?'<div class="meta">Versi lain di bank soal: '+esc(r.alt.join(', '))+'</div>':''}</div></div></div>`;
if(r.miss!==undefined)return`<div class="card res wa">${head}<div class="it"><div class="lt w">🤔</div><div><div class="at">Soal ditemukan, tetapi jawaban di bank soal tidak sesuai dengan pilihan yang tersedia</div><div class="meta">Jawaban di bank: ${esc(r.miss)}</div>${tag}</div></div></div>`;
const L=r.top.map(j=>L5[j]).join(' / ');
return`<div class="card res ${r.conf?'wa':'ok'}">${head}<div class="it"><div class="lt ${r.conf?'w':''}">${L}</div><div><div class="at">✅ ${r.top.map(j=>esc(r.opts[j])).join('  atau  ')}</div>${tag}${cf}${r.alt.length?'<div class="meta">Versi lain di bank soal: '+r.alt.map(j=>L5[j]+'. '+esc(r.opts[j])).join('; ')+'</div>':''}</div></div></div>`}).join('');
$('out').innerHTML=h;if(first)$('out').scrollIntoView({behavior:'smooth',block:'start'})}
$('go').onclick=run;$('clr').onclick=()=>{$('q').value='';$('out').innerHTML='';res=[]};
$('cp').onclick=async()=>{const t=[...document.querySelectorAll('.key span')].map(x=>x.textContent).join('\n');try{await navigator.clipboard.writeText(t);$('cp').textContent='✅ Tersalin'}catch(e){$('cp').textContent='Gagal menyalin'}setTimeout(()=>$('cp').textContent='📑 Salin Kunci',1500)};

/* ===== Cari pakai kata kunci ===== */
let HS=null,HA=null,kwList=[],kwShown=0,kwTokens=[];
function kwBuild(){if(HS)return;HS=B.map(e=>N(e[0]));HA=B.map((e,i)=>N(e[0]+' '+e[1].join(' ')+' '+e[2].map(a=>a[0]).join(' ')))}
function kwSearch(q){kwBuild();const tk=N(q).split(' ').filter(w=>w.length>=2);if(!tk.length)return{tk,list:[]};const r=[];
for(let i=0;i<B.length;i++){const h=HA[i];let ok=true;for(const t of tk)if(!h.includes(t)){ok=false;break}if(!ok)continue;
let s=0;for(const t of tk)if(HS[i].includes(t))s+=3;else s+=1;r.push([i,s-HS[i].length/1000])}
r.sort((a,b)=>b[1]-a[1]);return{tk,list:r.map(x=>x[0])}}
function hl(s,tk){if(!tk.length)return esc(s);const re=new RegExp('('+tk.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');return s.split(re).map((p,i)=>i%2?'<mark>'+esc(p)+'</mark>':esc(p)).join('')}
function ansOf(e){const g=[];e[2].forEach(([t,src])=>{const c=canon(t)||N(t);const f=g.find(x=>x.c===c);if(f)f.n+=src.length;else g.push({c,t:canon(t)==='T'?'Benar':canon(t)==='F'?'Salah':t,n:src.length})});return g.sort((a,b)=>b.n-a.n)}
function kwCard(i,tk){const e=B[i],g=ansOf(e),top=g[0],nt=N(top.t);
let h='<div class="card res '+(g.length>1?'wa':'ok')+'"><div class="at" style="font-size:15px">'+hl(e[0],tk)+'</div>';
if(e[1].length)h+='<ul class="opts">'+e[1].map(o=>{const no=N(o);const hit=no===nt||(nt.length>=4&&no.startsWith(nt));return'<li class="'+(hit?'hit':'')+'">'+hl(o,tk)+'</li>'}).join('')+'</ul>';
h+='<div class="ans">✅ Jawaban: '+hl(top.t,tk)+'</div>';
g.slice(1).forEach(x=>h+='<div class="ans alt">⚠️ Versi lain: '+esc(x.t)+'</div>');
return h+'</div>'}
function kwRender(more){const box=$('kwout');if(!more){const r=kwSearch($('kwq').value);kwList=r.list;kwTokens=r.tk;kwShown=0;box.innerHTML='';
if(!r.tk.length){box.innerHTML='<div class="empty">🗝️ Masukkan kata kunci, misalnya: <b>kapasitas tumpuk</b></div>';return}
if(!kwList.length){box.innerHTML='<div class="empty">ℹ️ Tidak ada hasil yang sesuai. Coba gunakan kata yang lebih singkat.</div>';return}
box.insertAdjacentHTML('beforeend','<div class="note" id="kwn"></div><div id="kwl"></div><div class="row" id="kwm"></div>')}
const next=kwList.slice(kwShown,kwShown+30);$('kwl').insertAdjacentHTML('beforeend',next.map(i=>kwCard(i,kwTokens)).join(''));kwShown+=next.length;
$('kwn').innerHTML='🗝️ <b>'+kwList.length.toLocaleString('id')+'</b> soal sesuai, ditampilkan '+kwShown;
$('kwm').innerHTML=kwShown<kwList.length?'<button class="btn g" id="kwmore">➕ Tampilkan 30 lagi</button>':'';
const mb=$('kwmore');if(mb)mb.onclick=()=>kwRender(true)}
let kwT=null;
$('kwq').oninput=()=>{clearTimeout(kwT);kwT=setTimeout(()=>kwRender(false),250)};
$('kwgo').onclick=()=>kwRender(false);
$('kwclr').onclick=()=>{$('kwq').value='';kwRender(false)};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$('cek').hidden=b.dataset.t!=='cek';$('kw').hidden=b.dataset.t!=='kw';});


/* ===== AI Gemini (cadangan, hanya untuk soal yang TIDAK ada di kisi-kisi) ===== */
function aiShort(a,p){const ix=CJA_AI.pick(a.jawaban,p.opts);return ix.length?ix.map(i=>L5[i]).join('/'):a.jawaban}
function aiCard(head,p,r){const a=r.ai,ix=CJA_AI.pick(a.jawaban,p.opts);
const txt=ix.length?ix.map(i=>esc(p.opts[i])).join('  atau  '):esc(a.jawaban);
const lt=ix.length?ix.map(i=>L5[i]).join('/'):'🤖';
const src='🤖 dari AI, BUKAN dari kisi-kisi';
return`<div class="card res ai">${head}<div class="it"><div class="lt ai">${lt}</div><div><div class="at">🤖 ${txt}</div><span class="badge ai">${src} · yakin ${a.yakin}%</span>${a.alasan?'<div class="meta">'+esc(a.alasan)+'</div>':''}${r.miss!==undefined?'<div class="meta">Jawaban di kisi-kisi tidak cocok dengan pilihan: '+esc(r.miss)+'</div>':''}<div class="meta">Mohon diperiksa kembali.</div></div></div></div>`}
async function aiFill(){const mine=res,st=$('aistat'),todo=[];
mine.forEach((x,i)=>{if(x.r.nf||x.r.miss!==undefined)todo.push(i)});
if(!todo.length){st.hidden=true;return}
st.hidden=false;
if(!CJA_AI.getKey()){st.innerHTML='🤖 '+todo.length+' soal tidak ada di kisi-kisi. Isi API key di <b>Pengaturan AI</b> (di bawah) agar dijawab AI.';return}
st.textContent='🤖 Menanyakan AI untuk '+todo.length+' soal…';
try{const items=todo.map(i=>{const p=mine[i].p,f=fuzzy(p,.35);return{id:i,stem:p.stem,opts:p.opts,ref:f.map(([j])=>({soal:B[j][0],opsi:B[j][1],jawaban_kisi:B[j][2].map(a=>a[0])}))}});
const ans=await CJA_AI.ask(items,(d,t)=>{st.textContent='🤖 AI bekerja… '+d+'/'+t});
ans.forEach(a=>{if(mine[a.id])mine[a.id].r.ai=a});
st.textContent='🤖 AI menjawab '+ans.length+' dari '+todo.length+' soal yang tidak ada di kisi-kisi. Jawaban AI bertanda 🤖.';
if(mine===res)paint(0)}catch(e){st.textContent='⚠️ '+e.message}}
$('aikey').value=CJA_AI.getKey();$('aimodel').value=CJA_AI.getModel();
$('aisave').onclick=()=>{CJA_AI.setKey($('aikey').value);CJA_AI.setModel($('aimodel').value);$('aimsg').textContent='✅ Tersimpan di perangkat ini.'};
$('aitest').onclick=async()=>{CJA_AI.setKey($('aikey').value);CJA_AI.setModel($('aimodel').value);$('aimsg').textContent='⏳ Mengetes…';
try{const r=await CJA_AI.ask([{id:0,stem:'Ibu kota Indonesia adalah ….',opts:['Bandung','Jakarta','Surabaya'],ref:[]}]);$('aimsg').textContent=r.length&&CJA_AI.pick(r[0].jawaban,['Bandung','Jakarta','Surabaya'])[0]===1?'✅ AI tersambung dan bekerja.':'⚠️ Tersambung, tetapi jawaban tes tidak sesuai.'}catch(e){$('aimsg').textContent='⚠️ '+e.message}};

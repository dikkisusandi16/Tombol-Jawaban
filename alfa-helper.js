/* CARI JAWABAN ALFA - pembantu di halaman latihan.
   Menampilkan jawaban kisi-kisi (hanya bila soal 100% sama persis) di bawah tiap soal; soal lain dijawab AI Gemini. TIDAK mengeklik / mengisi jawaban,
   kamu tetap memilih sendiri. Dimuat lewat bookmark (lihat petunjuk). Butuh bank.js di folder yang sama. */
(function(){
var cs=document.currentScript,BASE=cs&&cs.src?cs.src.replace(/[^\/]*$/,''):'';
function boot(){
var B=window.BANK.B,S=window.BANK.S;
var N=function(s){return String(s).toLowerCase().replace(/_/g,'').replace(/\u2026/g,' ').replace(/[^a-z0-9\u00c0-\uffff]+/g,' ').trim()};
var canon=function(s){var n=N(s);return['benar','true','ya','betul'].indexOf(n)>=0?'T':['salah','false','tidak'].indexOf(n)>=0?'F':null};
var optKey=function(o){return o.map(N).sort().join('|')};
if(!window.__cjaIdx){var exact=new Map(),inv=new Map(),toks=[];
B.forEach(function(e,i){var k=N(e[0]);(exact.get(k)||exact.set(k,[]).get(k)).push(i);var t=new Set(k.split(' ').filter(function(w){return w.length>2}));toks.push(t);t.forEach(function(w){(inv.get(w)||inv.set(w,[]).get(w)).push(i)})});
window.__cjaIdx={exact:exact,inv:inv,toks:toks}}
var X=window.__cjaIdx;
/* Soal mirip hanya dipakai sebagai BAHAN PERTIMBANGAN untuk AI, tidak pernah ditampilkan sebagai jawaban kisi-kisi. */
function fuzzy(p,thr){thr=thr==null?.35:thr;var q=new Set(N(p.stem).split(' ').filter(function(w){return w.length>2}));if(!q.size)return[];var sc=new Map();
q.forEach(function(w){var l=X.inv.get(w);if(!l)return;var idf=Math.log(1+B.length/l.length);l.forEach(function(i){sc.set(i,(sc.get(i)||0)+idf)})});
var r=Array.from(sc.entries()).sort(function(a,b){return b[1]-a[1]}).slice(0,150).map(function(x){var i=x[0],t=X.toks[i],c=0;q.forEach(function(w){if(t.has(w))c++});var d=2*c/(q.size+t.size);
if(p.opts.length&&B[i][1].length){var a=new Set(B[i][1].map(N));d=d*.8+.2*p.opts.filter(function(o){return a.has(N(o))}).length/Math.max(p.opts.length,B[i][1].length)}return[i,d]});
return r.sort(function(a,b){return b[1]-a[1]}).filter(function(x){return x[1]>=thr}).slice(0,3)}
/* Kisi-kisi hanya dipakai bila teks soal SAMA PERSIS (100%). Selain itu: {nf:1}. */
function solve(p){var cands=X.exact.get(N(p.stem));
if(!cands)return{nf:1};
var ok=optKey(p.opts),same=cands.filter(function(i){return optKey(B[i][1])===ok});
if(same.length)cands=same;
if(!p.opts.length){var g={};cands.forEach(function(i){B[i][2].forEach(function(a){var c=canon(a[0])||N(a[0]);g[c]=g[c]||{t:canon(a[0])==='T'?'Benar':canon(a[0])==='F'?'Salah':a[0],n:0};g[c].n+=a[1].length})});
var l=Object.values(g).sort(function(a,b){return b.n-a.n});if(!l.length)return{nf:1};return{txt:l[0].t,conf:l.length>1,alt:l.slice(1).map(function(x){return x.t})}}
function match(o,t){var a=N(o),b=N(t);if(a===b)return 1;var c1=canon(o);if(c1&&c1===canon(t))return 1;return 0}
var sc=p.opts.map(function(o){var s=0,pre=0,no=N(o);cands.forEach(function(i){var w=optKey(B[i][1])===ok?3:1;B[i][2].forEach(function(a){if(match(o,a[0]))s+=w*a[1].length;else{var nt=N(a[0]);if(nt.length>=4&&no.indexOf(nt)===0)pre+=w*a[1].length*.5}})});return s||pre*.01});
var mx=Math.max.apply(null,sc);if(!(mx>0))return{miss:cands.map(function(i){return B[i][2].map(function(a){return a[0]}).join(' / ')}).join(' | ')};
var top=[],alt=[];sc.forEach(function(s,i){if(s===mx)top.push(i);else if(s>0)alt.push(i)});return{top:top,alt:alt,conf:top.length>1||alt.length>0}}
window.__cja={solve:solve};
var L='ABCDEFGH';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- tampilan ---------- */
if(!document.getElementById('cja-css')){var st0=document.createElement('style');st0.id='cja-css';
st0.textContent='@keyframes cjaspin{to{transform:rotate(360deg)}}.cja-spin{display:inline-block;width:14px;height:14px;border:3px solid #94a3b8;border-top-color:#2563eb;border-radius:50%;animation:cjaspin .8s linear infinite;vertical-align:-2px;margin-right:8px}.cja-box button{font:700 13px system-ui,sans-serif}';
document.head.appendChild(st0)}
var TONE={ok:{bg:'#ecfdf5',bd:'#059669',tx:'#064e3b',ob:'#bbf7d0',oc:'#15803d'},warn:{bg:'#fffbeb',bd:'#d97706',tx:'#78350f',ob:'#fde68a',oc:'#b45309'},
ai:{bg:'#eff6ff',bd:'#2563eb',tx:'#1e3a8a',ob:'#bfdbfe',oc:'#1d4ed8'},load:{bg:'#f1f5f9',bd:'#64748b',tx:'#334155'},err:{bg:'#fef2f2',bd:'#dc2626',tx:'#7f1d1d'}};
function optText(el){var lab=el.querySelector('.flex-fill')||el.querySelector('label')||el;var c=lab.cloneNode(true);var n=c.querySelector('.answernumber');if(n)n.remove();return c.textContent.replace(/^\s*[a-hA-H][\.\)]\s*/,'').replace(/\s+/g,' ').trim()}
function getEls(q){var a=q.querySelector('.answer'),els=[];
if(a)els=Array.prototype.filter.call(a.children,function(c){return c.querySelector&&c.querySelector('input')});
if(!els.length)els=Array.prototype.map.call(q.querySelectorAll('input[type=radio],input[type=checkbox]'),function(i){return i.closest('div')||i.parentNode});
return els}
function cleanup(q){q.querySelectorAll('.cja-box,.cja-badge').forEach(function(x){x.remove()});
q.querySelectorAll('[data-cja-style]').forEach(function(x){x.style.cssText=x.getAttribute('data-cja-style');x.removeAttribute('data-cja-style')})}
function keep(el){if(!el.hasAttribute('data-cja-style'))el.setAttribute('data-cja-style',el.style.cssText||'')}
function resetOpts(x){x.els.forEach(function(el){if(el.hasAttribute('data-cja-style')){el.style.cssText=el.getAttribute('data-cja-style');el.removeAttribute('data-cja-style')}var b=el.querySelector('.cja-badge');if(b)b.remove()})}
function mark(el,tn,letter){var t=TONE[tn];keep(el);
el.style.cssText=(el.style.cssText||'')+';background:'+t.ob+' !important;color:#111827 !important;outline:3px solid '+t.oc+';border-radius:10px;font-weight:700 !important;opacity:1 !important';
var b=document.createElement('span');b.className='cja-badge';b.textContent=letter;
b.style.cssText='display:inline-block;min-width:30px;text-align:center;margin-right:8px;padding:2px 8px;border-radius:8px;color:#fff;background:'+t.oc+';font:800 18px system-ui,sans-serif';
el.insertBefore(b,el.firstChild)}
function dim(el){keep(el);el.style.cssText=(el.style.cssText||'')+';opacity:.4'}
function chip(txt,tn){var c=(TONE[tn].oc||TONE[tn].bd);return '<span style="display:inline-block;padding:3px 10px;border-radius:99px;background:'+c+';color:#fff;font:800 11px system-ui,sans-serif;letter-spacing:.04em;margin:0 6px 8px 0">'+txt+'</span>'}
function show(x,tn,head,body){var t=TONE[tn],box=x.box;
if(!box){box=x.box=document.createElement('div');box.className='cja-box';var an=x.q.querySelector('.answer'),qt=x.q.querySelector('.qtext'),ref=an||qt;ref.parentNode.insertBefore(box,ref.nextSibling)}
box.style.cssText='margin:12px 0;padding:12px 14px;border-radius:14px;border-left:6px solid '+t.bd+';background:'+t.bg+';color:'+t.tx+';font:600 15px/1.45 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.1)';
box.innerHTML='<div>'+head+'</div>'+body}
var big='font-size:22px;font-weight:800;line-height:1.25;margin:2px 0 4px';
var small='font-size:12px;font-weight:600;margin-top:6px;opacity:.85';

/* ---------- jawaban dari kisi-kisi ---------- */
function showBank(x,r){var tie=r.top&&r.top.length>1,tn=r.conf?'warn':'ok',head=chip('🎯 KISI-KISI · 100% SAMA PERSIS',tn)+(r.conf?chip('⚠️ SUMBER BERBEDA','warn'):''),body;
if(r.txt!==undefined){body='<div style="'+big+'">✅ '+esc(r.txt)+'</div>'+(r.conf?'<div style="'+small+'">Versi lain di kisi-kisi: '+esc(r.alt.join(', '))+'</div>':'')}
else{x.els.forEach(function(el,k){if(r.top.indexOf(k)<0&&r.alt.indexOf(k)<0)dim(el)});
r.top.forEach(function(j){mark(x.els[j],tie?'warn':'ok',L[j])});r.alt.forEach(function(j){mark(x.els[j],'warn',L[j])});
body='<div style="'+big+'">✅ '+r.top.map(function(j){return L[j]}).join(' / ')+'</div><div>'+r.top.map(function(j){return esc(x.opts[j])}).join('<br>')+'</div>'+
(r.alt.length?'<div style="'+small+'">Versi lain di kisi-kisi: '+r.alt.map(function(j){return L[j]+'. '+esc(x.opts[j])}).join('; ')+'</div>':'')}
show(x,tn,head,body)}

/* ---------- jawaban dari AI ---------- */
function showLoading(x){show(x,'load',chip('🤖 AI','load'),'<div><span class="cja-spin"></span>Tidak ada di kisi-kisi. AI sedang menjawab…</div>')}
function showSkip(x){show(x,'load',chip('🤷 TIDAK ADA DI KISI-KISI','load'),'<div>Belum ada jawaban. Isi API key AI lalu tekan 🔎 lagi.</div>')}
function showErr(x,m){show(x,'err',chip('⚠️ AI GAGAL','err'),'<div>'+esc(m)+'</div><button type="button" style="margin-top:8px;border:0;border-radius:10px;padding:8px 14px;background:#dc2626;color:#fff">🔄 Coba lagi</button>');
var b=x.box.querySelector('button');if(b)b.onclick=function(){runAI([x],0)}}
function showAI(x,a){x.ok=1;resetOpts(x);
var ix=window.CJA_AI.pick(a.jawaban,x.opts),low=a.yakin<50,tn=low?'warn':'ai';
ix.forEach(function(j){mark(x.els[j],tn,L[j]+' 🤖')});
var ans=ix.length?'<div style="'+big+'">🤖 '+ix.map(function(j){return L[j]}).join(' / ')+'</div><div>'+ix.map(function(j){return esc(x.opts[j])}).join('<br>')+'</div>':'<div style="'+big+'">🤖 '+esc(a.jawaban)+'</div>';
var bar='<div style="height:6px;background:rgba(0,0,0,.12);border-radius:99px;margin-top:8px;overflow:hidden"><div style="height:100%;width:'+a.yakin+'%;background:'+TONE[tn].bd+'"></div></div>';
show(x,tn,chip('🤖 JAWABAN AI · BUKAN DARI KISI-KISI',tn)+chip('YAKIN '+a.yakin+'%',tn),ans+bar+(a.alasan?'<div style="font-size:13px;margin-top:8px">'+esc(a.alasan)+'</div>':'')+'<div style="'+small+'">'+(low?'Kurang yakin, ':'')+'Mohon diperiksa kembali.</div>')}

/* ---------- status melayang ---------- */
var stEl,stT;
function status(t,tone,tetap){if(!stEl){stEl=document.createElement('div');stEl.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:99px;font:700 14px system-ui,sans-serif;max-width:92%;box-shadow:0 6px 20px rgba(0,0,0,.35)';
stEl.innerHTML='<span></span><b style="cursor:pointer;opacity:.7;padding:0 4px">✕</b>';stEl.lastChild.onclick=function(){stEl.remove();stEl=null};document.body.appendChild(stEl)}
var c={ok:['#065f46','#fff'],err:['#991b1b','#fff'],warn:['#92400e','#fff'],load:['#1e293b','#fff']}[tone||'load'];
stEl.style.background=c[0];stEl.style.color=c[1];stEl.firstChild.textContent=t;clearTimeout(stT);
if(!tetap)stT=setTimeout(function(){if(stEl){stEl.remove();stEl=null}},9000)}

/* ---------- cache jawaban AI (hemat kuota) ---------- */
function ckey(x){return window.CJA_AI.getModel()+'|'+N(x.stem)+'#'+optKey(x.opts)}
function cGet(){try{return JSON.parse(localStorage.getItem('cja_aic')||'{}')}catch(e){return{}}}
function cPut(k,a){var c=cGet(),ks=Object.keys(c);if(ks.length>300)delete c[ks[0]];c[k]=a;try{localStorage.setItem('cja_aic',JSON.stringify(c))}catch(e){}}
function loadAI(){return window.CJA_AI?Promise.resolve():muatSkrip(BASE+'ai.js?v='+Date.now())}
var ringkas=function(){};
function runAI(list,tried){
if(!list.length)return Promise.resolve();
return loadAI().then(function(){var A=window.CJA_AI,k=A.getKey();return k?k:A.dialogKey()}).then(function(k){
if(!k){list.forEach(function(x){if(!x.ok)showSkip(x)});status('🤖 AI dilewati: API key belum diisi','warn');return}
var A=window.CJA_AI,c=cGet(),todo=[];
list.forEach(function(x){var h=c[ckey(x)];if(h)showAI(x,h);else{todo.push(x);showLoading(x)}});
if(!todo.length){ringkas();return}
status('🤖 Menanyakan AI untuk '+todo.length+' soal…','load',1);
var items=todo.map(function(x,i){x.aid=i;return{id:i,stem:x.stem,opts:x.opts,multi:x.multi,ref:fuzzy({stem:x.stem,opts:x.opts},.35).map(function(y){var e=B[y[0]];return{soal:e[0],opsi:e[1],jawaban_kisi:e[2].map(function(a){return a[0]})}})}});
return A.ask(items,function(d,t){status('🤖 AI bekerja… '+d+'/'+t,'load',1)},function(baru){baru.forEach(function(a){var x=todo[a.id];if(x){cPut(ckey(x),a);showAI(x,a)}})}).then(function(){
todo.forEach(function(x){if(!x.ok)showErr(x,'AI tidak memberi jawaban untuk soal ini.')});ringkas()})
}).catch(function(e){var m=(e&&e.message)||'AI gagal';
if(!tried&&/ditolak/.test(m)&&window.CJA_AI){window.CJA_AI.setKey('');status('🤖 '+m,'err',1);
return window.CJA_AI.dialogKey().then(function(k){if(k)return runAI(list,1);list.forEach(function(x){if(!x.ok)showErr(x,m)})})}
list.forEach(function(x){if(!x.ok)showErr(x,m)});status('🤖 '+m,'err')})}

/* ---------- jalankan ---------- */
var qs=document.querySelectorAll('.que'),pending=[],nBank=0,nTotal=0;
if(!qs.length){status('Tidak ada soal yang terbaca di halaman ini','warn');return}
status('🔎 Mencari jawaban…','load',1);
qs.forEach(function(q){cleanup(q);
var qt=q.querySelector('.qtext');if(!qt)return;nTotal++;
var stem=qt.textContent.replace(/Pilih salah satu:?|Select one:?|Pilih satu atau lebih:?|Select one or more:?|Choose one:?/gi,' ').replace(/\s+/g,' ').trim();
var els=[],opts=[];getEls(q).forEach(function(el){var t=optText(el);if(t){els.push(el);opts.push(t)}});
var x={q:q,els:els,opts:opts,stem:stem,multi:!!q.querySelector('input[type=checkbox]')};
var r=solve({stem:stem,opts:opts});
if(r.nf||r.miss!==undefined){x.miss=r.miss;pending.push(x);return}
showBank(x,r);nBank++});
ringkas=function(){var ai=pending.filter(function(x){return x.ok}).length,gagal=pending.length-ai;
status('✅ '+nBank+' dari kisi-kisi (100%)'+(pending.length?' · 🤖 '+ai+' dari AI'+(gagal?' · ⚠️ '+gagal+' belum terjawab':''):'')+' · total '+nTotal+' soal',gagal?'warn':'ok')};
if(pending.length){status('✅ '+nBank+' dari kisi-kisi · 🤖 '+pending.length+' soal ke AI…','load',1);runAI(pending,0)}else ringkas()}

var KDF=200000;
function b64(s){var bin=atob(s),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a}
function normK(c){return String(c).toUpperCase().replace(/[^A-Z0-9]/g,'')}
function simpan(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function ambil(k){try{return localStorage.getItem(k)}catch(e){return null}}
function pesan(t){var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:2147483647;background:#111;color:#fff;padding:10px 16px;border-radius:99px;font:600 14px system-ui,sans-serif;max-width:90%;text-align:center';document.body.appendChild(d);setTimeout(function(){d.remove()},4500)}
async function bukaData(kode){
  if(!window.crypto||!crypto.subtle)throw new Error('NOCRYPTO');
  if(typeof DecompressionStream==='undefined')throw new Error('NOGZIP');
  var raw=b64(window.BANKENC),salt=raw.slice(0,16),iv=raw.slice(16,28),ct=raw.slice(28);
  var km=await crypto.subtle.importKey('raw',new TextEncoder().encode('cja|'+normK(kode)),'PBKDF2',false,['deriveKey']);
  var key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:KDF,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  var plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:iv},key,ct));
  var buf=await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return JSON.parse(new TextDecoder().decode(buf));
}
async function cekStatus(){
  try{
    var r=await fetch(BASE+'status.json?v='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw new Error('http');
    var s=await r.json();
    simpan('cja_ok',String(Date.now()));simpan('cja_tol',String(s.toleransi_jam||72));
    return {aktif:s.aktif!==false,pesan:s.pesan||''};
  }catch(e){
    var t=+ambil('cja_ok')||0,tol=(+ambil('cja_tol')||72)*3600000;
    if(t&&Date.now()-t<tol)return {aktif:true,pesan:''};
    return {aktif:false,pesan:'Status aplikasi belum dapat diverifikasi. Periksa koneksi internet.'};
  }
}
function muatSkrip(src){return new Promise(function(ok,gagal){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){gagal(new Error('muat'))};document.head.appendChild(s)})}
function mintaKode(info){
  return new Promise(function(selesai){
    var o=document.createElement('div');
    o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:14px system-ui,sans-serif';
    o.innerHTML='<div style="background:#fff;color:#111827;border-radius:18px;padding:18px;max-width:380px;width:100%"><div style="font-size:18px;font-weight:800;margin-bottom:6px">\ud83d\udd11 Masukkan kode akses</div><div style="color:#4b5563;margin-bottom:10px;line-height:1.45">Kode akses diperlukan untuk membuka bank soal. Kode hanya perlu dimasukkan satu kali.</div><input id="cja-k" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX" style="width:100%;box-sizing:border-box;padding:11px;border:1px solid #d1d5db;border-radius:10px;font-size:16px"><div id="cja-m" style="color:#b91c1c;margin:8px 0;min-height:18px"></div><div style="display:flex;gap:8px"><button id="cja-b" style="flex:1;border:0;border-radius:10px;padding:12px;background:#4f46e5;color:#fff;font-weight:800;font-size:15px">Buka</button><button id="cja-x" style="flex:1;border:0;border-radius:10px;padding:12px;background:#6b7280;color:#fff;font-weight:800;font-size:15px">Batal</button></div></div>';
    document.body.appendChild(o);
    var inp=o.querySelector('#cja-k'),m=o.querySelector('#cja-m');m.textContent=info||'';
    function tutup(v){o.remove();selesai(v)}
    o.querySelector('#cja-b').onclick=function(){var v=inp.value.trim();if(normK(v).length<4){m.textContent='Masukkan kode akses terlebih dahulu.';return}tutup(v)};
    o.querySelector('#cja-x').onclick=function(){tutup(null)};
    inp.focus();
  });
}
async function siapkan(){
  var st=await cekStatus();
  if(!st.aktif){pesan('\ud83d\udd12 '+(st.pesan||'Aplikasi sedang dikunci oleh pengelola.'));return false}
  if(window.BANK)return true;
  try{if(!window.BANKENC)await muatSkrip(BASE+'bank.enc.js')}catch(e){pesan('Data bank soal gagal dimuat. Periksa alamat hosting.');return false}
  var d=null,kode=ambil('cja_kode'),info='';
  if(kode){try{d=await bukaData(kode)}catch(e){if(e&&(e.message==='NOCRYPTO'||e.message==='NOGZIP')){pesan('Peramban tidak mendukung pembukaan data terenkripsi.');return false}simpan('cja_kode',null);info='Kode akses sudah tidak berlaku. Masukkan kode yang terbaru.'}}
  while(!d){
    kode=await mintaKode(info);if(kode===null)return false;
    try{d=await bukaData(kode);simpan('cja_kode',kode)}catch(e){info=(e&&(e.message==='NOCRYPTO'||e.message==='NOGZIP'))?'Peramban tidak mendukung pembukaan data terenkripsi.':'Kode akses salah. Silakan coba lagi.'}
  }
  window.BANK=d;return true;
}
siapkan().then(function(ok){if(ok)boot()});
})();

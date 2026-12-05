/* CARI JAWABAN ALFA - pembantu di halaman latihan.
   Menampilkan jawaban dari bank soal di bawah tiap soal. TIDAK mengeklik / mengisi jawaban,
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
function fuzzy(p,thr){thr=thr==null?.7:thr;var q=new Set(N(p.stem).split(' ').filter(function(w){return w.length>2}));if(!q.size)return[];var sc=new Map();
q.forEach(function(w){var l=X.inv.get(w);if(!l)return;var idf=Math.log(1+B.length/l.length);l.forEach(function(i){sc.set(i,(sc.get(i)||0)+idf)})});
var r=Array.from(sc.entries()).sort(function(a,b){return b[1]-a[1]}).slice(0,150).map(function(x){var i=x[0],t=X.toks[i],c=0;q.forEach(function(w){if(t.has(w))c++});var d=2*c/(q.size+t.size);
if(p.opts.length&&B[i][1].length){var a=new Set(B[i][1].map(N));d=d*.8+.2*p.opts.filter(function(o){return a.has(N(o))}).length/Math.max(p.opts.length,B[i][1].length)}return[i,d]});
return r.sort(function(a,b){return b[1]-a[1]}).filter(function(x){return x[1]>=thr}).slice(0,3)}
function solve(p){var cands,kind,pct=100,ex=X.exact.get(N(p.stem));
if(ex){cands=ex;kind='exact'}else{var f=fuzzy(p);if(!f.length)return{nf:1};cands=f.map(function(x){return x[0]});kind='fuzzy';pct=Math.round(f[0][1]*100)}
var ok=optKey(p.opts);
if(!p.opts.length){var g={};cands.forEach(function(i){B[i][2].forEach(function(a){var c=canon(a[0])||N(a[0]);g[c]=g[c]||{t:canon(a[0])==='T'?'Benar':canon(a[0])==='F'?'Salah':a[0],n:0};g[c].n+=a[1].length})});
var l=Object.values(g).sort(function(a,b){return b.n-a.n});return{kind:kind,pct:pct,txt:l[0].t,conf:l.length>1}}
function match(o,t){var a=N(o),b=N(t);if(a===b)return 1;var c1=canon(o);if(c1&&c1===canon(t))return 1;return 0}
var sc=p.opts.map(function(o){var s=0,pre=0,no=N(o);cands.forEach(function(i){var w=optKey(B[i][1])===ok?3:1;B[i][2].forEach(function(a){if(match(o,a[0]))s+=w*a[1].length;else{var nt=N(a[0]);if(nt.length>=4&&no.indexOf(nt)===0)pre+=w*a[1].length*.5}})});return s||pre*.01});
var mx=Math.max.apply(null,sc);if(mx<=0)return{kind:kind,pct:pct,miss:1};
var top=[],alt=[];sc.forEach(function(s,i){if(s===mx)top.push(i);else if(s>0)alt.push(i)});return{kind:kind,pct:pct,top:top,alt:alt,conf:top.length>1||alt.length>0}}
window.__cja={solve:solve};
var L='ABCDEFGH';
function optText(el){var lab=el.querySelector('.flex-fill')||el.querySelector('label')||el;var c=lab.cloneNode(true);var n=c.querySelector('.answernumber');if(n)n.remove();return c.textContent.replace(/^\s*[a-hA-H][\.\)]\s*/,'').replace(/\s+/g,' ').trim()}
function getEls(q){var a=q.querySelector('.answer'),els=[];
if(a)els=Array.prototype.filter.call(a.children,function(c){return c.querySelector&&c.querySelector('input')});
if(!els.length)els=Array.prototype.map.call(q.querySelectorAll('input[type=radio],input[type=checkbox]'),function(i){return i.closest('div')||i.parentNode});
return els}
function cleanup(q){q.querySelectorAll('.cja-box,.cja-badge').forEach(function(x){x.remove()});
q.querySelectorAll('[data-cja-style]').forEach(function(x){x.style.cssText=x.getAttribute('data-cja-style');x.removeAttribute('data-cja-style')})}
function keep(el){if(!el.hasAttribute('data-cja-style'))el.setAttribute('data-cja-style',el.style.cssText||'')}
function mark(el,ok,letter){keep(el);
el.style.cssText=(el.style.cssText||'')+';background:'+(ok?'#86efac':'#fde68a')+' !important;outline:3px solid '+(ok?'#15803d':'#b45309')+';border-radius:10px;font-weight:700 !important;opacity:1 !important';
var b=document.createElement('span');b.className='cja-badge';b.textContent=letter;
b.style.cssText='display:inline-block;min-width:30px;text-align:center;margin-right:8px;padding:2px 8px;border-radius:8px;color:#fff;background:'+(ok?'#15803d':'#b45309')+';font:800 18px system-ui,sans-serif';
el.insertBefore(b,el.firstChild)}
function dim(el){keep(el);el.style.cssText=(el.style.cssText||'')+';opacity:.4'}
function aiBox(q,els,opts,a){
var ix=window.CJA_AI.pick(a.jawaban,opts),h,tag='🤖 dari AI, BUKAN dari kisi-kisi';
ix.forEach(function(j){keep(els[j]);els[j].style.cssText=(els[j].style.cssText||'')+';background:#bfdbfe !important;outline:3px solid #1d4ed8;border-radius:10px;font-weight:700 !important;opacity:1 !important';
var b=document.createElement('span');b.className='cja-badge';b.textContent=L[j]+' 🤖';b.style.cssText='display:inline-block;min-width:30px;text-align:center;margin-right:8px;padding:2px 8px;border-radius:8px;color:#fff;background:#1d4ed8;font:800 18px system-ui,sans-serif';els[j].insertBefore(b,els[j].firstChild)});
var ans=ix.length?ix.map(function(j){return L[j]}).join(' / ')+'<br>'+ix.map(function(j){return opts[j]}).join('<br>'):a.jawaban;
h='<div style="font-size:22px;font-weight:800;line-height:1.2">🤖 '+ans+'</div><div style="font-size:12px;font-weight:600;margin-top:6px;opacity:.85">'+tag+' · yakin '+a.yakin+'% · mohon diperiksa kembali</div>'+(a.alasan?'<div style="font-size:13px;margin-top:4px">'+a.alasan.replace(/[<>&]/g,'')+'</div>':'');
var box=document.createElement('div');box.className='cja-box';
box.style.cssText='margin:12px 0;padding:12px 14px;border-radius:12px;font:600 16px/1.4 system-ui,sans-serif;background:#dbeafe;color:#1e3a8a;border:2px solid #1d4ed8';
box.innerHTML=h;var an=q.querySelector('.answer'),qt=q.querySelector('.qtext');(an||qt).parentNode.insertBefore(box,(an||qt).nextSibling)}
function loadAI(){return window.CJA_AI?Promise.resolve():muatSkrip(BASE+'ai.js?v='+Date.now())}
function aiRun(list){
if(!list.length)return;
loadAI().then(function(){var k=window.CJA_AI.getKey();return k?k:window.CJA_AI.dialogKey()}).then(function(k){
if(!k){pesan('🤖 AI dilewati: API key belum diisi');return}
pesan('🤖 Menanyakan AI untuk '+list.length+' soal…');
var items=list.map(function(x,i){var f=fuzzy(x.p,.35);return{id:i,stem:x.p.stem,opts:x.p.opts,ref:f.map(function(y){var e=B[y[0]];return{soal:e[0],opsi:e[1],jawaban_kisi:e[2].map(function(a){return a[0]})}})}});
return window.CJA_AI.ask(items).then(function(ans){ans.forEach(function(a){var x=list[a.id];if(x){cleanup(x.q);aiBox(x.q,x.els,x.p.opts,a)}});pesan('🤖 AI menjawab '+ans.length+' dari '+list.length+' soal yang tidak ada di kisi-kisi')})
}).catch(function(e){pesan('🤖 '+(e&&e.message?e.message:'AI gagal'))})}
var qs=document.querySelectorAll('.que'),done=0,skip=0,pending=[];
qs.forEach(function(q){cleanup(q);
var qt=q.querySelector('.qtext');if(!qt)return;
var stem=qt.textContent.replace(/Pilih salah satu:?|Select one:?|Pilih satu atau lebih:?|Select one or more:?/gi,' ').replace(/\s+/g,' ').trim();
var els=[],opts=[];getEls(q).forEach(function(el){var t=optText(el);if(t){els.push(el);opts.push(t)}});
var r=solve({stem:stem,opts:opts});
if(r.nf||r.miss||r.kind!=='exact'){skip++;pending.push({q:q,els:els,p:{stem:stem,opts:opts}});return}
var conf=r.conf,tie=r.top&&r.top.length>1,h;
var tag=r.kind==='exact'?'\ud83c\udfaf sama persis':'\ud83e\uddd0 mirip '+r.pct+'%';
if(r.txt!==undefined)h='<div style="font-size:24px;font-weight:800;line-height:1.2">\u2705 '+r.txt+'</div><div style="font-size:12px;font-weight:600;margin-top:6px;opacity:.85">'+tag+(conf?' \u00b7 \u26a0\ufe0f konflik':'')+'</div>';
else{els.forEach(function(el,k){if(r.top.indexOf(k)<0&&r.alt.indexOf(k)<0)dim(el)});
r.top.forEach(function(j){mark(els[j],!tie,L[j])});r.alt.forEach(function(j){mark(els[j],false,L[j])});
h='<div style="font-size:24px;font-weight:800;line-height:1.2">\u2705 JAWABAN: '+r.top.map(function(j){return L[j]}).join(' / ')+'</div><div style="margin-top:4px">'+r.top.map(function(j){return opts[j]}).join('<br>')+'</div><div style="font-size:12px;font-weight:600;margin-top:6px;opacity:.85">'+tag+(conf?' \u00b7 \u26a0\ufe0f konflik':'')+'</div>'+(r.alt.length?'<div style="font-size:13px;font-weight:600;margin-top:6px">Versi lain di bank soal: '+r.alt.map(function(j){return L[j]+'. '+opts[j]}).join('; ')+'</div>':'')}
var box=document.createElement('div');box.className='cja-box';
box.style.cssText='margin:12px 0;padding:12px 14px;border-radius:12px;font:600 16px/1.4 system-ui,sans-serif;'+(conf||r.kind!=='exact'?'background:#fef3c7;color:#92400e;border:2px solid #d97706':'background:#dcfce7;color:#14532d;border:2px solid #15803d');
box.innerHTML=h;var an=q.querySelector('.answer');(an||qt).parentNode.insertBefore(box,(an||qt).nextSibling);done++});
var t=document.createElement('div');t.textContent=qs.length?('\u2705 '+done+' soal ditampilkan jawabannya \u00b7 '+skip+' dilewati (tidak ada di kisi-kisi, diserahkan ke AI bila API key diisi)'):'Tidak ada soal yang terbaca di halaman ini';
t.style.cssText='position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:2147483647;background:#111;color:#fff;padding:10px 16px;border-radius:99px;font:600 14px system-ui,sans-serif;max-width:90%;text-align:center';
document.body.appendChild(t);setTimeout(function(){t.remove()},3000);aiRun(pending)}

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

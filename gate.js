/* Gerbang akses: memeriksa status kunci jarak jauh (status.json), meminta kode akses,
   membuka bank soal terenkripsi (bank.enc.js), lalu memuat aplikasi (app.js). */
(function(){
'use strict';
var KDF=200000;
function b64(s){var bin=atob(s),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a}
function norm(c){return String(c).toUpperCase().replace(/[^A-Z0-9]/g,'')}
async function bukaData(kode){
  if(!window.crypto||!crypto.subtle)throw new Error('NOCRYPTO');
  if(typeof DecompressionStream==='undefined')throw new Error('NOGZIP');
  var raw=b64(window.BANKENC),salt=raw.slice(0,16),iv=raw.slice(16,28),ct=raw.slice(28);
  var km=await crypto.subtle.importKey('raw',new TextEncoder().encode('cja|'+norm(kode)),'PBKDF2',false,['deriveKey']);
  var key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:KDF,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  var plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:iv},key,ct));
  var buf=await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return JSON.parse(new TextDecoder().decode(buf));
}
function simpan(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function ambil(k){try{return localStorage.getItem(k)}catch(e){return null}}
async function cekStatus(){
  try{
    var r=await fetch('status.json?v='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw new Error('http');
    var j=await r.json();
    simpan('cja_ok',String(Date.now()));simpan('cja_tol',String(j.toleransi_jam||72));
    return {aktif:j.aktif!==false,pesan:j.pesan||''};
  }catch(e){
    var t=+ambil('cja_ok')||0,tol=(+ambil('cja_tol')||72)*3600000;
    if(t&&Date.now()-t<tol)return {aktif:true,pesan:''};
    return {aktif:false,pesan:'Status aplikasi belum dapat diverifikasi. Hubungkan perangkat ke internet, lalu buka kembali aplikasi.'};
  }
}
function layar(isi){
  var o=document.getElementById('cja-gate');
  if(!o){o=document.createElement('div');o.id='cja-gate';
    o.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:linear-gradient(135deg,#4f46e5,#06b6d4);font-family:"Plus Jakarta Sans",system-ui,sans-serif';
    document.body.appendChild(o)}
  o.innerHTML='<div style="background:#fff;color:#111827;border-radius:20px;padding:22px;max-width:420px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.35)">'+isi+'</div>';
  return o;
}
function judul(t,p){return '<div style="font-size:20px;font-weight:800;margin-bottom:6px">'+t+'</div><div style="font-size:14px;color:#4b5563;line-height:1.5;margin-bottom:12px">'+p+'</div>'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function kunci(pesan){layar(judul('🔒 Aplikasi dikunci',esc(pesan||'Aplikasi sedang dikunci oleh pengelola.')))}
function pesanGalat(e){
  if(e&&e.message==='NOCRYPTO')return 'Peramban tidak mendukung enkripsi. Buka aplikasi melalui alamat HTTPS.';
  if(e&&e.message==='NOGZIP')return 'Peramban belum mendukung dekompresi data. Perbarui Android System WebView atau Chrome.';
  return 'Kode akses salah.';
}
function mintaKode(info){
  layar(judul('🔑 Masukkan kode akses','Kode akses diperlukan untuk membuka bank soal. Kode hanya perlu dimasukkan satu kali pada perangkat ini.')
   +'<input id="cja-k" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #d1d5db;border-radius:12px;font-size:17px;letter-spacing:1px">'
   +'<button id="cja-b" style="margin-top:12px;width:100%;border:0;border-radius:12px;padding:13px;background:#4f46e5;color:#fff;font-weight:800;font-size:15px">Buka</button>'
   +'<div id="cja-m" style="margin-top:10px;font-size:13px;color:#b91c1c;min-height:18px">'+esc(info||'')+'</div>');
  var inp=document.getElementById('cja-k'),btn=document.getElementById('cja-b'),m=document.getElementById('cja-m');
  async function kirim(){
    var v=inp.value.trim();if(norm(v).length<4){m.textContent='Masukkan kode akses terlebih dahulu.';return}
    btn.disabled=true;m.style.color='#4b5563';m.textContent='Memeriksa kode…';
    try{var d=await bukaData(v);simpan('cja_kode',v);masuk(d)}
    catch(e){btn.disabled=false;m.style.color='#b91c1c';m.textContent=pesanGalat(e)}
  }
  btn.onclick=kirim;inp.onkeydown=function(e){if(e.key==='Enter')kirim()};inp.focus();
}
function masuk(d){
  window.BANK=d;var o=document.getElementById('cja-gate');if(o)o.remove();
  var s=document.createElement('script');s.src='app.js';document.body.appendChild(s);
  var terakhir=Date.now();
  document.addEventListener('visibilitychange',async function(){
    if(document.visibilityState!=='visible'||Date.now()-terakhir<60000)return;
    terakhir=Date.now();var st=await cekStatus();if(!st.aktif)location.reload();
  });
}
async function mulai(){
  layar(judul('CARI JAWABAN ALFA','Memeriksa status aplikasi…'));
  var st=await cekStatus();
  if(!st.aktif){kunci(st.pesan);return}
  if(!window.BANKENC){layar(judul('Data tidak ditemukan','Berkas bank.enc.js tidak ditemukan pada folder aplikasi.'));return}
  var k=ambil('cja_kode');
  if(k){
    try{masuk(await bukaData(k));return}
    catch(e){if(e&&(e.message==='NOCRYPTO'||e.message==='NOGZIP')){layar(judul('Tidak dapat dibuka',esc(pesanGalat(e))));return}
      simpan('cja_kode',null);mintaKode('Kode akses sudah tidak berlaku. Masukkan kode akses yang terbaru.');return}
  }
  mintaKode('');
}
mulai();
})();

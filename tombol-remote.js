/* tombol-remote.js: skrip tombol yang diambil aplikasi (APK) dari GitHub Pages setiap halaman dibuka.
   Ubah berkas ini di GitHub untuk mengubah tombol tanpa membangun ulang APK.
   🔎 = tampilkan jawaban dari bank soal, 📋 = salin soal yang belum dijawab, 🔄 = muat ulang halaman.
   Skrip ini tidak mengeklik atau mengisi jawaban apa pun. */
(function(){
  var HOME='https://dikkisusandi16.github.io/Tombol-Jawaban/';
  if(location.hostname.indexOf('github.io')>=0)return;
  function toast(t){
    var d=document.createElement('div');d.textContent=t;
    d.style.cssText='position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:2147483647;background:#111;color:#fff;padding:10px 16px;border-radius:99px;font:600 14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);max-width:90%;text-align:center';
    document.body.appendChild(d);setTimeout(function(){d.remove()},2500);
  }
  function sudahDijawab(q){
    if(q.querySelector('input[type=radio]:checked:not([value="-1"]),input[type=checkbox]:checked'))return true;
    var sl=q.querySelectorAll('select');
    for(var i=0;i<sl.length;i++){if(sl[i].value&&sl[i].value!=='0')return true}
    var tx=q.querySelectorAll('input[type=text],input[type=number],textarea');
    for(var k=0;k<tx.length;k++){if(tx[k].value&&tx[k].value.trim())return true}
    return false;
  }
  function soalTeks(){
    var qs=document.querySelectorAll('.que'),out=[],L='ABCDEFGH',lewat=0,total=0;
    qs.forEach(function(q,i){
      var qt=q.querySelector('.qtext');if(!qt)return;
      total++;
      if(sudahDijawab(q)){lewat++;return}
      var no=q.querySelector('.qno'),n=no?no.textContent.trim():String(i+1);
      var stem=qt.textContent.replace(/\s+/g,' ').trim(),opts=[];
      q.querySelectorAll('.answer > div').forEach(function(el){
        var lab=el.querySelector('.flex-fill')||el.querySelector('label')||el;
        var c=lab.cloneNode(true),an=c.querySelector('.answernumber');if(an)an.remove();
        var t=c.textContent.replace(/^\s*[a-hA-H][\.\)]\s*/,'').replace(/\s+/g,' ').trim();
        if(t)opts.push(L.charAt(opts.length)+'. '+t);
      });
      out.push('SOAL '+n+'\n'+stem+(opts.length?'\n'+opts.join('\n'):''));
    });
    return total?{n:out.length,lewat:lewat,t:out.join('\n\n')}:null;
  }
  function tampil(teks){
    var o=document.createElement('div');
    o.style.cssText='position:fixed;left:10px;right:10px;top:10px;bottom:10px;z-index:2147483647;background:#fff;color:#111;border-radius:14px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.5);display:flex;flex-direction:column;font:14px system-ui,sans-serif';
    var h=document.createElement('div');h.style.cssText='font-weight:700;margin-bottom:8px';
    h.textContent='Salin manual: tekan lama pada kotak, pilih "Pilih semua", lalu "Salin"';
    var ta=document.createElement('textarea');ta.value=teks;
    ta.style.cssText='flex:1;width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:10px;padding:10px;font-size:14px;-webkit-user-select:text;user-select:text';
    var b=document.createElement('button');b.textContent='Tutup';
    b.style.cssText='margin-top:8px;border:0;border-radius:10px;padding:12px;font-size:15px;font-weight:700;color:#fff;background:#4f46e5';
    b.onclick=function(){o.remove()};
    o.appendChild(h);o.appendChild(ta);o.appendChild(b);document.body.appendChild(o);
  }
  function salin(){
    var r=soalTeks(),teks,n;
    if(r){
      if(r.n===0){toast('Semua soal sudah dijawab, tidak ada yang disalin');return}
      teks=r.t;
      n=r.n+' soal yang belum dijawab'+(r.lewat?' (dilewati '+r.lewat+' soal yang sudah dijawab)':'');
    }else{
      var m=document.querySelector('#region-main')||document.body;teks=m.innerText||m.textContent||'';n='teks halaman';
    }
    function fb(){
      var ok=false;
      try{
        var ta=document.createElement('textarea');ta.value=teks;ta.setAttribute('readonly','');
        ta.style.cssText='position:fixed;top:0;left:0;opacity:0;-webkit-user-select:text;user-select:text';
        document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,teks.length);
        ok=document.execCommand('copy');ta.remove();
      }catch(e){ok=false}
      if(ok)toast('\u2705 Tersalin: '+n);else tampil(teks);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(teks).then(function(){toast('\u2705 Tersalin: '+n)},fb);
    }else fb();
  }
  function jawab(){
    var s=document.createElement('script');
    s.src=HOME+'alfa-helper.js?v='+Date.now();
    s.onerror=function(){alert('Gagal memuat alfa-helper.js. Periksa koneksi internet atau alamat GitHub Pages.')};
    document.head.appendChild(s);
  }
  function tombol(txt,bottom,label,fn){
    var b=document.createElement('button');b.textContent=txt;b.setAttribute('aria-label',label);
    b.style.cssText='position:fixed;right:14px;bottom:'+bottom+'px;z-index:2147483646;width:54px;height:54px;border-radius:50%;border:0;background:#4f46e5;color:#fff;font-size:26px;box-shadow:0 4px 14px rgba(0,0,0,.4)';
    b.onclick=fn;document.body.appendChild(b);
  }
  function pasang(){
    if(window.__cjaBtn||!document.body)return;window.__cjaBtn=1;
    tombol('🔄',230,'Muat ulang halaman',function(){location.reload()});
    tombol('📋',160,'Salin semua soal',salin);
    tombol('🔎',90,'Tampilkan jawaban di bawah soal',jawab);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pasang);else pasang();
})();

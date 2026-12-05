/* ai.js - Jawaban cadangan dari Gemini (Google AI Studio).
   Dipakai app.js (tab Cek Soal) dan alfa-helper.js (tombol 🔎 di halaman latihan).
   Urutan: KISI-KISI dulu. Hanya soal yang tidak ada di kisi-kisi yang ditanyakan ke AI.
   API key TIDAK ditulis di kode: diisi sekali oleh pengguna, disimpan di perangkat (localStorage). */
(function () {
  'use strict';
  var KEY_LS = 'cja_gemini_key', MODEL_LS = 'cja_gemini_model';
  var DEFAULT_MODEL = 'gemini-4-hydrogen';

  /* ====== PROMPT (System instruction) - sama persis dengan yang dipakai di AI Studio ====== */
  var SYSTEM_PROMPT = [
    'Kamu adalah asisten yang menjawab soal ujian/latihan berbahasa Indonesia (pilihan ganda, benar/salah, dan isian singkat) untuk topik pelatihan kerja seperti ritel, gudang, distribusi, K3, dan operasional.',
    '',
    'INPUT: JSON array. Setiap elemen: {"id", "tipe" ("pilih_satu", "pilih_banyak", atau "isian"), "soal", "opsi" (daftar "A. ...", boleh kosong), "referensi_kisi_kisi" (daftar soal mirip beserta "jawaban_kisi", boleh kosong)}.',
    '',
    'ATURAN (urut prioritas):',
    '1. KISI-KISI ADALAH SUMBER UTAMA. Jika referensi_kisi_kisi berisi soal yang sama atau jelas membahas hal yang sama, jawab MENGIKUTI jawaban_kisi, walau menurutmu ada jawaban lain. Isi "sumber":"kisi".',
    '2. Jika referensi kosong atau tidak relevan, jawab memakai pengetahuanmu sendiri. Isi "sumber":"ai".',
    '3. tipe "pilih_satu": jawab HANYA satu huruf opsi yang tersedia (contoh "B"). tipe "pilih_banyak": tulis semua huruf yang benar, dipisah koma (contoh "A,C"). Jangan menambah opsi baru.',
    '4. Benar/Salah tanpa opsi: jawab "Benar" atau "Salah".',
    '5. Isian singkat: jawab sesingkat mungkin (kata atau angka saja).',
    '6. Jangan mengarang. Jika tidak yakin, tetap beri jawaban paling mungkin, tetapi isi "yakin" rendah (di bawah 50).',
    '7. Perhatikan kata kunci seperti "KECUALI", "TIDAK", "BUKAN", "paling tepat".',
    '',
    'OUTPUT: hanya JSON array tanpa teks lain, tanpa markdown. Satu objek per soal, urutan dan "id" sama dengan input:',
    '[{"id": 1, "jawaban": "B", "yakin": 85, "sumber": "kisi", "alasan": "maks 1 kalimat singkat"}]'
  ].join('\n');

  var DEFAULT_KEY = ''; /* sengaja kosong: jangan tanam API key di repo publik */
  function getKey() { try { return localStorage.getItem(KEY_LS) || DEFAULT_KEY; } catch (e) { return DEFAULT_KEY; } }
  function setKey(v) { try { v ? localStorage.setItem(KEY_LS, v.trim()) : localStorage.removeItem(KEY_LS); } catch (e) {} }
  function getModel() { try { return localStorage.getItem(MODEL_LS) || DEFAULT_MODEL; } catch (e) { return DEFAULT_MODEL; } }
  function setModel(v) { try { v && v.trim() ? localStorage.setItem(MODEL_LS, v.trim()) : localStorage.removeItem(MODEL_LS); } catch (e) {} }

  var N = function (s) { return String(s).toLowerCase().replace(/_/g, '').replace(/\u2026/g, ' ').replace(/[^a-z0-9\u00c0-\uffff]+/g, ' ').trim(); };

  /* Ubah jawaban AI ("B", "A,C", atau teks) menjadi daftar indeks opsi. */
  function pick(jawaban, opts) {
    var j = String(jawaban == null ? '' : jawaban).trim(), out = [];
    if (!opts || !opts.length) return out;
    if (/^[A-Ha-h]([\s,;\/&]+[A-Ha-h])*\s*[\.\)]?$/.test(j)) {
      j.toUpperCase().replace(/[^A-H]/g, '').split('').forEach(function (ch) {
        var i = 'ABCDEFGH'.indexOf(ch); if (i < opts.length && out.indexOf(i) < 0) out.push(i);
      });
      if (out.length) return out;
    }
    var nj = N(j);
    opts.forEach(function (o, i) { var no = N(o); if (no && (no === nj || (nj.length > 3 && no.indexOf(nj) >= 0))) out.push(i); });
    return out;
  }

  function dialogKey() {
    return new Promise(function (selesai) {
      var o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:14px system-ui,sans-serif';
      o.innerHTML = '<div style="background:#fff;color:#111827;border-radius:18px;padding:18px;max-width:380px;width:100%">'
        + '<div style="font-size:18px;font-weight:800;margin-bottom:6px">🤖 API key Gemini</div>'
        + '<div style="color:#4b5563;margin-bottom:10px;line-height:1.45">Soal yang tidak ada di kisi-kisi akan dijawab AI. Tempel API key dari Google AI Studio. Disimpan hanya di perangkat ini.</div>'
        + '<input id="cja-ak" type="password" autocomplete="off" placeholder="AIza..." style="width:100%;box-sizing:border-box;padding:11px;border:1px solid #d1d5db;border-radius:10px;font-size:16px">'
        + '<div style="display:flex;gap:8px;margin-top:12px"><button id="cja-ab" style="flex:1;border:0;border-radius:10px;padding:12px;background:#4f46e5;color:#fff;font-weight:800;font-size:15px">Simpan</button>'
        + '<button id="cja-ax" style="flex:1;border:0;border-radius:10px;padding:12px;background:#6b7280;color:#fff;font-weight:800;font-size:15px">Lewati</button></div></div>';
      document.body.appendChild(o);
      var inp = o.querySelector('#cja-ak');
      o.querySelector('#cja-ab').onclick = function () { var v = inp.value.trim(); if (v.length < 20) { inp.style.borderColor = '#b91c1c'; return; } setKey(v); o.remove(); selesai(v); };
      o.querySelector('#cja-ax').onclick = function () { o.remove(); selesai(''); };
      inp.focus();
    });
  }

  function parseJson(t) {
    t = String(t || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
    var v = JSON.parse(t);
    if (!Array.isArray(v)) { var k = Object.keys(v).filter(function (x) { return Array.isArray(v[x]); })[0]; v = k ? v[k] : [v]; }
    return v;
  }

  var FALLBACK = 'gemini-3.8-flash';
  function tunggu(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  /* Coba model utama sampai 3x (jeda 2 dtk, 4 dtk) bila server sibuk (503/500/429); lalu model cadangan. */
  async function kirim(body, key) {
    var utama = getModel(), daftar = [utama, utama, utama];
    if (utama !== FALLBACK) daftar.push(FALLBACK, FALLBACK);
    var r;
    for (var i = 0; i < daftar.length; i++) {
      var m = daftar[i], b = JSON.parse(JSON.stringify(body));
      if (!/^gemini-4/.test(m)) delete b.generationConfig.thinkingConfig;
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(b)
      });
      if (r.ok || (r.status !== 503 && r.status !== 500 && r.status !== 429)) return r;
      await tunggu(i < 2 ? 2000 * (i + 1) : 1500);
    }
    return r;
  }

  /* items: [{id, stem, opts:[], ref:[{soal, opsi, jawaban_kisi}]}]  ->  [{id, jawaban, yakin, sumber, alasan}] */
  async function ask(items, onProgress, onChunk) {
    var key = getKey();
    if (!key) throw new Error('API key belum diisi.');
    var out = [], CH = 6;
    for (var s = 0; s < items.length; s += CH) {
      var chunk = items.slice(s, s + CH);
      var payload = chunk.map(function (x) {
        return {
          id: x.id, tipe: (x.opts && x.opts.length) ? (x.multi ? 'pilih_banyak' : 'pilih_satu') : 'isian', soal: x.stem,
          opsi: (x.opts || []).map(function (o, i) { return 'ABCDEFGH'.charAt(i) + '. ' + o; }),
          referensi_kisi_kisi: x.ref || []
        };
      });
      var body = {
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: 'Jawab soal berikut. Balas HANYA dengan JSON array.\n' + JSON.stringify(payload) }] }],
        generationConfig: { temperature: 0, responseMimeType: 'application/json' }
      };
      if (/^gemini-4/.test(getModel())) body.generationConfig.thinkingConfig = { thinkingLevel: 'MEDIUM' };
      var r = await kirim(body, key);
      if (!r.ok) {
        var msg = ''; try { msg = (await r.json()).error.message; } catch (e) {}
        if (r.status === 429) throw new Error('Kuota AI habis atau terlalu cepat (429). Tunggu sebentar lalu tekan Coba lagi.');
        if ((r.status === 400 && /api key/i.test(msg)) || r.status === 401 || r.status === 403) { throw new Error('API key ditolak oleh Google (' + r.status + '): ' + (msg || 'tanpa pesan').slice(0, 140)); }
        if (r.status === 404) throw new Error('Model "' + getModel() + '" tidak ditemukan. Ganti nama model di pengaturan.');
        if (r.status === 503 || r.status === 500) throw new Error('Server Gemini sedang sibuk (' + r.status + '). Sudah dicoba beberapa kali, tekan Coba lagi sebentar lagi.');
        throw new Error('AI error ' + r.status + (msg ? ': ' + msg.slice(0, 120) : ''));
      }
      var j = await r.json();
      var parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
      var txt = parts.filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('');
      var arr; try { arr = parseJson(txt); } catch (e) { throw new Error('Balasan AI tidak bisa dibaca. Coba lagi.'); }
      var baru = [];
      arr.forEach(function (a) {
        if (a && a.id != null && a.jawaban != null) baru.push({ id: a.id, jawaban: String(a.jawaban), yakin: Math.max(0, Math.min(100, +a.yakin || 0)), sumber: a.sumber === 'kisi' ? 'kisi' : 'ai', alasan: String(a.alasan || '') });
      });
      out = out.concat(baru);
      if (onChunk) onChunk(baru);
      if (onProgress) onProgress(Math.min(s + CH, items.length), items.length);
    }
    return out;
  }

  window.CJA_AI = { ask: ask, pick: pick, getKey: getKey, setKey: setKey, getModel: getModel, setModel: setModel, dialogKey: dialogKey, PROMPT: SYSTEM_PROMPT, DEFAULT_MODEL: DEFAULT_MODEL };
})();

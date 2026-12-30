/* Odemkne aplikaci: PBKDF2-SHA256 + AES-256-GCM. Heslo se neukládá, v zařízení zůstane jen klíč, který nejde vyčíst. */
(() => {
'use strict';
const $ = i => document.getElementById(i), DB = 'zamek';
const db = (rezim, f) => new Promise((ok, ne) => {
  const o = indexedDB.open(DB, 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = () => ne(o.error);
  o.onsuccess = () => { const t = o.result.transaction('k', rezim), r = f(t.objectStore('k')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { o.result.close(); ne(t.error); }; };
});
const bajty = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const klicZHesla = async (h, b) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bajty(b.sul), iterations: b.kol },
  await crypto.subtle.importKey('raw', new TextEncoder().encode(h.normalize('NFC').trim()), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
const rozsifruj = async (k, b) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bajty(b.iv) }, k, bajty(b.data))));
function spust(a) {
  $('zamek').remove(); $('zamek-styl').remove();
  const s = document.createElement('style'); s.textContent = a.css; document.head.append(s);
  document.body.insertAdjacentHTML('afterbegin', a.html);
  window.ZAMEK = { zamkni: async () => { await db('readwrite', o => o.clear()); location.reload(); } };
  const j = document.createElement('script'), u = URL.createObjectURL(new Blob([a.js], { type: 'text/javascript' }));
  j.onload = () => URL.revokeObjectURL(u); j.src = u; document.body.append(j);
}
(async () => {
  let b;
  const nacti = async () => { const r = await fetch('app.sifra'); if (!r.ok) throw 0; b = await r.json(); };
  try { await nacti(); } catch (e) { /* zkusí se znovu při odeslání */ }
  try { const k = b && await db('readonly', o => o.get('klic')); if (k) return spust(await rozsifruj(k, b)); } catch (e) { /* jiné heslo nebo nedostupné úložiště */ }
  $('zamek').hidden = false;
  $('ukaz').onchange = e => { $('heslo').type = e.target.checked ? 'text' : 'password'; };
  $('formular').onsubmit = async e => {
    e.preventDefault(); const t = $('odemkni'); t.disabled = true; $('zprava').textContent = 'Otevírám…';
    try { if (!b) await nacti(); } catch (x) { $('zprava').textContent = 'Aplikaci se nepodařilo načíst. Zkontrolujte připojení a zkuste to znovu.'; t.disabled = false; return; }
    try {
      const k = await klicZHesla($('heslo').value, b), a = await rozsifruj(k, b);
      try { await db('readwrite', o => o.put(k, 'klic')); } catch (x) { /* bez uložení se bude ptát příště */ }
      spust(a);
    } catch (x) { $('zprava').textContent = 'Heslo nesouhlasí. Zkontrolujte velká a malá písmena.'; t.disabled = false; $('heslo').focus(); }
  };
})();
})();

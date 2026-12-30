// Provoz bez internetu: nejdřív síť (aby se projevily opravy), bez signálu uložená kopie.
const V = 'cyklus-41d6b9d74433d70b7832a032', F = ['./', 'index.html', 'zamek.js', 'app.sifra', 'manifest.webmanifest', 'ikona-180.png', 'ikona-192.png', 'ikona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('cyklus-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const s = new AbortController(), t = setTimeout(() => s.abort(), 3000);
  e.respondWith(fetch(e.request.url, { signal: s.signal, cache: 'no-cache' }).then(async r => {
    clearTimeout(t); if (!r.ok) throw 0;
    const k = r.clone(); e.waitUntil(caches.open(V).then(c => c.put(e.request.url, k))); return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});

// 電波の届かない所でも画面を開けるようにする。まず通信し、だめなら保存済みの画面を使う
const C = 'hakusyo-v2', F = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hakusyo-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // GASとの通信には関わらない
  e.respondWith((async () => {
    const cache = await caches.open(C);
    try {
      const r = await fetch(e.request, {signal: AbortSignal.timeout(5000)});
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    } catch (x) { return (await cache.match(e.request, {ignoreSearch: true})) || (await cache.match('index.html')) || Response.error(); }
  })());
});

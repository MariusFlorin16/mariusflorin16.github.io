// Rețea întâi, copie locală când nu e semnal.
const CACHE = 'sala-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('sala-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (!hit) return net;
    // semnal slab: nu așteptăm mai mult de 2,5 secunde
    const slow = new Promise(res => setTimeout(res, 2500, hit));
    return Promise.race([net.catch(() => hit), slow]);
  })());
});

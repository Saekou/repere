// Garde en mémoire les tuiles de carte déjà vues pour les afficher hors connexion.
const NAME = 'findys-tuiles-1', MAX = 1500;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !/^https:\/\/tiles\.openfreemap\.org\//.test(r.url)) return;
  e.respondWith((async () => {
    const cache = await caches.open(NAME), hit = await cache.match(r);
    const net = fetch(r).then(async res => {
      if (res.ok) { await cache.put(r, res.clone()); const keys = await cache.keys(); if (keys.length > MAX) await Promise.all(keys.slice(0, keys.length - MAX).map(k => cache.delete(k))); }
      return res;
    }).catch(() => hit);
    return hit || net;
  })());
});

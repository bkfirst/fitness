// Keeps a copy of the app on the phone so it opens with no signal.
const CACHE = 'fitness-v9';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'lexend.woff2', 'apple-touch-icon.png', 'icon-v2-180.png', 'icon-v2-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Only tidy up this app's own old copies: other apps can share the same github.io address.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fitness-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    // Newest version if it arrives quickly, otherwise the saved copy.
    e.waitUntil(fresh.catch(() => {}));
    return Promise.race([fresh.then(r => r.ok ? r : saved).catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 2000))]);
  })());
});

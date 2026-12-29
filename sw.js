// Keeps a copy of the app on the phone so it opens with no signal.
// Keep the number the same as VERSION in index.html.
const CACHE = 'fitness-v34';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'lexend.woff2', 'apple-touch-icon.png', 'icon-v2-180.png', 'icon-v2-512.png',
  ...['bicep-curl', 'cable-hammer-curl', 'cable-lateral-raise', 'cable-overhead-tricep-extension', 'cable-reverse-fly', 'chest-supported-machine-row', 'db-bench-press', 'ez-bar-curl', 'lat-pulldown', 'lateral-raise', 'leg-extension', 'leg-press', 'machine-calf-raise', 'machine-preacher-curl', 'machine-shoulder-press', 'pec-deck', 'romanian-deadlift', 'seated-cable-row', 'seated-leg-curl', 'smith-machine-incline-bench-press', 'squat', 'tricep-pushdown','barbell-preacher-curl', 'cable-curl', 'chest-press-machine', 'incline-db-press', 'seated-db-press'].map(n => `ex/${n}.webp`)];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
    // 'no-cache' asks GitHub whether the file changed. The new copy is saved before the app gets it.
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    // Newest version if it arrives quickly, otherwise the saved copy.
    e.waitUntil(fresh.catch(() => {}));
    return Promise.race([fresh.then(r => r.ok ? r : saved).catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 3000))]);
  })());
});

/* Hjemmebasen service worker: installerbar og brugbar offline. Tekstgenkendelsen caches først, når den bruges. */
const CACHE = 'hjemmebasen-v6';
const FILES = ['./', 'index.html', 'styles.css', 'katalog.js', 'data.js', 'kalender-import.js', 'demo-ocr.js', 'app.js', 'live.js', 'vendor/trystero/trystero.min.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'hjemmebasen-ocr').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Spørg altid serveren først (uden om browserens HTTP-cache), så en ny version ses med det samme. Offline: gemt kopi.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

/* Oprydning: en tidligere fejlplaceret upload lagde Hjemmebasens service worker her i roden.
   Denne fil fjerner den gamle fra telefoner, der nåede at få den, og genindlæser siderne. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
  })());
});

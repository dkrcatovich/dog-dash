// Clean-up only. Before the games moved into dogs/<name>/, an older version of the game
// registered a service worker here at the top level. This replaces it, clears its saved
// files, and removes itself, so it can never serve outdated game files again.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('napdash')) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
  })());
});

// Offline support: cache the game files so it works without a connection once installed.
// Bump VERSION whenever you change a game file so players get the update.
const VERSION = 'cannoli-v3';
const FILES = [
  './',
  'index.html',
  'config.js',
  '../../engine/style.css',
  '../../engine/dog-sprite.js',
  '../../engine/prizes.js',
  '../../engine/obstacles.js',
  '../../engine/homes.js',
  '../../engine/scenes.js',
  '../../engine/leaderboard.js',
  '../../engine/game.js',
  'manifest.webmanifest',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first, fall back to cache, so updates show up right away when online.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // 'no-cache' makes the browser check with the server every time, so a stale copy
    // in the browser's own cache can never hide an update.
    (e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request, { cache: 'no-cache' }))
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

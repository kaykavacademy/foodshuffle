/*
 * FoodShuffle offline shell.
 *
 * Strategy:
 *  - Navigations: network-first, falling back to the cached SPA shell
 *    (index.html) when offline.
 *  - Same-origin assets (hashed JS/CSS/fonts/icons): cache-first, populated
 *    on first successful fetch. Vite hashes filenames, so stale entries are
 *    simply never requested again and old caches are dropped on activate.
 *  - Cross-origin requests (recipe placeholder images) are NOT intercepted:
 *    offline they fail and the UI falls back to its initial-letter image
 *    placeholder. User data lives in IndexedDB and needs no network.
 */
const CACHE = 'foodshuffle-shell-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
    )
  );
});

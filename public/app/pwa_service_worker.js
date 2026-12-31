const CACHE_PREFIX = 'minha-comissao-shell-';
const CACHE_NAME = `${CACHE_PREFIX}1.5.10-41-20f38f9b9a53`;
const OFFLINE_URL = 'offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([
        OFFLINE_URL,
        'apple-touch-icon.png',
        'icons/Icon-192.png'
      ])
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const app = new URL(self.registration.scope);
  const url = new URL(request.url);
  if (url.origin !== app.origin || !url.pathname.startsWith(app.pathname)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request, {cache: 'no-cache'}).catch(() =>
      caches.open(CACHE_NAME).then((cache) => cache.match(OFFLINE_URL))
    ));
    return;
  }
  const name = url.pathname.slice(app.pathname.length);
  if (['flutter_bootstrap.js', 'flutter.js', 'main.dart.js', 'version.json'].includes(name)) {
    event.respondWith(fetch(request, {cache: 'no-cache'}));
  }
});

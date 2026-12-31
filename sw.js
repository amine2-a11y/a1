const CACHE_NAME = 'amine-ps4-host-lite-v3';
const CORE_FILES = [
  './', './index.html', './manifest.webmanifest', './logo_raw.png', './amine-bg.jpg',
  './src/main.js', './src/misc.js', './src/userland.js', './src/kernel.js',
  './src/lapse.js', './src/thread.js', './src/worker.js',
  './src/ps4/impl.js', './src/ps4/afterglow.js'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});

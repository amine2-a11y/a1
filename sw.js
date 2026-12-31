/* AMINE PS4 offline cache - same-origin assets only */
'use strict';
var CACHE_NAME = 'amine-ps4-offline-v2';
var ASSETS = [
  './',
  './index.html',
  './main.js',
  './rpc_worker.js',
  './goldhen.bin',
  './f.ttf',
  './amine-bg.jpg',
  './logo_raw.png',
  './manifest.webmanifest'
];
function report(stage, done, total, detail) {
  return self.clients.matchAll({includeUncontrolled:true, type:'window'}).then(function(list) {
    list.forEach(function(client) {
      client.postMessage({type:'AMINE_CACHE_PROGRESS', stage:stage, done:done, total:total, detail:detail || ''});
    });
  });
}
self.addEventListener('install', function(event) {
  event.waitUntil((function() {
    var done = 0;
    return caches.open(CACHE_NAME).then(function(cache) {
      return ASSETS.reduce(function(chain, url) {
        return chain.then(function() {
          return fetch(new Request(url, {cache:'reload'})).then(function(response) {
            if (!response || !response.ok) throw new Error('Could not cache ' + url);
            return cache.put(url, response.clone());
          }).then(function() {
            done++;
            return report('download', done, ASSETS.length, url);
          });
        });
      }, Promise.resolve());
    }).then(function() { return self.skipWaiting(); });
  })());
});
self.addEventListener('activate', function(event) {
  event.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.map(function(key) {
      if (key !== CACHE_NAME && key.indexOf('amine-ps4-offline-') === 0) return caches.delete(key);
    }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('message', function(event) {
  if (!event.data || event.data.type !== 'AMINE_CHECK_CACHE') return;
  event.waitUntil(caches.open(CACHE_NAME).then(function(cache) {
    return Promise.all(ASSETS.map(function(url) { return cache.match(url); }));
  }).then(function(matches) {
    if (event.ports && event.ports[0]) event.ports[0].postMessage({type:'AMINE_CACHE_RESULT', ready:matches.every(Boolean), count:matches.filter(Boolean).length, total:ASSETS.length});
  }));
});
self.addEventListener('fetch', function(event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE_NAME).then(function(cache) {
    return cache.match(request, {ignoreSearch:true}).then(function(hit) {
      if (hit) return hit;
      return fetch(request).then(function(response) {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      });
    });
  }));
});

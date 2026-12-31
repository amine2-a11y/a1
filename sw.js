"use strict";
const CACHE_NAME = "amine-ps4-static-v2";
const CORE_FILES = [
  "./",
  "./index.html",
  "./main.js",
  "./rpc_worker.js",
  "./goldhen.bin",
  "./logo_raw.png",
  "./f.ttf",
  "./amine-bg.jpg",
  "./manifest.webmanifest"
];
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        for (const file of CORE_FILES) {
          if (!await cache.match(file)) {
            const response = await fetch(file);
            if (!response.ok) throw new Error("Cache install failed: " + file);
            await cache.put(file, response);
          }
        }
      })
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(names => Promise.all(
      names.filter(name => name.startsWith("amine-ps4-") && name !== CACHE_NAME)
        .map(name => caches.delete(name))
    )).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, {ignoreSearch:true});
    if (cached) return cached;
    try {
      const response = await fetch(req);
      if (response && response.ok) cache.put(req, response.clone());
      return response;
    } catch (err) {
      if (req.mode === "navigate") {
        return (await cache.match("./index.html")) || Response.error();
      }
      return Response.error();
    }
  })());
});

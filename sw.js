"use strict";
const CACHE_NAME = "amine-ps4-offline-v1";
const APP_FILES = [
  "./",
  "./index.html",
  "./main.js",
  "./rpc_worker.js",
  "./goldhen.bin",
  "./f.ttf",
  "./amine-bg.jpg",
  "./logo_raw.png",
  "./manifest.webmanifest"
];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const file of APP_FILES) {
      const response = await fetch(file, {cache:"reload"});
      if (!response.ok) throw new Error("Cache failed: " + file + " (" + response.status + ")");
      await cache.put(file, response);
    }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("amine-ps4-offline-") && k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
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
      const fresh = await fetch(req);
      if (fresh.ok) await cache.put(req, fresh.clone());
      return fresh;
    } catch (err) {
      if (req.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
      return Response.error();
    }
  })());
});

const CACHE_NAME = "gvlc-copilot-v7-0";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./xlsx-parser.js",
  "./db.js",
  "./scripts.js",
  "./locator.js",
  "./map-view.js",
  "./v7-intelligence.js",
  "./quick-add.js",
  "./engagement.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([CACHE_NAME]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = event.request.url;
  // Pass external map tiles directly to the network so browser HTTP cache honors tile server headers
  if (reqUrl.includes("tile.openstreetmap.org") || reqUrl.includes("basemaps.cartocdn.com")) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});

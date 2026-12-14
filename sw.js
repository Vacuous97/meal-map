// Service worker: saves the app's files on the phone so it opens with no internet.
// Change the version number each time the app is updated, so phones get the new files.
const CACHE = "meal-map-v24";
const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-180.png",
  "./icon-512.png",
  "./lib/pdf.min.js",
  "./lib/pdf.worker.min.js",
  "./lib/qrcode.js",
  "./fonts/barlow-400.woff2",
  "./fonts/barlow-600.woff2",
  "./fonts/barlow-700.woff2",
  "./fonts/barlow-condensed-600.woff2",
  "./fonts/barlow-condensed-800.woff2",
];

// First visit: download and keep all the files
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

// New version: delete old saved files
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

// Every request: try the internet first (to get updates), use the saved copy if offline
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    // "no-cache" = always ask GitHub if there's a newer version (no stale copies)
    fetch(event.request, { cache: "no-cache" })
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});

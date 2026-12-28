const CACHE_NAME = "cat-health-v17";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon.svg",
  "./icons/mosterd-192.png",
  "./icons/mosterd-512.png",
  "./icons/mosterd-apple-180.png",
  "./icons/mosterd-favicon-32.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Network-first for the app shell: always try to fetch the latest version
// first so updates show up immediately, only falling back to the cached
// copy when there's no connection. Cache-first would freeze the app on
// whatever version happened to be cached on first install, forever.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  const isShellAsset = url.origin === self.location.origin;

  if (!isShellAsset) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

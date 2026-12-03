const CACHE_NAME = "deryball-app-shell-v2";
const APP_SHELL_PATHS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./site.webmanifest",
  "./favicon.ico",
  "./favicon.svg",
  "./favicon-96x96.png",
  "./apple-touch-icon.png",
  "./web-app-manifest-192x192.png",
  "./web-app-manifest-512x512.png"
];
const APP_SHELL_URLS = new Set(
  APP_SHELL_PATHS.map(path => new URL(path, self.registration.scope).href)
);
const OFFLINE_PAGE_URL = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(Array.from(APP_SHELL_URLS)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith("deryball-app-shell-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (!response.ok) return response;
          return caches.open(CACHE_NAME)
            .then(cache => cache.put(OFFLINE_PAGE_URL, response.clone()))
            .then(() => response);
        })
        .catch(() => caches.match(OFFLINE_PAGE_URL))
    );
    return;
  }

  if (!APP_SHELL_URLS.has(requestUrl.href)) return;

  event.respondWith(
    caches.match(request).then(cachedResponse => cachedResponse || fetch(request))
  );
});

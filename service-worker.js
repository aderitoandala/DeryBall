const CACHE_NAME = "deryball-app-shell-v3";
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
  "./web-app-manifest-512x512.png",
  "./assets/audio/menu.mp3",
  "./assets/audio/resultado.mp3"
];
const APP_SHELL_URLS = new Set(
  APP_SHELL_PATHS.map(path => new URL(path, self.registration.scope).href)
);
const OFFLINE_PAGE_URL = new URL("./index.html", self.registration.scope).href;

async function responseForRange(request, cachedResponse) {
  const range = request.headers.get("Range");
  if (!range) return cachedResponse;

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return cachedResponse;

  const body = await cachedResponse.arrayBuffer();
  const size = body.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[2] && match[1] ? Math.min(Number(match[2]), size - 1) : size - 1;

  if (start >= size || end < start) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${size}` }
    });
  }

  const headers = new Headers(cachedResponse.headers);
  headers.delete("Content-Encoding");
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));

  return new Response(body.slice(start, end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers
  });
}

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
    caches.match(new Request(request.url)).then(cachedResponse =>
      cachedResponse
        ? responseForRange(request, cachedResponse)
        : fetch(request)
    )
  );
});

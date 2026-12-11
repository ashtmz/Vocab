const CACHE_NAME = "vocab-v10";
const APP_SHELL = [
  "./",
  "./index.html",
  "./words.js",
  "./fixes.js",
  "./idioms.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  // 画面遷移は通信を優先し、オフライン時だけ保存済みの画面を返す。
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // 例文(examples/<言語>.json)は言語ごとに約1MBあるため、最初の起動ではまとめて取らず、
  // 使った言語の分だけ保存して、以降はオフラインでも使えるようにする。
  if (new URL(event.request.url).pathname.includes("/examples/")) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return response;
    })));
    return;
  }

  // 単語データなどは保存済みのものを優先して、オフラインでも即座に開く。
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});

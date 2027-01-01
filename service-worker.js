const CACHE_NAME = "un-me-ocr-cache-v1";

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(key => key.startsWith("un-me-ocr-cache-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  const isOCRAsset =
    request.destination === "script" ||
    request.destination === "worker" ||
    /\.(wasm|onnx|tar)$/i.test(url.pathname);

  if (!isOCRAsset) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const saved = await cache.match(request);

      if (saved) return saved;

      const response = await fetch(request);

      if (response.ok || response.type === "opaque") {
        await cache.put(request, response.clone());
      }

      return response;
    })()
  );
});
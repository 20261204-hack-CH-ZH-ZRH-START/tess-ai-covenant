const STATIC_SHELL_CACHE = 'tess-covenant-shell-v1.0.0';
const SHELL_ASSETS = ['/', '/manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Strict zero-retention guarantee: NEVER cache gateway or patient session requests.
  if (url.pathname.startsWith('/v1/gateway/') || event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request)),
  );
});

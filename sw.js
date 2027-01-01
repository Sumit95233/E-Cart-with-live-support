// E-Cart — Offline-Ready Service Worker (network-first for code, cache-first for images)
const CACHE = 'ecart-v65';
const SHELL = [
  './',
  './E-cart.html',
  './tailwind.min.css?v=65',
  './modern-store.css?v=65',
  './store-3d.css?v=65',
  './modern-store.js?v=65',
  './store-3d.js?v=65',
  './live-support.js?v=65',
  './manifest.webmanifest'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname === '/admin.html') return;
  const isCode =
    e.request.headers.get('accept')?.includes('text/html') ||
    /\.(?:html|css|js|webmanifest)$/i.test(url.pathname) ||
    url.pathname === '/';

  if (isCode) {
    // Always fetch latest HTML/CSS/JS atomically; fall back to cache when offline
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match(e.request).then((r) => r || (url.pathname.endsWith('.html') ? caches.match('./E-cart.html') : undefined)))
    );
  } else {
    // Product images stay cache-first for instant loads
    e.respondWith(
      caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      }))
    );
  }
});

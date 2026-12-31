// E-Cart Spider-Verse 3D — Lightweight Offline-Ready Service Worker
const CACHE = 'ecart-spidey-v7';
const SHELL = [
  './',
  './E-cart.html',
  './spiderverse-3d.css',
  './spiderverse-3d.js',
  './fluid-motion.css',
  './fluid-motion.js',
  './live-support.js',
  './ecart-extras.css',
  './ecart-extras.js',
  './ecart-pro-suite.css',
  './ecart-command.js',
  './ecart-compare.js',
  './ecart-sound.js',
  './ecart-beast.css',
  './ecart-beast.js',
  './ecart-scroll-ux.css',
  './ecart-scroll-ux.js',
  './ecart-flagship.css',
  './ecart-flagship.js',
  './manifest.webmanifest'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // Network-first for HTML so updates appear immediately; cache-first for static assets
  if (e.request.headers.get('accept')?.includes('text/html') || url.pathname.endsWith('.html')) {
    e.respondWith(
      fetch(e.request).then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./E-cart.html')))
    );
  } else {
    e.respondWith(
      caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }))
    );
  }
});

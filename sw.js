// Calm Check v1.4.0 — Service Worker
const CACHE_NAME = 'calm-check-v1.4.0';
const ASSETS = ['/', '/index.html', '/app.js', '/manifest.json', '/img/icon-192.png', '/img/icon-512.png', '/img/maskable-192.png', '/img/maskable-512.png', '/img/apple-touch-icon.png', '/img/favicon-32.png', '/img/favicon.ico'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n)))));
  self.clients.claim();
});

// HTML/JS/JSON — сначала сеть (свежая версия), картинки — сначала кэш
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  const isCode = req.mode === 'navigate' || /\.(html|js|json)(\?|$)/.test(req.url);
  const save = (res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE_NAME).then(cache => cache.put(req, c)); } return res; };
  if (isCode) {
    event.respondWith(fetch(req).then(save).catch(() => caches.match(req).then(r => r || caches.match('/index.html'))));
    return;
  }
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(save).catch(() => new Response('Offline', { status: 503 }))));
});

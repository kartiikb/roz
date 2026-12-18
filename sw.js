// Lets Roz open without internet after the first visit.
// Change VERSION whenever you publish new files, so phones pick them up.
const VERSION = 'roz-2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/style.css', 'css/fonts.css',
  'fonts/archivo.woff2', 'fonts/plexmono.woff2', 'fonts/noto-deva.woff2', 'fonts/noto-telugu.woff2',
  'js/app.js', 'js/engine.js', 'js/i18n.js',
  'data/moves.js', 'data/rules.js', 'data/food.js',
  'lang/en.js', 'lang/hi.js', 'lang/te.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Show the saved copy at once, and quietly fetch a fresh one for next time.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => saved);
    return saved || fresh;
  }));
});

// BANANA ROB RUN service worker: installable app + offline play.
// Core files are precached; 3D assets, three.js (CDN) and fonts are cached the first time they load,
// so every world you've already played works offline. Bump VERSION on each publish to refresh the core.
const VERSION = 'brr-1796945213';
const CORE = ['./', './index.html', './main.js', './meta.js', './fun.js', './lang.js', './ad_overlays.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-64.png', './assets/rob_card.jpg'];
const ASSETS = 'brr-assets-v1';   // big files: kept across versions

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== ASSETS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.pathname.endsWith('.mp3')) return;                       // audio streams with range requests: let the browser handle it
  const same = url.origin === location.origin;
  const isCore = same && (req.mode === 'navigate' || /\.(html|js|webmanifest)$/.test(url.pathname));
  if (isCore) {   // network first, so updates arrive at once; cache when offline
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
    return;
  }
  const cacheable = same || /cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(url.host);
  if (!cacheable) return;
  // stale-while-revalidate: instant from cache, refreshed in the background (so changed assets arrive next visit)
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((r) => {
      if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(ASSETS).then((c) => c.put(req, cp)); }
      return r;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});

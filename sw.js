/* Preflight service worker: makes the app installable and lets it open offline.
   Live data (weather, news) always comes from the network and is never cached. */
const VERSION = 'preflight-v4';
const APP = ['./','index.html','advertise.html','css/styles.css','css/advertise.css','js/config.js','js/data/airports.js','js/data/zones.js','js/data/visas.js','js/data/sponsors.js',
  'js/core.js','js/map.js','js/visa.js','js/guide.js','js/ads.js','js/analyze.js','js/ui.js','js/advertise.js',
  'manifest.webmanifest','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable-512.png'];
const LIVE = ['api.open-meteo.com','api.gdeltproject.org','geocoding-api.open-meteo.com','en.wikipedia.org','restcountries.com','open.er-api.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (LIVE.includes(url.hostname)) return;                       // live data: network only
  if (url.origin === location.origin) {                           // app files: network first, cache fallback
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  // fonts, map outlines, airport list from CDNs: cache, refresh in background
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req);
    const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});

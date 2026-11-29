// 離線快取：先走網路、離線時用快取；資料 API 與 Google 服務一律走網路
const VERSION = 'fm-v1';
const SHELL = ['./', 'index.html', 'styles.css', 'config.js', 'api.js', 'app.js', 'logo.png', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {
    // 字型可以快取，其他外部請求（Google 登入、Apps Script、照片）不處理
    if (url.hostname.endsWith('gstatic.com') || url.hostname === 'fonts.googleapis.com') {
      e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { c.put(req, res.clone()); return res; }))));
    }
    return;
  }
  e.respondWith(
    // 先走網路（拿到最新版），離線時才用快取
    caches.open(VERSION).then((c) => fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; })
      .catch(() => c.match(req, { ignoreSearch: true }).then((hit) => hit || c.match('index.html'))))
  );
});

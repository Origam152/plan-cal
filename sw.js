// 日程 PWA service worker：页面网络优先（离线回退缓存），静态文件缓存优先，GitHub API 不缓存
var CACHE = 'plan-cal-v3';
var ASSETS = ['./', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS) }).then(function () { return self.skipWaiting() }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // 放行 GitHub API
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put('./index.html', copy) });
      return r;
    }).catch(function () { return caches.match('./index.html') }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request) }));
});

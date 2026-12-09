// Nhớ sẵn khung trang (html, app.js, icon) để mở tức thì; bản mới tải ngầm cho lần mở sau.
var C = 'hueetini-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.search.indexOf('cai') >= 0) return;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(e.request, {ignoreSearch: true}).then(function (r) {
      var moi = fetch(e.request).then(function (n) { if (n && n.ok) c.put(e.request, n.clone()); return n; });
      if (r) { e.waitUntil(moi.catch(function () {})); return r; }
      return moi;
    });
  }));
});

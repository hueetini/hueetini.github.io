// Nhớ sẵn khung trang (html, app.js, icon) để mở tức thì; bản mới tải ngầm (bỏ qua bộ nhớ đệm trình duyệt) cho lần mở sau.
var C = 'hueetini-v3';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.search.indexOf('cai') >= 0) return;
  // Link thiếu dấu / cuối (vd /quanly) để trình duyệt tự chuyển, không chặn
  if (!/(\/|\.\w+)$/.test(u.pathname)) return;
  var k = u.origin + u.pathname;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(k).then(function (r) {
      var moi = fetch(k, {cache: 'no-cache'}).then(function (n) {
        if (n && n.redirected) return Response.redirect(n.url, 302);
        if (n && n.ok) c.put(k, n.clone());
        return n;
      });
      if (r) { e.waitUntil(moi.catch(function () {})); return r; }
      return moi;
    });
  }));
});

/* Huee Tini – nạp giao diện app từ Google Apps Script, nhớ sẵn trong máy để mở tức thì.
 * Mỗi trang đặt window.TRANG = 'Index' | 'QuanLyTrang' | 'PhongHopTrang' | 'XepLichTrang' rồi nạp file này.
 * Số liệu gọi qua cổng doPost của Apps Script (google.script.run giả lập bên dưới).
 */
(function () {
  var EXEC = 'https://script.google.com/macros/s/AKfycbxJVB3k5wti01S-Nalh_aoT3PE6CYlSufgm538ek0m5jeoEvwjDyL_zedHVyIEwExI/exec';
  var T = window.TRANG || 'Index';
  var TEN = {Index: 'Ca trưởng Huee Tini', QuanLyTrang: 'Quản lý Huee Tini', PhongHopTrang: 'Phòng họp Huee Tini', XepLichTrang: 'Xếp lịch Huee Tini'}[T];
  var KEY = 'src_' + T;

  function goi(b, lan) {
    return fetch(EXEC, {method: 'POST', body: JSON.stringify(b), headers: {'Content-Type': 'text/plain;charset=utf-8'}})
      .then(function (r) { return r.json(); })
      .catch(function (e) {
        if ((lan || 0) < 1) return new Promise(function (ok) { setTimeout(ok, 800); }).then(function () { return goi(b, 1); });
        throw new Error('Không kết nối được, kiểm tra mạng rồi thử lại.');
      });
  }
  function chay(fn, args) {
    return goi({fn: fn, args: args}).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.e) || 'Lỗi máy chủ');
      return j.v;
    });
  }
  // Giả lập google.script.run: withSuccessHandler / withFailureHandler / withUserObject
  function mk(s, f, u) {
    return new Proxy({}, {get: function (_, k) {
      if (k === 'withSuccessHandler') return function (h) { return mk(h, f, u); };
      if (k === 'withFailureHandler') return function (h) { return mk(s, h, u); };
      if (k === 'withUserObject') return function (o) { return mk(s, f, o); };
      if (typeof k !== 'string') return undefined;
      return function () {
        var a = [].slice.call(arguments);
        chay(k, a).then(function (v) { setTimeout(function () { if (s) s(v, u); }); },
          function (e) { setTimeout(function () { if (f) f(e, u); else console.error(e); }); });
      };
    }});
  }
  window.google = {script: {run: mk(), host: {close: function () {}, setHeight: function () {}, origin: location.origin}}};

  function sua(h) {
    h = h.split(EXEC + '?trang=quanly').join('/quanly/')
      .split(EXEC + '?trang=phonghop').join('/phonghop/')
      .split(EXEC + '?trang=xeplich').join('/xeplich/')
      .split(EXEC).join('/');
    var man = T === 'QuanLyTrang' ? '/quanly/manifest.json' : '/manifest.json';
    var ten = T === 'QuanLyTrang' ? 'QL Huee Tini' : 'Huee Tini';
    var dau = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' +
      '<title>' + TEN + '</title><meta name="theme-color" content="#D3E4C5">' +
      '<link rel="manifest" href="' + man + '"><link rel="apple-touch-icon" href="/apple-touch-icon.png">' +
      '<link rel="icon" type="image/png" href="/icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes">' +
      '<meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="apple-mobile-web-app-title" content="' + ten + '">';
    return /<head>/i.test(h) ? h.replace(/<head>/i, '<head>' + dau) : dau + h;
  }
  var daVe = false;
  function ve(h) {
    daVe = true;
    document.open(); document.write(sua(h)); document.close();
  }
  function luu(h) { try { localStorage.setItem(KEY, h); } catch (e) {} }
  function layMoi() {
    return goi({src: T}).then(function (j) {
      if (!j || !j.ok || !j.v) throw new Error((j && j.e) || 'Không tải được trang');
      var cu = localStorage.getItem(KEY);
      if (j.v !== cu) { luu(j.v); return j.v; }
      return null;
    });
  }
  function baoMoi() {
    var d = document.createElement('div');
    d.textContent = 'Có bản mới của app · Bấm để cập nhật';
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:76px;z-index:99;background:#D3E4C5;color:#2F4A2A;padding:10px 16px;border-radius:20px;font:600 14px -apple-system,Roboto,Arial,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25);cursor:pointer';
    d.onclick = function () { location.reload(); };
    (document.body || document.documentElement).appendChild(d);
  }
  function loi(e) {
    var m = document.getElementById('msg');
    if (m) m.innerHTML = (e && e.message ? e.message : 'Không tải được app.') + '<br><a href="" style="color:#33472A;font-weight:700">Thử lại</a>';
  }

  var cache = localStorage.getItem(KEY);
  window.addEventListener('DOMContentLoaded', function () {
    if (cache) {
      ve(cache);
      layMoi().then(function (m) { if (m) baoMoi(); }, function () {});
    } else {
      layMoi().then(function (m) { ve(m || localStorage.getItem(KEY)); }, loi);
    }
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
})();

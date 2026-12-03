// Lean Tracker service worker — จำไฟล์หน้าแอปไว้ในเครื่องให้เปิดเร็ว (ข้อมูลอาหารไม่ได้เก็บที่นี่)
const CACHE = 'lean-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API / ฟอนต์ ปล่อยผ่านเน็ตตามปกติ
  // network-first: ได้เวอร์ชันใหม่เสมอเมื่อมีเน็ต, ไม่มีเน็ตใช้ของในเครื่อง
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

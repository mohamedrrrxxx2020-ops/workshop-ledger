/* دفتر الورشة: تشغيل كتطبيق على الموبايل. الواجهة بس بتتحفظ، والبيانات دايمًا من السيرفر */
const C = 'ledger-shell-v2';
const SHELL = ['/', '/app.js', '/style.css', '/icon.svg', '/icon-192.png', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;   // البيانات مايتخزنش منها حاجة
  const key = e.request.mode === 'navigate' ? '/' : u.pathname;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)); } return r; }).catch(() => caches.match(key).then(r => r || Response.error())));
});

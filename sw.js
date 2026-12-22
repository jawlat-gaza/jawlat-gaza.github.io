// خدمة العمل بدون إنترنت — الجولات الدعوية
// الصفحة تُجلب من الإنترنت أولاً (فتبقى محدّثة)، وإن انقطع الاتصال تُفتح النسخة المحفوظة.
const CACHE = 'jawlat-v1';
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const SHELL = ['./', 'index.html', 'logo.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest',
  FB + 'firebase-app-compat.js', FB + 'firebase-auth-compat.js', FB + 'firebase-firestore-compat.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, {mode: u.startsWith('http') ? 'no-cors' : 'same-origin'})).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  // بيانات Firebase نفسها لا نتدخل فيها (Firebase يحفظها ويزامنها بنفسه)
  if (/firestore\.googleapis\.com|identitytoolkit|securetoken|googleapis\.com\/v1/.test(url.href)) return;

  // الصفحة: من الإنترنت أولاً، ثم المحفوظة
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('index.html', cp)); return r; })
      .catch(() => caches.match('index.html').then(r => r || caches.match('./'))));
    return;
  }
  // مكتبات Firebase والخطوط: من المحفوظ أولاً
  if (url.origin === 'https://www.gstatic.com' || url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com' || url.origin === 'https://cdnjs.cloudflare.com') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })));
    return;
  }
  // ملفات الموقع (صور وأيقونات): المحفوظ فوراً مع تحديثه في الخلفية
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});

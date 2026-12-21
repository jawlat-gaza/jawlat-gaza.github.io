// خدمة بسيطة لتثبيت التطبيق — لا تحفظ نسخاً قديمة، فيبقى الموقع محدّثاً دائماً
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => new Response('<html dir="rtl" lang="ar"><body style="font-family:Tahoma;text-align:center;padding:60px;background:#FBF6EC;color:#4A3117"><h2>لا يوجد اتصال بالإنترنت</h2><p>تحقق من الاتصال ثم أعد فتح التطبيق.</p></body></html>', {headers: {'Content-Type': 'text/html; charset=utf-8'}})));
  }
});

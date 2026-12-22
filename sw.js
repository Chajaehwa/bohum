// 오프라인 동작용. 화면이나 라이브러리를 고쳤을 때만 V의 숫자를 올리세요.
// 자료(data.xlsx)는 인터넷이 될 때마다 새로 받아 오므로 V를 바꿀 필요가 없습니다.
const V = 'gi-claims-v1';
const SHELL = ['./', 'index.html', 'xlsx.mini.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'data.xlsx'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const fresh = e.request.mode === 'navigate' || u.pathname.endsWith('data.xlsx') || u.pathname.endsWith('index.html');
  if (fresh) {
    // 인터넷이 되면 새로 받고, 안 되면 저장해 둔 것을 씁니다.
    e.respondWith(
      fetch(e.request).then(r => {
        if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); }
        return r;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});

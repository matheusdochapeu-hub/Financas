const CACHE_NAME = 'financas-pwa-v58';
const STATIC_ASSETS = [
  './',
  './index.html',
  './core.js',
  './benefits.js',
  './faturas.js',
  './fisio.js',
  './invest-sim.js',
  './app.js',
  './manifest.json',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'OPEN_TAB', tab: 'contas' });
          return;
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow('./#contas');
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = req.url;
  if (req.method !== 'GET' || url.includes('script.google.com') || url.includes('googleusercontent.com')) {
    return;
  }

  // Cotações atualizadas via GitHub Actions: sempre prioriza rede para pegar cotações novas
  const reqPath = new URL(url).pathname;
  if (/\/data\/quotes\.json$/i.test(reqPath)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req) || new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } }))
    );
    return;
  }

  // Stale-While-Revalidate para o app shell: abre instantaneamente do cache e atualiza em segundo plano
  const isAppShell = req.mode === 'navigate' || /\.(?:html|js|json)$/i.test(reqPath);
  if (isAppShell) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkUpdate = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached || caches.match('./index.html'));
        if (cached) {
          event.waitUntil(networkUpdate.catch(() => {}));
          return cached;
        }
        return networkUpdate;
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached || new Response('', { status: 504 }));
      return cached || net;
    })
  );
});

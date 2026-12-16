// Margin offline cache. Bump VERSION when app files change so phones pick up the update.
const VERSION = 'margin-v12';
const CORE = ['./', './index.html', './cards.js', './guides.js', './books.js', './app.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const NEVER = ['/api/', '/login', '/logout'];

self.addEventListener('install', e => {
  // Cache what we can; files that need sign-in may be refused before login, which is fine.
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => fetch(u, { credentials: 'same-origin' }).then(r => (r.ok && !r.redirected) ? c.put(u, r) : null).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (NEVER.some(p => url.pathname.startsWith(p))) return; // always live: sign-in and sync
    // App files: network first so updates arrive; cache only real, signed-in responses.
    e.respondWith(fetch(req).then(res => {
      if (res.ok && !res.redirected && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com')) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })));
  }
});

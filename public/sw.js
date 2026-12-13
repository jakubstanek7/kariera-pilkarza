// Service worker: gra działa offline (tryb solo), a aktualizacje przychodzą od razu.
const CACHE = 'kariera-v1';
const CORE = ['/', '/index.html', '/supabase.js', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/.netlify/')) return; // Supabase i Netlify zawsze na żywo
  if (r.mode === 'navigate' || u.pathname === '/' || u.pathname.endsWith('.html')) {
    // strona: najpierw sieć (świeża wersja), offline -> kopia
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('/index.html', cp)); return res; }).catch(() => caches.match('/index.html')));
    return;
  }
  // reszta: kopia + odświeżanie w tle
  e.respondWith(caches.match(r).then(hit => { const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => hit); return hit || net; }));
});

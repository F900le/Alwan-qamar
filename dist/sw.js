// The offline copy of «ألوان قمر». The page comes from the network when there is one, so updates arrive by themselves;
// without internet the saved copy opens. The first version of the game (v1/) keeps its own copy once it has been opened.
const V = 'qamar-bf04f0da57';
// The first version lives in its own cache, named once and never after a build: a new build of this game must not
// throw away the copy of v1 she already has, and v1 is only fetched when it is first opened, not on every update.
const V1 = 'qamar-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('qamar-') && k !== V && k !== V1).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    const old = /\/v1\/(index\.html)?$/.test(u.pathname), key = old ? './v1/index.html' : './index.html', box = old ? V1 : V;
    e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(box).then(c => c.put(key, copy)); } return res; }).catch(() => caches.open(box).then(c => c.match(key)).then(x => x || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r)));
});

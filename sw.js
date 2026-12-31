// Opens instantly and offline: newest version when online, the saved copy when not.
const C = 'majlis-1', FILES = ['./', 'app.css', 'app.js', 'lib/mqtt-5.18.0.min.js', 'icon.png', 'manifest.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('majlis-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const saved = () => caches.match(e.request, {ignoreSearch: true});
  e.respondWith((async () => {
    try {
      const r = await Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 3000))]);
      if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
      return r;
    } catch (x) { return (await saved()) || fetch(e.request); }
  })());
});

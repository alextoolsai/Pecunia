// Offline-Betrieb: neueste Fassung aus dem Netz, sonst die gespeicherte.
const LAGER = 'pecunia-v1', DATEIEN = ['./', 'start.js', 'pecunia.json', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const schluessel = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(LAGER), da = await c.match(schluessel, {ignoreSearch: true});
    const netz = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) c.put(schluessel, r.clone()); return r; });
    if (!da) return netz;
    e.waitUntil(netz.catch(() => {}));
    // Bei schlechtem Empfang nach 2,5 Sekunden die gespeicherte Fassung nehmen
    return Promise.race([netz.then(r => r.ok ? r : da).catch(() => da), new Promise(f => setTimeout(() => f(da), 2500))]);
  })());
});

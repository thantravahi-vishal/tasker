// Notifications, and a saved copy of the app so it opens without a connection.
const CACHE = 'tasker-10', SHELL = ['./', 'manifest.webmanifest', 'tick-180.png', 'tick-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Always ask the server, so that a phone never keeps showing an old version.
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data.json(); } catch {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(m.title || 'Tasker', { body: m.body || '', tag: m.tag, icon: 'tick-512.png' }),
    self.navigator.setAppBadge?.(1),
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => (w[0] ? w[0].focus() : self.clients.openWindow('./'))));
});

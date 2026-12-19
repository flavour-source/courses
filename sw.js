// Mode hors connexion de l'appli Menus et courses.
// Change le numéro de VERSION à chaque nouveau dépôt de index.html pour forcer la mise à jour.
const VERSION = 'courses-v1';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // La page : réseau d'abord (pour avoir la dernière version), sinon la copie gardée.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req)
      .then(r => { const copie = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copie)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Le reste (icônes, police) : copie gardée d'abord, sinon réseau puis mise en cache.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const copie = r.clone(); caches.open(VERSION).then(c => c.put(req, copie)); }
    return r;
  })));
});

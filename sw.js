// Service worker : met toute l'appli en cache pour qu'elle marche hors ligne.
// Change VERSION à chaque mise à jour pour que les téléphones récupèrent la nouvelle version.
const VERSION = 'ma-nutrition-v1';
const FICHIERS = [
  './',
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'icons/icone-192.png',
  'icons/icone-512.png',
  'icons/apple-touch-icon.png',
  'src/ailleurs.js',
  'src/app.js',
  'src/besoins.js',
  'src/courses.js',
  'src/data/ciqual-codes.js',
  'src/data/ciqual.js',
  'src/data/ingredients.js',
  'src/data/plats-ailleurs.js',
  'src/data/recettes.js',
  'src/nutrition.js',
  'src/planning.js',
  'src/storage.js',
  'src/ui/aujourdhui.js',
  'src/ui/bandeau.js',
  'src/ui/courses.js',
  'src/ui/dom.js',
  'src/ui/profil.js',
  'src/ui/repas.js',
  'src/ui/semaine.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((cles) => Promise.all(cles.filter((c) => c !== VERSION).map((c) => caches.delete(c))))
    .then(() => self.clients.claim()));
});

// Réseau d'abord (pour avoir les mises à jour), cache si hors ligne.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    const copie = r.clone();
    caches.open(VERSION).then((c) => c.put(e.request, copie));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? caches.match('./'))));
});

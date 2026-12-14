// Hors ligne : tout est mis en cache à l'installation.
// Change VERSION à chaque mise à jour de l'appli pour que le téléphone la récupère.
const VERSION = "cuisine-v1";
const FICHIERS = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "recipes.js",
  "saison.js",
  "conseils.js",
  "credits.js",
  "manifest.webmanifest",
  "icones/icone-180.png",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/icone-maskable-512.png",
  "img/bolo-lentilles.jpg",
  "img/croque-jambon-epinards.jpg",
  "img/croque-poulet-champignons.jpg",
  "img/gratin-chou-fleur.jpg",
  "img/pates-poulet-brocoli.jpg",
  "img/pates-thon-poireaux.jpg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// D'abord le cache (instantané, marche sans réseau), sinon le réseau.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((rep) => {
      if (rep.ok && new URL(e.request.url).origin === location.origin) {
        const copie = rep.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copie));
      }
      return rep;
    }))
  );
});

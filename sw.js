// Hors ligne : le code et les icônes sont mis en cache à l'installation ;
// les photos au fur et à mesure qu'on les regarde (ou toutes d'un coup depuis l'écran Conseil).
// Change VERSION à chaque mise à jour de l'appli pour que le téléphone la récupère.
const VERSION = "cuisine-v4";
const PHOTOS = "cuisine-photos"; // cache séparé, gardé d'une version à l'autre
const FICHIERS = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "recipes.js",
  "saison.js",
  "conseils.js",
  "credits.js",
  "recettes-plus.js",
  "recettes-petitdej.js",
  "recettes-fetes.js",
  "manifest.webmanifest",
  "icones/icone-180.png",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/icone-maskable-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== VERSION && k !== PHOTOS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// D'abord le cache (instantané, marche sans réseau), sinon le réseau.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((rep) => {
      const url = new URL(e.request.url);
      if (rep.ok && url.origin === location.origin) {
        const copie = rep.clone();
        caches.open(url.pathname.includes("/img/") ? PHOTOS : VERSION).then((c) => c.put(e.request, copie));
      }
      return rep;
    }))
  );
});

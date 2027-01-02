// Hors ligne : le code et les icônes sont mis en cache à l'installation ;
// les photos au fur et à mesure qu'on les regarde (ou toutes d'un coup depuis l'écran Conseil).
// Change VERSION à chaque mise à jour de l'appli pour que le téléphone la récupère.
const VERSION = "cuisine-v51";
const PHOTOS = "cuisine-photos-2"; // cache séparé, gardé d'une version à l'autre
const FICHIERS = [
  "./",
  "index.html",
  "style.css",
  "frigo.css",
  "salle.css",
  "cuisine3d.js",
  "img/three/three.min.js",
  "icones/salle-jour.jpg",
  "icones/salle-nuit.jpg",
  "icones/bricolage.woff2",
  "saison.js",
  "conseils.js",
  "legumes.js",
  "recipes.js",
  "recettes-plus.js",
  "recettes-petitdej.js",
  "recettes-fetes.js",
  "recettes-entrees.js",
  "recettes-plats.js",
  "recettes-burgers.js",
  "recettes-flemme.js",
  "recettes-desserts.js",
  "recettes-fetes2.js",
  "recettes-cocktails.js",
  "recettes-sucre2.js",
  "recettes-sale2.js",
  "questions.js",
  "credits.js",
  "recettes-basiques.js",
  "dates.js",
  "img/zxing/zxing.min.js",
  "app.js",
  "manifest.webmanifest",
  "icones/frigo-180.png",
  "icones/raccourci-scan.png",
  "icones/raccourci-liste.png",
  "icones/raccourci-stock.png",
  "icones/frigo-192.png",
  "icones/frigo-512.png",
  "icones/frigo-maskable-512.png",
];

// Les objets en 3D des fiches (frigo, bar, panier).
const OBJETS = "aubergine banane betterave beurre boite bouteille brocoli carotte cereales chocolat chou choufleur citron clementine conserve courge courgette creme eau farine fraise fromage jambon jus kiwi lait mozzarella oeufs oignon orange pain patate pates poire poireau poisson poivron pomme raisin riz salade sauce saumon soupe surgele tomate verre-coupe-ambre verre-coupe-brun verre-coupe-clair verre-coupe-jaune verre-coupe-orange verre-coupe-rose verre-coupe-rouge verre-coupe-vert verre-haut-ambre verre-haut-brun verre-haut-clair verre-haut-jaune verre-haut-orange verre-haut-rose verre-haut-rouge verre-haut-vert viande yaourt panier".split(" ").map((n) => `img/p/${n}.webp`);

// Photos des fruits et légumes (grille d'ajout) : gardées dès l'installation, pour marcher hors ligne.
const PHOTOS_FL = ["abricots", "ail", "asperges", "aubergine", "avocat", "bananes", "betteraves", "brocoli", "carottes", "celeri", "cerises", "champignons", "chou-fleur", "chou", "citrons", "clementines", "concombre", "courge", "courgettes", "endives", "epinards", "fenouil", "figues", "fraises", "framboises", "haricots-verts", "kiwis", "melon", "navets", "oignons", "oranges", "patate-douce", "peches", "poireaux", "poires", "poivrons", "pommes-de-terre", "pommes", "prunes", "radis", "raisin", "salade", "tomates"].map((n) => `img/fl/${n}.jpg`);

// Le coin maison et les photos de marques rangées dans l'appli.
const PHOTOS_MAISON = ["img/maison/coton.jpg", "img/maison/dentifrice.jpg", "img/maison/deodorant.jpg", "img/maison/eponges.jpg", "img/maison/gel-douche.jpg", "img/maison/lessive.jpg", "img/maison/liquide-vaisselle.jpg", "img/maison/mouchoirs.jpg", "img/maison/papier-toilette.jpg", "img/maison/pastilles-lave-vaisselle.jpg", "img/maison/piles.jpg", "img/maison/produit-menager.jpg", "img/maison/sacs-poubelle.jpg", "img/maison/shampoing.jpg", "img/maison/sopalin.jpg"];

// Les vraies photos des produits (à la place des dessins).
const PHOTOS_VRAIES = ["img/vrai/beurre.jpg", "img/vrai/bouteille.jpg", "img/vrai/cacao.jpg", "img/vrai/cafe.jpg", "img/vrai/cereales.jpg", "img/vrai/chocolat.jpg", "img/vrai/compote.jpg", "img/vrai/conserve.jpg", "img/vrai/creme.jpg", "img/vrai/crepes.jpg", "img/vrai/crevettes.jpg", "img/vrai/dattes.jpg", "img/vrai/eau.jpg", "img/vrai/echalotes.jpg", "img/vrai/epices.jpg", "img/vrai/farine.jpg", "img/vrai/feta.jpg", "img/vrai/flocons-avoine.jpg", "img/vrai/fromage-frais.jpg", "img/vrai/fromage-tranches.jpg", "img/vrai/fromage.jpg", "img/vrai/fruits-rouges.jpg", "img/vrai/gingembre.jpg", "img/vrai/haricots-rouges.jpg", "img/vrai/jambon.jpg", "img/vrai/jus-pomme.jpg", "img/vrai/jus.jpg", "img/vrai/lait-coco.jpg", "img/vrai/lait.jpg", "img/vrai/lentilles.jpg", "img/vrai/mayonnaise.jpg", "img/vrai/mozzarella.jpg", "img/vrai/muesli.jpg", "img/vrai/noix.jpg", "img/vrai/oeufs.jpg", "img/vrai/olives.jpg", "img/vrai/pain-de-mie.jpg", "img/vrai/pain.jpg", "img/vrai/pains-burger.jpg", "img/vrai/pamplemousse.jpg", "img/vrai/panais.jpg", "img/vrai/parmesan.jpg", "img/vrai/pates.jpg", "img/vrai/persil.jpg", "img/vrai/petits-pois.jpg", "img/vrai/pois-chiches.jpg", "img/vrai/poulet.jpg", "img/vrai/riz.jpg", "img/vrai/sauce.jpg", "img/vrai/saucisses.jpg", "img/vrai/saumon-fume.jpg", "img/vrai/saumon.jpg", "img/vrai/soupe.jpg", "img/vrai/sucre.jpg", "img/vrai/surgele.jpg", "img/vrai/thon.jpg", "img/vrai/tomates-concassees.jpg", "img/vrai/tortillas.jpg", "img/vrai/viande-hachee.jpg", "img/vrai/viande.jpg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => caches.open(PHOTOS)).then((c) => Promise.all(PHOTOS_FL.concat(OBJETS, PHOTOS_MAISON, PHOTOS_VRAIES).map((f) => c.match(f).then((r) => r || c.add(f)).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

// Les caches sont partagés avec les autres applis de loupiotte675.github.io :
// ne supprimer que les anciens caches de cette appli, ceux en « cuisine- ».
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith("cuisine-") && k !== VERSION && k !== PHOTOS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// D'abord le cache (instantané, marche sans réseau), sinon le réseau.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((rep) => {
      const url = new URL(e.request.url);
      // Photos des produits scannés (Open Food Facts) : gardées pour marcher hors ligne.
      if (url.hostname.endsWith("openfoodfacts.org") && e.request.destination === "image" && (rep.ok || rep.type === "opaque")) {
        const copie = rep.clone(); caches.open(PHOTOS).then((c) => c.put(e.request, copie));
      }
      if (rep.ok && url.origin === location.origin) {
        const copie = rep.clone();
        caches.open(url.pathname.includes("/img/") ? PHOTOS : VERSION).then((c) => c.put(e.request, copie));
      }
      return rep;
    }))
  );
});

// Toucher la notification du minuteur rouvre l'appli sur la bonne étape.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((liste) => {
    const c = liste.find((x) => x.url.startsWith(self.registration.scope));
    if (c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});

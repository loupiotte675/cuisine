(function () {
  "use strict";

  const app = document.getElementById("app");
  // Pas de recettes bébé dans cette appli.
  const R = window.RECETTES.filter((r) => r.categorie !== "bebe");
  const CREDITS = window.CREDITS || {};
  const LEGUMES = window.LEGUMES || [];

  /* ================= Outils ================= */
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const themeActuel = () => { const t = localStorage.getItem("theme") || "light"; return t === "auto" ? (mq.matches ? "dark" : "light") : t; };
  function appliquerTheme() { document.documentElement.dataset.theme = themeActuel(); }
  mq.addEventListener("change", appliquerTheme);
  appliquerTheme();

  const ICONE_RETOUR = '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
  const ICONE_FERMER = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const ICONE_COEUR = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  const ICONE_LOUPE = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  const ICONE_CHEVRON = '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe");
  const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // Tes habitudes : les pâtes, oui, mais complètes (meilleures pour le ventre et ça cale plus).
  R.forEach((r) => r.ingredients.forEach((i) => {
    const n = norm(i.nom);
    if (/^(pates|penne|fusilli|coquillettes|macaroni|farfalle|tagliatelles?)\b/.test(n) && !/complet|fraiche|feuilletee|brisee|pizza|lasagne|sablee|tartiner|riz|chinois/.test(n)) {
      i.nom = i.nom.replace(/^(\S+)/, "$1 complètes").replace(/^(tagliatelles?|fusilli|macaroni|penne) complètes/i, "$1 complètes"); if (i.achat && !/complet/.test(norm(i.achat))) i.achat = i.achat.replace(/^(\S+)/, "$1 complètes");
    } else if (/^spaghetti\b/.test(n) && !/complet/.test(n)) { i.nom = i.nom.replace(/^spaghetti/i, "spaghetti complets"); if (i.achat && !/complet/.test(norm(i.achat))) i.achat = i.achat.replace(/^spaghetti/i, "spaghetti complets"); }
  }));
  const lire = (cle, defaut) => { try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; } };
  const ecrire = (cle, v) => localStorage.setItem(cle, JSON.stringify(v));
  const lireS = (cle, defaut) => { try { const v = JSON.parse(sessionStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; } };
  const ecrireS = (cle, v) => sessionStorage.setItem(cle, JSON.stringify(v));
  // Un seul nom par produit en magasin : sinon la liste de courses a des doublons (tortillas de blé / wraps…).
  // Le nom affiché dans la recette ne change pas, seul le nom d'achat est mis d'accord.
  const MEME_ACHAT = {
    "emmental rape": "fromage râpé", "mozzarella rapee": "fromage râpé", "cheddar en tranche": "fromage en tranches",
    "tortillas de ble": "tortillas (wraps)", "lait de coco (petite brique)": "lait de coco", "lait de coco leger": "lait de coco",
    "petite boite de thon au naturel": "thon au naturel (boîte)", "tranches de jambon": "jambon", "saumon fume (tranches)": "saumon fumé",
    "oignon rouge": "oignons", "oignon": "oignons", "poivrons rouge": "poivrons", "noix": "cerneaux de noix", "fromage de chevre": "bûche de chèvre",
    "creme liquide entiere": "crème liquide", "creme fraiche": "crème fraîche légère", "pate a pizza en rouleau": "pâte à pizza",
    "boeuf hache 5 %": "bœuf haché", "sauce tomate (bocal)": "coulis de tomate", "corn flakes nature": "corn flakes",
  };
  const cleAchat = (nom) => norm(nom).replace(/s$/, "");
  const memeAchat = (nom) => MEME_ACHAT[cleAchat(nom)] || nom;
  R.forEach((r) => r.ingredients.forEach((i) => { if (i.rayon !== "placard" && MEME_ACHAT[cleAchat(i.achat || i.nom)]) i.achat = memeAchat(i.achat || i.nom); }));
  // Les listes déjà commencées gardent leurs coches.
  (() => {
    const p = lire("plans", {}); let change = false;
    Object.values(p).forEach((pl) => ["coches", "jaiDeja", "forcer", "subst", "ranges"].forEach((k) => Object.keys((pl && pl[k]) || {}).forEach((c) => {
      const j = c.lastIndexOf("|"), n = j > 0 && MEME_ACHAT[c.slice(0, j)]; if (!n) return;
      const nv = cleAchat(n) + c.slice(j); if (nv !== c) { if (pl[k][nv] == null) pl[k][nv] = pl[k][c]; delete pl[k][c]; change = true; }
    })));
    if (change) ecrire("plans", p);
  })();
  const parId = (id) => R.find((r) => r.id === id);
  function garderPosition(f) { const y = scrollY; f(); scrollTo(0, y); }

  /* ================= Date et heure ================= */
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const cleJour = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const depuisCle = (k) => { const [a, m, j] = k.split("-").map(Number); return new Date(a, m - 1, j); };
  const aujourdhui = () => cleJour(new Date());
  const moisActuel = () => new Date().getMonth() + 1;

  // Le bon repas selon l'heure du téléphone.
  function momentDuJour(d) {
    d = d || new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    if (h >= 5 && h < 10.5) return { id: "matin", titre: "Ce matin", question: "Un bon petit-déjeuner ?", cat: "petitdej", slot: "matin" };
    if (h >= 10.5 && h < 14.5) return { id: "midi", titre: "Ce midi", question: "Qu'est-ce qu'on mange ce midi ?", cat: "plat", slot: "midi" };
    if (h >= 14.5 && h < 17.5) return { id: "gouter", titre: "Pour le goûter", question: "Une petite faim ?", cat: "gouter", slot: null };
    if (h >= 17.5 && h < 22) return { id: "soir", titre: "Ce soir", question: "Qu'est-ce qu'on mange ce soir ?", cat: "plat", slot: "soir" };
    return { id: "nuit", titre: "Demain matin", question: "Pour bien commencer la journée", cat: "petitdej", slot: null };
  }
  const salutation = () => { const h = new Date().getHours(); return h >= 5 && h < 18 ? "Bonjour" : "Bonsoir"; };

  /* ================= Recettes : catégories ================= */
  const TYPES = { petitdej: "Petit-déj", entree: "Entrée", plat: "Plat", dessert: "Dessert", gouter: "Goûter", cocktail: "Cocktail", bebe: "Bébé" };
  const NOTES = { petitdej: "Petit-déjeuner", entree: "Entrée", dessert: "Dessert", gouter: "Goûter", cocktail: "Cocktail", bebe: "Bébé", plat: "Plat plaisir" };
  const COLLECTIONS = [
    { id: "petitdej", titre: "Petits-déjeuners", photo: "pancakes-banane", test: (r) => r.categorie === "petitdej" },
    { id: "entree", titre: "Entrées", photo: "salade-carottes-orange", test: (r) => r.categorie === "entree" },
    { id: "plat", titre: "Plats", photo: "pates-poulet-brocoli", test: (r) => r.categorie === "plat" },
    { id: "dessert", titre: "Desserts", photo: "fondant-chocolat", test: (r) => r.categorie === "dessert" },
    { id: "gouter", titre: "Goûters", photo: "cookies-avoine", test: (r) => r.categorie === "gouter" },
    { id: "burger", titre: "Burgers", photo: "burger-raclette", test: (r) => !!r.burger },
    { id: "cocktail", titre: "Cocktails", photo: "mojito", test: (r) => r.categorie === "cocktail" },
    { id: "fetes", titre: "Fêtes", photo: "buche-chocolat", test: (r) => !!r.fete },
    { id: "flemme", titre: "J'ai la flemme", photo: "omelette-champignons", test: (r) => !!r.flemme },
  ];
  const COLL = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]));
  const FETES = [
    { id: "noel", titre: "Noël", emoji: "🎄", debut: "11-20", fin: "12-25" },
    { id: "nouvelan", titre: "Nouvel An", emoji: "🥂", debut: "12-26", fin: "01-02" },
    { id: "epiphanie", titre: "Galette des rois", emoji: "👑", debut: "01-03", fin: "01-19" },
    { id: "chandeleur", titre: "Chandeleur", emoji: "🥞", debut: "01-20", fin: "02-02" },
    { id: "saintvalentin", titre: "Saint-Valentin", emoji: "💝", debut: "02-03", fin: "02-14" },
    { id: "paques", titre: "Pâques", emoji: "🐣", debut: "03-20", fin: "04-25" },
    { id: "fetemeres", titre: "Fête des mères et des pères", emoji: "💐", debut: "05-10", fin: "06-21" },
    { id: "ete", titre: "Repas d'été entre amis", emoji: "☀️", debut: "06-22", fin: "08-31" },
    { id: "halloween", titre: "Halloween", emoji: "🎃", debut: "10-15", fin: "10-31" },
    { id: "anniversaire", titre: "Anniversaires", emoji: "🎂", debut: "", fin: "" },
  ];
  const DIFFICULTE = ["", "Facile", "Moyen", "Un peu technique"];
  const equilibre = (r) => !!(r.legume && r.proteine && r.feculent);
  const fmtDuree = (m) => (m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : ""));
  const sucree = (r) => ["dessert", "gouter", "cocktail", "petitdej"].includes(r.categorie);
  const TOUJOURS_LA = ["oignon", "pomme de terre", "carotte", "champignons", "banane", "citron"];
  const principaux = (r) => r.ingredients.filter((i) => i.produit && !TOUJOURS_LA.includes(i.produit) && (SAISON.legumes[i.produit] || SAISON.fruits[i.produit]));
  const deSaison = (r) => principaux(r).some((i) => estDeSaison(i.produit));
  const ingSaison = (i) => i.produit && !TOUJOURS_LA.includes(i.produit) && estDeSaison(i.produit);
  const texteRecette = (r) => norm(r.titre + " " + (r.titreSans || "") + " " + r.ingredients.map((i) => i.nom + " " + (i.achat || "")).join(" "));
  // Si la miniature manque, on prend la grande photo ; sinon on cache l'image.
  window.pasDePhoto = (img) => { if (/\/img\/[mt]\//.test(img.src)) { img.src = img.src.replace(/\/img\/[mt]\//, "/img/"); return; } const p = img.parentNode; if (p) p.classList.add("sans-photo"); img.remove(); };
  const photoDe = (id) => { const r = parId(id); return r ? r.photo : ""; };

  /* ================= Préférences, favoris, avis ================= */
  const favoris = () => lire("favoris", []);
  const estFavori = (id) => favoris().includes(id);
  const basculerFavori = (id) => { const f = favoris(); ecrire("favoris", f.includes(id) ? f.filter((x) => x !== id) : f.concat(id)); };
  const avisDe = (id) => lire("avis", {})[id] || { up: 0, down: 0 };
  const DEGOUTS = [
    { id: "poisson", titre: "le poisson", re: /poisson|saumon|thon|cabillaud|colin|crevette/ },
    { id: "champignons", titre: "les champignons", re: /champignon/ },
    { id: "poireaux", titre: "les poireaux", re: /poireau/ },
    { id: "chou", titre: "le chou", re: /\bchou\b(?!-fleur)/ },
    { id: "chou-fleur", titre: "le chou-fleur", re: /chou-fleur/ },
    { id: "epinards", titre: "les épinards", re: /epinard/ },
    { id: "brocoli", titre: "le brocoli", re: /brocoli/ },
    { id: "courge", titre: "la courge", re: /courge|potiron|butternut/ },
    { id: "poivron", titre: "les poivrons", re: /poivron/ },
    { id: "lentilles", titre: "les lentilles", re: /lentille/ },
    { id: "pois-chiches", titre: "les pois chiches", re: /pois chiche/ },
    { id: "porc", titre: "le porc (jambon, lardons)", re: /jambon|lardon|porc|filet mignon/ },
    { id: "chevre", titre: "le chèvre", re: /chevre/ },
    { id: "avocat", titre: "l'avocat", re: /avocat/ },
    { id: "olives", titre: "les olives", re: /\bolives\b/ },
    { id: "crevettes", titre: "les crevettes", re: /crevette/ },
  ];
  const profil = () => lire("profil", null);
  const nAimePas = (r) => {
    const g = lire("reglages", null) || profil(); if (!g) return false; const t = texteRecette(r);
    return (g.nAimePas || []).some((d) => { const x = DEGOUTS.find((y) => y.id === d); return x && x.re.test(t); })
      || (g.autres || []).some((w) => w && t.includes(norm(w).replace(/s$/, "")));
  };
  // Tu ne veux pas de pois chiches : jamais proposés.
  const PAS_DE_POIS_CHICHES = (r) => /pois chiche|houmous|falafel/.test(texteRecette(r));
  const exclue = (r) => PAS_DE_POIS_CHICHES(r) || nAimePas(r) || !!lire("ecartes", {})[r.id] || avisDe(r.id).down >= 2;

  /* ================= Quantités ================= */
  function formatQte(q, u, facteur) {
    let v = q * facteur;
    if ((u === "g" || u === "cl") && v > 20) v = Math.round(v / 5) * 5;
    else if (v > 1 && !u) v = Math.round(v * 2) / 2;
    else v = Math.max(0.25, Math.round(v * 4) / 4);
    let n;
    if (v === 0.5) n = "½";
    else if (v === 0.25) n = "¼";
    else if (v === 0.75) n = "¾";
    else if (v % 1 === 0.5) n = Math.floor(v) + " ½";
    else if (v % 1 === 0.25) n = Math.floor(v) + " ¼";
    else if (v % 1 === 0.75) n = Math.floor(v) + " ¾";
    else n = String(Math.round(v * 10) / 10).replace(".", ",");
    if (u && v > 1 && /^(boîte|boite|poignée|tranche|gousse|sachet|pot|brique|feuille|botte|pincée|verre|tasse|bocal|barquette)$/.test(u)) u += "s";
    return u ? n + " " + u : n;
  }
  const qteLigne = (l) => (l.txt != null ? l.txt : l.parts ? l.parts.map((x) => formatQte(x.q, x.u, 1)).join(" + ") : l.q ? formatQte(l.q, l.u, 1) : "");
  /* ================= Quantités qu'on trouve en magasin ================= */
  // On additionne tout dans une unité de base, puis on arrondit au paquet vendu.
  function totaux(l) {
    const t = { g: 0, cl: 0, pc: 0, cas: 0, cac: 0, poignee: 0, tranche: 0, rondelle: 0, autre: 0 };
    (l.parts || [{ q: l.q, u: l.u }]).forEach(({ q, u }) => {
      const v = norm(u || "").replace(/s$/, "");
      if (v === "g") t.g += q; else if (v === "kg") t.g += q * 1000;
      else if (v === "cl") t.cl += q; else if (v === "l" || v === "litre") t.cl += q * 100;
      else if (v === "c. a soupe") t.cas += q; else if (v === "c. a cafe") t.cac += q;
      else if (v === "poignee") t.poignee += q; else if (v === "tranche") t.tranche += q;
      else if (v === "rondelle") t.rondelle += q; else if (v === "noisette") t.g += q * 10;
      else if (v === "carre") t.g += q * 5; else if (v === "trait") t.cl += q;
      else if (v === "" || v === "boite" || v === "portion" || v === "gousse" || v === "sachet") t.pc += q;
      else t.autre += q;
    });
    return t;
  }
  const paquets = (total, taille, un, plusieurs) => { const n = Math.max(1, Math.ceil(total / taille - 0.001)); return n === 1 ? "1 " + un : n + " " + (plusieurs || un); };
  const poids = (g, pas) => { const v = Math.max(pas, Math.ceil(g / pas - 0.001) * pas); return v >= 1000 ? String(Math.round(v / 100) / 10).replace(".", ",") + " kg" : v + " g"; };
  const pieces = (n, mot) => { const k = Math.max(1, Math.ceil(n - 0.001)); return mot ? k + " " + mot : String(k); };
  // [mots du nom, règle] : la règle reçoit les totaux et renvoie le texte, ou { placard: true, txt }.
  const ACHATS = [
    [/^beurre/, () => ({ placard: true, txt: "1 plaquette" })],
    [/^(ail|gousse)/, () => "1 tête"],
    [/oeufs?$/, (t) => (t.pc <= 6 ? "1 boîte de 6" : paquets(t.pc, 12, "boîte de 12", "boîtes de 12"))],
    [/^radis/, (t) => paquets(t.pc, 15, "botte", "bottes")],
    [/biscuits/, (t) => paquets(t.pc, 24, "paquet", "paquets")],
    [/petits oeufs/, () => "1 sachet"],
    [/lasagnes/, () => "1 boîte"],
    [/fromage fondu/, (t) => paquets(t.pc, 8, "boîte", "boîtes")],
    [/huile|cacao|ras el|sucre|chapelure|maizena|mayonnaise|bouillon|levure|badiane|cannelle|cafe$|gelatine|sauce soja|moutarde/, () => ({ placard: true, txt: "" })],
    [/ciboulette|persil|menthe|romarin|basilic|coriandre|aneth/, () => "1 bouquet"],
    [/gingembre/, () => "1 morceau"],
    [/^salade/, (t) => (t.poignee ? paquets(t.poignee, 6, "salade", "salades") : pieces(t.pc, ""))],
    [/mache|jeunes pousses/, (t) => paquets(t.poignee + t.g / 30, 4, "sachet", "sachets")],
    [/carottes rapees/, (t) => paquets(t.poignee, 4, "barquette", "barquettes")],
    [/epinards frais/, (t) => paquets(t.g + t.poignee * 30, 200, "sachet (200 g)", "sachets (200 g)")],
    [/^brocoli/, (t) => pieces(t.pc + t.g / 400)],
    [/^chou-fleur/, (t) => pieces(t.pc + t.g / 800)],
    [/^courge/, (t) => pieces(t.pc + t.g / 1000)],
    [/^courgette/, (t) => pieces(t.pc + t.g / 200)],
    [/^patates? douces?/, (t) => pieces(t.pc + t.g / 300)],
    [/^carottes?$/, (t) => (t.g ? poids(t.g + t.pc * 100, 500) : pieces(t.pc))],
    [/^pommes de terre/, (t) => (t.g ? poids(t.g + t.pc * 150, 1000) : pieces(t.pc))],
    [/tomates cerises/, (t) => paquets(t.pc + t.g / 12, 20, "barquette (250 g)", "barquettes (250 g)")],
    [/^tomates$/, (t) => (t.g ? poids(t.g + t.pc * 120, 500) : pieces(t.pc))],
    [/champignons/, (t) => (t.g ? paquets(t.g + t.pc * 20, 250, "barquette (250 g)", "barquettes (250 g)") : paquets(t.pc, 12, "barquette (250 g)", "barquettes (250 g)"))],
    [/^(cerises|fraises)$/, (t) => paquets(t.g, 500, "barquette (500 g)", "barquettes (500 g)")],
    [/^concombre/, (t) => pieces(t.pc + t.rondelle / 20)],
    [/^oranges/, (t) => pieces(t.pc + t.cl / 8 + t.rondelle / 8)],
    [/^pamplemousse/, (t) => pieces(t.pc + t.cl / 15)],
    [/^citron/, (t) => pieces(t.pc + t.autre)],
    [/tomates concassees/, (t) => paquets(t.pc * 400 + t.g + t.cas * 15, 400, "boîte (400 g)", "boîtes (400 g)")],
    [/coulis de tomate|sauce tomate/, () => "1 bocal"],
    [/\(boite\)|^petite boite|thon au naturel/, (t) => paquets(t.pc + t.cas / 6 + t.g / 140, 1, "boîte", "boîtes")],
    [/sirop|rhum|vodka|gin$|tequila|curacao|cointreau|aperol|prosecco|cremant|vin rouge|cassis/, () => "1 bouteille"],
    [/lait de coco/, (t) => paquets(t.cl, 40, "boîte (40 cl)", "boîtes (40 cl)")],
    [/^lait$/, (t) => paquets(t.cl, 100, "bouteille (1 L)", "bouteilles (1 L)")],
    [/creme/, (t) => paquets(t.cl + t.cas * 1.5, 20, "pot (20 cl)", "pots (20 cl)")],
    [/^jus|eau gazeuse|limonade|tonic|ginger beer/, (t) => paquets(t.cl, 100, "bouteille (1 L)", "bouteilles (1 L)")],
    [/riz cuit/, (t) => pieces(t.pc, t.pc > 1 ? "sachets" : "sachet")],
    [/pates|spaghetti|riz|semoule|lentilles corail|lentilles vertes|flocons d'avoine|muesli|maïs a pop|mais a pop/, (t) => paquets(t.g + t.cas * 10, 500, "paquet (500 g)", "paquets (500 g)")],
    [/nouilles/, (t) => paquets(t.g + t.pc * 80, 250, "paquet (250 g)", "paquets (250 g)")],
    [/gnocchis/, (t) => paquets(t.g, 500, "paquet (500 g)", "paquets (500 g)")],
    [/chocolat .*patissier/, (t) => paquets(t.g, 200, "tablette (200 g)", "tablettes (200 g)")],
    [/pepites/, (t) => paquets(t.g + t.poignee * 30, 100, "sachet (100 g)", "sachets (100 g)")],
    [/noix|pistaches|dattes|raisins secs|speculoos|corn flakes|chataignes/, (t) => paquets(t.g + t.poignee * 25 + t.cas * 10, 250, "paquet", "paquets")],
    [/beurre de cacahuete|olives|cornichons/, () => "1 pot"],
    [/filets de poisson/, (t) => paquets(t.g + t.pc * 120, 400, "boîte (400 g)", "boîtes (400 g)")],
    [/surgele/, (t) => paquets(t.g + t.poignee * 50 + t.pc * 120, 1000, "sachet (1 kg)", "sachets (1 kg)")],
    [/fromage blanc/, (t) => paquets(t.g + t.cas * 30, 500, "pot (500 g)", "pots (500 g)")],
    [/fromage frais/, (t) => paquets(t.g + t.cas * 30 + t.pc * 30, 150, "pot (150 g)", "pots (150 g)")],
    [/rape|parmesan/, (t) => paquets(t.g + t.cas * 10, 200, "sachet (200 g)", "sachets (200 g)")],
    [/ricotta|mascarpone/, (t) => paquets(t.g + t.cas * 30, 250, "pot (250 g)", "pots (250 g)")],
    [/feta|chevre/, (t) => paquets(t.g + t.rondelle * 30 + t.pc * 180, 200, "paquet", "paquets")],
    [/mozzarella/, (t) => pieces(t.pc + t.g / 125, t.pc + t.g / 125 > 1 ? "boules" : "boule")],
    [/lardons|des de jambon/, (t) => paquets(t.g, 150, "barquette (150 g)", "barquettes (150 g)")],
    [/crevettes/, (t) => paquets(t.g, 200, "barquette (200 g)", "barquettes (200 g)")],
    [/emince/, (t) => paquets(t.g, 150, "barquette (150 g)", "barquettes (150 g)")],
    [/boeuf hache/, (t) => poids(t.g, 250)],
    [/boeuf a braiser/, (t) => poids(t.g, 250)],
    [/blancs de poulet/, (t) => pieces(t.pc + t.g / 150)],
    [/jambon|saumon fume|fromage en tranches|cheddar|raclette|blanc de poulet/, (t) => paquets(t.tranche + t.pc, 4, "paquet de 4 tranches", "paquets de 4 tranches")],
    [/^pain de mie/, () => "1 paquet"],
    [/^pain complet|^baguette/, (t) => paquets(t.tranche + t.pc, 12, "pain", "pains")],
    [/pains a burger|muffins anglais|bagels/, (t) => paquets(t.pc, 4, "paquet de 4", "paquets de 4")],
    [/tortilla|wrap|galettes|crepes/, (t) => paquets(t.pc, 6, "paquet", "paquets")],
    [/yaourt|compote/, (t) => paquets(t.pc, 4, "pack de 4", "packs de 4")],
    [/steaks haches/, (t) => paquets(t.pc, 2, "barquette de 2", "barquettes de 2")],
    [/saucisses/, (t) => paquets(t.pc, 4, "paquet de 4", "paquets de 4")],
    [/^pate /, (t) => pieces(t.pc, t.pc > 1 ? "rouleaux" : "rouleau")],
  ];
  // Texte « en magasin » d'une ligne de courses (et rayon « chez toi » pour les produits de base).
  function enMagasin(l) {
    if (l.rayon === "placard" || l.cdm || l.ajout || l.bonus != null) return;
    const n = norm(l.nom), t = totaux(l);
    const regle = ACHATS.find(([re]) => re.test(n));
    let r = regle ? regle[1](t) : null;
    if (r && typeof r === "object") { l.rayon = "placard"; l.txt = r.txt; return; }
    if (r == null) {
      // Par défaut : pièces arrondies à l'unité, poids arrondis, le reste « 1 paquet ».
      if (t.g && !t.pc) r = l.rayon === "legumes" ? poids(t.g, 100) : poids(t.g, 50);
      else if (t.cl && !t.pc) r = "1 bouteille";
      else if (t.pc && !t.g && !t.cl && !t.cas && !t.cac && !t.poignee && !t.tranche) r = pieces(t.pc);
      else r = "1 paquet";
    }
    l.txt = r;
  }

  const ingredientsDe = (r, avecAlcool) => r.ingredients.filter((i) => !i.seulement || (i.seulement === "alcool") === !!avecAlcool);
  const legumeDe = (i) => { const t = norm(i.nom + " " + (i.achat || "")); return LEGUMES.find((l) => l.mots.some((m) => t.includes(norm(m)))); };

  /* ================= Cartes ================= */
  function pastilles(r) {
    return `<span class="pastilles">
      ${r.categorie === "bebe" ? `<span class="pastille-age">${esc(maj(r.ageTexte))}</span>` : ""}
      ${deSaison(r) ? '<span class="pastille-saison">De saison</span>' : ""}
    </span>`;
  }
  function meta(r) { return `${fmtDuree(r.duree)} · ${DIFFICULTE[r.difficulte || 1]}`; }
  // Une ou deux étiquettes utiles, jamais le nombre de personnes.
  function etiquettesCarte(r) {
    if (r.categorie === "bebe") return r.texture ? [r.texture] : [];
    const t = [];
    if (r.categorie === "cocktail") {
      if (r.leger) t.push("🍃 Peu sucré");
      if (r.vueCocktail === "sans" || !r.alcool) t.push("🧒 Enfants OK"); else if (r.vueCocktail === "avec") t.push("🍸 Adultes"); else t.push("Avec ou sans alcool");
      return t;
    }
    if (r.flemme) t.push("Flemme");
    if (r.plaisir) t.push("Plaisir");
    if (r.alcool) t.push("Avec ou sans alcool");
    return t.slice(0, 2);
  }
  function carteHTML(r) {
    const et = etiquettesCarte(r);
    return `
      <a class="carte" href="#/r/${r.id}">
        <div class="carte-photo">
          <img src="${photoMini(r.photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async">
          ${pastilles(r)}
          <span class="duree">${meta(r)}</span>
        </div>
        <div class="carte-texte">
          <h2>${esc(r.titre)}</h2>
          ${et.length ? `<ul class="trio">${et.map((e) => `<li class="${e === "Flemme" ? "flemme" : e === "Plaisir" ? "plaisir" : ""}">${esc(e)}</li>`).join("")}</ul>` : ""}
        </div>
      </a>`;
  }
  function miniCarte(r, sous) {
    return `<a class="mini" href="#/r/${r.id}">
      <div class="mini-photo"><img src="${photoMini(r.photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async">${deSaison(r) ? '<span class="pastille-saison">De saison</span>' : ""}</div>
      <strong>${esc(r.titre)}</strong>
      <span>${sous || fmtDuree(r.duree) + " · " + DIFFICULTE[r.difficulte || 1]}</span>
    </a>`;
  }
  // Miniature légère (480 px) pour les listes ; la grande photo reste pour la fiche.
  const photoMini = (p) => (p && /^img\/[^/]+\.jpg$/.test(p) ? p.replace("img/", "img/m/") : p);
  // Vignette carrée très légère (240 px, ~8 Ko) pour les listes.
  const photoPetite = (p) => (p && /^img\/[^/]+\.jpg$/.test(p) ? p.replace("img/", "img/t/") : p);
  function ligneRecette(r, sous) {
    return `<a class="ligne-recette" href="#/r/${r.id}">
      <img src="${photoMini(r.photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async">
      <span><strong>${esc(r.titre)}</strong><small>${sous || meta(r)}</small></span>
      ${ICONE_CHEVRON}
    </a>`;
  }
  const vide = (t) => `<p class="vide" style="margin:0 20px">${t || "Aucune recette ici pour l'instant."}</p>`;
  const entete = (titre, sous, retour) => `
    <header class="entete">
      ${retour ? `<a class="bouton-rond" href="${retour}" aria-label="Retour">${ICONE_RETOUR}</a>` : ""}
      <div style="flex:1;${retour ? "margin-left:14px" : ""}"><h1 class="${retour ? "h1-cat" : ""}">${titre}</h1>${sous ? `<p>${sous}</p>` : ""}</div>
    </header>`;

  const svgi = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICO = {
    photo: svgi('<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>'),
    frigo: svgi('<path d="M4 3h9v18H4zM4 10h9M7 6v1.500M7 13v3M13 3l6 2.500v13l-6 2.500M16 9v2"/>'), // frigo ouvert
    son: svgi('<path d="M4 10v4h3l5 4V6L7 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),
    muet: svgi('<path d="M4 10v4h3l5 4V6L7 10zM16 9.500l5 5M21 9.500l-5 5"/>'),
    panier: svgi('<path d="M4 9h16l-1.6 10H5.600zM8.500 9 11 4M15.500 9 13 4"/>'),
    options: svgi('<circle cx="5" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="19" cy="12" r="1.400"/>'),
  };

  /* ================= Fêtes ================= */
  function feteEnCours() {
    const d = new Date(), j = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const dedans = (f) => f.debut && (f.debut <= f.fin ? j >= f.debut && j <= f.fin : j >= f.debut || j <= f.fin);
    return FETES.find((x) => dedans(x) && R.some((r) => r.fete === x.id)) || null;
  }
  // Nombre de jours avant la prochaine fois que la fête commence (0 si on est dedans). Sans date : tout à la fin.
  function joursAvantFete(f) {
    if (!f.debut) return 999;
    const d = new Date(); d.setHours(0, 0, 0, 0);
    const [m1, j1] = f.debut.split("-").map(Number), [m2, j2] = f.fin.split("-").map(Number);
    for (const an of [d.getFullYear() - 1, d.getFullYear(), d.getFullYear() + 1]) {
      const deb = new Date(an, m1 - 1, j1), fin = new Date(an + (m2 < m1 ? 1 : 0), m2 - 1, j2);
      if (d >= deb && d <= fin) return 0;
      if (deb > d) return Math.round((deb - d) / 86400000);
    }
    return 999;
  }
  function feteProchaine() {
    const l = FETES.filter((f) => f.debut && R.some((r) => r.fete === f.id));
    return l.sort((a, b) => joursAvantFete(a) - joursAvantFete(b))[0] || null;
  }
  // Recette d'une fête qui n'est pas en ce moment (ex. Halloween en décembre) : on ne la propose pas.
  function horsFete(r) {
    if (!["halloween", "paques", "noel", "nouvelan"].includes(r.fete)) return false;
    const fe = feteEnCours(); return !fe || fe.id !== r.fete;
  }
  function banniereFete() {
    const f = feteEnCours(); if (!f) return "";
    const l = R.filter((r) => r.fete === f.id);
    return `<a class="banniere-fete" href="#/c/fetes">
      <img src="${photoMini(l[0].photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async">
      <span><strong>${f.emoji} ${f.titre} approche</strong>${l.length} idées pour les fêtes</span>
    </a>`;
  }

  /* ================= Accueil ================= */
  // Graine du jour : les suggestions changent chaque jour mais restent stables dans la journée.
  function melangeDuJour(liste, sel) {
    let s = 0; for (const c of aujourdhui() + sel) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    const alea = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    return liste.map((r) => ({ r, k: alea() - (deSaison(r) ? 0.5 : 0) - avisDe(r.id).up * 0.2 })).sort((a, b) => a.k - b.k).map((x) => x.r);
  }

  /* ================= Pages de catégorie ================= */
  // Menus de fêtes complets et simples, avec ce qu'on prépare la veille et le jour même.
  const MENUS_FETES = {
    noel: { recettes: ["veloute-potiron-chataigne", "poulet-marrons", "gratin-dauphinois", "buche-chocolat", "chocolat-chaud"],
      veille: ["Fais la bûche : elle doit passer la nuit au frigo pour bien prendre.", "Prépare le velouté et garde-le au frigo dans une casserole fermée.", "Fais les courses de fruits frais et du pain."],
      jour: ["Le matin : fais le gratin dauphinois (environ 1 h 15) ; il se réchauffe très bien.", "1 h 30 avant le repas : lance le poulet aux marrons.", "Pendant que le poulet repose : réchauffe le gratin au four et le velouté à feu doux.", "Au dessert : sors la bûche 15 min avant et fais le chocolat chaud."] },
    nouvelan: { recettes: ["verrines-avocat-crevettes", "filet-mignon-moutarde", "risotto-champignons", "mousse-chocolat"],
      veille: ["Fais la mousse au chocolat : elle a besoin d'une nuit au frigo.", "Coupe les champignons et l'oignon du risotto, garde-les dans une boîte au frigo."],
      jour: ["Juste avant l'apéro : prépare les verrines (l'avocat noircit s'il attend).", "45 min avant le plat : lance le filet mignon.", "25 min avant : fais le risotto en remuant souvent."] },
    epiphanie: { recettes: ["galette-des-rois", "chocolat-chaud"],
      veille: ["Prépare la frangipane et garde-la au frigo dans une boîte fermée.", "Vérifie que tu as une fève (ou un haricot sec, ou une amande entière)."],
      jour: ["1 h avant : sors la frangipane et la pâte feuilletée.", "45 min avant : monte la galette et enfourne-la.", "Sers la galette tiède avec un chocolat chaud. N'oublie pas la couronne !"] },
    chandeleur: { recettes: ["galette-complete", "crepes-sucrees"],
      veille: ["Prépare la pâte à crêpes : elle est meilleure après une nuit au frigo (couverte)."],
      jour: ["Sors la pâte 30 min avant et mélange-la.", "Fais d'abord les galettes complètes, puis les crêpes sucrées au dessert."] },
    paques: { recettes: ["oeufs-mimosa", "gigot-flageolets", "nids-paques"],
      veille: ["Fais cuire les œufs durs (10 min), refroidis-les et garde-les au frigo.", "Prépare les nids de Pâques : ils doivent durcir au frais."],
      jour: ["2 h avant : sors le gigot du frigo.", "1 h 15 avant : enfourne le gigot (environ 1 h).", "30 min avant : prépare les œufs mimosa.", "Pendant que le gigot repose : réchauffe les flageolets."] },
    saintvalentin: { recettes: ["salade-chevre-chaud", "pates-saumon-epinards", "fondant-chocolat", "cosmopolitan"],
      veille: ["Fais les courses, et le fondant au chocolat : il est encore meilleur le lendemain (garde-le au frigo, sors-le 30 min avant).", "Prépare la vinaigrette de la salade dans un petit pot fermé."],
      jour: ["30 min avant : lave la salade, mets les toasts de chèvre sur une plaque.", "20 min avant : lance les pâtes au saumon.", "Juste avant de passer à table : passe le chèvre au four (5 min).", "Au dessert : réchauffe le fondant 10 secondes au micro-ondes si tu l'aimes coulant."] },
    fetemeres: { recettes: ["salade-betterave-feta", "poulet-roti-legumes", "fraises-menthe", "limonade-maison"],
      veille: ["Fais la limonade maison et garde-la au frigo.", "Épluche et coupe les légumes du poulet, garde-les dans une boîte fermée au frigo."],
      jour: ["1 h 30 avant : enfourne le poulet et ses légumes.", "30 min avant : prépare la salade betterave-feta.", "Pendant le repas : coupe les fraises avec la menthe (pas trop tôt, sinon elles ramollissent)."] },
    ete: { recettes: ["gaspacho", "taboule", "burger-mexicain", "clafoutis-cerises", "sangria"],
      veille: ["Fais le gaspacho : il doit être bien froid.", "Fais le taboulé : la semoule gonfle et prend le goût pendant la nuit.", "Fais le clafoutis, il se mange froid ou tiède.", "Prépare la sangria (avec ou sans alcool) et laisse les fruits macérer au frigo."],
      jour: ["1 h avant : forme les steaks des burgers et coupe les garnitures.", "Quand les invités arrivent : sers le gaspacho bien frais.", "15 min avant le plat : cuis les burgers (poêle, plancha ou barbecue) jusqu'à ce qu'il n'y ait plus de rose au centre.", "Sors le clafoutis du frigo en début de repas."] },
    halloween: { recettes: ["soupe-sorciere", "pizzas-momies", "mandarines-citrouilles"],
      veille: ["Prépare la soupe de la sorcière et garde-la au frigo."],
      jour: ["1 h avant : décore les mandarines-citrouilles avec les enfants.", "30 min avant : prépare et enfourne les pizzas momies.", "Réchauffe la soupe pendant la cuisson des pizzas."] },
    anniversaire: { recettes: ["cake-sale", "rillettes-thon", "gateau-anniversaire", "brochettes-fruits"],
      veille: ["Fais le gâteau d'anniversaire (sans la décoration) et le cake salé.", "Prépare les rillettes de thon et garde-les au frigo."],
      jour: ["Le matin : décore le gâteau.", "1 h avant : coupe le cake salé en cubes.", "Juste avant : prépare les brochettes de fruits (sinon les fruits brunissent)."] },
  };
  function menuFeteHTML(id) {
    const m = MENUS_FETES[id]; if (!m) return "";
    const rs = m.recettes.map(parId).filter(Boolean); if (!rs.length) return "";
    return `<div class="menu-fete"><p class="menu-titre">🍽️ Le menu complet</p>
      <ol class="menu-liste">${rs.map((r) => `<li><a href="#/r/${r.id}">${esc(r.categorie === "cocktail" && r.titreSans ? r.titreSans : r.titre)}</a> <small>${({ entree: "Entrée", plat: "Plat", dessert: "Dessert", gouter: "Goûter", cocktail: "Boisson" })[r.categorie] || ""}</small></li>`).join("")}</ol>
      <div class="menu-quand"><strong>📅 La veille</strong><ul>${m.veille.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
      <div class="menu-quand"><strong>⏰ Le jour même</strong><ul>${m.jour.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
      <button class="gros-bouton secondaire" data-menu-courses="${id}">🛒 Tout le menu dans mes courses</button></div>`;
  }
  function categorie(c) {
    const toutes = R.filter(c.test);
    const liste = toutes;
    let corps, intro = "";
    if (c.id === "fetes") {
      const f0 = feteEnCours(), proche = feteProchaine();
      const ouvertes = lireS("fetesOuvertes", null) || (proche ? [proche.id] : []);
      const ordre = FETES.slice().sort((a, b) => joursAvantFete(a) - joursAvantFete(b));
      corps = ordre.map((f) => {
        const duMenu = (MENUS_FETES[f.id] || { recettes: [] }).recettes;
        const l = R.filter((r) => r.fete === f.id || duMenu.includes(r.id)).sort((a, b) => (duMenu.indexOf(a.id) + 1 || 99) - (duMenu.indexOf(b.id) + 1 || 99));
        if (!l.length) return "";
        const j = joursAvantFete(f);
        const quand = f0 && f.id === f0.id ? "C'est bientôt !" : j < 400 ? (j <= 31 ? `dans ${j} jours` : "") : "";
        return `<details class="bloc-fete" data-fete="${f.id}"${ouvertes.includes(f.id) ? " open" : ""}>
          <summary><span class="bf-emoji" aria-hidden="true">${f.emoji}</span><span class="bf-titre">${f.titre}<small>${l.length} recette${l.length > 1 ? "s" : ""}${quand ? " · " + quand : ""}</small></span></summary>
          ${menuFeteHTML(f.id)}
          <section class="liste">${l.map(carteHTML).join("")}</section>
        </details>`;
      }).join("") || vide();
      intro = `<p class="intro-coll">Touche une fête pour voir ses recettes. ${proche ? `La plus proche, ${proche.titre}, est déjà ouverte.` : ""}</p>`;
    } else if (c.id === "bebe") {
      intro = encartBebe(true);
      const ages = [...new Set(toutes.map((r) => r.age))].sort((a, b) => a - b);
      corps = ages.map((a) => {
        const l = toutes.filter((r) => r.age === a);
        return `<h2 class="sous-titre">${maj(l[0].ageTexte)}</h2><section class="liste">${l.map(carteHTML).join("")}</section>`;
      }).join("");
    } else {
      if (c.id === "flemme") intro = `<p class="intro-coll">15 minutes maximum, 5 ingrédients maximum, très peu de vaisselle. Et toujours une assiette équilibrée.</p>`;
      if (c.id === "burger") intro = `<p class="intro-coll">Des burgers qui changent du classique : pains, sauces et garnitures différents, toujours faciles.</p>`;
      if (c.id === "cocktail") {
        const avec = lire("alcool", false);
        intro = `<div class="bloc-sem"><div class="segment deux" role="group" aria-label="Avec ou sans alcool">
          <button data-alcool="0" class="${avec ? "" : "oui"}" aria-pressed="${!avec}">🧃 Sans alcool<br><small>enfants OK</small></button>
          <button data-alcool="1" class="${avec ? "oui" : ""}" aria-pressed="${avec}">🍸 Avec alcool<br><small>adultes</small></button></div></div>
          <p class="intro-coll">${avec ? "Pour les adultes. Chaque recette existe aussi sans alcool." : "Des vrais cocktails sans alcool, sympas pour les enfants aussi."}</p>`;
        const l = avec ? liste.filter((r) => r.alcool) : liste;
        corps = l.length ? `<section class="liste">${l.map((r) => carteHTML(Object.assign(Object.create(r), { titre: !avec && r.titreSans ? r.titreSans : r.titre, vueCocktail: avec ? "avec" : "sans" }))).join("")}</section>` : vide();
      } else
      corps = liste.length ? `<section class="liste">${liste.map(carteHTML).join("")}</section>` : vide();
    }
    app.innerHTML = `
      ${entete(c.titre, "", "#/recettes")}
      ${intro}
      ${corps}
      ${c.id === "cocktail" ? '<p class="credits">L\'abus d\'alcool est dangereux pour la santé, à consommer avec modération. Pas d\'alcool pour les enfants ni pendant la grossesse.</p>' : ""}`;
    app.querySelectorAll("[data-alcool]").forEach((b) => (b.onclick = () => { ecrire("alcool", b.dataset.alcool === "1"); garderPosition(() => categorie(c)); }));
    app.querySelectorAll("[data-menu-courses]").forEach((b) => (b.onclick = () => {
      const m = MENUS_FETES[b.dataset.menuCourses], lk = lundiCourses(), p = planDe(lk); if (!p) return;
      const n = (reglages() || {}).pourWE || 4;
      m.recettes.forEach((id) => { const r = parId(id); if (r && !(p.extras || []).some((x) => x.id === id)) p.extras = (p.extras || []).concat({ id, portions: r.categorie === "cocktail" ? n : Math.max(n, 2), alcool: false }); });
      sauverPlan(lk, p); toast(`Menu ajouté à tes courses (${n} pers.) ✓`, 3000); garderPosition(() => categorie(c));
    }));
    app.querySelectorAll("details.bloc-fete").forEach((d) => d.addEventListener("toggle", () => {
      ecrireS("fetesOuvertes", [...app.querySelectorAll("details.bloc-fete[open]")].map((x) => x.dataset.fete));
    }));
  }

  function encartBebe(complet) {
    return `<div class="encart-bebe">
      <strong>👶 Demande toujours l'avis de ton pédiatre</strong>
      ${complet ? `<ul>
        <li>On commence entre <b>4 et 6 mois révolus</b>, jamais avant 4 mois.</li>
        <li>Le lait (maternel ou infantile) reste l'aliment principal jusqu'à 1 an.</li>
        <li><b>Ni sel, ni sucre</b> ajoutés. <b>Pas de miel avant 1 an.</b></li>
        <li>Une cuillère à café d'huile (colza, noix, olive) ou une noisette de beurre dans chaque purée.</li>
        <li>Viande, poisson ou œuf bien cuits : <b>10 g par jour</b> jusqu'à 8 mois (2 cuillères à café), <b>20 g</b> de 8 mois à 1 an.</li>
        <li>Les aliments allergènes (œuf, gluten, arachide en poudre…) peuvent être proposés dès 4-6 mois, sans attendre.</li>
        <li>Textures : lisse au début, écrasée vers 8 mois, petits morceaux fondants vers 10 mois.</li>
      </ul>
      <p>D'après les repères officiels français : Santé publique France, brochure « Pas à pas, votre enfant mange comme un grand », sur mangerbouger.fr. Chaque bébé est différent : suis les conseils de ton pédiatre ou de ton médecin.</p>`
      : `<p>Recette adaptée aux repères officiels (mangerbouger.fr). Chaque bébé est différent : suis toujours les conseils de ton pédiatre ou de ton médecin.</p>`}
    </div>`;
  }

  /* ================= Recherche ================= */
  function recherche() {
    const etat = lireS("recherche", { q: "", coll: "" }), venu = sessionStorage.getItem("retour");
    if (venu && venu !== "#/recherche" && !venu.startsWith("#/r/")) ecrireS("rechercheDe", ["#/", "#/stock"].includes(venu) ? venu : "#/recettes");
    function resultats() {
      const mots = norm(etat.q).split(/\s+/).filter(Boolean);
      let l = R.filter((r) => (etat.coll ? COLL[etat.coll].test(r) : r.categorie !== "bebe"));
      if (mots.length) {
        l = l.filter((r) => { const t = texteRecette(r); return mots.every((m) => t.includes(m)); });
        l.sort((a, b) => mots.every((m) => norm(b.titre).includes(m)) - mots.every((m) => norm(a.titre).includes(m)));
      }
      return l;
    }
    function dessinerResultats() {
      const l = resultats();
      document.getElementById("resultats").innerHTML = `
        <p class="compte">${l.length} recette${l.length > 1 ? "s" : ""}</p>
        ${l.length ? l.map((r) => ligneRecette(r)).join("") : vide("Rien trouvé. Essaie un autre mot.")}`;
    }
    app.innerHTML = `
      ${entete("Rechercher", "", lireS("rechercheDe", "#/recettes"))}
      <div class="champ-recherche">${ICONE_LOUPE}<input id="q" type="search" placeholder="Pâtes, poulet, chocolat…" value="${esc(etat.q)}" autocomplete="off" enterkeyhint="search"></div>
      <div class="filtres colls">
        ${COLLECTIONS.map((c) => `<button class="puce ${etat.coll === c.id ? "oui" : ""}" data-coll="${c.id}">${etat.coll === c.id ? "✓ " : ""}${c.titre}</button>`).join("")}
      </div>
      <section id="resultats" class="resultats"></section>`;
    const q = document.getElementById("q");
    q.oninput = () => { etat.q = q.value; ecrireS("recherche", etat); dessinerResultats(); };
    q.onkeydown = (e) => { if (e.key === "Enter") q.blur(); };
    app.querySelectorAll("[data-coll]").forEach((b) => (b.onclick = () => {
      etat.coll = etat.coll === b.dataset.coll ? "" : b.dataset.coll; ecrireS("recherche", etat); garderPosition(recherche);
    }));
    dessinerResultats();
    if (!etat.q && !etat.coll) setTimeout(() => q.focus(), 50);
  }

  /* ================= Favoris ================= */
  function pageFavoris() {
    const l = favoris().map(parId).filter(Boolean);
    app.innerHTML = `
      ${entete("Mes favoris", "Touche le cœur sur une recette pour la garder ici.", "#/recettes")}
      <section class="resultats">${l.length ? l.map((r) => ligneRecette(r)).join("") : vide("Pas encore de favori.")}</section>`;
  }

  /* ================= Produits à ajouter au stock en un appui ================= */
  const FRIGO = [
    { g: "Légumes et fruits", items: [
      ["carottes", /carotte/], ["courgette", /courgette/], ["tomates", /\btomates?\b(?! concass| en boite)/], ["poireaux", /poireau/], ["brocoli", /brocoli/],
      ["épinards", /epinard/], ["champignons", /champignon/], ["pommes de terre", /pommes? de terre/], ["oignon", /oignon|echalote/], ["courge", /courge|potiron|butternut/],
      ["poivron", /poivron/], ["salade", /salade|mache|roquette|laitue/], ["avocat", /avocat/], ["pommes", /\bpommes?\b(?! de terre)/], ["bananes", /banane/], ["citron", /citron/], ["oranges", /\boranges?\b/], ["clémentines", /clementine/],
    ] },
    { g: "Viande, poisson, œufs", items: [
      ["œufs", /oeuf/], ["poulet", /poulet/], ["steak haché", /steak|boeuf/], ["jambon", /jambon/], ["lardons", /lardon/], ["thon", /\bthon\b/, "thon au naturel"], ["saumon", /saumon/], ["poisson blanc", /poisson blanc|cabillaud|colin/],
    ] },
    { g: "Crèmerie", items: [
      ["fromage râpé", /fromage rape|emmental|parmesan|cheddar|raclette/], ["mozzarella", /mozzarella/], ["chèvre", /chevre/], ["crème", /\bcreme\b/, "crème fraîche"],
      ["lait", /\blait\b(?! de coco)/], ["yaourts", /yaourt/, "yaourts nature"], ["fromage blanc", /fromage blanc/], ["fromage frais", /fromage frais/], ["beurre", /beurre/],
    ] },
    { g: "Placard et surgelés", items: [
      ["pâtes", /\bpates\b|spaghetti/], ["riz", /\briz\b/], ["semoule", /semoule/], ["nouilles", /nouilles/], ["wraps", /tortilla|wrap/, "tortillas (wraps)"], ["pain", /\bpains?\b|baguette|bagel/, "pain complet"],
      ["lentilles", /lentille/], ["haricots rouges", /haricots rouges/], ["maïs", /\bmais\b/], ["tomates en boîte", /tomates concassees|sauce tomate|tomates? en boite/, "tomates concassées"], ["farine", /farine/],
      ["chocolat", /chocolat/], ["flocons d'avoine", /flocons d'avoine/], ["légumes surgelés", /surgele/], ["gnocchis", /gnocchi/],
    ] },
  ];
  const FRIGO_ITEMS = FRIGO.flatMap((g) => g.items);

  /* ================= Fiche recette ================= */
  function fiche(r, nPlan) {
    const base = r.pour || 1;
    const prefPortions = lire("portionsRecette", {});
    let portions = nPlan || prefPortions[r.id] || base;
    let avecAlcool = r.alcool ? lire("alcool", false) : false;
    const c = CREDITS[r.id];
    const retour = sessionStorage.getItem("retour") || "#/";
    let ouvert = null; // ingrédient dont on montre frais / surgelé / boîte

    function dessiner() {
      const ings = ingredientsDe(r, avecAlcool);
      const titre = r.alcool && !avecAlcool ? r.titreSans || r.titre : r.titre;
      const unite = r.categorie === "cocktail" ? (portions > 1 ? "verres" : "verre") : r.categorie === "bebe" ? (portions > 1 ? "portions" : "portion") : "pers.";
      const auPlanning = r.categorie === "plat" || r.categorie === "petitdej" || r.categorie === "entree";
      app.innerHTML = `
        <div class="fiche-photo">
          <img src="${r.photo}" alt="" onerror="pasDePhoto(this)">
          <a class="bouton-rond" href="${retour}" aria-label="Retour">${ICONE_RETOUR}</a>
          <button class="bouton-rond coeur ${estFavori(r.id) ? "oui" : ""}" id="coeur" aria-label="Favori" aria-pressed="${estFavori(r.id)}">${ICONE_COEUR}</button>
        </div>
        <article class="fiche">
          <h1>${esc(titre)}</h1>
          <p class="infos">${fmtDuree(r.duree)} · ${r.etapes.length} étapes · ${DIFFICULTE[r.difficulte || 1]}${r.vaisselle ? " · " + esc(r.vaisselle) : ""}</p>
          ${r.categorie === "bebe" ? `<p class="badges"><span class="badge-age">${esc(maj(r.ageTexte))}</span><span class="badge-texture">${esc(r.texture)}</span></p>${encartBebe(false)}` : ""}
          ${r.alcool ? `
            <div class="segment deux" role="group" aria-label="Version">
              <button data-alcool="0" class="${!avecAlcool ? "oui" : ""}">Sans alcool</button>
              <button data-alcool="1" class="${avecAlcool ? "oui" : ""}">Avec alcool</button>
            </div>
            ${avecAlcool ? '<p class="materiel">Contient de l\'alcool : à consommer avec modération, jamais pour les enfants ni pendant la grossesse.</p>' : '<p class="materiel vert">Version sans alcool : parfaite pour les enfants et pour tout le monde.</p>'}` : ""}
          ${r.flemme ? `<p class="badges"><span class="badge-flemme">⏱ 15 min max</span><span class="badge-flemme">5 ingrédients max</span><span class="badge-flemme">🧽 ${esc(r.vaisselle || "peu de vaisselle")}</span></p>` : ""}
          ${equilibre(r) ? `
            <div class="assiette" aria-hidden="true">
              <div class="p-leg">½ ${esc(r.legume)}</div>
              <div class="p-pro">¼ ${esc(r.proteine)}</div>
              <div class="p-fec">¼ ${esc(r.feculent)}</div>
            </div>
            <p class="legende">${r.pourquoi ? esc(r.pourquoi) : "Ton assiette : moitié légumes, un quart protéine, un quart féculent."}</p>`
          : r.categorie === "bebe" ? `<p class="legende">${esc(r.pourquoi || "")}</p>` : `
            <div class="note-plaisir"><strong>${r.plaisir ? "Plaisir, et c'est assumé" : esc(NOTES[r.categorie])}</strong>${esc(r.pourquoi || "")}</div>`}
          ${r.materiel ? `<p class="materiel"><strong>Matériel :</strong> ${esc(r.materiel)}</p>` : ""}

          <div class="portions">
            <h2>Ingrédients</h2>
            <div class="compteur">
              <button id="moins" aria-label="Moins">−</button>
              <span>${portions} ${unite}</span>
              <button id="plus" aria-label="Plus">+</button>
            </div>
          </div>
          ${ings.some((i) => legumeDe(i)) ? '<p class="aide-fsb">❄️ = touche pour savoir comment le cuire frais, surgelé ou en boîte.</p>' : ""}
          <ul class="ingredients">
            ${ings.map((i, k) => {
              const leg = legumeDe(i);
              return `<li class="${ingSaison(i) ? "saison" : ""}">
                <span class="qte">${formatQte(i.q, i.u, portions / base)}</span>
                <span class="nom">${esc(i.nom)}${ingSaison(i) ? ' <span class="badge-saison">de saison</span>' : ""}${leg ? ` <button class="icone-fsb ${ouvert === k ? "oui" : ""}" data-fsb="${k}" aria-label="Frais, surgelé ou en boîte : temps de cuisson" aria-expanded="${ouvert === k}" title="Frais, surgelé ou en boîte ?">❄️</button>` : ""}
                </span>
              </li>${leg && ouvert === k ? `<li class="ligne-adaptation">${adaptationHTML(leg)}</li>` : ""}`;
            }).join("")}
            ${["plat", "entree"].includes(r.categorie) ? '<li><span class="qte">&nbsp;</span><span class="nom">sel, poivre</span></li>' : ""}
          </ul>

          <h2>Les étapes</h2>
          <ol class="etapes-apercu">
            ${r.etapes.map((e) => `<li>${esc(e.texte)}${e.minutes ? ` <strong>(${e.minutes} min)</strong>` : ""}</li>`).join("")}
          </ol>
          ${["plat", "petitdej", "dessert", "entree"].includes(r.categorie) ? `<h2>Ton avis</h2>${boutonsAvis(r.id)}` : ""}
        </article>
        <div class="fiche actions-fiche" style="padding-top:0">
          <button class="gros-bouton secondaire" id="question-fiche">Une question ?</button>
          ${auPlanning && reglages() ? `<button class="gros-bouton secondaire" id="planifier">Mettre dans ma semaine</button>` : ""}
          <button class="gros-bouton secondaire" id="courses">${dansCourses(r.id) ? "✓ Ingrédients dans mes courses" : "Ajouter les ingrédients à mes courses"}</button>
        </div>
        <div class="barre-action">
          ${(() => { const enc = enCours(); return enc && enc.id === r.id && enc.n > 1 ? `<a class="gros-bouton" href="#/r/${r.id}/${enc.n}">Reprendre à l'étape ${enc.n}</a><a class="lien-recommencer" href="#/r/${r.id}/1">Recommencer depuis le début</a>` : `<a class="lien-recommencer" href="#/r/${r.id}/fin">Déjà mangé</a><a class="gros-bouton" href="#/r/${r.id}/1">Je cuisine</a>`; })()}
        </div>
        ${c ? `<p class="credits">${c.fichier === "Illustration" ? "Illustration" : "Photo"} : ${esc(c.auteur)}, <a href="${c.page}" target="_blank" rel="noopener">${esc(c.licence)}</a></p>` : ""}`;

      ecrireS("cuisine", { id: r.id, portions, alcool: avecAlcool });
      document.getElementById("moins").onclick = () => { if (portions > 1) { portions--; sauver(); } };
      document.getElementById("plus").onclick = () => { if (portions < 20) { portions++; sauver(); } };
      document.getElementById("coeur").onclick = () => { basculerFavori(r.id); garderPosition(dessiner); };
      app.querySelectorAll("[data-alcool]").forEach((b) => (b.onclick = () => { avecAlcool = b.dataset.alcool === "1"; ecrire("alcool", avecAlcool); garderPosition(dessiner); }));
      app.querySelectorAll("[data-fsb]").forEach((b) => (b.onclick = () => { const k = Number(b.dataset.fsb); ouvert = ouvert === k ? null : k; garderPosition(dessiner); }));
      brancherAvis(dessiner);
      document.getElementById("question-fiche").onclick = () => feuilleQuestions(r);
      const pl = document.getElementById("planifier"); if (pl) pl.onclick = () => feuillePlanifier(r, () => garderPosition(dessiner));
      document.getElementById("courses").onclick = () => {
        if (!reglages()) { location.hash = "#/reglages"; return; }
        const lk = lundiCourses(), p = planDe(lk), deja = dansCourses(r.id);
        p.extras = deja ? p.extras.filter((x) => x.id !== r.id) : (p.extras || []).concat({ id: r.id, portions, alcool: avecAlcool });
        sauverPlan(lk, p);
        toast(deja ? "Retiré de tes courses" : "Ajouté à tes courses ✓");
        garderPosition(dessiner);
      };
    }
    function sauver() { const p = lire("portionsRecette", {}); p[r.id] = portions; ecrire("portionsRecette", p); garderPosition(dessiner); }
    dessiner();
    scrollTo(0, 0);
  }
  const dansCourses = (id) => { if (!reglages()) return false; const p = planDe(lundiCourses()); return (p.extras || []).some((x) => x.id === id); };
  // Mettre une recette dans un repas de la semaine (cette semaine ou la suivante).
  function feuillePlanifier(r, apres) {
    const slots = r.categorie === "petitdej" ? [SLOTS[0]] : SLOTS.slice(1);
    const choix = [];
    [lundiCette(), lundiProchaine()].forEach((lk) => { const p = planDe(lk); p.jours.forEach((j) => slots.forEach((s) => { if (j.repas[s.id] && !slotPasse(j.date, s.id)) choix.push({ lk, date: j.date, slot: s }); })); });
    const fond = document.createElement("div");
    fond.className = "feuille-fond";
    fond.innerHTML = `<div class="feuille" role="dialog" aria-label="Mettre dans ma semaine">
      <h2>Quel repas ?</h2>
      ${choix.length ? `<div class="grille-jours">${choix.slice(0, 14).map((c, k) => { const d = depuisCle(c.date); return `<button data-mettre="${k}">${c.date === aujourdhui() ? "Aujourd'hui" : maj(JOURS[d.getDay()]) + " " + d.getDate()}<small>${c.slot.titre}</small></button>`; }).join("")}</div>` : `<p class="aide">Pas de repas libre : tout est déjà passé cette semaine.</p>`}
      <button class="gros-bouton secondaire" id="annuler">Annuler</button>
    </div>`;
    document.body.appendChild(fond);
    const fermer = () => fond.remove();
    fond.onclick = (e) => { if (e.target === fond) fermer(); };
    fond.querySelector("#annuler").onclick = fermer;
    fond.querySelectorAll("[data-mettre]").forEach((b) => (b.onclick = () => {
      const c = choix[Number(b.dataset.mettre)], pl = plans()[c.lk];
      const i = pl.jours.findIndex((x) => x.date === c.date), m = pl.jours[i].repas[c.slot.id];
      const demain = pl.jours[i + 1];
      if (c.slot.id === "soir" && demain && demain.repas.midi && demain.repas.midi.reste) { if (resteOk(r)) demain.repas.midi.id = r.id; else { demain.repas.midi = { id: choisirRepas("midi", demain.date, new Set(idsDuPlan(pl)), new Set(), pl), n: 1 }; m.n = Math.max(1, m.n - 1); } }
      if (m.reste) { delete m.reste; const hier = pl.jours[i - 1]; if (hier && hier.repas.soir) hier.repas.soir.n = Math.max(1, hier.repas.soir.n - 1); }
      m.id = r.id;
      sauverPlan(c.lk, pl); fermer(); toast("Dans ta semaine et dans ta liste ✓"); apres && apres();
    }));
  }

  function adaptationHTML(l) {
    const ligne = (t, x) => x.temps === "—" ? "" : `<li><b>${t}</b> ${esc(x.prep)} ${esc(x.cuisson)} : <b>${esc(x.temps)}</b>.</li>`;
    return `<span class="adaptation"><ul>${ligne("Frais :", l.frais)}${ligne("Surgelé :", l.surgele)}${ligne("En boîte :", l.boite)}</ul>
      <a href="#/legumes/${l.id}">Voir la fiche ${esc(l.nom.toLowerCase())} →</a></span>`;
  }

  /* ================= Mode « Je cuisine » ================= */
  let verrouEcran = null;
  async function garderEcranAllume() { try { if ("wakeLock" in navigator && !verrouEcran) verrouEcran = await navigator.wakeLock.request("screen"); } catch (e) {} }
  function libererEcran() { if (verrouEcran) { verrouEcran.release(); verrouEcran = null; } }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && (document.body.classList.contains("mode-etape") || document.body.classList.contains("mode-magasin"))) { verrouEcran = null; garderEcranAllume(); }
  });
  function sonnerie() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.4, 0.8, 1.6, 2.0, 2.4].forEach((t) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.3);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.32);
      });
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
  }

  // Ingrédients utilisés à chaque étape : on cherche leur nom dans le texte de l'étape (première fois citée).
  const MOTS_ETAPE = new Set("boite petite petit grosse gros frais fraiche fraiches surgele surgeles surgelee surgelees tranche tranches sachet pot brique morceau morceaux cuillere cuilleres pincee feuille feuilles bouquet gousse gousses botte filet filets bocal barquette paquet cuit cuite cuits cuites nature leger legere complet complete demi sel ecrase ecrasee rape rapee rapes doux douce".split(" "));
  const racine = (w) => w.replace(/(es|s|x)$/, "");
  function motsCles(nom) {
    return norm(nom).replace(/\(.*?\)/g, " ").split(/[^a-z]+/).filter((w) => w.length >= 3 && !MOTS_ETAPE.has(w) && !/^(des|les|une|pour|avec|aux|ton|ses)$/.test(w)).map(racine);
  }
  const GENRES = [
    [/emmental|comte|gruyere|parmesan|mozzarella|cheddar|raclette|rape/, / (fromage|rape|gratine)/],
    [/boeuf|steak|porc|veau|hache/, / (viande|hache|boulettes|steaks?) /],
    [/pomme|poire|banane|kiwi|clementine|fraise|ananas|mangue|raisin/, / (fruits?|morceaux) /],
    [/carotte|pomme de terre|pommes de terre|potiron|butternut|courge|poireau|navet/, / (legumes?) /],
    [/noix|amande|noisette/, / (noix|fruits secs|amandes?) /],
    [/huile/, / (huile|poele|chauffer) /],
    [/cannelle|muscade|cumin|paprika|ras el|curry|epice/, / (epices?) /],
    [/salade/, / (salade|servir|sers) /],
    [/rhum|vodka|gin|vin |prosecco|cointreau|aperol/, / (alcool|rhum|vin|verse) /],
    [/lait/, / (lait|liquide) /],
    [/tomates? concassees|coulis/, / (tomates?|sauce) /],
    [/oeuf/, / (oeufs?|jaunes?|blancs?) /],
  ];
  function ingredientsParEtape(r, ings) {
    const textes = r.etapes.map((e) => " " + norm(e.texte).replace(/[^a-z0-9]+/g, " ") + " ");
    const res = r.etapes.map(() => []);
    ings.forEach((i) => {
      const mots = motsCles(i.nom);
      if (!mots.length) return;
      const trouve = (t) => mots.some((m, k) => (k === 0 || m.length >= 4) && new RegExp(" " + m + "(s|x|es)? ").test(t));
      let k = textes.findIndex(trouve);
      if (k < 0) { const g = GENRES.find(([re]) => re.test(norm(i.nom))); if (g) k = textes.findIndex((t) => g[1].test(t)); }
      if (k < 0) k = textes.findIndex((t) => / (tout|tous|le reste|tous les ingredients) /.test(t));
      if (k >= 0) res[k].push(i);
    });
    return res;
  }
  function texteIngredient(i, facteur) {
    const q = formatQte(i.q, i.u, facteur);
    if (!i.u) return `<b>${q}</b> ${esc(i.nom)}`;
    return `<b>${q}</b> ${/^[aeiouyhâéèêîôœ]/i.test(i.nom) ? "d'" : "de "}${esc(i.nom)}`;
  }
  // Durée d'une étape : celle prévue, sinon celle écrite dans le texte (« 10 minutes »).
  function minutesEtape(e) {
    if (e.minutes) return e.minutes;
    const m = norm(e.texte).match(/(\d+)\s*(?:a\s*\d+\s*)?min/);
    const h = norm(e.texte).match(/(\d+)\s*h(?:eure)?s?\b/);
    const v = m ? Number(m[1]) : h ? Number(h[1]) * 60 : 0;
    return v >= 1 && v <= 240 ? v : 0;
  }
  // Une icône pour l'action principale de l'étape.
  const ACTIONS = [
    [/\b(enfourne|four|gratine|preche)/, "🔥", "Au four"],
    [/\b(coupe|emince|hache|tranche|detaille|decoupe|cisele|en des|en rondelles|en morceaux)/, "🔪", "Couper"],
    [/\b(epluche|pele)/, "🥔", "Éplucher"],
    [/\b(rape)/, "🧀", "Râper"],
    [/\b(mixe|mixer|blender)/, "🌀", "Mixer"],
    [/\b(fouette|bats|battre|melange|remue|incorpore|mets tout|ajoute)/, "🥄", "Mélanger"],
    [/\b(bouillir|bouillante|casserole|ebullition|pates|riz)/, "🍲", "Cuire dans l'eau"],
    [/\b(poele|revenir|dore|saisis|fais cuire|cuis|cuire|wok|grille)/, "🍳", "Cuire"],
    [/\b(rince|lave|egoutte|passoire)/, "💧", "Rincer"],
    [/\b(repose|reposer|frigo|refrigerateur|congel|refroidir)/, "❄️", "Reposer"],
    [/\b(verse|remplis|glacons|shaker)/, "🥤", "Verser"],
    [/\b(sers|dresse|deguste|servir|garnis)/, "🍽️", "Servir"],
    [/\b(etale|tartine|roule|forme|faconne)/, "🫓", "Étaler"],
  ];
  function actionDe(e) { const t = norm(e.texte); const a = ACTIONS.find(([re]) => re.test(t)); return a ? { icone: a[1], nom: a[2] } : null; }

  // Recette commencée il y a moins de 12 h et pas terminée.
  function enCours() { const e = lire("cuisineEnCours", null); return e && parId(e.id) && Date.now() - e.t < 12 * 3600000 && e.n <= parId(e.id).etapes.length ? e : null; }
  /* La voix qui lit la recette : enregistrée d'avance (img/voix), donc elle marche sans Internet une fois téléchargée. */
  const cleVoix = (t) => { let a = 5381; for (const c of t) a = ((a * 33) ^ c.codePointAt(0)) >>> 0; return a.toString(36); };
  const fichierVoix = (t) => `img/voix/${cleVoix(t)}.ogg`;
  const voixActive = () => lire("voix", true);
  let lecteurVoix = null;
  function taireVoix() { if (lecteurVoix) { lecteurVoix.pause(); lecteurVoix = null; } }
  const chargerVoix = (t) => { fetch(fichierVoix(t)).catch(() => {}); };
  function direEtape(t) {
    taireVoix(); const l = new Audio(fichierVoix(t)); lecteurVoix = l;
    l.play().catch((x) => { if (x.name === "NotAllowedError") toast("Touche « Répète » pour entendre l'étape", 2600); else if (lecteurVoix === l && x.name !== "AbortError") toast(navigator.onLine ? "Voix pas disponible pour cette étape" : "Voix pas encore téléchargée", 2600); });
  }
  const toutesVoix = () => [...new Set(R.flatMap((r) => r.etapes.map((e) => fichierVoix(e.texte))))];
  function etape(r, n) {
    document.body.classList.add("mode-etape");
    garderEcranAllume();
    const enc = lire("cuisineEnCours", null);
    const cu = Object.assign({}, enc && enc.id === r.id ? enc : {}, lireS("cuisine", {})), base = r.pour || 1;
    const portions = cu.id === r.id ? cu.portions : lire("portionsRecette", {})[r.id] || base;
    ecrire("cuisineEnCours", { id: r.id, n, t: Date.now(), portions, alcool: !!cu.alcool }); // si tu quittes, tu reprends ici
    const ings = ingredientsDe(r, cu.id === r.id ? cu.alcool : r.alcool ? lire("alcool", false) : false);
    const parEtape = ingredientsParEtape(r, ings);
    const e = r.etapes[n - 1], total = r.etapes.length, derniere = n === total;
    const min = minutesEtape(e), act = actionDe(e), ici = parEtape[n - 1];
    app.innerHTML = `
      <section class="etape">
        <div class="etape-haut">
          <a class="bouton-rond" href="#/r/${r.id}" aria-label="Quitter">${ICONE_FERMER}</a>
          <div class="progression"><div style="width:${(n / total) * 100}%"></div></div>
          <h1 class="cache-ecran">${esc(r.titre)}, étape ${n}</h1>
          <span class="num">${n}/${total}</span>
          <button class="bouton-voix" id="voix-auto" aria-pressed="${voixActive()}" aria-label="${voixActive() ? "Couper la voix" : "Remettre la voix"}">${voixActive() ? ICO.son : ICO.muet}</button>
        </div>
        <div class="etape-recette">
          <img src="${photoPetite(r.photo)}" alt="" onerror="pasDePhoto(this)">
          <span>${esc(r.titre)}<small>${portions} ${r.categorie === "cocktail" ? (portions > 1 ? "verres" : "verre") : "pers."}</small></span>
        </div>
        <div class="etape-texte">
          <p class="${e.texte.length > 100 ? "long" : ""}">${esc(e.texte)}</p>
          ${ici.length ? `<ul class="etape-ings" aria-label="Ingrédients de cette étape">${ici.map((i) => `<li>${texteIngredient(i, portions / base)}</li>`).join("")}</ul>` : ""}
          ${derniere && r.categorie !== "cocktail" ? (() => { const p = signesPret(r); return p.length ? `<div class="pret-quand"><strong>C'est prêt quand…</strong><ul>${p.map(([, nom, rep]) => `<li><b>${esc(nom)} :</b> ${esc(rep)}</li>`).join("")}</ul></div>` : ""; })() : ""}
          ${min ? `
            <div class="minuteur" id="minuteur">
              <div class="minuteur-ligne">
                <span class="temps" id="temps">${String(min).padStart(2, "0")}:00</span>
                <button class="plus" id="plus1" aria-label="Ajouter une minute">+1 min</button>
              </div>
              <button class="lancer" id="lancer">▶ Lancer le minuteur</button>
            </div>` : ""}
        </div>
        <div class="etape-outils">
          <button class="lien-outil" id="redire">${ICO.son} Répète</button>
          <button class="lien-outil" id="tous-ings">Ingrédients</button>
          <button class="lien-outil" id="question">Une question ?</button>
          <button class="lien-outil" id="rate">C'est raté ?</button>
        </div>
        <div class="etape-bas">
          ${n > 1 ? `<a class="gros-bouton secondaire" href="#/r/${r.id}/${n - 1}" aria-label="Avant : étape précédente">${ICONE_RETOUR}<span class="txt-prec">Avant</span></a>` : `<a class="gros-bouton secondaire" href="#/r/${r.id}" aria-label="Fiche de la recette">${ICONE_RETOUR}<span class="txt-prec">Fiche</span></a>`}
          <a class="gros-bouton" href="${derniere ? "#/r/" + r.id + "/fin" : "#/r/" + r.id + "/" + (n + 1)}">${derniere ? "Terminé !" : "Suivant"}</a>
        </div>
      </section>`;
    document.getElementById("redire").onclick = () => direEtape(e.texte);
    document.getElementById("voix-auto").onclick = (ev) => { const v = !voixActive(); ecrire("voix", v); const b = ev.currentTarget; b.innerHTML = v ? ICO.son : ICO.muet; b.setAttribute("aria-pressed", v); b.setAttribute("aria-label", v ? "Couper la voix" : "Remettre la voix"); if (v) direEtape(e.texte); else taireVoix(); };
    if (voixActive() && !document.hidden) direEtape(e.texte);
    if (n < total) chargerVoix(r.etapes[n].texte);
    document.getElementById("tous-ings").onclick = () => feuille("Tous les ingrédients", `<ul class="liste-feuille">${ings.map((i) => `<li>${texteIngredient(i, portions / base)}</li>`).join("")}</ul>`);
    document.getElementById("question").onclick = () => feuilleQuestions(r);
    document.getElementById("rate").onclick = () => feuille("C'est raté ? Pas de panique", listeRates(r));
    if (min) brancherMinuteur(r, n, min * 60); else etapeAffichee = null;
  }
  // Petite feuille simple en bas de l'écran.
  function feuille(titre, html) {
    const fond = document.createElement("div");
    fond.className = "feuille-fond";
    fond.innerHTML = `<div class="feuille" role="dialog" aria-label="${esc(titre)}"><h2>${esc(titre)}</h2><div class="feuille-corps">${html}</div><button class="gros-bouton secondaire" data-fermer>Fermer</button></div>`;
    document.body.appendChild(fond);
    const fermer = () => {
      // Fiche de la cuisine : elle glisse vers le bas pendant que la caméra recule.
      const c = fond.firstElementChild;
      if (salle && c && fond.classList.contains("sur-scene") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const part = document.createElement("div"), y = c.scrollTop; part.className = fond.className.replace(/feuille-fond|sur-scene/g, "") + " feuille-part"; part.setAttribute("aria-hidden", "true"); part.inert = true; c.style.height = c.offsetHeight + "px";
        fond.remove(); part.appendChild(c); document.body.appendChild(part); c.scrollTop = y; setTimeout(() => part.remove(), 260);
      } else fond.remove();
    };
    fond.fermer = fermer;
    fond.onclick = (e) => { if (e.target === fond || e.target.closest("[data-fermer]")) fermer(); };
    return fond;
  }
  // « Une question ? » : réponses toutes prêtes, adaptées aux ingrédients de la recette.
  function conservation(r) {
    const t = norm(r.titre + " " + r.ingredients.map((i) => i.nom).join(" "));
    if (r.categorie === "cocktail") return ["Non : un cocktail se boit tout de suite. Tu peux juste préparer les jus à l'avance au frigo.", "À boire tout de suite (le jus pressé tient 1 jour au frigo)."];
    if (r.categorie === "bebe") return ["Oui : en petites portions (bacs à glaçons ou petits pots), jusqu'à 1 mois. Décongèle au frigo la veille.", "48 heures au frigo, dans un pot fermé. Ne garde pas un reste où la cuillère du bébé est passée."];
    if (/tiramisu|mousse|cheesecake|panna|creme|flan|ile flottante|salade de fruits|fraises/.test(norm(r.titre))) return ["Plutôt non : la crème et les fruits frais deviennent aqueux en décongelant.", "2 jours au frigo, recouvert de film ou dans une boîte."];
    if (/gateau|cake|brownie|banana bread|madeleine|muffin|cookie|sable|quatre-quarts|crepe|gaufre|pancake|energy/.test(t)) return ["Oui : en parts emballées une par une, jusqu'à 3 mois. 1 h à température ambiante pour décongeler.", "3 à 4 jours sous une cloche ou dans une boîte (crêpes : 2 jours au frigo, filmées)."];
    if (/saumon|cabillaud|poisson|crevette|thon frais|colin/.test(t)) return ["Oui si le poisson n'avait pas déjà été congelé (un surgelé décongelé ne se recongèle pas cru, mais cuit c'est bon). 2 mois.", "1 jour au frigo seulement, dans une boîte fermée."];
    if (/salade|crudite|carpaccio|gaspacho|tartine|sandwich|wrap/.test(norm(r.titre))) return ["Non : les crudités et la salade deviennent molles.", "1 jour au frigo. Garde la sauce à part jusqu'au moment de manger."];
    if (/soupe|veloute|curry|chili|dhal|mijote|bolognaise|lasagne|parmentier|gratin|tajine|ragout|boeuf-carottes|minestrone|blanquette|sauce/.test(t)) return ["Oui, très bien : en boîtes fermées, jusqu'à 3 mois. Réchauffe jusqu'à ce que ça fume bien.", "3 jours au frigo, dans une boîte fermée. Laisse refroidir 1 h maximum avant de ranger."];
    if (/omelette|tortilla|oeuf dur|oeufs mimosa|quiche/.test(t)) return ["Une quiche : oui (2 mois). Une omelette ou des œufs durs : non, ils deviennent caoutchouteux.", "2 jours au frigo."];
    if (/\briz\b/.test(t)) return ["Oui : étale le riz cuit froid dans un sac, 1 mois. Réchauffe bien chaud.", "Riz cuit : au frigo dans l'heure, à manger sous 24 h (le riz qui traîne tiède peut rendre malade)."];
    if (/pates|spaghetti|nouilles/.test(t)) return ["Possible (2 mois), mais les pâtes seront un peu plus molles. La sauce seule se congèle très bien.", "2 à 3 jours au frigo, dans une boîte fermée."];
    return ["Oui pour un plat cuit, en boîte fermée, jusqu'à 2 mois. Non pour les crudités.", "2 à 3 jours au frigo, dans une boîte fermée."];
  }
  const texteQ = (r) => norm(r.titre + " " + r.ingredients.map((i) => i.nom + " " + (i.achat || "")).join(" "));
  function signesPret(r) {
    const t = texteQ(r), vus = new Set();
    const l = ((window.QUESTIONS || {}).cuit || []).filter(([re, nom]) => re.test(t) && !vus.has(nom) && vus.add(nom));
    if (!l.length && /gratin|four/.test(norm(r.etapes.map((e) => e.texte).join(" ")))) l.push([null, "Au four", "Le dessus est bien doré et ça bouillonne sur les bords."]);
    return l.slice(0, 3);
  }
  function listeRates(r) {
    const t = texteQ(r), l = ((window.QUESTIONS || {}).rates || []).filter(([re]) => re.test(t));
    const spe = l.filter(([re]) => String(re) !== "/./"), gen = l.filter(([re]) => String(re) === "/./");
    return `<ul class="liste-rates">${spe.concat(gen).map(([, pb, sol]) => `<li><b>${esc(pb)} :</b> ${esc(sol)}</li>`).join("")}</ul>`;
  }
  function feuilleQuestions(r) {
    const Q = window.QUESTIONS || { remplacer: [], cuit: [], ustensiles: [] };
    const t = norm(r.titre + " " + r.ingredients.map((i) => i.nom + " " + (i.achat || "")).join(" "));
    const vus = new Set();
    const pick = (liste) => liste.filter(([re, nom]) => re.test(t) && !vus.has(nom) && vus.add(nom));
    const rem = pick(Q.remplacer), cuit = pick(Q.cuit), [cong, garde] = conservation(r);
    const det = (titre, html, ouvert) => `<details class="question"${ouvert ? " open" : ""}><summary>${titre}</summary><div>${html}</div></details>`;
    const lignes = (l) => `<ul>${l.map(([, nom, rep]) => `<li><b>${esc(nom)} :</b> ${esc(rep)}</li>`).join("")}</ul>`;
    feuille("Une question ?", `
      ${det("🔄 Par quoi remplacer un ingrédient ?", rem.length ? lignes(rem) : "<p>Pas de remplacement à prévoir : tous les ingrédients se trouvent facilement.</p>")}
      ${det("🍳 Comment savoir si c'est cuit ?", cuit.length ? lignes(cuit) : "<p>Suis le temps de chaque étape et goûte : c'est cuit quand c'est chaud partout et tendre.</p>")}
      ${det("❄️ Ça se congèle ?", `<p>${esc(cong)}</p>`)}
      ${det("🕒 Ça se garde combien de temps ?", `<p>${esc(garde)}</p>`)}
      ${det("🆘 C'est raté, je fais quoi ?", listeRates(r))}
      ${det("🥄 Je n'ai pas tel ustensile", `<ul>${Q.ustensiles.map(([a, b]) => `<li><b>${esc(a)} :</b> ${esc(b)}</li>`).join("")}</ul>`)}`).classList.add("feuille-questions");
  }
  // Minuteurs qui continuent même si on change d'écran : gardés dans le téléphone. Plusieurs à la fois.
  // [{ id, n, titre, fin (heure de fin), pause (secondes restantes si en pause), sonne }]
  const minTous = () => { const l = lire("minuteurs", null); if (l) return l; const v = lire("minuteur", null); return v ? [v] : []; };
  const minSauver = (l) => { localStorage.removeItem("minuteur"); if (l.length) ecrire("minuteurs", l); else localStorage.removeItem("minuteurs"); };
  const minDe = (id, n) => minTous().find((m) => m.id === id && m.n === n) || null;
  const minPoser = (m) => minSauver(minTous().filter((x) => !(x.id === m.id && x.n === m.n)).concat(m));
  const minRetirer = (id, n) => minSauver(minTous().filter((x) => !(x.id === id && x.n === n)));
  const restant = (m) => (m.pause != null ? m.pause : (m.fin - Date.now()) / 1000);
  const mmss = (x) => { const s = Math.max(0, Math.ceil(x)); const h = Math.floor(s / 3600); return (h ? h + ":" : "") + String(Math.floor((s % 3600) / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  let etapeAffichee = null; // { id, n, secondes } de l'étape à l'écran
  function brancherMinuteur(r, n, secondes) {
    etapeAffichee = { id: r.id, n, secondes };
    let local = secondes; // avant de lancer
    const boite = document.getElementById("minuteur");
    document.getElementById("lancer").onclick = () => {
      const m = minDe(r.id, n);
      if (m && m.sonne) { minRetirer(r.id, n); local = secondes; }
      else if (m && m.pause != null) { m.fin = Date.now() + m.pause * 1000; m.pause = null; minPoser(m); }
      else if (m) { m.pause = restant(m); minPoser(m); }
      else {
        minPoser({ id: r.id, n, titre: r.titre, fin: Date.now() + local * 1000, pause: null, sonne: false });
        if (minTous().length > 1) toast(`${minTous().length} minuteurs tournent en même temps`, 2500);
        demanderNotifications();
      }
      majMinuteur();
    };
    document.getElementById("plus1").onclick = () => {
      const m = minDe(r.id, n);
      if (m && m.sonne) minPoser({ ...m, fin: Date.now() + 60000, pause: null, sonne: false });
      else if (m && m.pause != null) minPoser({ ...m, pause: m.pause + 60 });
      else if (m) minPoser({ ...m, fin: m.fin + 60000 });
      else local += 60;
      majMinuteur();
    };
    boite.majLocal = () => local;
    majMinuteur();
  }
  // Affichage : dans l'étape si on y est ; les autres minuteurs en pastilles en bas de l'écran.
  function majMinuteur() {
    const tous = minTous();
    const boite = document.getElementById("minuteur");
    const ici = boite && etapeAffichee && document.body.classList.contains("mode-etape");
    const mien = ici ? tous.find((m) => m.id === etapeAffichee.id && m.n === etapeAffichee.n) : null;
    if (ici) {
      const temps = document.getElementById("temps"), lancer = document.getElementById("lancer");
      boite.classList.toggle("fini", !!(mien && mien.sonne));
      if (!mien) { temps.textContent = mmss(boite.majLocal ? boite.majLocal() : etapeAffichee.secondes); lancer.textContent = "▶ Lancer le minuteur"; }
      else if (mien.sonne) { temps.textContent = "C'est l'heure !"; lancer.textContent = "✓ OK, c'est noté"; }
      else { temps.textContent = mmss(restant(mien)); lancer.textContent = mien.pause != null ? "▶ Reprendre" : "⏸ Pause"; }
    }
    const autres = tous.filter((m) => m !== mien).sort((a, b) => restant(a) - restant(b));
    let zone = document.getElementById("pastilles-minuteurs");
    const vieille = document.getElementById("pastille-minuteur"); if (vieille) vieille.remove();
    if (!autres.length) { if (zone) zone.remove(); return; }
    if (!zone) { zone = document.createElement("div"); zone.id = "pastilles-minuteurs"; }
    // Pendant une recette, les autres minuteurs se mettent en haut de l'étape (ils ne cachent rien) ; ailleurs, ils flottent en bas.
    const place = document.body.classList.contains("mode-etape") ? document.querySelector(".etape-recette") : null;
    if (place) { if (zone.previousElementSibling !== place) place.after(zone); zone.classList.add("dans-etape"); }
    else { if (zone.parentNode !== document.body) document.body.appendChild(zone); zone.classList.remove("dans-etape"); }
    zone.innerHTML = autres.slice(0, 3).map((m) => `<a class="pastille-min ${m.sonne ? "sonne" : ""}" href="#/r/${m.id}/${m.n}">${m.sonne
      ? `⏰ <b>C'est l'heure !</b><span>Étape ${m.n} · ${esc(m.titre)}</span>`
      : `⏱ <b>${mmss(restant(m))}</b><span>${m.pause != null ? "En pause · " : ""}Étape ${m.n} · ${esc(m.titre)}</span>`}</a>`).join("")
      + (autres.length > 3 ? `<span class="pastille-min plus">+${autres.length - 3} minuteur${autres.length > 4 ? "s" : ""}</span>` : "");
  }
  let derniereSonnerie = 0;
  function verifierMinuteur() {
    const tous = minTous(); let change = false;
    tous.forEach((m) => {
      if (!m.sonne && m.pause == null && restant(m) <= 0) { m.sonne = true; change = true; derniereSonnerie = Date.now(); sonnerie(); notifier(m); }
    });
    if (change) minSauver(tous);
    else if (tous.some((m) => m.sonne && Date.now() - m.fin < 3 * 60000) && Date.now() - derniereSonnerie > 20000) { derniereSonnerie = Date.now(); sonnerie(); } // on rappelle pendant 3 minutes
    majMinuteur();
  }
  setInterval(verifierMinuteur, 500);
  document.addEventListener("visibilitychange", verifierMinuteur);
  function demanderNotifications() {
    try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (e) {}
  }
  function notifier(m) {
    try {
      if (!("Notification" in window) || Notification.permission !== "granted" || !navigator.serviceWorker) return;
      navigator.serviceWorker.ready.then((reg) => reg.showNotification("⏰ C'est l'heure !", {
        body: `${m.titre} · étape ${m.n}`, tag: "minuteur-" + m.id + "-" + m.n, renotify: true, requireInteraction: true,
        vibrate: [400, 200, 400, 200, 400], icon: "icones/poele-192.png", data: { url: `#/r/${m.id}/${m.n}` },
      }));
    } catch (e) {}
  }
  function bravo(r) {
    document.body.classList.add("mode-etape");
    localStorage.removeItem("cuisineEnCours");
    ecrire("mangesRecents", lire("mangesRecents", []).filter((x) => x.id !== r.id && x.date > plusJours(aujourdhui(), -10)).concat({ id: r.id, date: aujourdhui() }));
    noterCuisine(r);
    app.innerHTML = `
      <section class="etape">
        <h1 class="cache-ecran">${esc(r.titre)} : terminé</h1>
        <div class="etape-texte" style="text-align:center">
          
          <p>${r.categorie === "cocktail" ? "Santé !" : "Bon appétit !"}</p>
          <p style="font-size:22px;color:var(--texte-doux)">${equilibre(r) ? "Tu viens de cuisiner une assiette équilibrée." : "Profite bien, tu l'as bien mérité !"}</p>
        </div>
        ${blocStockUtilise(r)}
        <a class="gros-bouton" href="#/">C'est tout bon</a>
      </section>`;
    brancherStockUtilise(r);
    libererEcran();
  }
  // Fin de recette : je retire de Mon stock ce que tu viens d'utiliser (une seule fois par recette et par jour).
  function stockUtilise(r) {
    const cle = r.id + "|" + aujourdhui(), deja = lire("stockUtilise", {});
    if (deja[cle]) return deja[cle];
    const st = stock().filter((x) => x.n > 0);
    if (!st.length) return null;
    const ratio = (lire("portionsRecette", {})[r.id] || r.pour || 1) / (r.pour || 1);
    const res = { comptes: [], aDemander: [] };
    ingredientsDe(r, false).filter((i) => i.rayon !== "placard").forEach((i) => {
      const x = produitPour(i, st); if (!x || res.comptes.concat(res.aDemander).some((c) => c.id === x.id)) return;
      if (!i.u && typeof i.q === "number" && i.q > 0 && x.n > Math.ceil(i.q * ratio)) {
        const moins = Math.ceil(i.q * ratio);
        x.n -= moins; res.comptes.push({ id: x.id, nom: x.nom, moins, reste: x.n });
      } else res.aDemander.push({ id: x.id, nom: x.nom });
    });
    sauverStock(stock().map((y) => { const c = res.comptes.find((k) => k.id === y.id); return c ? { ...y, n: c.reste } : y; }).filter((y) => y.n > 0));
    Object.keys(deja).forEach((k) => { if (!k.endsWith(aujourdhui())) delete deja[k]; });
    deja[cle] = res; ecrire("stockUtilise", deja);
    return res;
  }
  function blocStockUtilise(r) {
    const res = stockUtilise(r);
    if (!res || (!res.comptes.length && !res.aDemander.length)) return "";
    return `<div class="stock-utilise">
      <h2>Qu'est-ce qui est fini ?</h2>
      ${res.comptes.map((c) => `<p>${esc(maj(c.nom))} : −${c.moins} ${c.reste ? `(il en reste ${c.reste})` : "(fini, retiré)"}</p>`).join("")}
      ${res.aDemander.map((c) => `<div class="su-question" data-su="${c.id}"><span>${esc(maj(c.nom))}</span><span><button class="petit-bouton" data-garde="${c.id}">Il en reste</button><button class="petit-bouton" data-fini="${c.id}">Fini</button></span></div>`).join("")}
    </div>`;
  }
  function brancherStockUtilise() {
    const fermer = (id, msg) => { const q = app.querySelector(`[data-su="${id}"]`); if (q) q.innerHTML = `<span>${msg}</span>`; };
    app.querySelectorAll("[data-garde]").forEach((b) => (b.onclick = () => { const x = stock().find((y) => y.id === b.dataset.garde); fermer(b.dataset.garde, `✓ ${esc(maj(x ? x.nom : ""))} : je le garde`); }));
    app.querySelectorAll("[data-fini]").forEach((b) => (b.onclick = () => {
      const id = b.dataset.fini, msg = sortirDuStock(id, "fini", true);
      fermer(id, `✓ ${esc(msg || "Retiré du stock")}`);
    }));
  }

  /* ================= Coach : réglages ================= */
  // { refMoi: lundi d'une semaine « chez moi », pourWE, nAimePas: [ids], autres: [mots], ventre: true }
  const reglages = () => lire("reglages", null);
  const ecartes = () => lire("ecartes", {}); // id -> "pasReussi" | "jaimePas"
  // Jour où la semaine change (1 = lundi par défaut, 0 = dimanche…). Les « lundis » sont les débuts de semaine.
  const jourChange = () => { const g = reglages(); return g && g.jourChange != null ? g.jourChange : 1; };
  function lundiDe(d) { const x = new Date(d || new Date()); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() - jourChange() + 7) % 7)); return x; }
  const cleLundi = (d) => cleJour(lundiDe(d));
  function plusJours(k, n) { const d = depuisCle(k); d.setHours(12); d.setDate(d.getDate() + n); return cleJour(d); }
  const lundiCette = () => cleLundi();
  const lundiProchaine = () => plusJours(cleLundi(), 7);
  const estWE = (date) => [0, 6].includes(depuisCle(date).getDay());
  const heureSlot = { matin: 10, midi: 14, soir: 21 };
  const slotPasse = (date, slot) => date < aujourdhui() || (date === aujourdhui() && new Date().getHours() >= heureSlot[slot]);

  /* ================= Coach : choix des repas ================= */
  // Ventre fragile : on évite le gras, le très fromager, le piquant et les choux.
  const LOURD = /lardon|reblochon|raclette|creme fraiche(?! legere)|chorizo|saucisse|merguez|piment|chili|\bchou\b|chou-fleur|chou de bruxelles|pate brisee|pate feuilletee|friture|corn flakes|cheddar|mayonnaise|gigot|cornichon/;
  const lourd = (r) => !!r.plaisir || LOURD.test(texteRecette(r));
  // Options de régime (Réglages) : léger, plus de protéines, végé. Jamais de calories.
  const VIANDE_POISSON = /poulet|dinde|boeuf|porc|jambon|lardon|saucisse|chorizo|merguez|agneau|gigot|veau|canard|steak|viande|bacon|thon|saumon|cabillaud|colin|poisson|crevette|sardine|maquereau|surimi|filet mignon|anchois|moule|gelatine/;
  const PROTEINES = /poulet|dinde|boeuf|porc|jambon|thon|saumon|cabillaud|colin|poisson|oeuf|lentille|pois chiche|haricots rouges|haricots blancs|flageolet|tofu|fromage blanc|skyr|yaourt grec|steak|crevette|sardine|feta|mozzarella|ricotta|chevre/;
  const estVege = (r) => r.vege || !VIANDE_POISSON.test(norm(r.ingredients.map((i) => i.nom).join(" ")));
  const regimes = () => (reglages() || {}).regimes || {};
  const nbProteines = (r) => new Set(r.ingredients.filter((i) => i.rayon !== "placard").map((i) => (norm(i.nom).match(PROTEINES) || [])[0]).filter(Boolean)).size;
  function bonusRegime(r) {
    const g = regimes(); let s = 0;
    if (g.leger) s += (r.leger ? 2 : 0) - (lourd(r) ? 2 : 0);
    if (g.proteines) s += Math.min(2, nbProteines(r)) * 1.3;
    if (g.vege && !estVege(r)) s -= 5;
    return s;
  }
  function filtreRegime(l, min) {
    const g = regimes();
    if (g.vege) { const v = l.filter(estVege); if (v.length >= min) l = v; }
    if (g.leger) { const v = l.filter((r) => !r.plaisir && !lourd(r)); if (v.length >= min) l = v; }
    if (g.proteines) { const v = l.filter((r) => nbProteines(r) > 0); if (v.length >= min) l = v; }
    return l;
  }
  // Petits-déj qui calent jusqu'à midi et restent doux : pas de gras ni de très sucré.
  const PD_EXCLUS = ["muffins-banane", "pain-perdu-pommes", "granola-maison"];
  const cale = (r) => /oeuf|yaourt|fromage blanc|flocons|ricotta|fromage frais|jambon|saumon|muesli/.test(texteRecette(r));
  const horsSaison = (r) => principaux(r).length > 0 && !deSaison(r);
  const resteOk = (r) => r && !r.flemme && r.duree >= 20 && !/omelette|au plat|croque|galette|wrap|burger|salade|crepe|bagel|poke|tortilla de ble/.test(norm(r.titre));
  const BANALS = ["huile", "huile d'olive", "beurre", "sel", "poivre", "oignon", "oignons", "gousse d'ail", "citron", "lait", "farine", "sucre"];
  const cleIng = (i) => i.produit ? norm(i.produit) : norm(i.achat || i.nom).replace(/\(.*?\)/g, "").replace(/^(petite |grosse |grande )?(boite|sachet|tranches?|filets?|pave|dos|blancs?|feuilles?|cube|pot|gourde) d[e']\s?(la )?/, "").trim().split(/\s+/).slice(0, 2).join(" ").replace(/s$/, "");
  const ingsCles = (r) => [...new Set(ingredientsDe(r, false).filter((i) => i.rayon !== "placard").map(cleIng))].filter((n) => n && !BANALS.includes(n));
  function penaliteSimilaire(r) {
    const e = ecartes(), mes = new Set(ingsCles(r)); let p = 0;
    Object.keys(e).forEach((id) => { if (e[id] !== "pasReussi" || id === r.id) return; const x = parId(id); if (x) p += ingsCles(x).filter((n) => mes.has(n)).length; });
    return Math.min(p, 4);
  }
  const contientRefus = (r, plan) => { const ref = (plan && plan.refus) || []; return ref.length > 0 && ingsCles(r).concat(ingredientsDe(r, false).map((i) => norm(i.achat || i.nom).replace(/s$/, ""))).some((n) => ref.includes(n)); };

  function poolPetitDej() { return filtreRegime(R.filter((r) => r.categorie === "petitdej" && !PD_EXCLUS.includes(r.id) && !exclue(r)), 5); }
  function poolPlats() {
    const g = reglages() || {};
    let l = R.filter((r) => r.categorie === "plat" && !r.fete && !horsFete(r) && !exclue(r));
    if (g.ventre !== false) { const doux = l.filter((r) => !lourd(r)); if (doux.length > 10) l = doux; }
    else l = l.filter((r) => !r.plaisir);
    return filtreRegime(l, 10);
  }
  // Ce que la semaine oblige déjà à acheter : un repas qui s'en ressert ne rallonge pas la liste.
  // Herbes, déco, citron… : le plat marche sans. Ils ne rallongent pas la liste, ils passent dans « À vérifier chez toi ».
  const enOption = (i) => i.rayon !== "placard" && FACULTATIF.test(norm(i.nom)) && !(i.produit && !TOUJOURS_LA.includes(i.produit) && !/citron|persil|menthe|basilic/.test(norm(i.produit)));
  const BUDGET = { frais: 15, sec: 30 }; // produits différents (hors œufs, lait, beurre…) : le frais pour une semaine, l'épicerie et les surgelés pour le mois
  // Frais (chaque semaine) ou pas (plein du mois) ? Le pain s'achète avec le frais.
  const estPain = (nom) => /^(pains?\b|baguette|bagels?|muffins anglais|galettes? de|brioche)/.test(norm(nom || ""));
  const vaAuFrais = (nom, rayon) => rayon === "legumes" || rayon === "frais" || rayon === "bonus" || rayon === "divers" || estPain(nom);
  const achatsMemo = new Map();
  // Les achats d'une recette ; le frais est noté tel quel, ce qui se garde commence par « sec: ».
  function aAcheterPour(r) {
    if (!achatsMemo.has(r.id)) achatsMemo.set(r.id, [...new Set(ingredientsDe(r, false).filter((i) => i.rayon !== "placard" && !enOption(i) && !ACHAT_BASE.test(norm(i.achat || i.nom))).map((i) => (vaAuFrais(i.achat || i.nom, i.rayon) ? "" : "sec:") + cleAchat(i.achat || i.nom)))]);
    return achatsMemo.get(r.id);
  }
  const estSec = (k) => k.startsWith("sec:");
  // Ce que les semaines d'avant demandent déjà dans le plein du mois : on s'en ressert.
  function secsDuMois(lk) {
    const a = new Set(), p = plans();
    Object.keys(p).forEach((k) => { if (!/^\d/.test(k) || k >= lk || k < plusJours(lk, -28)) return; (p[k].jours || []).forEach((j) => SLOTS.forEach((s) => { const m = j.repas[s.id], r = m && m.id && parId(m.id); if (r) aAcheterPour(r).filter(estSec).forEach((n) => a.add(n)); })); });
    return a;
  }
  const ACHAT_BASE = /^(beurre|ail|citrons?|oignons?|oeufs|lait|sucre|cube|bouillon|levure|maizena|chapelure)\b/;
  function achatsDuPlan(plan, date, slot) {
    const a = new Set();
    ((plan && plan.jours) || []).forEach((j) => SLOTS.forEach((s) => { const m = j.repas[s.id], r = m && m.id && !(j.date === date && s.id === slot) && parId(m.id); if (r) aAcheterPour(r).forEach((n) => a.add(n)); }));
    return a;
  }
  function choisirRepas(slot, date, utilises, dejaVu, plan) {
    const we = estWE(date);
    let pool = slot === "matin" ? poolPetitDej() : poolPlats();
    let p2 = pool.filter((r) => !utilises.has(r.id) && !contientRefus(r, plan));
    if (!p2.length) p2 = pool.filter((r) => !utilises.has(r.id));
    if (!p2.length) p2 = pool;
    const st = stock().filter(utilisable);
    const achats = achatsDuPlan(plan, date, slot);
    // Liste courte : une fois le budget atteint, on ne garde que des repas faits avec ce qui est déjà prévu ou en stock.
    const secs = new Set([...((plan && plan.secs) || []), ...[...achats].filter(estSec)]), nFrais = [...achats].filter((n) => !estSec(n)).length;
    const aPrendre = (r, sec) => aAcheterPour(r).filter((n) => estSec(n) === sec && !achats.has(n) && !secs.has(n) && !st.some((x) => cleAchat(x.nom) === n.replace("sec:", ""))).length;
    const nouveaux = (r) => aPrendre(r, false) + aPrendre(r, true) * 0.3;
    const dansBudget = (l) => l.filter((r) => { const f = aPrendre(r, false), k = aPrendre(r, true); return (!f || nFrais + f <= BUDGET.frais) && (!k || secs.size + k <= BUDGET.sec); });
    if (dansBudget(p2).length) p2 = dansBudget(p2);
    else { const d = dansBudget(pool.filter((r) => !contientRefus(r, plan))); if (d.length) p2 = d; }
    const auxOeufs = (r) => r.ingredients.some((i) => cleAchat(i.achat || i.nom) === "oeuf"); // varier : pas des œufs à tous les repas
    const nOeufs = ((plan && plan.jours) || []).reduce((n, j) => n + SLOTS.filter((x) => { const m = j.repas[x.id], y = m && m.id && !m.reste && !(j.date === date && x.id === slot) && parId(m.id); return y && auxOeufs(y); }).length, 0);
    const dejaMange = {};
    ((plan && plan.jours) || []).forEach((j) => ["midi", "soir"].forEach((x) => { const m = j.repas[x], y = m && m.id && !(j.date === date && x === slot) && parId(m.id); if (y) { dejaMange["#" + y.id] = (dejaMange["#" + y.id] || 0) + 1; ingsCles(y).forEach((n) => { dejaMange[n] = (dejaMange[n] || 0) + 1; }); } }));
    const score = (r) => {
      const a = avisDe(r.id);
      let s = bonusRegime(r) + Math.min(4, bonusStock(r, st)) * 0.8 + Math.random() * 2.5 + (deSaison(r) ? 1 : 0) - (horsSaison(r) ? 1.5 : 0) + a.up * 1.5 - penaliteSimilaire(r) - (dejaVu.has(r.id) ? 2 : 0);
      s -= nouveaux(r) * 1.3;
      // Liste courte ne veut pas dire du poireau à tous les repas : trois fois le même produit dans la semaine, ça suffit.
      if (slot !== "matin") ingsCles(r).forEach((n) => { const k = dejaMange[n] || 0; if (k >= 2) s -= k * 1.5; });
      s -= (dejaMange["#" + r.id] || 0) * 3;
      if (auxOeufs(r) && nOeufs >= 5) s -= 2.5;
      if (slot === "matin") s += (cale(r) ? 1.5 : 0) + (r.leger ? 0.5 : 0) + (we && r.duree >= 10 ? 0.5 : 0);
      else {
        s += (r.leger ? 0.8 : 0) + (equilibre(r) ? 0.8 : 0);
        if (!we) s += r.duree <= 30 ? 1.5 : r.duree > 45 ? -3 : 0;
        else s += r.duree > 100 ? -1 : 0;
        if (slot === "midi" && !we) s += r.flemme ? 0.8 : 0;
      }
      return s;
    };
    // Varier : pas deux plats qui se ressemblent le même jour ou deux jours de suite.
    const voisins = new Set();
    if (plan && plan.jours && slot !== "matin") {
      const i = plan.jours.findIndex((j) => j.date === date);
      [i - 1, i, i + 1].forEach((k) => { const j = plan.jours[k]; if (!j) return; ["midi", "soir"].forEach((sl) => { const m = j.repas[sl]; if (m && m.id && !(k === i && sl === slot)) ingsCles(parId(m.id) || { ingredients: [] }).forEach((n) => voisins.add(n)); }); });
    }
    const sc = new Map(p2.map((r) => [r.id, score(r) - ingsCles(r).filter((n) => voisins.has(n)).length * 2.5 - (voisins.size && /curry|dhal/.test(norm(r.titre)) && [...voisins].some((n) => /lait de coco/.test(n)) ? 2 : 0)]));
    p2.sort((a, b) => sc.get(b.id) - sc.get(a.id));
    return p2[0] ? p2[0].id : null;
  }

  /* ================= Coach : du frais en plus des repas (fruits, légume, yaourts, fromage) ================= */
  const pluriel = (f) => (/[sx]$/.test(f) ? f : f + "s");
  const LAITAGES_EN_PLUS = ["yaourts nature", "un bon fromage", "fromage blanc", "petits-suisses"];
  const evite = (nom) => { const g = reglages() || {}, t = norm(nom); return (g.nAimePas || []).some((d) => { const x = DEGOUTS.find((y) => y.id === d); return x && x.re.test(t); }) || (g.autres || []).some((w) => w && t.includes(norm(w).replace(/s$/, ""))); };
  function poolEnPlus() {
    const m = moisActuel();
    return {
      fruits: fruitsDuMois(m).filter((f) => f !== "citron" && !evite(f)).map((f) => ({ nom: pluriel(f) + " (1 kg)", rayon: "legumes", saison: true })),
      legumes: legumesDuMois(m).filter((l) => !["oignon", "pomme de terre", "champignons"].includes(l) && !evite(l)).map((l) => ({ nom: l, rayon: "legumes", saison: true })),
      produits: LAITAGES_EN_PLUS.map((n) => ({ nom: n, rayon: "frais" })),
    };
  }
  const melange = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  function genererEnPlus() {
    const p = poolEnPlus();
    return { items: melange(p.fruits).slice(0, 2).concat(melange(p.legumes).slice(0, 1), p.produits.slice(0, 2)) };
  }

  /* ================= Coach : plans de la semaine ================= */
  const SLOTS = [{ id: "matin", titre: "Petit-déj", emoji: "☀️" }, { id: "midi", titre: "Midi", emoji: "🍽️" }, { id: "soir", titre: "Soir", emoji: "🌙" }];
  const plans = () => lire("plans", {});
  function sauverPlan(lk, plan) {
    const p = plans(); p[lk] = plan;
    const limite = plusJours(cleLundi(), -21); Object.keys(p).forEach((k) => { if (k < limite) delete p[k]; });
    ecrire("plans", p);
  }
  const idsDuPlan = (plan) => plan.jours.flatMap((j) => SLOTS.map((s) => j.repas[s.id] && j.repas[s.id].id)).filter(Boolean);
  // Week-end avec les enfants : réglage général, que l'on peut inverser pour une semaine.
  function avecEnfantsWE(lk) {
    const g = reglages() || {}; const o = (g.enfantsSemaine || {})[lk];
    return o != null ? o : g.enfantsWE !== false;
  }
  function genererPlan(lk, ancien) {
    const g = reglages() || { pourWE: 1 };
    const type = "moi", auj = aujourdhui();
    const prec = plans()[plusJours(lk, -7)];
    const dejaVu = new Set(prec ? idsDuPlan(prec) : []);
    const plan = { v: 3, type, cree: auj, jours: [], coches: {}, ajouts: [], extras: [], bonus: ["", ""], refus: [], secs: [...secsDuMois(lk)] };
    if (ancien) ["coches", "ajouts", "extras", "bonus", "refus", "ranges", "portee", "enPlus", "jaiDeja", "forcer"].forEach((k) => { if (ancien[k]) plan[k] = ancien[k]; });
    const utilises = new Set();
    const prendre = (slot, date) => { const id = choisirRepas(slot, date, utilises, dejaVu, plan); if (id) utilises.add(id); return id; };
    // En semaine, 3 petits-déj qui tournent : moins de paquets entamés, et le week-end change.
    const matins = []; let nMatin = 0;
    const prendreMatin = (date, we) => {
      if (we) return prendre("matin", date);
      if (matins.length < 3) { const id = prendre("matin", date); if (id) matins.push(id); return id; }
      return matins[nMatin++ % matins.length];
    };
    for (let i = 0; i < 7; i++) {
      const date = plusJours(lk, i), we = estWE(date), n = we && avecEnfantsWE(lk) ? g.pourWE || 1 : 1;
      if (date < auj) { plan.jours.push({ date, passe: true, repas: {} }); continue; }
      const j = { date, repas: {} };
      plan.jours.push(j);
      j.repas.matin = { id: prendreMatin(date, we), n };
      {
        const hier = plan.jours[i - 1];
        const rh = hier && !hier.passe && !estWE(hier.date) && hier.repas.soir ? parId(hier.repas.soir.id) : null;
        if (!we && resteOk(rh)) { j.repas.midi = { id: rh.id, n: 1, reste: true }; hier.repas.soir.n += 1; }
        else j.repas.midi = { id: prendre("midi", date), n };
        j.repas.soir = { id: prendre("soir", date), n };
      }
    }
    // Un repas plaisir par semaine (le samedi soir), sans culpabiliser.
    {
      const sam = plan.jours.find((j) => !j.passe && new Date(depuisCle(j.date)).getDay() === 6 && j.repas.soir);
      const choix = melange(R.filter((r) => r.plaisir && r.categorie === "plat" && !exclue(r) && !horsFete(r) && !utilises.has(r.id) && (!regimes().vege || estVege(r))));
      const doux = choix.filter((r) => !LOURD.test(texteRecette(r).replace(/creme fraiche/g, "")));
      const deja = achatsDuPlan(plan), plus = (r) => aAcheterPour(r).filter((n) => !deja.has(n)).length;
      const pr = (g.ventre !== false && doux.length ? doux : choix).sort((a, b) => plus(a) - plus(b))[0];
      if (sam && pr) { sam.repas.soir = { id: pr.id, n: sam.repas.soir.n, plaisir: true }; utilises.add(pr.id); }
    }
    if (!plan.enPlus) plan.enPlus = genererEnPlus();
    delete plan.secs;
    sauverPlan(lk, plan);
    return plan;
  }
  // Le plan existe toujours : on le crée la première fois qu'on en a besoin.
  function planDe(lk) {
    if (!reglages()) return null;
    const p = plans()[lk];
    // Les semaines préparées par une ancienne version sont refaites avec la liste courte, sauf si tu as déjà commencé à cocher.
    if (p && p.type === "moi" && (p.v || Object.keys(p.coches || {}).length)) { if (!p.enPlus) { p.enPlus = genererEnPlus(); sauverPlan(lk, p); } return p; }
    return genererPlan(lk, p);
  }
  /* ================= Le plein du mois =================
     Rangé dans « plans » sous la clé « mois ». Il additionne les repas des 28 prochains jours et garde ce qui se conserve,
     plus les bases (BASES_MOIS). Tant que rien n'est coché il suit les repas ; au premier article coché, il ne bouge plus.
     « fini » : il ne montre plus que ce qui est noté pour le prochain. Il repart tout seul 27 jours après le premier article coché. */
  const MOIS_CLE = "mois", JOURS_MOIS = 28;
  const lundisDuMois = () => [0, 1, 2, 3, 4].map((i) => plusJours(lundiCette(), 7 * i));
  const unCoche = (p) => Object.keys(p.coches || {}).some((k) => p.coches[k]);
  const pleinVide = (ancien) => ({ v: 3, type: "mois", cree: aujourdhui(), jours: [], coches: {}, extras: [], bonus: ["", ""], refus: [], ajouts: ((ancien || {}).ajouts || []).filter((a) => !(ancien.coches || {})["ajout|" + a.nom]) });
  function nouveauPlein() { sauverPlan(MOIS_CLE, pleinVide(plans()[MOIS_CLE])); return planMois(); }
  function planMois() {
    if (!reglages()) return null;
    const auj = aujourdhui(), fin = plusJours(auj, JOURS_MOIS);
    let p = plans()[MOIS_CLE], change = !p;
    if (!p) p = pleinVide();
    if (p.depuis && plusJours(p.depuis, JOURS_MOIS - 1) <= auj) { p = pleinVide(p); change = true; }
    if (!p.fini && unCoche(p)) { if (!p.depuis) { p.depuis = auj; change = true; } }
    else if (!p.fini) {
      if (p.depuis) { delete p.depuis; change = true; }
      const jours = lundisDuMois().flatMap((lk) => planDe(lk).jours).filter((j) => !j.passe && j.date >= auj && j.date < fin);
      if (JSON.stringify(jours) !== JSON.stringify(p.jours)) { p.jours = jours; change = true; }
    }
    if (change) sauverPlan(MOIS_CLE, p);
    return p;
  }
  // Les bases du mois, en plus des repas. Si un repas en demande déjà, on garde la plus grande quantité.
  const BASES_MOIS = [
    ["pâtes", "3 paquets (500 g)", "epicerie"], ["riz", "2 paquets (500 g)", "epicerie"], ["semoule", "1 paquet (500 g)", "epicerie"],
    ["tomates concassées (boîte de 400 g)", "4 boîtes (400 g)", "epicerie"], ["thon au naturel (boîte)", "4 boîtes", "epicerie"], ["haricots verts (boîte)", "3 boîtes", "epicerie"], ["petits pois carottes (boîte)", "2 boîtes", "epicerie"], ["maïs (boîte)", "2 boîtes", "epicerie"], ["soupe de légumes", "2 briques", "epicerie"],
    ["ketchup", "1 bouteille", "epicerie"], ["mayonnaise", "1 pot", "epicerie"],
    ["flocons d'avoine", "1 paquet (500 g)", "epicerie"], ["pain grillé", "2 paquets", "epicerie"], ["confiture", "1 pot", "epicerie"], ["café", "1 paquet", "epicerie"], ["jus d'orange", "4 bouteilles", "epicerie"], ["eau pétillante", "2 packs", "epicerie"],
    ["compotes sans sucre ajouté", "3 packs", "epicerie"], ["biscuits", "3 paquets", "epicerie"], ["chocolat noir", "2 tablettes", "epicerie"],
    ["légumes pour wok surgelés", "1 sachet (1 kg)", "surgeles"], ["épinards surgelés", "1 sachet (1 kg)", "surgeles"], ["filets de poisson blanc", "1 boîte", "surgeles"], ["steaks hachés surgelés", "1 boîte", "surgeles"],
    ...[["papier toilette", "1 paquet"], ["sopalin", "1 paquet"], ["liquide vaisselle", "1 bouteille"], ["lessive", "1 bidon"], ["éponges", "1 paquet"], ["sacs poubelle", "1 rouleau"], ["gel douche", "1 flacon"], ["shampoing", "1 flacon"], ["dentifrice", "1 tube"]].map(([n, q]) => [n, q, "maison"]),
  ];
  const sansMois = () => lire("cuisineMoisSans", []);
  const moisPasFini = () => { const p = planMois(); return !!p && !p.fini && trierListe(p).aAcheter.some((l) => !p.coches[l.cle]); };
  // La liste affichée : « mois » (le plein) ou « frais » (la semaine).
  const ongletCourses = () => lireS("ongletCourses", "") || (moisPasFini() ? "mois" : "frais");
  const cleListe = () => (ongletCourses() === "mois" ? MOIS_CLE : lundiCourses());
  const planListe = (lk) => (lk === MOIS_CLE ? planMois() : planDe(lk));
  // Nombre de paquets d'une quantité : « 5 boîtes (400 g) » → 5.
  const RE_PAQUETS = /^(\d+) (bo[iî]tes?|paquets?|sachets?|pots?|bouteilles?|briques?|packs?|tablettes?|bocaux|bocal)(?= |$)/;
  const nbPaquets = (l) => Number((String(qteLigne(l) || "").match(RE_PAQUETS) || [])[1]) || 0;
  function repasDuJour(date) {
    const p = planDe(cleLundi(depuisCle(date))); if (!p) return null;
    return { plan: p, jour: p.jours.find((j) => j.date === date) };
  }
  // Remplace partout (à venir) les repas qui ne conviennent plus (goûts, écartés).
  function remplacerExclus() {
    let n = 0;
    lundisDuMois().forEach((lk) => {
      const pl = plans()[lk]; if (!pl) return;
      const utilises = new Set(idsDuPlan(pl));
      pl.jours.forEach((j, i) => SLOTS.forEach((s) => {
        const m = j.repas[s.id]; const r = m && parId(m.id);
        if (!r || m.reste || slotPasse(j.date, s.id) || !exclue(r)) return;
        m.id = choisirRepas(s.id, j.date, utilises, new Set(), pl); utilises.add(m.id); n++;
        const demain = pl.jours[i + 1];
        if (s.id === "soir" && demain && demain.repas.midi && demain.repas.midi.reste) {
          if (resteOk(parId(m.id))) demain.repas.midi.id = m.id;
          else { demain.repas.midi = { id: choisirRepas("midi", demain.date, utilises, new Set(), pl), n: 1 }; m.n = Math.max(1, m.n - 1); }
        }
      }));
      sauverPlan(lk, pl);
    });
    return n;
  }
  function changerRepas(lk, date, slot) {
    const pl = plans()[lk]; const i = pl.jours.findIndex((j) => j.date === date); const j = pl.jours[i], m = j.repas[slot];
    const utilises = new Set(idsDuPlan(pl));
    const ancien = m.id;
    m.id = choisirRepas(slot, date, utilises, new Set([ancien]), pl);
    if (m.reste) { delete m.reste; const hier = pl.jours[i - 1]; if (hier && hier.repas.soir) hier.repas.soir.n = Math.max(1, hier.repas.soir.n - 1); }
    const demain = pl.jours[i + 1];
    if (slot === "soir" && demain && demain.repas.midi && demain.repas.midi.reste) {
      if (resteOk(parId(m.id))) demain.repas.midi.id = m.id;
      else { demain.repas.midi = { id: choisirRepas("midi", demain.date, utilises, new Set(), pl), n: 1 }; m.n = Math.max(1, m.n - 1); }
    }
    sauverPlan(lk, pl);
    return parId(m.id);
  }
  // « Ça m'a pas réussi » / « J'aime pas » : on ne le repropose plus, les plans suivants s'adaptent.
  function ecarter(id, raison) {
    const e = ecartes();
    if (e[id] === raison) { delete e[id]; ecrire("ecartes", e); toast("C'est annulé, il pourra revenir"); return; }
    e[id] = raison; ecrire("ecartes", e);
    const n = remplacerExclus();
    toast((raison === "pasReussi" ? "Noté. J'évite aussi les plats qui y ressemblent" : "Noté, je ne te le propose plus") + (n ? ` · ${n} repas remplacé${n > 1 ? "s" : ""}` : "") + " ✓");
  }

  /* ================= Coach : liste de courses ================= */
  const RAYONS = [
    { id: "legumes", titre: "Fruits et légumes", emoji: "🥕" }, { id: "epicerie", titre: "Épicerie", emoji: "🥫" }, { id: "frais", titre: "Frais", emoji: "🧀" },
    { id: "bonus", titre: "Mon petit plaisir", emoji: "🎁" }, { id: "divers", titre: "Ajoutés par toi", emoji: "✏️" }, { id: "surgeles", titre: "Surgelés", emoji: "❄️" },
    { id: "maison", titre: "Maison (pas à manger)", emoji: "🧻" },
    { id: "placard", titre: "À vérifier chez toi", emoji: "🏠" },
  ];
  const RAYON = Object.fromEntries(RAYONS.map((r) => [r.id, r]));
  // La semaine dont on fait les courses : le dimanche, on prépare déjà la suivante.
  const lundiCourses = () => lireS("semaineCourses", new Date().getDay() === (jourChange() + 6) % 7 ? "prochaine" : "cette") === "prochaine" ? lundiProchaine() : lundiCette();
  // « Si tu achètes déjà… » : le produit express n'a pas besoin de sa propre ligne.
  const SI_DEJA = [
    { de: /^riz cuit en sachet/, vers: "riz", q: 60, u: "g" },
    { de: /^carottes rapees/, vers: "carottes", q: 1, u: "" },
    { de: /^epinards frais/, vers: "épinards surgelés", si: /surgel/ },
  ];
  function listeDuPlan(plan) {
    const lignes = {};
    const prevues = new Set();
    plan.jours.forEach((j) => SLOTS.forEach((s) => { const m = j.repas[s.id], r = m && m.id && !m.reste && parId(m.id); if (r) r.ingredients.forEach((i) => prevues.add(cleAchat(i.achat || i.nom))); }));
    const regrouper = (i) => {
      const n = norm(i.achat || i.nom), x = SI_DEJA.find((y) => y.de.test(n) && prevues.has(cleAchat(y.vers)) && (!y.si || y.si.test(norm(i.nom))));
      if (!x) return i;
      const v = R.flatMap((r) => r.ingredients).find((y) => cleAchat(y.achat || y.nom) === cleAchat(x.vers));
      return { ...i, nom: x.vers, achat: x.vers, rayon: v ? v.rayon : i.rayon, produit: v ? v.produit : i.produit, q: x.q ? i.q * x.q : i.q, u: x.q ? x.u : i.u };
    };
    const ajouter = (r, facteur, avecAlcool, src) => ingredientsDe(r, avecAlcool).map(regrouper).map((i) => (src.date && enOption(i) ? { ...i, rayon: "placard", option: true } : i)).forEach((i) => {
      let cle, l;
      if (i.rayon === "placard") { cle = "placard|" + norm(i.achat || i.nom); l = lignes[cle] = lignes[cle] || { cle, nom: i.achat || i.nom, q: 0, u: "", rayon: "placard", option: !!i.option, sources: [] }; if (!i.option) l.option = false; }
      else {
        const nom = i.achat || i.nom, u = i.u || ""; cle = norm(nom).replace(/s$/, "") + "|" + u.replace(/s$/, "");
        if (!lignes[cle]) lignes[cle] = { cle, nom, u, q: 0, rayon: i.rayon, saison: ingSaison(i), sources: [] };
        else if (/s$/.test(u) && u.length > 2) lignes[cle].u = u;
        l = lignes[cle]; l.q += i.q * facteur;
      }
      if (!l.sources.some((s) => JSON.stringify(s) === JSON.stringify(src))) l.sources.push(src);
    });
    plan.jours.forEach((j) => SLOTS.forEach((s) => {
      const m = j.repas[s.id]; const r = m && m.id && parId(m.id);
      if (r && !m.reste && !(plan.portee === "we" && !estWE(j.date))) ajouter(r, (m.n || 1) / (r.pour || 1), false, { date: j.date, slot: s.id });
    }));
    const we = plan.portee === "we", items = ((plan.enPlus || {}).items || []);
    (we ? items.filter((it, k) => k === 0 || it.rayon === "frais").slice(0, 2) : items).forEach((it) => { const cle = "cdm|" + it.nom; lignes[cle] = { cle, nom: it.nom, q: 0, u: "", rayon: it.rayon, saison: !!it.saison, cdm: true, sources: [] }; });
    (plan.extras || []).forEach((x) => { const r = parId(x.id); if (r) ajouter(r, x.portions / (r.pour || 1), x.alcool, { extra: x.id }); });
    (plan.ajouts || []).forEach((a) => { const cle = "ajout|" + a.nom; if (!Object.values(lignes).some((l) => norm(l.nom) === norm(a.nom))) lignes[cle] = { cle, nom: a.nom, q: 0, u: "", rayon: (!a.rayon || a.rayon === "divers") && estMaison(a.nom) ? "maison" : a.rayon || "divers", saison: estDeSaison(a.nom.replace(/s$/, "")), ajout: true, sources: [] }; });
    (plan.bonus || []).forEach((b, k) => { if (b) lignes["bonus|" + k] = { cle: "bonus|" + k, nom: b, q: 0, u: "", rayon: "bonus", bonus: k, sources: [] }; });
    // Même produit compté en pièces et en grammes : on regroupe en grammes.
    const POIDS = { carottes: 100, "pommes de terre": 150, oignons: 100, oignon: 100, courgettes: 200, courgette: 200, tomates: 120, poireaux: 200, poireau: 200, poivrons: 150, pommes: 150, poires: 150, bananes: 120 };
    Object.values(lignes).forEach((l) => {
      if (l.u !== "" || l.rayon === "placard" || l.cdm || l.ajout || l.bonus != null || !POIDS[l.nom]) return;
      const g = lignes[norm(l.nom).replace(/s$/, "") + "|g"]; if (!g) return;
      g.q += l.q * POIDS[l.nom]; l.sources.forEach((s) => g.sources.push(s)); delete lignes[l.cle];
    });
    // Même produit avec deux unités (ex. 1 poignée + 40 g) : une seule ligne.
    const parNom = {};
    Object.values(lignes).forEach((l) => {
      if (l.rayon === "placard" || l.cdm || l.ajout || l.bonus != null) return;
      const k = norm(l.nom).replace(/\s*\(.*\)$/, "").replace(/[sx]$/, "");
      const premier = parNom[k];
      if (!premier) { parNom[k] = l; return; }
      premier.parts = premier.parts || [{ q: premier.q, u: premier.u }];
      const meme = premier.parts.find((x) => x.u.replace(/s$/, "") === l.u.replace(/s$/, ""));
      if (meme) meme.q += l.q; else premier.parts.push({ q: l.q, u: l.u });
      if (premier.parts.length === 1) { premier.q = premier.parts[0].q; delete premier.parts; }
      l.sources.forEach((s) => premier.sources.push(s));
      delete lignes[l.cle];
    });
    // Frais en plus : pas deux fois la même chose (« salade verte » et « salade »).
    Object.values(lignes).forEach((l) => { if (!l.cdm) return; const k = norm(l.nom).replace(/ \(.*\)$/, "").replace(/ verte$/, "").replace(/s$/, ""); if (Object.values(lignes).some((x) => x !== l && !x.cdm && x.rayon !== "placard" && norm(x.nom).replace(/s$/, "") === k)) delete lignes[l.cle]; });
    Object.values(lignes).forEach(enMagasin);
    return plan.type === "mois" ? lignesDuMois(plan, Object.values(lignes)) : Object.values(lignes).filter((l) => l.rayon !== "placard" || l.option || l.sources.some((x) => x.extra));
  }
  // Le plein du mois : seulement ce qui se garde, plus les bases, moins ce que tu n'achètes jamais.
  function lignesDuMois(plan, l) {
    const ajout = l.filter((x) => x.ajout || x.bonus != null);
    if (plan.fini) return ajout.filter((x) => !(plan.coches || {})[x.cle]);
    const sans = sansMois(), cle = (n) => cleAchat(n.replace(/\s*\(.*?\)/g, ""));
    const r = l.filter((x) => !x.ajout && x.bonus == null && !sans.includes(cle(x.nom)) && (x.rayon === "placard" ? !x.option : !vaAuFrais(x.nom, x.rayon)));
    const deja = new Set(r.concat(ajout).map((x) => cle(x.nom))), vege = regimes().vege;
    BASES_MOIS.forEach(([nom, txt, rayon]) => {
      const k = cle(nom); if (sans.includes(k) || evite(nom) || (vege && VIANDE_POISSON.test(norm(nom)))) return;
      const ex = r.find((x) => cle(x.nom) === k);
      if (ex && ex.rayon === "placard") { r.splice(r.indexOf(ex), 1); } // mayonnaise, café… : une vraie ligne, plus « à vérifier »
      else if (ex) { if (nbPaquets(ex) && nbPaquets(ex) < nbPaquets({ txt })) ex.txt = txt; return; } // on garde la plus grande quantité
      else if (deja.has(k)) return;
      if (rayon === "maison" && !(plan.coches || {})["base|" + nom] && (maison()[cleProduit(nom)] || {}).n > 0) return;
      r.push({ cle: "base|" + nom, nom, txt, q: 0, u: "", rayon, base: true, sources: [] });
    });
    return r.concat(ajout);
  }
  const jourCourt = (date) => maj(JOURS[depuisCle(date).getDay()]).slice(0, 3) + ".";
  // Glisser un article : il est remplacé, et le repas qui l'utilisait aussi.
  function remplacerArticle(lk, cle) {
    const pl = plans()[lk]; if (!pl) return "";
    const l = listeDuPlan(pl).find((x) => x.cle === cle); if (!l) return "";
    const nomN = norm(l.nom).replace(/s$/, "");
    pl.refus = pl.refus || []; if (!pl.refus.includes(nomN)) pl.refus.push(nomN);
    let msg = "";
    if (l.cdm) {
      const pool = poolEnPlus(), groupe = /\(1 kg\)/.test(l.nom) ? pool.fruits : l.rayon === "legumes" ? pool.legumes : pool.produits;
      const deja = pl.enPlus.items.map((x) => x.nom);
      const autre = melange(groupe).find((x) => !deja.includes(x.nom) && !pl.refus.includes(norm(x.nom).replace(/s$/, "")));
      const k = pl.enPlus.items.findIndex((x) => x.nom === l.nom);
      if (autre) { pl.enPlus.items[k] = autre; msg = `${maj(l.nom)} → ${autre.nom}`; } else { pl.enPlus.items.splice(k, 1); msg = `${maj(l.nom)} retiré`; }
    } else if (l.bonus != null) { pl.bonus[l.bonus] = ""; msg = "Bonus retiré"; }
    else if (l.ajout) { pl.ajouts = pl.ajouts.filter((a) => a.nom !== l.nom); msg = `${maj(l.nom)} retiré`; }
    else if (l.rayon === "placard" && !l.sources.length) msg = "";
    else {
      const changes = [];
      l.sources.forEach((s) => {
        if (s.extra) { pl.extras = pl.extras.filter((x) => x.id !== s.extra); changes.push("recette en plus retirée"); }
        else {
          const i = pl.jours.findIndex((j) => j.date === s.date), m = pl.jours[i].repas[s.slot];
          const utilises = new Set(idsDuPlan(pl));
          m.id = choisirRepas(s.slot, s.date, utilises, new Set(), pl);
          const demain = pl.jours[i + 1];
          if (s.slot === "soir" && demain && demain.repas.midi && demain.repas.midi.reste) {
            if (resteOk(parId(m.id))) demain.repas.midi.id = m.id;
            else { demain.repas.midi = { id: choisirRepas("midi", demain.date, utilises, new Set(), pl), n: 1 }; m.n = Math.max(1, m.n - 1); }
          }
          changes.push(`${jourCourt(s.date)} ${SLOTS.find((x) => x.id === s.slot).titre.toLowerCase()} : ${parId(m.id).titre}`);
        }
      });
      msg = `Sans ${l.nom.replace(/\s*\(.*\)$/, "")} → ${changes[0] || ""}${changes.length > 1 ? ` (+${changes.length - 1})` : ""}`;
    }
    delete pl.coches[cle];
    sauverPlan(lk, pl);
    return msg;
  }
  function toast(t, ms) {
    document.querySelectorAll(".toast").forEach((x) => x.remove());
    const el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = t;
    document.body.appendChild(el); setTimeout(() => el.remove(), ms || 2600);
  }

  /* ================= Accueil : mon plan du jour + ma liste ================= */
  function boutonsAvis(id, j, slot) {
    const e = ecartes()[id];
    return `<div class="avis-repas ${j ? "trois" : ""}">
      ${j ? `<button data-changer-auj="${j.date}|${slot}">🔄 Changer</button>` : ""}
      <button class="${e === "pasReussi" ? "actif" : ""}" data-ecarter="${id}|pasReussi" aria-pressed="${e === "pasReussi"}">😣 Pas réussi</button>
      <button class="${e === "jaimePas" ? "actif" : ""}" data-ecarter="${id}|jaimePas" aria-pressed="${e === "jaimePas"}">👎 J'aime pas</button>
    </div>`;
  }
  function brancherAvis(redessiner, racine) {
    const zone = racine || app, apres = () => { if (racine) racine.remove(); garderPosition(redessiner); };
    zone.querySelectorAll("[data-changer-auj]").forEach((b) => (b.onclick = () => {
      const [date, slot] = b.dataset.changerAuj.split("|"); const r = changerRepas(cleLundi(depuisCle(date)), date, slot);
      toast(r ? `À la place : ${r.titre} ✓` : "Changé ✓", 3000); apres();
    }));
    zone.querySelectorAll("[data-ecarter]").forEach((b) => (b.onclick = (ev) => {
      ev.preventDefault(); const [id, raison] = b.dataset.ecarter.split("|"); ecarter(id, raison); apres();
    }));
  }
  // Les actions d'un repas sont rangées derrière ⋯ : l'accueil reste court.
  function menuRepas(date, slot, redessiner) {
    const { jour } = repasDuJour(date), m = jour && jour.repas[slot], r = m && parId(m.id); if (!r) return;
    const s = SLOTS.find((x) => x.id === slot), manque = manquePour(jour, s);
    const fond = feuille(r.titre, `<div class="menu-repas">
      ${manque && manque.length ? `<p class="aide">🛒 Il te manque : ${esc(nomsManque(manque, 8))}</p>
        <button data-faisable="${date}|${slot}">🍳 Un repas faisable avec mon stock</button>
        <button data-jai-tout="${date}|${slot}">✓ J'ai tout</button>` : ""}
      ${boutonsAvis(r.id, m.reste || slotPasse(date, slot) ? null : jour, slot)}</div>`);
    brancherAvis(redessiner, fond); brancherManqueRepas(redessiner, fond);
  }
  function repasCarte(j, s, grand, avecAvis) {
    const m = j.repas[s.id]; const r = m && m.id && parId(m.id); if (!r) return "";
    const sous = m.reste ? "Le reste d'hier soir, à réchauffer" : `${m.plaisir ? "🎉 Repas plaisir · " : ""}${fmtDuree(r.duree)}${m.n > 1 ? ` · pour ${m.n}` : ""}${s.id === "soir" && m.n > 1 && !estWE(j.date) ? " (1 part pour demain midi)" : ""}`;
    const lien = `#/r/${r.id}${m.n > 1 && !m.reste ? "?n=" + m.n : ""}`;
    if (grand) return `<div class="repas-jour grand">
        <a href="${lien}" class="rj-photo"><img src="${photoMini(r.photo)}" alt="" onerror="pasDePhoto(this)" decoding="async"><span class="rj-slot">${s.emoji} ${s.titre}</span></a>
        <a href="${lien}" class="rj-texte"><strong>${esc(r.titre)}</strong><small>${sous}</small></a>
        ${avecAvis ? boutonsAvis(r.id, m.reste || slotPasse(j.date, s.id) ? null : j, s.id) : ""}
      </div>`;
    if (avecAvis === "menu") return `<div class="repas-jour avec-menu">
        <a href="${lien}" class="rj-ligne ${m.plaisir ? "plaisir" : ""}"><img src="${photoPetite(r.photo)}" alt="" onerror="pasDePhoto(this)" decoding="async"><span><em>${s.emoji} ${s.titre}${m.reste ? ' · <b class="mini-badge">Restes</b>' : ""}</em><strong>${esc(r.titre)}</strong><small>${sous}</small>${ligneManque(j, s)}</span></a>
        <button class="rj-menu" data-menu-repas="${j.date}|${s.id}" aria-label="Changer ou noter : ${esc(r.titre)}"><span aria-hidden="true">⋯</span></button>
      </div>`;
    return `<div class="repas-jour">
        <a href="${lien}" class="rj-ligne ${m.plaisir ? "plaisir" : ""}"><img src="${photoPetite(r.photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async"><span><em>${s.emoji} ${s.titre}${m.reste ? ' · <b class="mini-badge">Restes</b>' : ""}</em><strong>${esc(r.titre)}</strong><small>${sous}</small></span>${ICONE_CHEVRON}</a>
        ${avecAvis ? boutonsAvis(r.id, m.reste || slotPasse(j.date, s.id) ? null : j, s.id) : ""}
      </div>`;
  }
  // Ce qui manque pour un repas : ni dans Mon stock, ni coché dans la liste de courses (le placard est supposé là).
  function manquantsRepas(r, date) {
    const st = stock().filter(utilisable);
    const coches = Object.assign({}, (planDe(cleLundi(depuisCle(date))) || {}).coches, (planDe(lundiCourses()) || {}).coches);
    return besoinsRecette(r, st, coches).manque;
  }
  // Recette faisable maintenant (même type de repas), avec le moins d'ingrédients manquants.
  function repasFaisable(slot, date, sauf) {
    const pool = (slot === "matin" ? poolPetitDej() : poolPlats()).filter((r) => r.id !== sauf);
    const notes = pool.map((r) => ({ r, n: manquantsRepas(r, date).length, s: bonusRegime(r) + (deSaison(r) ? 0.5 : 0) + Math.random() * 0.3 - (r.duree > 45 ? 1 : 0) }));
    notes.sort((a, b) => a.n - b.n || b.s - a.s);
    return notes[0] || null;
  }
  // Ce qui manque pour un repas du jour (null : rien à dire, repas passé, restes ou « J'ai tout »).
  function manquePour(j, s) {
    const m = j.repas[s.id], r = m && m.id && parId(m.id);
    if (!r || m.reste || slotPasse(j.date, s.id)) return null;
    const p = planDe(cleLundi(depuisCle(j.date)));
    return (p.jaiTout || {})[j.date + "|" + s.id] ? null : manquantsRepas(r, j.date);
  }
  const nomsManque = (l, max) => l.slice(0, max).map((i) => i.nom.replace(/\s*\(.*?\)/, "")).join(", ") + (l.length > max ? "…" : "");
  function ligneManque(j, s) {
    const man = manquePour(j, s); if (!man) return "";
    return man.length ? `<small class="repas-manque">Il manque : ${esc(nomsManque(man, 3))}</small>` : `<small class="repas-ok">✓ Tu as tout</small>`;
  }
  function brancherManqueRepas(redessiner, racine) {
    const zone = racine || app, apres = () => { if (racine) racine.remove(); garderPosition(redessiner); };
    zone.querySelectorAll("[data-jai-tout]").forEach((b) => (b.onclick = () => {
      const [date, slot] = b.dataset.jaiTout.split("|"), lk = cleLundi(depuisCle(date)), p = planDe(lk);
      p.jaiTout = Object.assign({}, p.jaiTout, { [date + "|" + slot]: true }); sauverPlan(lk, p); apres();
    }));
    zone.querySelectorAll("[data-faisable]").forEach((b) => (b.onclick = () => {
      const [date, slot] = b.dataset.faisable.split("|"), lk = cleLundi(depuisCle(date)), p = planDe(lk);
      const i = p.jours.findIndex((x) => x.date === date), m = p.jours[i].repas[slot];
      const choix = repasFaisable(slot, date, m.id);
      if (!choix) { toast("Pas d'autre idée pour l'instant"); return; }
      const ancien = m.id; m.id = choix.r.id;
      const dem = p.jours[i + 1];
      if (slot === "soir" && dem && dem.repas.midi && dem.repas.midi.reste && dem.repas.midi.id === ancien) dem.repas.midi.id = choix.r.id;
      sauverPlan(lk, p);
      toast(choix.n ? `${choix.r.titre} : il ne manque que ${choix.n} ingrédient${choix.n > 1 ? "s" : ""}` : `${choix.r.titre} : tu as tout ✓`, 3600);
      apres();
    }));
  }
  /* ================= Manger : l'écran de base ================= */
  // Quatre portes, et rien que des choses faisables avec le stock.
  const RUBRIQUES = [
    { id: "petitdej", titre: "Petit-déj", photo: "pancakes-banane" },
    { id: "repas", titre: "Repas", photo: "riz-cantonais" },
    { id: "gouter", titre: "4 heures", photo: "cookies-avoine" },
    { id: "apero", titre: "Apéro", photo: "mojito" },
  ];
  const prets = (id, avecAlcool) => recettesDuStock(300, id, avecAlcool).filter((x) => !x.manque.length);
  const feculentDe = (r) => (norm(r.titre).match(/riz|pates|penne|spaghetti|nouilles|omelette|oeuf|croque|wrap|semoule|gnocchi|puree|soupe|burger|tartine/) || [])[0] || "";
  // La proposition du moment. Elle ne bouge pas tant que tu n'appuies pas sur « Autre idée ».
  // `pasComme` : le plat de l'autre repas, pour ne pas manger la même chose midi et soir.
  function proposer(cle, liste, pasComme) {
    if (!liste.length) return null;
    const c = lire("propositions", {}), garde = c[cle] && liste.find((x) => x.r.id === c[cle].id);
    if (garde && !(pasComme && pasComme.id === garde.r.id && liste.length > 1)) return garde;
    const vus = (c[cle] && c[cle].vus) || [], recents = lire("mangesRecents", []);
    const [date, slot] = cle.split("|"), pl = plans()[cleLundi(depuisCle(date))], jr = pl && pl.jours.find((j) => j.date === date);
    const prevu = jr && jr.repas[slot] && jr.repas[slot].id;
    const autres = new Set(pasComme ? ingsCles(pasComme) : []);
    const note = (x, k) => -k * 0.15 + (x.vite ? 3 : 0) + (x.r.id === prevu ? 2.5 : 0) - x.subs.length - (x.r.categorie === "entree" ? 1.5 : 0) - (x.r.duree > 40 ? 2 : 0)
      - (recents.some((m) => m.id === x.r.id && m.date > plusJours(date, -5)) ? 5 : 0) - (vus.includes(x.r.id) ? 20 : 0)
      - (pasComme ? (pasComme.id === x.r.id ? 50 : 0) + ingsCles(x.r).filter((n) => autres.has(n)).length * 1.5 + (feculentDe(x.r) && feculentDe(x.r) === feculentDe(pasComme) ? 3 : 0) : 0);
    const n = new Map(liste.map((x, k) => [x, note(x, k)])), choix = liste.slice().sort((a, b) => n.get(b) - n.get(a))[0];
    c[cle] = { id: choix.r.id, vus: (vus.length + 1 >= liste.length ? [] : vus).concat(choix.r.id) };
    Object.keys(c).forEach((k) => { if (k.slice(0, 10) < aujourdhui()) delete c[k]; });
    ecrire("propositions", c);
    return choix;
  }
  function autreIdee(cle) { const c = lire("propositions", {}); if (c[cle]) { c[cle].id = ""; ecrire("propositions", c); } }
  const produitsVite = (r) => { const st = stock().filter(urgent); return [...new Set(ingredientsDe(r, false).map((i) => produitPour(i, st)).filter(Boolean).map((x) => x.nom))].slice(0, 2); };
  // Les deux prochains repas, avec le moment en clair.
  function prochainsRepas() {
    const h = new Date().getHours(), a = aujourdhui(), d = plusJours(a, 1);
    if (h < 14) return [[a, "midi", "Ce midi"], [a, "soir", "Ce soir"]];
    if (h < 21) return [[a, "soir", "Ce soir"], [d, "midi", "Demain midi"]];
    return [[d, "midi", "Demain midi"], [d, "soir", "Demain soir"]];
  }
  function deuxRepas(liste) {
    const m = prochainsRepas(), un = proposer(m[0][0] + "|" + m[0][1], liste);
    const deux = liste.length > 1 ? proposer(m[1][0] + "|" + m[1][1], liste, un && un.r) : null;
    return [[m[0], un], [m[1], deux]].filter(([, x]) => x);
  }
  // Ce qu'on suppose chez toi sans le suivre (farine, sucre…) ou qui manque sans gêner : on le dit au lieu d'annoncer « tu as tout ».
  function tuAs(x) {
    const st = stock(), base = [...new Set(ingredientsDe(x.r, false).filter((i) => i.rayon === "placard").map((i) => (norm(i.nom).match(/^(farine|sucre|levure|cacao|miel)/) || [])[1]).filter((n) => n && !st.some((y) => mots(y.nom).includes(n))))];
    const b = besoinsRecette(x.r, st.filter(utilisable)), op = (b.options || []).map((i) => nomCourt(i).toLowerCase()).slice(0, 2);
    return `${op.length || (x.subs || []).length ? "Tu as l'essentiel" : base.length ? "Tu as le frais" : "Tu as tout ce qu'il faut"}.${base.length ? ` Vérifie : ${base.join(", ")}.` : ""}${op.length ? ` En plus si tu as : ${op.map(esc).join(", ")}.` : ""}`;
  }
  // Le grand plat conseillé : une photo, un titre, un bouton.
  function vedette(quand, cle, x, autre) {
    const r = x.r, vite = produitsVite(r);
    return `<section class="vedette">
      <a class="v-photo" href="#/r/${r.id}"><img src="${r.photo}" alt="" onerror="pasDePhoto(this)" decoding="async"></a>
      <div class="v-texte"><p class="v-quand">${quand}</p><h2><a href="#/r/${r.id}">${esc(r.titre)}</a></h2>
        <p class="v-info">${fmtDuree(r.duree)}. ${vite.length ? `Ça finit : ${esc(vite.join(" et ").toLowerCase())}.` : tuAs(x)}</p>
        ${texteSubs(x)}
        <div class="v-boutons"><button class="gros-bouton" data-cuisiner="${r.id}">Je cuisine</button>${autre ? `<button class="gros-bouton secondaire" data-autre="${cle}">Autre idée</button>` : ""}</div>
      </div></section>`;
  }
  function brancherVedettes(redessiner, racine) {
    const app = racine || document.getElementById("app");
    app.querySelectorAll("[data-autre]").forEach((b) => (b.onclick = () => { autreIdee(b.dataset.autre); garderPosition(redessiner); }));
    app.querySelectorAll("[data-cuisiner]").forEach((b) => (b.onclick = () => { ecrireS("cuisine", { id: b.dataset.cuisiner, portions: lire("portionsRecette", {})[b.dataset.cuisiner] || 1, alcool: false }); location.hash = `#/r/${b.dataset.cuisiner}/1`; }));
  }
  function resteAPrendre() { const lk = cleListe(), pc = planListe(lk); return trierListe(pc).aAcheter.filter((l) => !pc.coches[l.cle] && l.rayon !== "bonus").length; }
  // Rien de faisable : on le dit franchement, avec une seule chose à faire.
  function faireLesCourses(vide) {
    const n = resteAPrendre();
    return `<section class="faut-courses">
      <h2>${vide ? "Dis-moi ce que tu as chez toi" : "Là, il faut faire des courses"}</h2>
      <p>${n ? `Ta liste est prête : ${n} produit${n > 1 ? "s" : ""} à prendre. Tu coches en magasin, ils arrivent dans ton stock, et je te dis quoi manger.` : "Ta liste est vide pour cette semaine."}</p>
      <a class="gros-bouton" href="#/courses">${ICO.panier} Voir ma liste</a>
      <a class="gros-bouton secondaire" href="#/stock">${vide ? "J'ai déjà des trucs chez moi" : "J'ai autre chose chez moi"}</a>
    </section>`;
  }
  // Le plat du moment : ce qui s'affiche dans « Je mange quoi ? », sur l'ardoise et sur la table.
  function conseilDuMoment(nb) {
    const h = new Date().getHours(), auj = aujourdhui(), matin = h >= 21 || h < 10, jourMatin = h >= 21 ? plusJours(auj, 1) : auj, [m0] = prochainsRepas();
    const plat = (quand, r) => ({ quand, titre: r.titre, duree: fmtDuree(r.duree), photo: photoPetite(r.photo) });
    if (matin && nb.petitdej.length) { const cle = jourMatin + "|matin", x = proposer(cle, nb.petitdej), q = h >= 21 ? "Demain matin" : "Ce matin"; return { html: vedette(q, cle, x, nb.petitdej.length > 1), plat: plat(q, x.r), r: x.r }; }
    if (h >= 15 && h < 18 && nb.gouter && nb.gouter.length) { const cle = auj + "|gouter", x = proposer(cle, nb.gouter); return { html: vedette("À 4 heures", cle, x, nb.gouter.length > 1), plat: plat("À 4 heures", x.r), r: x.r }; }
    if (nb.repas.length) { const [[m, x]] = deuxRepas(nb.repas); return { html: vedette(m[2], m[0] + "|" + m[1], x, nb.repas.length > 1), plat: plat(m[2], x.r), r: x.r }; }
    return { html: faireLesCourses(!stock().some((x) => x.n > 0)), plat: null };
  }

  /* ---------- Missions : une par jour, avec tes vrais produits, et un défi par semaine. Rien à perdre si tu sautes un jour. ---------- */
  if (!lire("cuisineJournal", null)) ecrire("cuisineJournal", lire("mangesRecents", []).filter((x) => x && x.id));
  const journal = () => lire("cuisineJournal", []);
  function noterCuisine(r) { const j = journal(); if (j.some((x) => x.id === r.id && x.date === aujourdhui())) return; ecrire("cuisineJournal", j.concat({ id: r.id, date: aujourdhui(), neuf: !j.some((x) => x.id === r.id) }).slice(-800)); }
  const nbCoches = () => [planDe(lundiCourses()), planMois()].reduce((n, p) => n + Object.keys(p.coches || {}).filter((k) => p.coches[k]).length, 0);
  function missionReussie(m) {
    const auj = aujourdhui();
    if (m.type === "sauver") return lire("cuisineSorties", []).some((x) => x.nom === m.nom && x.comment === "fini" && x.jour === auj)
      || journal().some((x) => x.date === auj && parId(x.id) && ingredientsDe(parId(x.id), false).some((i) => produitPour(i, [{ id: m.id, nom: m.nom, n: 1, date: "", typeDate: "ddm" }])));
    if (m.type === "ranger") return stock().length - m.base >= 3;
    if (m.type === "courses") return nbCoches() - m.base >= 3 || (nbCoches() > m.base && !resteAPrendre());
    return journal().some((x) => x.date === auj);
  }
  function nouvelleMission() {
    const st = stock().filter((x) => x.n > 0), vite = st.filter((x) => urgent(x) && utilisable(x)).sort((a, b) => (a.date < b.date ? -1 : 1))[0], jour = aujourdhui();
    if (vite) { const x = platPourFinir([vite]); return { jour, type: "sauver", id: vite.id, nom: vite.nom, r: x && !x.manque.length ? x.r.id : "" }; }
    if (st.length < 4) return { jour, type: "ranger", base: stock().length };
    return { jour, type: "cuisiner" };
  }
  function missionDuJour() {
    let m = lire("cuisineMission", null);
    const tient = m && m.jour === aujourdhui() && (m.fait || missionReussie(m) || m.type !== "sauver" || stock().some((x) => x.id === m.id && urgent(x) && utilisable(x)));
    if (!tient) m = nouvelleMission();
    // Un produit devient pressé dans la journée : il passe devant.
    else if (!m.fait && m.type !== "sauver" && !missionReussie(m)) { const n = nouvelleMission(); if (n.type === "sauver") m = n; }
    if (!m.fait && missionReussie(m)) { m.fait = true; m.fete = true; ecrire("cuisineMissionsFaites", lire("cuisineMissionsFaites", 0) + 1); }
    ecrire("cuisineMission", m); return m;
  }
  function texteMission(m, conseil) {
    if (m.type === "sauver") {
      const x = stock().find((y) => y.id === m.id), j = x && joursRestants(x.date), r = m.r && parId(m.r);
      return { titre: `Sauve : ${m.nom.toLowerCase()}`, sous: m.fait ? "Rien de perdu, bien joué" : j === 0 ? "À manger aujourd'hui" : j === 1 ? "À manger avant demain soir" : j > 1 ? `Il te reste ${j} jours` : "", r, lien: r ? "" : "#/stock", action: r ? "Je cuisine" : "Voir mon stock" };
    }
    if (m.type === "ranger") { const n = Math.min(3, Math.max(0, stock().length - m.base)); return { titre: "Range 3 produits chez toi", sous: m.fait ? "Ton stock prend forme" : `${n} sur 3. Scanne, je m'occupe du reste`, scan: true, action: "Scanner" }; }
    if (m.type === "courses") { const n = Math.min(3, Math.max(0, nbCoches() - m.base)); return { titre: "Coche 3 articles de ta liste", sous: m.fait ? "C'est lancé" : `${n} sur 3`, lien: "#/courses", action: "Voir ma liste" }; }
    const r = conseil && conseil.r; return { titre: "Cuisine un vrai plat aujourd'hui", sous: m.fait ? "C'est fait, bon appétit" : r ? `Idée : ${r.titre}` : "Même un truc tout simple", r, lien: r ? "" : "#/recettes", action: r ? "Je cuisine" : "Voir les recettes" };
  }
  const contient = (r, mot) => ingredientsDe(r, false).some((i) => mots(mot).every((w) => mots(i.achat || i.nom).includes(w)));
  function defiSemaine() {
    const lk = lundiCette(), sem = Math.round(depuisCle(lk) / 6048e5);
    let d = lire("cuisineDefi", null);
    if (!d || d.lk !== lk) {
      const legs = legumesDuMois(moisActuel()).filter((l) => !["champignons", "carotte", "mâche"].includes(l) && R.filter((r) => /plat|entree/.test(r.categorie) && !r.fete && !exclue(r) && contient(r, l)).length >= 2);
      d = sem % 2 === 0 && legs.length ? { lk, type: "legume", leg: legs[(sem / 2) % legs.length] } : { lk, type: "nouveau" };
    }
    const l = journal().filter((x) => x.date >= lk && parId(x.id));
    if (!d.fait && (d.type === "legume" ? l.some((x) => contient(parId(x.id), d.leg)) : l.some((x) => x.neuf))) { d.fait = true; d.fete = true; ecrire("cuisineMissionsFaites", lire("cuisineMissionsFaites", 0) + 1); }
    ecrire("cuisineDefi", d); return d;
  }
  const titreDefi = (d) => (d.type === "legume" ? `Cuisine un légume de saison : ${d.leg}` : "Cuisine un plat que tu n'as jamais fait");
  function ideesDefi(d) {
    const st = stock().filter(utilisable), deja = new Set(journal().map((x) => x.id)), aLeg = d.type !== "legume" || st.some((x) => mots(d.leg).every((w) => mots(x.nom).includes(w)));
    return R.filter((r) => /plat|entree/.test(r.categorie) && !r.fete && !exclue(r) && (d.type === "legume" ? contient(r, d.leg) : !deja.has(r.id))).map((r) => ({ r, n: (() => { const b = besoinsRecette(r, st); return b.manque.length + (aLeg || b.manque.some((i) => mots(d.leg).every((w) => mots(i.nom).includes(w))) ? 0 : 1); })() })).sort((a, b) => a.n - b.n || a.r.duree - b.r.duree).slice(0, 3);
  }
  function feter(titre) {
    toast(titre, 3600); if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.createElement("div"); c.className = "confettis"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${["#ff9238", "#ffcb47", "#b5362a", "#8ad6a4", "#fff1d8"][i % 5]};--d:${(i % 9) * 70}ms;--x:${((i * 53) % 120) - 60}px;--t:${1500 + (i % 6) * 220}ms"></i>`).join("");
    document.body.appendChild(c); setTimeout(() => c.remove(), 3400);
  }

  /* ---------- L'accueil : la cuisine. On touche un objet, sa fiche s'ouvre. ---------- */
  function couleurHaut(c) { document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = c || (themeActuel() === "dark" ? "#1c120b" : "#fff7e4"); }); }
  let salle = null, salleRatee = false, salleAttend = null;
  // Position des étiquettes quand la 3D n'est pas (encore) là : x et y en part de la largeur de la photo, depuis son centre.
  const COINS = [["frigo", "Frigo", [.009, -.469]], ["bar", "Apéro", [-.359, -.291]], ["cuisiner", "Je cuisine", [.256, .019]], ["panier", "Courses", [-.322, .184]], ["table", "À table", [.005, .323]]];
  // Lever et coucher du soleil en France, à peu près, mois par mois.
  const SOLEIL = [[8.6, 17.3], [8, 18.2], [7.1, 19], [7, 20.7], [6.4, 21.4], [6.1, 21.9], [6.3, 21.8], [6.9, 21.1], [7.6, 20.1], [8.2, 19], [8, 17.4], [8.6, 17.1]];
  const faitNuit = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60, [a, b] = SOLEIL[d.getMonth()]; return h < a || h > b; };
  const surAccueil = () => !!document.querySelector(".salle");
  function idees() { return { petitdej: prets("petitdej"), repas: prets("repas"), gouter: prets("gouter") }; }
  function etatSalle(conseil, reste) {
    const st = stock().filter((x) => x.n > 0), fr = fruitsDuMois(moisActuel()), lg = legumesDuMois(moisActuel()).filter((l) => /poireau|carotte|courge|chou|tomate|courgette|aubergine|poivron|asperge|brocoli|betterave/.test(l));
    const saison = []; for (let i = 0; i < 4; i++) { if (fr[i]) saison.push(norm(fr[i])); if (lg[i]) saison.push(norm(lg[i])); }
    return { frigo: st.filter((x) => x.lieu === "frigo").sort((a, b) => ((a.date || "9") < (b.date || "9") ? -1 : 1)).slice(0, 12).map((x) => ({ n: norm(x.nom), vite: !!urgent(x) })), panier: reste, saison, plat: conseil.plat, nuit: faitNuit() };
  }
  function placerLieux(pos) {
    const z = document.querySelector(".salle-lieux"); if (!z) return;
    // Mesurer oblige le téléphone à recalculer la page : on ne le fait qu'une fois, pas à chaque image.
    if (z.largeur !== innerWidth || z.hauteur !== innerHeight || !z.mesure) { z.mesure = [z.clientWidth, z.clientHeight]; z.largeur = innerWidth; z.hauteur = innerHeight; z.querySelectorAll("[data-ouvre]").forEach((b) => { b.largeur = b.offsetWidth; b.hauteur = b.offsetHeight; }); }
    const [L, H] = z.mesure, l = Math.min(L, H * 3.92 / 4.15);
    z.querySelectorAll("[data-ouvre]").forEach((b) => { const p = pos ? pos[b.dataset.ouvre] : (() => { const q = COINS.find((x) => x[0] === b.dataset.ouvre)[2]; return [L / 2 + q[0] * l, H * .54 + q[1] * l]; })(); const w = b.largeur / 2; b.style.transform = `translate3d(${(Math.min(L - w - 10, Math.max(w + 10, p[0])) - w).toFixed(1)}px, ${(p[1] - b.hauteur / 2).toFixed(1)}px, 0)`; });
  }
  // La 3D se charge une fois. Sans carte graphique (ou en cas de souci), la photo de la cuisine reste, avec les mêmes boutons.
  function chargerSalle() {
    if (salle || salleRatee) return Promise.resolve(salle);
    return salleAttend || (salleAttend = (async () => {
      try {
        const g = document.createElement("canvas").getContext("webgl2"); if (!g) throw new Error("pas de WebGL");
        const d = g.getExtension("WEBGL_debug_renderer_info"), nom = d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ""; const p = g.getExtension("WEBGL_lose_context"); if (p) p.loseContext();
        if (/swiftshader|llvmpipe|software/i.test(nom) && !sessionStorage.getItem("force3d")) throw new Error("pas de carte graphique");
        if (!window.THREE) await chargerScript("img/three/three.min.js");
        salle = window.Cuisine3D.creer(); salle.surCadre = placerLieux; salle.surToucher = ouvrirLieu;
        salle.surPerte = () => { dejaVue = false; salle.toile.remove(); salle = null; salleRatee = true; if (surAccueil()) { document.querySelector(".salle").classList.remove("vivante"); placerLieux(); } };
      } catch (e) { salleRatee = true; }
      return salle;
    })());
  }
  let dejaVue = false;
  function poserSalle(etat) {
    const z = document.querySelector(".salle-scene"); if (!z || !salle) return;
    if (salle.toile.parentElement !== z) z.appendChild(salle.toile);
    // De retour d'une page : la cuisine est déjà prête, on la montre sans fondu.
    if (dejaVue) { salle.maj(etat); salle.marche(true); document.querySelector(".salle").classList.add("vivante", "directe"); return; }
    dejaVue = true; salle.maj(etat); salle.marche(); requestAnimationFrame(() => requestAnimationFrame(() => { const s = document.querySelector(".salle"); if (s) s.classList.add("vivante"); }));
  }
  function accueil() {
    if (!reglages()) { location.replace("#/reglages"); return; }
    const d = new Date(), h = d.getHours(), conseil = conseilDuMoment(idees()), reste = resteAPrendre(), presses = stock().filter(urgent).length;
    const m = missionDuJour(), t = texteMission(m, conseil), defi = defiSemaine(), e = enCours(), er = e && parId(e.id), nuit = faitNuit();
    const badge = { frigo: presses, panier: reste }, dit = { frigo: presses ? `, ${presses} à manger vite` : "", panier: reste ? `, ${reste} à prendre` : "" };
    document.body.classList.add("mode-salle"); couleurHaut(nuit ? "#1c1518" : "#573a30");
    app.innerHTML = `
      <section class="salle ${nuit ? "nuit" : ""}">
        <div class="salle-scene" aria-hidden="true"><img class="salle-affiche" src="icones/salle-${nuit ? "nuit" : "jour"}.jpg" alt=""></div>
        <nav class="salle-lieux" aria-label="Ma cuisine">${COINS.map(([id, nom]) => `<button data-ouvre="${id}" aria-label="${nom}${dit[id] || ""}">${nom}${badge[id] ? `<b class="${id === "frigo" ? "vite" : ""}">${badge[id]}</b>` : ""}</button>`).join("")}</nav>
        <header class="salle-tete">
          <div><p>${maj(JOURS[d.getDay()])} ${d.getDate()} ${MOIS[d.getMonth()]}</p><h1>${h < 5 || h >= 18 ? "Bonsoir" : "Bonjour"}</h1></div>
          <a class="salle-rond loupe-haut" href="#/recherche" aria-label="Chercher une recette">${ICONE_LOUPE}</a>
          <a class="salle-rond" href="#/plus" aria-label="Tout le reste : recettes, ma semaine, fêtes, réglages"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></a>
        </header>
        <button class="salle-mission ${m.fait ? "faite" : ""}" data-missions><span class="sm-rond" aria-hidden="true">${m.fait ? '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M6 21V4h11l-2.500 4L17 12H6"/></svg>'}</span><span><small>${m.fait ? "Mission réussie" : "Mission du jour"}</small><strong>${esc(t.titre)}</strong><em>${esc(t.sous)}</em></span>${ICONE_CHEVRON}</button>
        <div class="salle-bas">
          ${er ? `<a class="ligne-lien reprendre" href="#/r/${er.id}/${e.n}"><span><strong>Reprendre ma recette</strong><small>${esc(er.titre)}, étape ${e.n} sur ${er.etapes.length}</small></span>${ICONE_CHEVRON}</a>` : ""}
          <div class="salle-boutons"><button class="gros-bouton" id="je-mange">Je mange quoi ?</button><button class="gros-bouton salle-scan" data-ouvrir-scan aria-label="Scanner un produit">${ICO.photo}<span>Scanner</span></button></div>
        </div>
      </section>`;
    placerLieux();
    const etat = etatSalle(conseil, reste);
    if (salle) poserSalle(etat); else chargerSalle().then(() => { if (surAccueil()) poserSalle(etatSalle(conseil, reste)); });
    app.querySelectorAll("[data-ouvre]").forEach((b) => (b.onclick = () => ouvrirLieu(b.dataset.ouvre)));
    app.querySelector("[data-ouvrir-scan]").onclick = scannerProduit;
    app.querySelector("#je-mange").onclick = () => ouvrirLieu("cuisiner");
    app.querySelector("[data-missions]").onclick = feuilleMissions;
    if (m.fete) { delete m.fete; ecrire("cuisineMission", m); setTimeout(() => feter("Mission réussie ✓"), 500); }
    else if (defi.fete) { delete defi.fete; ecrire("cuisineDefi", defi); setTimeout(() => feter("Défi de la semaine réussi ✓"), 500); }
  }
  // Une fenêtre vient de se fermer sur l'accueil : le stock, la liste ou la mission ont pu changer.
  let fenetreAvant = false, etatAvant = "";
  const empreinte = () => ["stock", "plans", "reglages", "propositions", "cuisineSorties", "cuisineMission", "cuisineJournal", "ecartes"].map((k) => localStorage.getItem(k)).join("|") + aujourdhui();
  new MutationObserver(() => { const f = !!document.querySelector(".feuille-fond, .scan-fond"); if (f && !fenetreAvant) etatAvant = empreinte(); if (salle && !document.querySelector(".feuille-fond.sur-scene")) salle.viser(null); if (fenetreAvant && !f && surAccueil()) setTimeout(() => { if (surAccueil() && !document.querySelector(".feuille-fond, .scan-fond") && etatAvant !== empreinte()) accueil(); }, salle ? 900 : 60); // la caméra revient d'abord, on recalcule après
    fenetreAvant = f; }).observe(document.body, { childList: true });
  const ligneDate = (x) => { const et = etiquetteDate(x); return `<button class="ls-produit" data-fiche="${x.id}"><strong>${esc(maj(x.nom))}</strong><span class="p2-date ${et.cls}">${esc(et.txt)}</span></button>`; };
  const ligneLieu = (href, titre, sous, photo) => `<a class="ls-lien" href="${href}">${photo ? `<img src="${photoMini(photo)}" alt="" onerror="pasDePhoto(this)">` : ""}<span><strong>${titre}</strong><small>${sous}</small></span>${ICONE_CHEVRON}</a>`;
  /* « Je mange quoi ? » : quatre moments, et toujours quelque chose de concret dedans. */
  const MOMENTS = [["petitdej", "Matin"], ["repas", "Repas"], ["gouter", "4 heures"], ["apero", "Apéro"]];
  const momentManger = () => { const h = new Date().getHours(); return h >= 21 || h < 10 ? "petitdej" : h >= 15 && h < 18 ? "gouter" : "repas"; };
  const ASTUCES = {
    petitdej: ["Pour tenir jusqu'à midi : flocons d'avoine, œufs ou pain complet, plus un fruit et un laitage.", "Des flocons, du lait, une nuit au frigo : demain matin, c'est prêt.", "Un œuf le matin cale plus longtemps qu'une viennoiserie.", "Pas faim au réveil ? Emporte une banane et un yaourt pour plus tard."],
    repas: ["Mets autant de légumes que de pâtes dans l'assiette : même quantité, et c'est bien plus équilibré.", "Jette des haricots verts surgelés dans l'eau des pâtes 4 minutes avant la fin. Zéro vaisselle en plus.", "Un croque et une salade à côté, c'est un vrai repas.", "Un œuf au plat sur un reste de pâtes ou de riz, et tu as ta protéine.", "Fais deux portions : celle de demain midi est déjà prête.", "Une boîte de tomates concassées, c'est déjà un légume dans l'assiette."],
    gouter: ["Un fruit, un laitage et un peu de pain : ça tient jusqu'au dîner.", "Petit creux ? Une clémentine et une poignée de noix, c'est prêt en 10 secondes.", "Un gâteau maison se congèle en parts : tu en sors une quand tu as envie."],
    apero: ["De l'eau gazeuse, un fruit pressé, de la menthe : festif, et bien moins sucré qu'un soda.", "Des bâtonnets de carotte à côté des chips : ça part toujours en premier.", "Prévois une grande carafe d'eau sur la table, surtout s'il y a de l'alcool."],
  };
  // Une fête, et on y est : ce qui se fait encore aujourd'hui (rien qui doit passer la nuit au frigo).
  function blocFete(mo) {
    const d = new Date(), j = (d.getMonth() + 1) * 100 + d.getDate(), f = feteEnCours(), soir = j === 1231 ? "Ce soir, c'est le réveillon" : j === 1224 ? "Ce soir, c'est Noël" : j === 1225 ? "C'est Noël" : j === 101 ? "Bonne année !" : f ? `${f.titre}, c'est bientôt` : "";
    if (!f || mo === "petitdej") return "";
    const cats = { repas: ["entree", "plat", "dessert"], gouter: ["dessert", "gouter"], apero: ["cocktail", "entree"] }[mo], jourJ = [1231, 1224, 1225].includes(j);
    const l = R.filter((r) => r.fete === f.id && cats.includes(r.categorie) && !exclue(r) && (!jourJ || (r.duree <= 60 && !/une nuit|la veille|[3-9] ?h(eures)? au (frigo|frais)|[3-9] heures/.test(norm(r.etapes.map((e) => e.texte).join(" ")))))).sort((a, b) => a.duree - b.duree).slice(0, 4);
    return l.length ? `<h3 class="ls-titre">${soir}</h3><div class="ls-defile">${l.map((r) => `<a href="#/r/${r.id}"><img src="${photoMini(r.photo)}" alt="" onerror="pasDePhoto(this)"><strong>${esc(r.titreSans && !lire("alcool", false) ? r.titreSans : r.titre)}</strong><small>${fmtDuree(r.duree)}</small></a>`).join("")}<a class="ls-tout" href="#/c/fetes"><strong>Tout le menu</strong><small>et quoi faire quand</small></a></div>` : "";
  }
  function ligneManqueUn(x) {
    return `<div class="ls-lien ls-un"><a href="#/r/${x.r.id}"><img src="${photoMini(x.r.photo)}" alt="" onerror="pasDePhoto(this)"><span><strong>${esc(x.r.titre)}</strong><small>${fmtDuree(x.r.duree)}, il te manque juste ça :</small></span></a>${boutonsManque(x, 1)}</div>`;
  }
  function contenuMoment(mo) {
    const avec = lire("alcool", false), h = new Date().getHours(), auj = aujourdhui();
    const tous = recettesDuStock(300, mo, avec), l = tous.filter((x) => !x.manque.length), un = tous.filter((x) => x.manque.length === 1), titre = (r) => (!avec && r.titreSans ? r.titreSans : r.titre);
    let html = "", pris = null;
    // Le jour même d'une fête, elle passe devant ; les autres jours, elle vient après ton plat.
    const jourJ = mo !== "gouter" && /-(12-31|12-24|12-25)$/.test(auj); if (jourJ) html += blocFete(mo);
    if (l.length && mo !== "apero") {
      if (mo === "repas") { const [[m, x]] = deuxRepas(l); pris = x; html += vedette(m[2], m[0] + "|" + m[1], x, l.length > 1); }
      else { const cle = (mo === "petitdej" ? (h >= 10 ? plusJours(auj, 1) : auj) + "|matin" : auj + "|gouter"), x = proposer(cle, l); pris = x; html += vedette(mo === "gouter" ? "À 4 heures" : h >= 10 ? "Demain matin" : "Ce matin", cle, x, l.length > 1); }
    }
    if (!jourJ) html += blocFete(mo);
    const reste = l.filter((x) => x !== pris && !(pris && x.r.id === pris.r.id)).slice(0, 4);
    if (reste.length) html += `<h3 class="ls-titre">${pris ? "Ou bien" : "Tu as tout pour"}</h3><div class="grille-stock">${reste.map((x) => carteStock({ ...x, titre: titre(x.r) })).join("")}</div>`;
    // Peu de choix : ce qui se débloque avec un seul achat, à part, avec le bouton pour l'ajouter.
    if (l.length < 4 && un.length) html += `<h3 class="ls-titre">Avec un seul achat</h3>${un.slice(0, 4 - Math.min(2, l.length)).map(ligneManqueUn).join("")}`;
    // Presque rien en stock : des recettes courtes, avec très peu à acheter.
    if (l.length + un.length < 3) {
      const cats = mo === "repas" ? ["plat"] : GROUPES_STOCK[mo], deja = new Set(tous.map((x) => x.r.id)), st = stock().filter(utilisable);
      const f = R.filter((r) => cats.includes(r.categorie) && !BOISSON_4H.test(r.id) && !r.fete && !exclue(r) && !deja.has(r.id) && r.duree <= 25 && (mo !== "apero" || !avec || r.alcool)).map((r) => ({ r, n: besoinsRecette(r, st, null, avec).manque.length })).filter((x) => x.n).sort((a, b) => a.n - b.n || deSaison(b.r) - deSaison(a.r) || a.r.duree - b.r.duree).slice(0, 3);
      if (f.length) html += `<h3 class="ls-titre">Facile, si tu passes au magasin</h3>${f.map((x) => ligneLieu(`#/r/${x.r.id}`, esc(titre(x.r)), `${fmtDuree(x.r.duree)}, ${x.n} produit${x.n > 1 ? "s" : ""} à prendre`, x.r.photo)).join("")}`;
    }
    const n = !l.length ? resteAPrendre() : 0;
    if (n) html += ligneLieu("#/courses", "Ma liste est prête", `${n} produit${n > 1 ? "s" : ""} à prendre`);
    const as = ASTUCES[mo], jour = Math.floor(depuisCle(auj) / 864e5);
    return html + `<p class="ls-astuce"><strong>Le petit truc.</strong> ${as[((jour % as.length) + as.length) % as.length]}</p>${ligneLieu(`#/manger/${mo}`, "Tout voir", l.length ? `${l.length} idée${l.length > 1 ? "s" : ""} avec ce que tu as` : "Et toutes les recettes")}`;
  }
  /* ---------- Les objets en 3D (img/p, refaits par outils/vignettes.py) : un produit = son image, d'après son nom. ---------- */
  const OBJETS = [["conserve", /en boite|conserve|bocal|concass|pelee|pulpe|passata|haricots? (rouge|blanc)|flageolet|lentille|\bpois\b(?! chiche)|pois chiche|\bmais\b|\bthon\b|sardine|maquereau|olive(?!.*huile)|cornichon/], ["surgele", /surgel|congel|(?<!sucre )glace|sorbet|poelee/], ["chocolat", /chocolat|cacao/], ["yaourt", /ya?ou?rt|skyr|faisselle|fromage blanc|petit suisse|compote|dessert|\bmousse|\bflan\b|riz au lait/], ["soupe", /soupe|veloute|bouillon|gaspacho/], ["jus", /\bjus\b|smoothie/], ["bouteille", /\bbiere|\bvin\b|cidre|huile|sirop|rhum|\bgin\b|vodka|creme de cassis|champagne|cremant|prosecco|liqueur/], ["eau", /\beau\b|limonade|tonic|petillant|soda|coca|ginger/], ["sauce", /heinz|ketchup|barbecue|sauce|vinaigr|mayo|moutarde|pesto|miel|confiture/], ["cereales", /cereale|muesli|flocon|avoine|granola|biscuit|gateau|cookie|noix|amande|noisette|chips/], ["pates", /^panzani$|\btorti\b|serpentini|capellini|\bpates?\b(?! (de|en|a|feuil|bris|sabl))|coquillette|macaroni|spaghett|penne|fusilli|farfalle|tagliatelle|nouille|gnocchi|lasagne|torsade|ramen/], ["riz", /\briz\b|semoule|couscous|quinoa|boulgour|\bble\b|polenta/], ["pain", /\bpain|baguette|brioche|toast|biscotte|wrap|tortilla|\bbuns?\b|croissant/], ["farine", /farine|sucre|levure|fecule|maizena/], ["oeufs", /\boeufs?\b/], ["lait", /\blait\b/], ["creme", /creme|mascarpone|ricotta|fromage frais/], ["mozzarella", /mozza|chevre|feta|camembert|brie|coulommiers/], ["fromage", /fromage|emmental|comte|gruyere|cheddar|parmesan|raclette|reblochon/], ["beurre", /beurre|margarine/], ["saumon", /saumon|truite|crevette/], ["poisson", /poisson|cabillaud|colin|merlu|poulet|dinde|volaille|tofu/], ["jambon", /jambon|lardon|bacon|saucisse|knack|chorizo|charcut|porc|pate (de|en)/], ["viande", /boeuf|steak|viande|hache|veau|agneau|burger/],
    ["patate", /pommes? de terre|patate|navet|celeri|fenouil|grenaille/], ["carotte", /carotte|panais/], ["clementine", /clement|mandarin/], ["orange", /orange|pamplemousse|abricot|peche|melon/], ["citron", /citron/], ["tomate", /tomate/], ["poireau", /poireau|asperge/], ["poire", /poire/], ["pomme", /pomme|nectar/], ["kiwi", /kiwi/], ["oignon", /oignon|\bail\b|echalote/], ["betterave", /betterave|radis/], ["courgette", /courgette|concombre|avocat/], ["aubergine", /aubergine/], ["poivron", /poivron/], ["courge", /courge|potiron|potimarron|butternut/], ["choufleur", /chou-?fleur|champignon/], ["brocoli", /brocoli/], ["salade", /salade|laitue|epinard|mache|endive|chou|herbe|persil|basilic|menthe|haricots? vert|legume|roquette/], ["banane", /banane/], ["raisin", /raisin|cerise|myrtille|figue|prune/], ["fraise", /fraise|framboise|fruits? rouge/]];
  // Vraie photo seulement quand on est sûr que c'est ce produit (règles strictes) ; sinon le dessin 3D (img/p), plus neutre.
  const VRAIES_RE = [
    ["oeufs", /\boeufs?\b(?!.*chocolat)/], ["lait", /^lait\b(?!.*(coco|amande|avoine|soja|riz|concentr|vegetal))/], ["mozzarella", /mozza/],
    ["fromage", /emmental|gruyere|comte|fromage rape/], ["viande", /^(steaks?|boeuf|viande de boeuf|bavette|entrecote)\b(?!.*hache)/],
    ["saumon", /^(pave|paves|filet|filets|dos)? ?(de )?saumon\b(?!.*fume)/], ["pates", /^(pates|penne|macaroni|fusilli|torsades?)\b/],
    ["riz", /^riz\b(?!.*(au lait|soufle))/], ["pain", /^(pain|baguette)\b(?!.*(mie|epice|burger|hot|pita|brioch))/], ["farine", /^farine\b/],
    ["chocolat", /^(chocolat|tablette de chocolat)\b(?!.*(chaud|poudre|pate|blanc))/], ["cereales", /^cereales?\b/],
    ["jus", /^jus d.?orange/], ["eau", /^eau\b(?!.*(coco|fleur|rose|vie))/], ["bouteille", /^huile d.?olive/],
    ["conserve", /^(boite|boites) de conserve|^conserves?\b/], ["soupe", /^(soupe|veloute)\b/], ["surgele", /legumes? surgel|melange de legumes|poelee de legumes/],
    ["sauce", /^ketchup\b/],
    ["beurre", /^beurre\b(?!.*(cacahuete|amande|noisette|cacao))/], ["viande-hachee", /^(boeuf hache|viande hachee|steaks? haches?)/], ["cacao", /^cacao\b/], ["cafe", /^cafe\b/], ["compote", /^compotes?\b/], ["crevettes", /^crevettes?\b/], ["dattes", /^dattes?\b/], ["echalotes", /^echalotes?\b/], ["epices", /^(cannelle|badiane|anis etoile)/], ["feta", /^feta\b/], ["flocons-avoine", /^flocons d.?avoine/], ["fromage-tranches", /^(fromage en tranches|tranches de fromage)/], ["fruits-rouges", /^fruits rouges/], ["gingembre", /^gingembre/], ["haricots-rouges", /^haricots rouges/], ["jambon", /^(jambon|tranches? de jambon)\b(?!.*(cru|serrano|parme|bayonne|fume|des))/], ["jus-pomme", /^jus de pomme/], ["lait-coco", /^lait de coco/], ["lentilles", /^lentilles?\b(?!.*(cuite|boite))/], ["muesli", /^muesli/], ["noix", /^(cerneaux de )?noix\b(?! de (coco|cajou|muscade|pecan))/], ["olives", /^olives?\b/], ["pain-de-mie", /^pain de mie/], ["panais", /^panais/], ["parmesan", /^parmesan/], ["pamplemousse", /^pamplemousses?/], ["petits-pois", /^petits pois\b/], ["pois-chiches", /^pois chiches?/], ["saucisses", /^saucisses?\b/], ["thon", /^thon\b/], ["saumon-fume", /^saumon fume/], ["tomates-concassees", /concass|tomates? pelees|pulpe de tomate/],
    ["poulet", /^(blancs? de poulet|filets? de poulet|escalopes? de poulet|tranches de blanc de poulet)/], ["persil", /^persil/], ["pains-burger", /^(pains? (a|de|pour) burgers?|buns?\b)/], ["tortillas", /^(tortillas?|wraps?)\b/], ["sucre", /^sucre\b(?! (glace|roux|de canne|vanill))/], ["mayonnaise", /^mayonnaise/], ["crepes", /^crepes?\b/], ["fromage-frais", /^(fromage frais|ricotta|mascarpone)/], ["creme", /^(creme fraiche|fromage blanc)/]];
  const imageProduit = (nom, lieu) => {
    const n = norm(nom), v = VRAIES_RE.find(([, re]) => re.test(n));
    if (v) return `img/vrai/${v[0]}.jpg`;
    if (lieu !== "congelo" && !/bo[iî]te|conserve|concass|coulis|surgel|jus|sauce|soupe|compote|seche/.test(n)) { const f = photoFL(nom); if (f) return f; }
    return `img/p/${lieu === "congelo" || /surgel/.test(n) ? "surgele" : (OBJETS.find(([, re]) => re.test(n)) || ["boite"])[0]}.webp`;
  };
  // Le verre d'un cocktail : sa couleur vient de ce qu'il y a dedans.
  const VERRES = [["jaune", /colada|ananas/], ["brun", /cafe|chocolat|\bcola\b|irish/], ["vert", /concombre|kiwi|mojito|menthe|pomme verte|basilic|midori/], ["rouge", /cassis|framboise|fraise|grenadine|sangria|cranberry|canneberge|kir|fruits rouges|bloody|tomate/], ["rose", /pamplemousse|rose|cosmo|litchi|peche|bellini|goyave/], ["orange", /orange|spritz|clementine|abricot|mangue|sunrise|mimosa|passion/], ["ambre", /gingembre|ginger|whisky|rhum|cidre|the |cannelle|vin chaud|pomme/], ["jaune", /ananas|citron|limonade|colada|banane/]];
  const imageVerre = (r) => { const t = norm(r.titre + " " + (r.titreSans || "")), c = VERRES.find(([, re]) => re.test(t)) || VERRES.find(([, re]) => re.test(texteRecette(r))) || ["clair"]; return `img/p/verre-${/mojito|tonic|mule|colada|limonade|the |sunrise|smoothie|ginger|virgin/.test(t) ? "haut" : "coupe"}-${c[0]}.webp`; };
  /* ---------- Mes marques : affichées dans les courses. Un produit de cette marque déjà scanné prête sa vraie photo. ---------- */
  const marques = () => lire("cuisineMarques", [{ mot: "pâtes", marque: "Panzani" }, { mot: "sauces", marque: "Heinz" }]);
  const FAMILLES_MARQUE = { pates: (n) => /\bpates?\b|coquillette|macaroni|spaghett|penne|fusilli|farfalle|tagliatelle|linguin|torsade|\btorti\b|serpentini|lasagne/.test(n) && !/nouille|feuilletee|brisee|sablee|a pizza|a tartiner|pate (de|en) |a crepe/.test(n), sauces: (n) => /ketchup|mayo|barbecue|\bsauce\b/.test(n) && !/soja|tomate|bolognaise|pesto|nuoc|huitre/.test(n) };
  function marqueDe(nom) {
    const n = norm(nom); if (!n) return "";
    const m = marques().find((x) => { const k = norm(x.mot), f = FAMILLES_MARQUE[/^pates?$/.test(k) ? "pates" : /^sauces?$/.test(k) ? "sauces" : ""]; return f ? f(n) : mots(x.mot).length && mots(x.mot).every((w) => mots(nom).includes(w)); });
    return m ? m.marque : "";
  }
  // La photo d'un produit : la sienne ; sinon celle d'un produit de ma marque déjà scanné ; sinon la photo rangée dans l'appli
  // (Heinz) ; sinon celle trouvée sur Open Food Facts (gardée pour le hors ligne) ; sinon l'objet en 3D.
  const SOUS_FAMILLES = [["ketchup", /ketchup/], ["mayonnaise", /mayo/], ["barbecue", /barbecue|bbq/], ["spaghetti", /spaghett/], ["coquillettes", /coquillette/], ["penne", /penne/], ["fusilli", /fusilli|torsade|\btorti\b/], ["tagliatelles", /tagliatelle/], ["farfalle", /farfalle|papillon/], ["macaroni", /macaroni/], ["lasagnes", /lasagne/]];
  const clePhotoMarque = (nom) => { const mq = marqueDe(nom); if (!mq) return ""; const n = norm(nom), sf = SOUS_FAMILLES.find(([, re]) => re.test(n)); return `${norm(mq)}|${sf ? sf[0] : n.replace(/[^a-z ]/g, "").trim().split(" ")[0] || "produit"}`; };
  const PHOTOS_MARQUES = { "heinz|ketchup": "img/marques/heinz-ketchup.jpg", "heinz|mayonnaise": "img/marques/heinz-mayo.jpg", "heinz|sauce": "img/marques/heinz-ketchup.jpg", "heinz|sauces": "img/marques/heinz-ketchup.jpg" };
  const photosMarquesTrouvees = () => lire("cuisinePhotosMarques", {});
  const recherchesMarque = new Set();
  async function chercherPhotoMarque(k, marque, nom) {
    if (recherchesMarque.has(k) || !navigator.onLine) return; recherchesMarque.add(k);
    if (lireS("photosMarquesEssayees", {})[k]) return;
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 8000), mot = k.split("|")[1];
      const rep = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(marque + " " + mot)}&search_simple=1&action=process&json=1&page_size=12&fields=brands,product_name,image_front_small_url`, { signal: ctl.signal });
      clearTimeout(t); const j = await rep.json();
      const essais = lireS("photosMarquesEssayees", {}); essais[k] = 1; ecrireS("photosMarquesEssayees", essais); // noté seulement une fois la réponse reçue
      const p = (j.products || []).find((x) => x.image_front_small_url && norm(x.brands || "").includes(norm(marque)));
      if (!p) return;
      const l = photosMarquesTrouvees(); l[k] = p.image_front_small_url; ecrire("cuisinePhotosMarques", l);
      // Les images déjà à l'écran changent tout de suite (et la photo passe dans le cache hors ligne).
      document.querySelectorAll(`img[data-pm="${CSS.escape(k)}"]`).forEach((im) => { im.onerror = () => { im.remove(); }; im.src = p.image_front_small_url; im.hidden = false; im.classList.add("vraie"); });
    } catch (e) { void nom; }
  }
  function photoVraie(x) {
    if (x.photo && !x.photo.startsWith("img/")) return x.photo;
    const mq = marqueDe(x.nom); if (!mq) return "";
    const v = Object.values(memoireProduits()).find((p) => p && p.photo && norm(p.marque).includes(norm(mq)) && marqueDe(p.nom) === mq); if (v) return v.photo;
    const k = clePhotoMarque(x.nom), trouvee = photosMarquesTrouvees()[k]; if (trouvee) return trouvee;
    if (PHOTOS_MARQUES[k]) return PHOTOS_MARQUES[k];
    chercherPhotoMarque(k, mq, x.nom); return "";
  }
  const imgProduit = (x, lieu) => { const v = photoVraie(x), o = imageProduit(x.nom, lieu), k = v ? "" : clePhotoMarque(x.nom); return v ? `<img class="vraie" src="${esc(v)}" alt="" onerror="this.onerror=null;this.src='${o}'">` : `<img src="${o}" alt=""${o.endsWith(".jpg") ? ' class="vraie"' : ""}${k ? ` data-pm="${esc(k)}"` : ""}>`; };
  /* La voix de la cuisine : une phrase par lieu, qui change chaque jour et selon ce qu'il y a dedans. */
  const dit = (l) => l[((Math.floor(depuisCle(aujourdhui()) / 864e5) % l.length) + l.length) % l.length];
  const bulle = (t) => `<p class="li-bulle">${t}</p>`;
  const PHRASES = {
    vide: { frigo: ["Il fait froid et il n'y a personne ici. On range un truc ?", "Écho… écho… Scanne quelque chose, je m'ennuie."], congelo: ["Rien que de la glace. Un sachet de légumes, ça dépanne toujours."], placard: ["Un placard vide, c'est triste. Des pâtes, du riz, et on est sauvés."] },
    plein: { frigo: ["Ça, c'est un frigo qui a de la gueule.", "Belle équipe ! Touche un produit pour le sortir.", "Tout ce petit monde n'attend que toi."], congelo: ["Tes sauveurs des soirs de flemme.", "Eux, ils ont tout leur temps."], placard: ["La réserve ! Avec ça, tu ne mourras jamais de faim.", "Solide. Les bases sont là."] },
    sans: ["Zéro alcool, cent pour cent apéro.", "Joli dans le verre, tranquille le lendemain.", "Même les enfants vont en redemander."], avec: ["Un seul, bien fait, c'est toujours meilleur.", "Santé ! Et une carafe d'eau à côté."],
    panier: ["Touche ce que tu mets dans le panier.", "On fait vite, on fait bien, et on ressort sans les bonbons. Enfin, presque.", "Un rayon après l'autre, et c'est plié."], panierFini: ["Panier vide, liste finie. Tu peux filer !"],
    table: ["Installe-toi, ta journée est prête.", "À table ! Touche une assiette.", "Le chef a tout prévu. Le chef, c'est toi."],
    matin: ["Debout ! On te cale jusqu'à midi.", "Un bon matin, ça commence dans l'assiette."], repas: ["Allez, au fourneau ! Je te guide pas à pas.", "Tu fais, je te dis comment. Facile.", "Ça va sentir bon dans dix minutes."], gouter: ["Il est l'heure du meilleur repas de la journée.", "Petit creux ? On s'en occupe."], apero: ["On trinque à quoi ?", "Sors les verres, j'arrive."],
  };
  function ouvrirLieu(id) {
    if (document.querySelector(".feuille-fond, .scan-fond")) return;
    const titres = { frigo: "Mon frigo", cuisiner: "Je mange quoi ?", bar: "Apéro", panier: "Mes courses", table: "À table" };
    const f = feuille(titres[id], ""), corps = f.querySelector(".feuille-corps"); f.classList.add("sur-scene", "lieu", "lieu-" + id);
    if (salle) salle.viser(id);
    let moment = "", ou = "frigo", panierVu = null;
    const dessiner = () => {
      if (id === "frigo") {
        const tout = stock().filter((x) => x.n > 0).sort((a, b) => ((a.date || "9") < (b.date || "9") ? -1 : 1)), nb = (l) => tout.filter((x) => x.lieu === l).length, st = tout.filter((x) => x.lieu === ou), press = st.find((x) => urgent(x) && utilisable(x)), perime = st.find(perimeDLC);
        const bac = ou === "frigo" ? st.filter((x) => estFL(x.nom)).slice(0, 6) : [], l = st.filter((x) => !bac.includes(x)).slice(0, 9), rangs = []; for (let i = 0; i < Math.max(2, Math.ceil(l.length / 3)); i++) rangs.push(l.slice(i * 3, i * 3 + 3));
        const objet = (x) => { const et = etiquetteDate(x); return `<button class="fg-produit ${urgent(x) ? "vite" : ""}" data-fiche="${x.id}"><span class="fg-objet">${imgProduit(x, x.lieu)}${x.n > 1 ? `<b>×${x.n}</b>` : ""}</span><span class="fg-nom">${esc(maj(x.nom))}</span><span class="p2-date ${et.cls}">${esc(et.txt)}</span></button>`; };
        corps.innerHTML = `${bulle(perime ? `Aïe : ${esc(perime.nom.toLowerCase())}, c'est trop tard. À jeter, sans regret.` : press ? `Psst… ${esc(press.nom.toLowerCase())} : ${joursRestants(press.date) <= 0 ? "c'est aujourd'hui ou jamais !" : joursRestants(press.date) === 1 ? "demain, c'est fini. On se fait un plat ?" : "à manger vite. On se fait un plat ?"}` : dit(PHRASES[st.length ? "plein" : "vide"][ou]))}
          <div class="segment trois li-onglets" role="group" aria-label="Où ?">${LIEUX.map(([k, t]) => `<button data-ou="${k}" class="${k === ou ? "oui" : ""}" aria-pressed="${k === ou}">${t}${nb(k) ? ` ${nb(k)}` : ""}</button>`).join("")}</div>
          <div class="fg fg-${ou}">${rangs.map((q) => `<div class="fg-rang">${q.map(objet).join("")}</div>`).join("")}${ou === "frigo" ? `<div class="fg-bac"><small>Bac à légumes</small><div class="fg-rang">${bac.map(objet).join("") || "<span class=\"fg-rien\">Pas un légume à l'horizon…</span>"}</div></div>` : ""}</div>
          <button class="gros-bouton" data-ls-scan>${ICO.photo} Scanner un produit</button>
          ${press ? `<button class="gros-bouton secondaire" data-finir>Un plat pour finir ça</button>` : ""}
          ${ligneLieu("#/stock", "Tout mon stock", `${tout.length} produit${tout.length > 1 ? "s" : ""} : chercher, compter, trier`)}`;
        corps.querySelectorAll("[data-ou]").forEach((b) => (b.onclick = () => { ou = b.dataset.ou; dessiner(); }));
        corps.querySelector("[data-ls-scan]").onclick = () => { f.remove(); setTimeout(scannerProduit, 120); };
        const fi = corps.querySelector("[data-finir]"); if (fi) fi.onclick = () => { const x = platPourFinir([press]); f.remove(); if (x) location.hash = `#/r/${x.r.id}`; else setTimeout(() => ouvrirLieu("cuisiner"), 120); };
        corps.querySelectorAll("[data-fiche]").forEach((b) => (b.onclick = () => { const x = stock().find((y) => y.id === b.dataset.fiche); f.remove(); if (x) setTimeout(() => feuilleProduit(x), 120); }));
      } else if (id === "cuisiner") {
        const mo = moment || momentManger(), redessiner = () => { dessiner(); if (salle) salle.maj(etatSalle(conseilDuMoment(idees()), resteAPrendre())); };
        corps.innerHTML = `${bulle(dit(PHRASES[mo === "petitdej" ? "matin" : mo]))}<div class="segment quatre ls-moments" role="group" aria-label="Quel repas ?">${MOMENTS.map(([k, t]) => `<button data-moment="${k}" class="${k === mo ? "oui" : ""}" aria-pressed="${k === mo}">${t}</button>`).join("")}</div>${contenuMoment(mo)}`;
        corps.querySelectorAll("[data-moment]").forEach((b) => (b.onclick = () => { moment = b.dataset.moment; dessiner(); f.querySelector(".feuille").scrollTop = 0; }));
        brancherVedettes(redessiner, corps); brancherManque(corps);
      } else if (id === "bar") {
        const avec = lire("alcool", false), p = prets("apero", avec), autres = R.filter((r) => r.categorie === "cocktail" && !BOISSON_4H.test(r.id) && (!avec || r.alcool) && !exclue(r)).map((r) => ({ r, n: besoinsRecette(r, stock(), null, avec).manque.length })).sort((a, b) => a.n - b.n), l = [...new Map(p.concat(autres).map((x) => [x.r.id, x])).values()].slice(0, 9), dispo = new Set(p.map((x) => x.r.id)), manque = (r) => besoinsRecette(r, stock(), null, avec).manque.length, rangs = [0, 3, 6].map((i) => l.slice(i, i + 3)).filter((q) => q.length);
        corps.innerHTML = `${bulle(dit(PHRASES[avec ? "avec" : "sans"]))}
          <div class="segment deux li-onglets" role="group" aria-label="Avec ou sans alcool"><button data-ls-alcool="0" class="${avec ? "" : "oui"}" aria-pressed="${!avec}">Sans alcool</button><button data-ls-alcool="1" class="${avec ? "oui" : ""}" aria-pressed="${avec}">Avec alcool</button></div>
          <div class="fg fg-bar">${rangs.map((q) => `<div class="fg-rang">${q.map(({ r }) => { const n = dispo.has(r.id) ? 0 : manque(r); return `<a class="fg-produit" href="#/r/${r.id}"><span class="fg-objet"><img src="${imageVerre(r)}" alt=""></span><span class="fg-nom">${esc(!avec && r.titreSans ? r.titreSans : r.titre)}</span><span class="p2-date ${n ? "sans" : "ok"}">${n ? `il manque ${n}` : "c'est parti"}</span></a>`; }).join("")}</div>`).join("")}</div>
          ${ligneLieu("#/manger/apero", "Toute la carte", "Tous les verres et de quoi grignoter")}
          ${avec ? `<p class="aide">L'abus d'alcool est dangereux pour la santé, à consommer avec modération.</p>` : ""}`;
        corps.querySelectorAll("[data-ls-alcool]").forEach((b) => (b.onclick = () => { ecrire("alcool", b.dataset.lsAlcool === "1"); dessiner(); }));
      } else if (id === "panier") {
        const lk = cleListe(), pl = planListe(lk), lignes = trierListe(pl).aAcheter.filter((x) => x.rayon !== "bonus");
        panierVu = panierVu || lignes.filter((x) => !pl.coches[x.cle]).map((x) => x.cle); const l = lignes.filter((x) => panierVu.includes(x.cle)), reste = lignes.filter((x) => !pl.coches[x.cle]).length, pris = lignes.length - reste;
        corps.innerHTML = `${bulle(dit(PHRASES[reste ? "panier" : "panierFini"]))}${ongletsCourses(true)}
          ${lignes.length ? `<div class="pn-jauge"><img src="img/p/panier.webp" alt=""><div><strong>${pris} sur ${lignes.length} dans le panier</strong><span><i style="width:${Math.round(pris / lignes.length * 100)}%"></i></span></div></div>` : ""}
          <div class="pn-grille">${l.slice(0, 12).map((x) => `<button data-prendre="${esc(x.cle)}" aria-pressed="${!!pl.coches[x.cle]}" class="${pl.coches[x.cle] ? "pris" : ""}"><span class="pn-photo">${x.rayon === "surgeles" ? imgProduit(x, "congelo") : photoCourse(x)}</span><span>${esc(maj(x.nom))}${marqueDe(x.nom) || qteLigne(x) ? `<small>${esc([marqueDe(x.nom), qteLigne(x)].filter(Boolean).join(", "))}</small>` : ""}</span></button>`).join("")}</div>
          ${reste ? `<a class="gros-bouton" href="#/courses/magasin">${ICO.panier} Je suis chez ${titreMag(magActuel())}</a>` : ""}
          ${ligneLieu("#/courses", "Toute ma liste", l.length > 12 ? "Le reste de la liste, et changer de magasin" : "Ajouter, changer, choisir le magasin")}`;
        corps.querySelectorAll("[data-onglet]").forEach((b) => (b.onclick = () => { ecrireS("ongletCourses", b.dataset.onglet); panierVu = null; dessiner(); }));
        corps.querySelectorAll("[data-prendre]").forEach((b) => (b.onclick = () => {
          const p = planListe(lk), k = b.dataset.prendre, li = lignes.find((x) => x.cle === k); p.coches = p.coches || {};
          if (p.coches[k]) { delete p.coches[k]; horsStock(p, k); } else { p.coches[k] = true; versStock(p, li); if (navigator.vibrate) navigator.vibrate(20); }
          sauverPlan(lk, p); const sc = f.querySelector(".feuille"), y = sc.scrollTop; dessiner(); sc.scrollTop = y; const nv = [...corps.querySelectorAll("[data-prendre]")].find((z) => z.dataset.prendre === k); if (nv) { nv.classList.add("hop"); nv.focus({ preventScroll: true }); }
          if (salle) salle.maj(etatSalle(conseilDuMoment(idees()), resteAPrendre()));
        }));
      } else {
        const nb = idees(), auj = aujourdhui(), h = new Date().getHours(), pd = nb.petitdej.length && proposer((h >= 21 ? plusJours(auj, 1) : auj) + "|matin", nb.petitdej), g = nb.gouter.length && proposer(auj + "|gouter", nb.gouter), deux = nb.repas.length ? deuxRepas(nb.repas) : [];
        const place = (href, quand, x, mot) => `<a class="tb-place" href="${href}"><span class="tb-assiette ${x ? "" : "vide"}">${x ? `<img src="${photoMini(x.r.photo)}" alt="" onerror="pasDePhoto(this)">` : ""}</span><strong>${quand}</strong><small>${x ? esc(x.r.titre) : mot}</small></a>`;
        corps.innerHTML = `${bulle(dit(PHRASES.table))}<div class="tb-nappe">${place(pd ? `#/r/${pd.r.id}` : "#/manger/petitdej", h >= 10 && h < 21 ? "Petit-déj" : "Matin", pd, "À remplir")}
          ${prochainsRepas().map((m, i) => { const x = deux[i] && deux[i][1]; return place(x ? `#/r/${x.r.id}` : "#/manger/repas", m[2], x, "À remplir"); }).join("")}
          ${place(g ? `#/r/${g.r.id}` : "#/manger/gouter", "4 heures", g, "À remplir")}</div>
          ${ligneLieu("#/manger/petitdej", "Changer le petit-déj", `${nb.petitdej.length} idée${nb.petitdej.length > 1 ? "s" : ""} avec ce que tu as`)}${ligneLieu("#/manger/repas", "Changer les repas", `${nb.repas.length} idée${nb.repas.length > 1 ? "s" : ""} avec ce que tu as`)}${ligneLieu("#/semaine", "Ma semaine", "Tous les repas prévus")}`;
      }
    };
    dessiner(); return f;
  }
  function feuilleMissions() {
    if (document.querySelector(".feuille-fond, .scan-fond")) return;
    const m = missionDuJour(), c = conseilDuMoment(idees()), t = texteMission(m, c), d = defiSemaine(), n = lire("cuisineMissionsFaites", 0);
    const f = feuille("Mes missions", `
      <section class="ms-carte ${m.fait ? "faite" : ""}"><small>Aujourd'hui</small><h3>${esc(t.titre)}</h3><p>${esc(t.sous)}</p>
        ${m.fait ? `<p class="ms-ok">Réussie ✓</p>` : t.r ? `<div class="ms-idee"><img src="${photoMini(t.r.photo)}" alt="" onerror="pasDePhoto(this)"><span>${esc(t.r.titre)}<small>${fmtDuree(t.r.duree)}</small></span></div><button class="gros-bouton" data-cuisiner="${t.r.id}">Je cuisine</button>` : t.scan ? `<button class="gros-bouton" data-ms-scan>${ICO.photo} Scanner</button>` : `<a class="gros-bouton" href="${t.lien}">${t.action}</a>`}</section>
      <section class="ms-carte ms-defi ${d.fait ? "faite" : ""}"><small>Défi de la semaine</small><h3>${esc(titreDefi(d))}</h3>${d.fait ? `<p class="ms-ok">Réussi ✓</p>` : ideesDefi(d).map((x) => ligneLieu(`#/r/${x.r.id}`, esc(x.r.titre), x.n ? `Il manque ${x.n} produit${x.n > 1 ? "s" : ""}` : "Tu as tout", x.r.photo)).join("")}</section>
      <p class="aide">${n ? `${n} mission${n > 1 ? "s" : ""} réussie${n > 1 ? "s" : ""} depuis le début. ` : ""}Un jour sauté, ça ne change rien.</p>`);
    f.classList.add("missions", "lieu"); brancherVedettes(() => {}, f);
    const s = f.querySelector("[data-ms-scan]"); if (s) s.onclick = () => { f.remove(); setTimeout(scannerProduit, 120); };
  }
  // Petits sous-menus, affichés seulement s'il y a quelque chose dedans.
  const SOUS_MENUS = {
    repas: [["flemme", "Flemme", (r) => r.flemme || r.duree <= 12], ["pates", "Pâtes", (r) => /pates|spaghetti|penne|coquillette|tagliatelle|macaroni|gnocchi|lasagne/.test(norm(r.titre))], ["riz", "Riz", (r) => /\briz\b|risotto/.test(norm(r.titre))], ["oeufs", "Œufs", (r) => /oeuf|omelette|tortilla/.test(norm(r.titre))], ["viande", "Viande", (r) => /poulet|dinde|boeuf|porc|jambon|lardon|saucisse|steak|bacon/.test(texteRecette(r))], ["poisson", "Poisson", (r) => /thon|saumon|cabillaud|colin|poisson|sardine|crevette/.test(texteRecette(r))]],
    gouter: [["gouter", "Goûters", (r) => r.categorie === "gouter"], ["dessert", "Desserts", (r) => r.categorie === "dessert"]],
    petitdej: [["rapide", "Vite fait", (r) => r.duree <= 7], ["sale", "Salé", (r) => /oeuf|jambon|saumon|avocat|fromage frais/.test(texteRecette(r)) && !/pancake|porridge|crepe/.test(norm(r.titre))]],
  };
  function manger(id) {
    if (!reglages()) { location.replace("#/reglages"); return; }
    const ru = RUBRIQUES.find((x) => x.id === id), avec = id === "apero" && lire("alcool", false), redessiner = () => manger(id);
    const tous = prets(id, avec), menus = (SOUS_MENUS[id] || []).filter(([, , t]) => { const n = tous.filter((x) => t(x.r)).length; return n && n < tous.length; });
    const actif = menus.find(([k]) => k === lireS("sousMenu-" + id, "")), liste = actif ? tous.filter((x) => actif[2](x.r)) : tous;
    let tetes = "", pris = [];
    if (!actif && tous.length) {
      if (id === "repas") {
        const deux = deuxRepas(tous); pris = deux.map(([, x]) => x);
        tetes = deux.map(([m, x]) => vedette(m[2], m[0] + "|" + m[1], x, tous.length > 2)).join("");
      } else if (id !== "apero") { const cle = aujourdhui() + "|" + id, x = proposer(cle, tous); pris = [x]; tetes = vedette("Je te conseille", cle, x, tous.length > 1); }
    }
    const reste = liste.filter((x) => !pris.includes(x)).map((x) => (id === "apero" ? { ...x, titre: !avec && x.r.titreSans ? x.r.titreSans : x.r.titre } : x));
    // Apéro : si rien n'est prêt, on choisit un verre et ses produits partent dans la liste.
    const verres = id === "apero" && !tous.length ? R.filter((r) => r.categorie === "cocktail" && !BOISSON_4H.test(r.id) && (!avec || r.alcool) && !exclue(r)).map((r) => ({ r, n: besoinsRecette(r, stock(), null, avec).manque.length })).sort((a, b) => a.n - b.n).slice(0, 6) : [];
    app.innerHTML = `
      ${entete(ru.titre, tous.length ? `${tous.length} idée${tous.length > 1 ? "s" : ""} avec ce que tu as` : "", "#/")}
      ${id === "apero" ? `<div class="bloc-sem"><div class="segment deux" role="group" aria-label="Avec ou sans alcool"><button data-alcool="0" class="${avec ? "" : "oui"}" aria-pressed="${!avec}">Sans alcool</button><button data-alcool="1" class="${avec ? "oui" : ""}" aria-pressed="${avec}">Avec alcool</button></div></div>` : ""}
      ${menus.length ? `<div class="sous-menus" role="group" aria-label="Affiner"><button data-sous="" class="${actif ? "" : "oui"}" aria-pressed="${!actif}">Tout</button>${menus.map(([k, t]) => `<button data-sous="${k}" class="${actif && actif[0] === k ? "oui" : ""}" aria-pressed="${!!(actif && actif[0] === k)}">${t}</button>`).join("")}</div>` : ""}
      ${tetes}
      ${reste.length ? `<section class="bloc">${tetes ? `<h2>Ou bien</h2>` : ""}<div class="grille-stock">${reste.map(carteStock).join("")}</div></section>` : ""}
      ${!tous.length && id !== "apero" ? faireLesCourses(!stock().length) : ""}
      ${verres.length ? `<section class="bloc"><h2>Choisis ton verre</h2><p class="aide">Tu n'as pas encore de quoi en faire un. Touche celui qui te tente : ses produits vont dans ta liste de courses.</p>
        <div class="grille-stock">${verres.map(({ r }) => `<button class="carte-stock" data-verre="${r.id}"><img src="${photoMini(r.photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy"><strong>${esc(!avec && r.titreSans ? r.titreSans : r.titre)}</strong><small>Ajouter à ma liste</small></button>`).join("")}</div></section>` : ""}
      ${avec ? `<p class="credits">L'abus d'alcool est dangereux pour la santé, à consommer avec modération. Jamais pour les enfants ni pendant la grossesse.</p>` : ""}
      <a class="ligne-lien discret" href="#/c/${{ petitdej: "petitdej", repas: "plat", gouter: "gouter", apero: "cocktail" }[id]}"><span><strong>Voir toutes les recettes</strong><small>Même s'il te manque des produits</small></span>${ICONE_CHEVRON}</a>`;
    brancherVedettes(redessiner);
    app.querySelectorAll("[data-sous]").forEach((b) => (b.onclick = () => { ecrireS("sousMenu-" + id, b.dataset.sous); garderPosition(redessiner); }));
    app.querySelectorAll("[data-alcool]").forEach((b) => (b.onclick = () => { ecrire("alcool", b.dataset.alcool === "1"); garderPosition(redessiner); }));
    app.querySelectorAll("[data-verre]").forEach((b) => (b.onclick = () => {
      const lk = lundiCourses(), p = planDe(lk), r = parId(b.dataset.verre); p.extras = (p.extras || []).filter((x) => x.id !== r.id).concat({ id: r.id, portions: r.pour || 1, alcool: avec }); sauverPlan(lk, p);
      b.disabled = true; b.querySelector("small").textContent = "Dans ta liste ✓"; toast("Ajouté à ta liste de courses ✓");
    }));
  }
  // À l'ouverture : ce qui va périmer, une fois par jour (ou dès qu'un nouveau produit devient pressé).
  // À l'ouverture, une fois par jour au plus : ce qui périme dans les 3 jours, avec un plat qui l'utilise.
  function platPourFinir(l) {
    const ids = new Set(l.filter(utilisable).map((x) => x.id)); if (!ids.size) return null;
    const st = stock().filter(utilisable);
    const cands = ["repas", "petitdej", "gouter"].flatMap((g) => recettesDuStock(300, g)).map((x) => {
      const n = ingredientsDe(x.r, false).filter((i) => { const p = produitPour(i, st); return p && ids.has(p.id); }).length;
      return Object.assign({}, x, { utilise: n });
    }).filter((x) => x.utilise > 0);
    cands.sort((a, b) => a.manque.length - b.manque.length || b.utilise - a.utilise || b.score - a.score);
    return cands[0] || null;
  }
  function alerteOuverture() {
    if (!reglages() || !/^#?\/?$/.test(location.hash) || document.querySelector(".feuille-fond, .scan-fond")) return;
    if (lire("alerteVue", null) === "non" || (lire("alerteVue", null) || {}).jour === aujourdhui()) return;
    const l = stock().filter(urgent).sort((a, b) => (a.date < b.date ? -1 : 1)); if (!l.length) return;
    ecrire("alerteVue", { jour: aujourdhui(), ids: l.map((x) => x.id) });
    const ligne = (x) => { const et = etiquetteDate(x); return `<div class="al-ligne et-${et.cls}" data-al="${x.id}"><span><strong>${esc(maj(x.nom))}</strong><small class="p2-date ${et.cls}">${esc(et.txt)}</small></span><span class="al-actions"><button class="petit-bouton" data-al-fini="${x.id}">Fini</button><button class="petit-bouton" data-al-jete="${x.id}">Jeté</button></span></div>`; };
    const idee = platPourFinir(l), passes = l.filter(perimeDLC);
    const f = feuille("À manger vite", `
      ${l.map(ligne).join("")}
      ${passes.length ? `<p class="aide">« À consommer jusqu'au » dépassé : on jette. « De préférence avant » : souvent encore bon.</p>` : ""}
      ${idee ? `<a class="al-idee" href="#/r/${idee.r.id}"><img src="${photoMini(idee.r.photo)}" alt="" onerror="pasDePhoto(this)"><span><small>Pour les finir, fais</small><strong>${esc(idee.r.titre)}</strong><small>${fmtDuree(idee.r.duree)}, ${idee.manque.length ? `il te manque ${esc(nomsManque(idee.manque, 2))}` : "tu as tout"}</small></span>${ICONE_CHEVRON}</a>` : ""}`);
    f.classList.add("alerte");
    f.querySelector("[data-fermer]").textContent = "Compris";
    const sortir = (b, c) => { sortirDuStock(b.dataset[c === "fini" ? "alFini" : "alJete"], c); b.closest(".al-ligne").remove(); if (!f.querySelector(".al-ligne")) f.remove(); };
    f.querySelectorAll("[data-al-fini]").forEach((b) => (b.onclick = () => sortir(b, "fini")));
    f.querySelectorAll("[data-al-jete]").forEach((b) => (b.onclick = () => sortir(b, "jete")));
  }

  /* ================= Ma semaine ================= */
  function questionAvis() {
    const g = reglages(); if (!g) return null;
    const ign = lire("questionsIgnorees", []), e = ecartes();
    const n = (d) => Object.keys(e).filter((id) => parId(id) && d.re.test(texteRecette(parId(id)))).length;
    return DEGOUTS.find((d) => !(g.nAimePas || []).includes(d.id) && !ign.includes(d.id) && n(d) >= 2) || null;
  }
  function segmentSemaine(cle, valeur) {
    return `<div class="segment deux" role="group" aria-label="Semaine">
      <button data-sem="cette" class="${valeur === "cette" ? "oui" : ""}">Cette semaine</button>
      <button data-sem="prochaine" class="${valeur === "prochaine" ? "oui" : ""}">Semaine prochaine</button>
    </div>`;
  }
  function semainePage() {
    if (!reglages()) { location.replace("#/reglages"); return; }
    const quand = lireS("semaineVue", "cette");
    const lk = quand === "prochaine" ? lundiProchaine() : lundiCette();
    const pl = planDe(lk), q = questionAvis();
    const fin = depuisCle(plusJours(lk, 6)), deb = depuisCle(lk);
    app.innerHTML = `
      ${entete("Ma semaine", `Du ${deb.getDate()} ${deb.getMonth() !== fin.getMonth() ? MOIS[deb.getMonth()] + " " : ""}au ${fin.getDate()} ${MOIS[fin.getMonth()]}`, "#/plus")}
      <div class="bloc-sem">${segmentSemaine("semaineVue", quand)}</div>
      <p class="aide marge">Tout est prévu, week-end pour ${avecEnfantsWE(lk) ? reglages().pourWE || 1 : 1}. Tes listes de courses suivent.</p>
      ${q ? `<div class="bloc"><div class="encart">
        <strong>Tu n'aimes pas ${esc(q.titre)} ?</strong>
        <p>Tu as écarté plusieurs repas qui en contiennent. Je ne déduis rien sans te demander.</p>
        <div class="deux-boutons"><button class="gros-bouton" data-q="oui">Oui, évite-les</button><button class="gros-bouton secondaire" data-q="non">Non</button></div>
      </div></div>` : ""}
      ${pl.jours.some((j) => j.passe) ? `<p class="jours-passes">${pl.jours.filter((j) => j.passe).map((j) => maj(JOURS[depuisCle(j.date).getDay()])).join(", ")} : déjà passé${pl.jours.filter((j) => j.passe).length > 1 ? "s" : ""}</p>` : ""}
      ${pl.jours.filter((j) => !j.passe).map((j) => {
        const dj = depuisCle(j.date), auj = j.date === aujourdhui();
        return `<section class="jour ${auj ? "aujourdhui" : ""} ${j.date < aujourdhui() ? "fini" : ""}">
          <h2>${auj ? "Aujourd'hui" : maj(JOURS[dj.getDay()])} <small>${dj.getDate()} ${MOIS[dj.getMonth()]}${estWE(j.date) && pl.type === "moi" && (reglages().pourWE || 1) > 1 ? " · avec les enfants" : ""}</small></h2>
          ${j.passe ? `<p class="aide">Déjà passé</p>` : SLOTS.filter((s) => j.repas[s.id]).map((s) => `
            ${repasCarte(j, s, false, slotPasse(j.date, s.id))}
            ${!slotPasse(j.date, s.id) ? `<button class="lien-changer" data-changer="${j.date}|${s.id}">🔄 Changer</button>` : ""}`).join("")}
        </section>`;
      }).join("")}
      ${pl.type === "moi" ? `<div class="bloc"><button class="gros-bouton secondaire" id="enfants-we">${avecEnfantsWE(lk) ? `👧 Ce week-end : avec les enfants (${(reglages() || {}).pourWE || 1} pers.) · changer` : "🙋 Ce week-end : sans les enfants · changer"}</button></div>` : ""}
      <div class="bloc"><button class="gros-bouton secondaire" id="refaire">🔄 Refaire toute la semaine</button></div>
      <p class="credits">« Pas réussi » et « J'aime pas » : je ne le repropose plus. <a href="#/reglages">Réglages</a></p>`;
    app.querySelectorAll("[data-sem]").forEach((b) => (b.onclick = () => { ecrireS("semaineVue", b.dataset.sem); semainePage(); }));
    const be = document.getElementById("enfants-we"); if (be) be.onclick = () => {
      const g = reglages(); const v = !avecEnfantsWE(lk); g.enfantsSemaine = Object.assign({}, g.enfantsSemaine, { [lk]: v }); ecrire("reglages", g);
      const p = plans()[lk]; p.jours.forEach((j) => { if (!estWE(j.date) || j.passe) return; ["matin", "midi", "soir"].forEach((sl) => { const m = j.repas[sl]; if (m && !m.reste) m.n = v ? g.pourWE || 1 : 1; }); }); sauverPlan(lk, p);
      toast(v ? "Ce week-end : avec les enfants ✓ (courses mises à jour)" : "Ce week-end : sans les enfants ✓ (courses mises à jour)", 3000); garderPosition(semainePage);
    };
    document.getElementById("refaire").onclick = () => { if (confirm("Refaire toute la semaine ?")) { genererPlan(lk, pl); garderPosition(semainePage); toast("Nouvelle semaine prête ✓"); } };
    app.querySelectorAll("[data-changer]").forEach((b) => (b.onclick = () => {
      const [date, slot] = b.dataset.changer.split("|"); const r = changerRepas(lk, date, slot);
      toast(r ? `${r.titre} ✓` : "Changé ✓"); garderPosition(semainePage);
    }));
    app.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => {
      if (b.dataset.q === "oui") { const g = reglages(); g.nAimePas = (g.nAimePas || []).concat(q.id); ecrire("reglages", g); const n = remplacerExclus(); toast(n ? `C'est noté, ${n} repas remplacé${n > 1 ? "s" : ""} ✓` : "C'est noté ✓"); }
      else ecrire("questionsIgnorees", lire("questionsIgnorees", []).concat(q.id));
      garderPosition(semainePage);
    }));
    brancherAvis(semainePage);
  }

  /* ================= Plus : tout ce qui ne sert pas tous les jours ================= */
  function plusPage() {
    const fe = feteEnCours(), l = (href, t, d) => `<a class="ligne-lien" href="${href}"><span><strong>${t}</strong><small>${d}</small></span>${ICONE_CHEVRON}</a>`;
    app.innerHTML = `${entete("Plus")}
      <nav class="page-plus" aria-label="Autres pages">
        ${l("#/recettes", "Toutes les recettes", "Même celles que ton stock ne permet pas encore")}
        ${l("#/semaine", "Ma semaine", "Les repas prévus, qui font ta liste de courses")}
        ${l("#/c/fetes", "Fêtes", fe ? `Bientôt : ${fe.titre}` : "Des menus simples pour recevoir")}
        ${l("#/favoris", "Mes favoris", `${favoris().length} recette${favoris().length > 1 ? "s" : ""}`)}
        ${l("#/saison", "De saison", `Fruits et légumes de ${MOIS[moisActuel() - 1]}`)}
        ${l("#/legumes", "Frais, surgelé ou conserve", "Les légumes comparés")}
        ${l("#/cuissons", "Cuissons sûres", "Viandes, œufs, poissons")}
        ${l("#/reglages", "Réglages", "Goûts, enfants, magasins, sauvegarde")}
      </nav>`;
  }

  /* ================= Réglages (premier lancement, puis modifiables) ================= */
  function reglagesPage() {
    const ancien = reglages(), premiere = !ancien, vieux = lire("profil", null);
    const g = Object.assign({ pourWE: vieux ? 1 + (vieux.enfants || 0) : 3, nAimePas: vieux ? vieux.nAimePas || [] : [], autres: [], ventre: true }, ancien || {});
    function dessiner() {
      const e = ecartes(), ec = Object.keys(e).filter((id) => parId(id));
      app.innerHTML = `
        ${entete(premiere ? "Bienvenue" : "Réglages", premiere ? "Quelques réglages, une seule fois. Ensuite je m'occupe de tout." : "", premiere ? "" : "#/plus")}
        ${premiere ? "" : `<section class="bloc question">
          <h2>Ma semaine commence le…</h2>
          <div class="puces jours-change">${[1, 2, 3, 4, 5, 6, 0].map((k) => `<button class="puce ${(g.jourChange != null ? g.jourChange : 1) === k ? "oui" : ""}" data-jc="${k}" aria-pressed="${(g.jourChange != null ? g.jourChange : 1) === k}">${maj(JOURS[k])}</button>`).join("")}</div>
        </section>`}
        <section class="bloc question">
          <h2>1. Le week-end avec les enfants ?</h2>
          <p class="aide">Une semaine sur deux ou pas, tu pourras l'inverser pour un week-end précis dans « Ma semaine ».</p>
          <div class="segment deux" role="group" aria-label="Week-end avec les enfants">
            <button data-enfants="1" class="${g.enfantsWE !== false ? "oui" : ""}" aria-pressed="${g.enfantsWE !== false}">Oui</button>
            <button data-enfants="0" class="${g.enfantsWE === false ? "oui" : ""}" aria-pressed="${g.enfantsWE === false}">Non</button>
          </div>
          ${g.enfantsWE !== false ? `<p class="aide" style="margin-top:14px">Combien à table, toi compris ?</p>
          <div class="compteur grand-compteur"><button id="moinsWE" aria-label="Moins">−</button><span>${g.pourWE} pers.</span><button id="plusWE" aria-label="Plus">+</button></div>` : ""}
        </section>
        <section class="bloc question">
          <h2>2. Ton ventre</h2>
          <p class="aide">Objectif : manger mieux. Si ton ventre est fragile, j'évite le gras, le piquant, les choux et le très fromager.</p>
          <div class="segment deux" role="group">
            <button data-ventre="1" class="${g.ventre ? "oui" : ""}">Fragile : plats doux</button>
            <button data-ventre="0" class="${!g.ventre ? "oui" : ""}">Pas de souci</button>
          </div>
        </section>
        <section class="bloc question">
          <h2>3. Tes envies</h2>
          <p class="aide">Touche ce qui te va (plusieurs possibles). Ta semaine et tes idées du jour suivent. Jamais de calories.</p>
          <div class="choix-regime">
            ${[["leger", "🥗", "Léger", "Plus de légumes, moins de gras"], ["proteines", "💪", "Plus de protéines", "Œufs, poisson, légumineuses…"], ["vege", "🌱", "Végé", "Sans viande ni poisson"]].map(([id, em, t, d]) => `<button data-regime="${id}" class="${(g.regimes || {})[id] ? "oui" : ""}" aria-pressed="${!!(g.regimes || {})[id]}"><span class="cr-emoji" aria-hidden="true">${em}</span><span><strong>${t}</strong><small>${d}</small></span><span class="cr-coche" aria-hidden="true">${(g.regimes || {})[id] ? "✓" : ""}</span></button>`).join("")}
          </div>
        </section>
        <div class="bloc"><button class="gros-bouton" id="ok">${premiere ? "C'est parti !" : "Enregistrer"}</button></div>
        ${premiere ? "" : `
        ${g.nAimePas.length + g.autres.length ? `<section class="bloc">
          <h2>Aliments évités</h2>
          <p class="aide">Touche ✕ pour qu'un aliment revienne.</p>
          ${g.nAimePas.map((id) => { const dg = DEGOUTS.find((x) => x.id === id); return dg ? `<div class="ecarte"><span><strong>${maj(dg.titre.replace(/^(le |la |les |l')/, ""))}</strong></span><button data-degout="${dg.id}" aria-label="Rétablir">✕</button></div>` : ""; }).join("")}
          ${g.autres.map((w) => `<div class="ecarte"><span><strong>${esc(maj(w))}</strong></span><button data-autre="${esc(w)}" aria-label="Rétablir">✕</button></div>`).join("")}
        </section>` : ""}
        <section class="bloc">
          <h2>Repas écartés</h2>
          ${ec.length ? `<p class="aide">Touche ✕ pour qu'un repas puisse revenir.</p>${ec.map((id) => `<div class="ecarte"><span><strong>${esc(parId(id).titre)}</strong><small>${e[id] === "pasReussi" ? "😣 Ne m'a pas réussi" : "👎 Je n'aime pas"}</small></span><button data-retablir="${id}" aria-label="Rétablir">✕</button></div>`).join("")}` : `<p class="aide">Aucun pour l'instant. Utilise « Pas réussi » ou « J'aime pas » sous un repas.</p>`}
        </section>
        <section class="bloc" id="mes-marques">
          <h2>Mes marques</h2>
          <p class="aide">Affichées dans ta liste de courses. Scanne un de ces produits une fois, et sa vraie photo apparaît partout.</p>
          ${marques().map((m, k) => `<div class="ecarte"><span><strong>${esc(maj(m.mot))}</strong><small>${esc(m.marque)}</small></span><button data-oter-marque="${k}" aria-label="Retirer ${esc(m.marque)}">✕</button></div>`).join("")}
          <form class="marque-ajout" id="marque-ajout"><input class="champ-bonus" id="mq-mot" placeholder="Produit (café)" aria-label="Produit" required><input class="champ-bonus" id="mq-nom" placeholder="Marque" aria-label="Marque" required><button class="gros-bouton secondaire">Ajouter</button></form>
        </section>
        <section class="bloc">
          <h2>Mon plein du mois</h2>
          ${sansMois().length ? `<p class="aide">Jamais dans ta liste. Touche ✕ pour qu'un produit revienne.</p>${sansMois().map((k) => `<div class="ecarte"><span><strong>${esc(maj(k))}</strong></span><button data-remettre-mois="${esc(k)}" aria-label="Remettre ${esc(k)}">✕</button></div>`).join("")}` : `<p class="aide">Un produit que tu n'achètes jamais ? Dans ta liste, touche ⋯ puis « Plus jamais ».</p>`}
        </section>
        <section class="bloc">
          <h2>Mes magasins</h2>
          <p class="aide">L'ordre des rayons quand tu entres dans le magasin. Touche ↑ ou ↓ pour le changer.</p>
          ${MAGASINS.map((m) => `<h2 class="rayon">🏬 ${m.titre}</h2>${ordreRayons(m.id).map((ry, k, l) => `<div class="ecarte"><span><strong>${k + 1}. ${ry.emoji} ${ry.titre}</strong></span>${k ? `<button data-monter="${m.id}|${k}" aria-label="Monter">↑</button>` : ""}${k < l.length - 1 ? `<button data-descendre="${m.id}|${k}" aria-label="Descendre">↓</button>` : ""}</div>`).join("")}
            ${(mags().absents[m.id] || []).length ? `<p class="aide" style="margin-top:10px">Pas trouvé chez ${m.titre} : ${(mags().absents[m.id]).map((x) => `<button class="puce non" data-retirer-absent="${m.id}|${esc(x)}">✕ ${esc(maj(x))}</button>`).join(" ")}</p>` : ""}`).join("")}
        </section>
        <section class="bloc">
          <h2>Affichage</h2>
          <div class="segment" role="group" aria-label="Thème">
            ${[["light", "Clair"], ["dark", "Sombre"], ["auto", "Comme le téléphone"]].map(([v, t]) => `<button data-theme-choix="${v}" class="${(localStorage.getItem("theme") || "light") === v ? "oui" : ""}">${t}</button>`).join("")}
          </div>
        </section>
        <section class="bloc">
          <h2>Hors ligne</h2>
          <div class="telechargement"><p id="etat-photos" style="margin:0">Photos gardées : …</p><button class="gros-bouton secondaire" id="tout-telecharger" style="width:auto;padding:0 20px">Tout télécharger</button></div>
        </section>
        <section class="bloc">
          <h2>Sauvegarde</h2>
          <p class="aide">Tes réglages, tes semaines, tes favoris et ta liste. Garde le fichier (Drive, mails…) pour tout récupérer sur un nouveau téléphone.</p>
          <button class="gros-bouton" id="sauver">💾 Sauvegarder mes données</button>
          <label class="gros-bouton secondaire" style="margin-top:12px">📂 Récupérer une sauvegarde<input type="file" id="fichier-sauvegarde" accept="application/json,.json" hidden></label>
        </section>
        <section class="bloc">
          <h2>Mise à jour</h2>
          <p class="aide" id="version-appli">Version installée : …</p>
          <button class="gros-bouton secondaire" id="maj-forcer">🔄 Mettre à jour maintenant</button>
          <p class="aide">Tes données (listes, goûts, produits scannés) sont gardées.</p>
        </section>
        <p class="credits"><a href="#/credits">Crédits photos</a> · Sans pub, sans compte. Tout reste dans ton téléphone.</p>`}`;
      const mWE = document.getElementById("moinsWE"), pWE = document.getElementById("plusWE");
      if (mWE) mWE.onclick = () => { if (g.pourWE > 1) { g.pourWE--; garderPosition(dessiner); } };
      if (pWE) pWE.onclick = () => { if (g.pourWE < 8) { g.pourWE++; garderPosition(dessiner); } };
      app.querySelectorAll("[data-enfants]").forEach((b) => (b.onclick = () => { g.enfantsWE = b.dataset.enfants === "1"; if (g.enfantsWE && g.pourWE < 2) g.pourWE = 3; garderPosition(dessiner); }));
      const enregistrerDegouts = () => { const r = reglages(); if (r) { r.nAimePas = g.nAimePas; r.autres = g.autres; ecrire("reglages", r); } toast("Il pourra revenir ✓"); garderPosition(dessiner); };
      app.querySelectorAll("[data-degout]").forEach((b) => (b.onclick = () => { g.nAimePas = g.nAimePas.filter((x) => x !== b.dataset.degout); enregistrerDegouts(); }));
      app.querySelectorAll("[data-autre]").forEach((b) => (b.onclick = () => { g.autres = g.autres.filter((x) => x !== b.dataset.autre); enregistrerDegouts(); }));
      app.querySelectorAll("[data-jc]").forEach((b) => (b.onclick = () => { g.jourChange = Number(b.dataset.jc); garderPosition(dessiner); }));
      app.querySelectorAll("[data-ventre]").forEach((b) => (b.onclick = () => { g.ventre = b.dataset.ventre === "1"; garderPosition(dessiner); }));
      app.querySelectorAll("[data-regime]").forEach((b) => (b.onclick = () => { g.regimes = Object.assign({}, g.regimes); g.regimes[b.dataset.regime] = !g.regimes[b.dataset.regime]; garderPosition(dessiner); }));
      document.getElementById("ok").onclick = () => {
        delete g.types; delete g.refMoi;
        ecrire("reglages", g);
        lundisDuMois().forEach((lk) => genererPlan(lk, plans()[lk]));
        toast(premiere ? "Ta semaine est prête ✓" : "Enregistré, tes repas sont mis à jour ✓");
        location.hash = "#/";
      };
      if (!premiere) {
        const deplacer = (v, d) => { const [id, k] = v.split("|"); const m = mags(); const o = ordreRayons(id).map((r) => r.id); const i = Number(k); [o[i], o[i + d]] = [o[i + d], o[i]]; m.ordre[id] = o; sauverMags(m); garderPosition(dessiner); };
        app.querySelectorAll("[data-monter]").forEach((b) => (b.onclick = () => deplacer(b.dataset.monter, -1)));
        app.querySelectorAll("[data-descendre]").forEach((b) => (b.onclick = () => deplacer(b.dataset.descendre, 1)));
        app.querySelectorAll("[data-oter-marque]").forEach((b) => (b.onclick = () => { const l = marques(); l.splice(Number(b.dataset.oterMarque), 1); ecrire("cuisineMarques", l); garderPosition(dessiner); }));
        document.getElementById("marque-ajout").onsubmit = (e) => { e.preventDefault(); const mot = document.getElementById("mq-mot").value.trim(), marque = document.getElementById("mq-nom").value.trim(); if (!mot || !marque) return; ecrire("cuisineMarques", marques().filter((x) => norm(x.mot) !== norm(mot)).concat({ mot, marque })); toast(`${maj(mot)} : ${marque} ✓`); garderPosition(dessiner); };
        app.querySelectorAll("[data-retirer-absent]").forEach((b) => (b.onclick = () => { const [id, x] = b.dataset.retirerAbsent.split("|"); const m = mags(); m.absents[id] = m.absents[id].filter((y) => y !== x); sauverMags(m); garderPosition(dessiner); }));
        app.querySelectorAll("[data-retablir]").forEach((b) => (b.onclick = () => { const x = ecartes(); delete x[b.dataset.retablir]; ecrire("ecartes", x); toast("Il pourra revenir ✓"); garderPosition(dessiner); }));
        app.querySelectorAll("[data-theme-choix]").forEach((b) => (b.onclick = () => {
          localStorage.setItem("theme", b.dataset.themeChoix);
          appliquerTheme(); couleurHaut(""); garderPosition(dessiner);
        }));
        app.querySelectorAll("[data-remettre-mois]").forEach((b) => (b.onclick = () => { ecrire("cuisineMoisSans", sansMois().filter((x) => x !== b.dataset.remettreMois)); toast("De retour dans ton plein ✓"); garderPosition(dessiner); }));
        document.getElementById("sauver").onclick = sauvegarder;
        const bMaj = document.getElementById("maj-forcer"); if (bMaj) bMaj.onclick = () => window.forcerMiseAJour && window.forcerMiseAJour(bMaj);
        if (window.caches) caches.keys().then((k) => { const v = k.map((x) => (x.match(/^cuisine-v(\d+)$/) || [])[1]).filter(Boolean).sort((a, b) => b - a)[0]; const el = document.getElementById("version-appli"); if (el && v) el.textContent = "Version installée : " + v; }).catch(() => {});
        document.getElementById("fichier-sauvegarde").onchange = (ev) => { const f = ev.target.files[0]; if (f) restaurer(f); ev.target.value = ""; };
        document.getElementById("tout-telecharger").onclick = toutTelecharger;
        majPhotos();
      }
    }
    dessiner();
  }

  /* ================= Courses ================= */
  const BONUS_IDEES = ["chocolat noir", "glace", "chips", "bonbons", "une pâtisserie", "biscuits", "fromage", "une bière", "une bonne bouteille"];
  // Courses : en grille (photos, 2 par ligne) ou en liste, au choix.
  const vueCourses = () => lire("cuisineVueCourses", "grille");
  const photoCourse = (l) => {
    if (l.rayon === "maison" || estMaison(l.nom)) { const m = photoMaison(l.nom); return m ? `<img class="vraie" src="${m}" alt="" loading="lazy">` : `<b class="art-lettre" aria-hidden="true">${esc(maj(l.nom).charAt(0))}</b>`; }
    return imgProduit({ nom: l.nom });
  };
  const choixVue = () => `<div class="vue-courses" role="group" aria-label="Affichage de la liste">${[["grille", "▦ Grille"], ["liste", "☰ Liste"]].map(([v, t]) => `<button data-vue="${v}" class="${vueCourses() === v ? "oui" : ""}" aria-pressed="${vueCourses() === v}">${t}</button>`).join("")}</div>`;
  const brancherVue = (apres) => app.querySelectorAll("[data-vue]").forEach((b) => (b.onclick = () => { ecrire("cuisineVueCourses", b.dataset.vue); apres(); }));

  const ongletsCourses = (court) => `<div class="segment deux onglets-courses${court ? " li-onglets" : ""}" role="group" aria-label="Quelle liste">${[["mois", "Plein du mois"], ["frais", "Frais de la semaine"]].map(([k, t]) => `<button data-onglet="${k}" class="${ongletCourses() === k ? "oui" : ""}" aria-pressed="${ongletCourses() === k}">${t}</button>`).join("")}</div>`;
  function courses() {
    if (!reglages()) { location.replace("#/reglages"); return; }
    const quand = lireS("semaineCourses", new Date().getDay() === (jourChange() + 6) % 7 ? "prochaine" : "cette");
    const lk = cleListe(), mois = lk === MOIS_CLE, pl = planListe(lk), coches = pl.coches || {};
    const { lignes: toutesLignes, aAcheter, placard, dejaStock, ailleurs, plein } = trierListe(pl), ici = magActuel();
    const parCle = (cle) => toutesLignes.find((l) => l.cle === cle);
    const faits = aAcheter.filter((l) => coches[l.cle]).length;
    const ligneHTML = (l) => `
      <li class="article-ligne ${coches[l.cle] ? "coche-ok" : ""}" data-ligne="${esc(l.cle)}">
        <label class="case ${coches[l.cle] ? "fait" : ""}">
          <span class="art-photo" aria-hidden="true">${photoCourse(l)}</span>
          <input type="checkbox" data-cle="${esc(l.cle)}" ${coches[l.cle] ? "checked" : ""}>
          <span class="coche" aria-hidden="true"></span>
          <span class="texte">${esc(maj(l.nom))}${marqueDe(l.nom) ? ` <b class="ma-marque">${esc(marqueDe(l.nom))}</b>` : ""}${qteLigne(l) ? `<small class="qte-sous">${qteLigne(l)}</small>` : ""}${!coches[l.cle] && absentIci(l, ici) ? `<small class="au-lieu">pas trouvé chez ${titreMag(ici)} la dernière fois</small>` : ""}</span>
        </label>
        ${l.rayon !== "placard" ? `<button class="art-options" data-options="${esc(l.cle)}" aria-label="Options : ${esc(l.nom)}">${ICO.options}</button>` : ""}
      </li>`;
    app.innerHTML = `
      ${entete("Mes courses", aAcheter.length ? `${faits} sur ${aAcheter.length} dans le panier` : "Rien à acheter")}
      <div class="bloc-sem">${ongletsCourses()}</div>
      ${mois ? `<div class="bloc-sem">${pl.fini ? `<div class="plein-etat"><strong>Ton plein est fait ✓</strong><p>Le prochain se prépare tout seul autour du ${dateCourte(plusJours(pl.depuis || pl.fini, JOURS_MOIS - 1)).replace(/\.$/, "")}. ${aAcheter.length ? "Voici ce qui est déjà noté dessus." : "Ce que tu finis d'ici là se note ici."}</p><div class="sd-deux"><button class="gros-bouton secondaire" id="plein-rouvrir">Rouvrir</button><button class="gros-bouton secondaire" id="plein-nouveau">Nouveau plein</button></div></div>` : `<p class="aide">Épicerie, surgelés et maison pour 4 semaines de repas, moins ce que tu as déjà en stock.</p>`}</div>` : `<div class="bloc-sem deux-segments">${segmentSemaine("semaineCourses", quand)}
        <div class="segment deux" role="group" aria-label="Pour quels jours"><button data-portee="" class="${pl.portee ? "" : "oui"}" aria-pressed="${!pl.portee}">Toute la semaine</button><button data-portee="we" class="${pl.portee ? "oui" : ""}" aria-pressed="${!!pl.portee}">Juste le week-end</button></div></div>`}
      <section class="bloc">
        <div id="zone-dater"></div>
        ${aAcheter.length - faits ? `<div class="en-magasin"><p>Je fais mes courses chez</p><div class="choix-mag" role="group" aria-label="Magasin">${MAGASINS.map((m) => `<button data-mag="${m.id}" class="mag-${m.id} ${ici === m.id ? "oui" : ""}" aria-pressed="${ici === m.id}">${m.titre}</button>`).join("")}</div>
          <a class="gros-bouton" href="#/courses/magasin">C'est parti, un rayon à la fois</a></div>` : ""}
        ${aAcheter.length ? choixVue() : ""}
        ${ordreRayons(ici).map((ry) => {
          const l = aAcheter.filter((x) => x.rayon === ry.id).sort((a, b) => !!coches[a.cle] - !!coches[b.cle] || a.nom.localeCompare(b.nom));
          if (!l.length) return "";
          const ok = l.filter((x) => coches[x.cle]).length, fini = ok === l.length, manu = lireS("rayonsOuverts", {})[ry.id];
          return `<details class="rayon-bloc ${fini ? "fini" : ""}" data-rayon="${ry.id}"${(manu != null ? manu : !fini) ? " open" : ""}>
            <summary><span class="rayon">${ry.titre}</span><span class="compte-rayon">${fini ? "Fini" : `${ok}/${l.length}`}</span></summary>
            <ul class="liste-courses${vueCourses() === "grille" ? " grille-courses" : ""}">${l.map(ligneHTML).join("")}</ul></details>`;
        }).join("")}
        <form class="ajout-manuel" id="ajout"><input id="nouvel" placeholder="Ajouter un article…" autocomplete="off" enterkeyhint="done" aria-label="Ajouter un article"><button class="gros-bouton" aria-label="Ajouter">+</button></form>
        <button class="gros-bouton secondaire bouton-scan" id="scanner-courses">${ICO.photo} Scanner un produit</button>
        ${mois ? blocMaisonCourses(pl) : ""}
        ${mois && !pl.fini && unCoche(pl) ? `<button class="gros-bouton${faits === aAcheter.length ? "" : " secondaire"}" id="plein-fini">Mon plein est terminé</button>` : ""}
      </section>
      <section class="bloc replis">
      ${placard.length ? `<details class="placard"><summary>À vérifier chez toi (${placard.length})</summary><p class="aide">Sel, huile, épices, herbes. Prends seulement ce qui manque.</p><ul class="liste-courses">${placard.map(ligneHTML).join("")}</ul></details>` : ""}
      ${plein.length ? `<details class="placard" id="dans-le-plein"><summary>Dans ton plein du mois (${plein.length})</summary><p class="aide">Tes repas de la semaine en ont besoin et ce n'est pas dans ton stock.</p>
        ${plein.map((l) => `<div class="ecarte"><span><strong>${esc(maj(l.nom))}</strong><small>${qteLigne(l)}</small></span><button class="petit-bouton" data-forcer="${esc(l.cle)}">J'en prends</button></div>`).join("")}</details>` : ""}
      ${dejaStock.length ? `<details class="placard"><summary>Déjà chez toi (${dejaStock.length})</summary>
        ${dejaStock.map((l) => `<div class="ecarte"><span><strong>${esc(maj(l.nom))}</strong><small>${l.jaiDeja ? "Tu as dit que tu en avais" : `${esc(l.stock.nom)}, ${texteDate(l.stock.date).toLowerCase()}`}</small></span><button class="petit-bouton" data-forcer="${esc(l.cle)}">J'en rachète</button></div>`).join("")}</details>` : ""}
      ${ailleurs.length ? `<details class="placard"><summary>Plutôt chez ${titreMag(autreMag(ici))} (${ailleurs.length})</summary>
        ${ailleurs.map((l) => `<div class="ecarte"><span><strong>${esc(maj(l.nom))}</strong><small>${qteLigne(l)}</small></span><button data-absent="${esc(l.nom)}" aria-label="Il y en a ici">✕</button></div>`).join("")}</details>` : ""}
      <details class="placard bonus"${pl.bonus.some(Boolean) ? " open" : ""}><summary>Mon petit plaisir</summary>
        <p class="aide">Un ou deux trucs que tu choisis librement.</p>
        ${[0, 1].map((k) => `<input class="champ-bonus" data-bonus="${k}" value="${esc(pl.bonus[k] || "")}" placeholder="Plaisir ${k + 1}" aria-label="Plaisir ${k + 1}" autocomplete="off" enterkeyhint="done">`).join("")}
        <div class="puces">${BONUS_IDEES.map((b) => `<button class="puce" data-idee="${esc(b)}">${esc(maj(b))}</button>`).join("")}</div></details>
      ${(pl.extras || []).length ? `<details class="placard"><summary>Recettes ajoutées (${pl.extras.length})</summary>${pl.extras.map((x) => { const r = parId(x.id); return r ? `<div class="ecarte"><span><strong>${esc(r.titre)}</strong><small>${x.portions} ${r.categorie === "cocktail" ? "verre(s)" : "pers."}</small></span><button data-extra="${r.id}" aria-label="Retirer">✕</button></div>` : ""; }).join("")}</details>` : ""}
      ${aAcheter.length ? `<button class="lien" id="ordre-rayons">Changer l'ordre des rayons chez ${titreMag(ici)}</button>` : ""}
      </section>`;
    const maj2 = (f) => { const p = plans()[lk]; f(p); sauverPlan(lk, p); };
    app.querySelectorAll("[data-onglet]").forEach((b) => (b.onclick = () => { ecrireS("ongletCourses", b.dataset.onglet); ecrireS("rayonMagasin", -1); courses(); }));
    app.querySelectorAll("[data-portee]").forEach((b) => (b.onclick = () => { maj2((p) => { if (b.dataset.portee) p.portee = "we"; else delete p.portee; }); garderPosition(courses); }));
    const quandOn = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
    quandOn("plein-fini", () => {
      const reste = trierListe(planMois()).aAcheter.filter((l) => !(planMois().coches || {})[l.cle]).length;
      if (reste && !confirm(`Il reste ${reste} article${reste > 1 ? "s" : ""} non cochés. Terminer quand même ?`)) return;
      maj2((p) => { p.fini = aujourdhui(); }); toast("Plein terminé, bravo ✓"); courses(); scrollTo(0, 0);
    });
    quandOn("plein-rouvrir", () => { maj2((p) => { delete p.fini; }); courses(); });
    quandOn("plein-nouveau", () => { if (!confirm("Préparer un nouveau plein ? Ton stock ne change pas.")) return; nouveauPlein(); courses(); toast("Nouveau plein prêt ✓"); });
    app.querySelectorAll("[data-sem]").forEach((b) => (b.onclick = () => { ecrireS("semaineCourses", b.dataset.sem); courses(); }));
    brancherVue(() => garderPosition(courses));
    app.querySelectorAll("[data-mag]").forEach((b) => (b.onclick = () => { const m = mags(); m.actuel = b.dataset.mag; sauverMags(m); garderPosition(courses); }));
    app.querySelectorAll("[data-subst]").forEach((b) => (b.onclick = () => { const [cle, nom, qte] = b.dataset.subst.split("|"); maj2((p) => { p.subst = p.subst || {}; p.subst[cle] = { nom, qte }; }); toast(`${maj(nom)} : dans ta liste ✓`); garderPosition(courses); }));
    app.querySelectorAll("[data-annuler-subst]").forEach((b) => (b.onclick = () => { maj2((p) => { delete p.subst[b.dataset.annulerSubst]; }); garderPosition(courses); }));
    app.querySelectorAll("[data-forcer]").forEach((b) => (b.onclick = () => { maj2((p) => { p.forcer = p.forcer || {}; p.forcer[b.dataset.forcer] = true; if (p.jaiDeja) delete p.jaiDeja[b.dataset.forcer]; }); toast("Remis dans ta liste ✓"); garderPosition(courses); }));
    app.querySelectorAll("[data-absent]").forEach((b) => (b.onclick = () => { basculerAbsent(b.dataset.absent, ici); toast("Remis dans ta liste ✓"); garderPosition(courses); }));
    app.querySelectorAll("details.rayon-bloc").forEach((d) => d.addEventListener("toggle", () => {
      const o = lireS("rayonsOuverts", {}); o[d.dataset.rayon] = d.open; ecrireS("rayonsOuverts", o);
    }));
    app.querySelectorAll(".liste-courses input").forEach((c) => (c.onchange = () => {
      const ligne = parCle(c.dataset.cle);
      maj2((p) => { if (c.checked) { p.coches[c.dataset.cle] = true; versStock(p, ligne); } else { delete p.coches[c.dataset.cle]; horsStock(p, c.dataset.cle); } });
      if (c.checked && ligne && ligne.rayon !== "placard" && ligne.rayon !== "bonus") toast(`${maj(ligne.nom)} : dans ton stock`, 1600);
      majDater();
      const bloc = c.closest("details.rayon-bloc");
      if (bloc) { const o = lireS("rayonsOuverts", {}); delete o[bloc.dataset.rayon]; ecrireS("rayonsOuverts", o); if (c.checked && [...bloc.querySelectorAll("input")].every((x) => x.checked)) toast(`${bloc.querySelector(".rayon").textContent.trim()} : fini ✓`); }
      if (c.checked && navigator.vibrate) navigator.vibrate(20);
      // Mise à jour sur place (pas de rechargement de la page) : l'article coché descend en bas de son rayon.
      const li = c.closest("li"), ul = li && li.parentNode, lab = c.closest(".case");
      if (lab) lab.classList.toggle("fait", c.checked);
      if (li) li.classList.toggle("coche-ok", c.checked);
      setTimeout(() => {
        if (ul) { if (c.checked) ul.appendChild(li); else ul.insertBefore(li, ul.firstChild); }
        if (bloc) {
          const ins = [...bloc.querySelectorAll("input")], ok = ins.filter((x) => x.checked).length, fini = ok === ins.length;
          bloc.classList.toggle("fini", fini); bloc.querySelector(".compte-rayon").textContent = fini ? "✓ Fini" : `${ok}/${ins.length}`;
          if (fini) bloc.open = false;
        }
        const tous = [...app.querySelectorAll("details.rayon-bloc input")], n = tous.filter((x) => x.checked).length;
        const sous = app.querySelector(".entete p, .entete .sous-titre"); if (sous && tous.length) sous.textContent = `${n} sur ${tous.length} dans le panier`;
      }, 220);
    }));
    const remplacer = (cle, li) => {
      if (li) li.classList.add("part");
      setTimeout(() => { const m = remplacerArticle(lk, cle); garderPosition(courses); if (m) toast(m, 3600); }, li ? 200 : 0);
    };
    const reafficher = () => garderPosition(courses);
    app.querySelectorAll("[data-options]").forEach((b) => (b.onclick = () => {
      const l = parCle(b.dataset.options), li = b.closest("li"); if (!l) return;
      const f = feuille(maj(l.nom), `<div class="menu-article">
        <button data-o="jai">J'en ai déjà chez moi</button>
        ${!mois && ((l.sources && l.sources.length) || l.cdm) ? `<button data-o="remplacer">Mettre autre chose à la place</button>` : ""}
        ${l.auLieuDe ? `<button data-o="annuler">Remettre ${esc(l.auLieuDe)}</button>` : ""}
        ${l.ajout ? `<button data-o="retirer">Retirer de ma liste</button>` : ""}
        ${mois && !l.ajout && l.bonus == null ? `<button data-o="pascefois">Pas ce mois-ci</button><button data-o="jamais">Plus jamais dans mon plein</button>` : ""}</div>`);
      f.querySelectorAll("[data-o]").forEach((x) => (x.onclick = () => {
        f.remove(); const o = x.dataset.o;
        if (o === "jai") { maj2((p) => { p.jaiDeja = Object.assign({}, p.jaiDeja, { [l.cle]: true }); versStock(p, l); }); toast(`${maj(l.nom)} : dans ton stock`, 2600); reafficher(); }
        if (o === "remplacer") remplacer(l.cle, li);
        if (o === "pascefois") { maj2((p) => { p.retires = Object.assign({}, p.retires, { [l.cle]: true }); }); toast(`${maj(l.nom)} : pas ce mois-ci ✓`); reafficher(); }
        if (o === "jamais") { ecrire("cuisineMoisSans", [...new Set(sansMois().concat(cleAchat(l.nom.replace(/\s*\(.*?\)/g, ""))))]); toast(`${maj(l.nom)} : plus jamais dans ton plein. Ça se change dans Réglages.`, 3600); reafficher(); }
        if (o === "annuler") { maj2((p) => { delete p.subst[l.cle]; }); reafficher(); }
        if (o === "retirer") { maj2((p) => { p.ajouts = (p.ajouts || []).filter((a) => a.nom !== l.nom); }); reafficher(); }
      }));
    }));
    const majDater = () => { const z = document.getElementById("zone-dater"); if (!z) return; const n = aDater().length; z.innerHTML = n ? `<button class="gros-bouton" id="dater">${ICO.photo} Prendre les dates du frais (${n})</button>` : ""; const b = document.getElementById("dater"); if (b) b.onclick = () => daterLeFrais(courses); };
    majDater();
    document.getElementById("scanner-courses").onclick = scannerCourses;
    const bo = document.getElementById("ordre-rayons"); if (bo) bo.onclick = () => feuilleOrdreRayons(ici, () => garderPosition(courses));
    app.querySelectorAll("[data-bonus]").forEach((inp) => (inp.onchange = () => { maj2((p) => { p.bonus[Number(inp.dataset.bonus)] = inp.value.trim(); }); garderPosition(courses); }));
    app.querySelectorAll("[data-idee]").forEach((b) => (b.onclick = () => {
      let place = -1; maj2((p) => { place = p.bonus.findIndex((x) => !x); if (place < 0) place = 1; p.bonus[place] = b.dataset.idee; });
      toast(`${maj(b.dataset.idee)} : dans ta liste ✓`); garderPosition(courses);
    }));
    app.querySelectorAll("[data-extra]").forEach((b) => (b.onclick = () => { maj2((p) => { p.extras = p.extras.filter((x) => x.id !== b.dataset.extra); }); toast("Retiré de tes courses"); garderPosition(courses); }));
    brancherMaisonCourses(() => garderPosition(courses));
    document.getElementById("ajout").onsubmit = (e) => {
      e.preventDefault(); const v = document.getElementById("nouvel").value.trim(); if (!v) return;
      maj2((p) => { p.ajouts = (p.ajouts || []).concat({ nom: v, rayon: estMaison(v) ? "maison" : "divers" }); }); garderPosition(courses);
      document.getElementById("nouvel").focus();
    };
  }
  // Changer l'ordre des rayons d'un magasin (gros boutons ↑ ↓, pas de glisser-déposer).
  function feuilleOrdreRayons(id, apres) {
    const fond = document.createElement("div"); fond.className = "feuille-fond";
    const dessiner = () => {
      const l = ordreRayons(id);
      fond.innerHTML = `<div class="feuille" role="dialog" aria-label="Ordre des rayons">
        <h2>Ordre des rayons chez ${titreMag(id)}</h2>
        <p class="aide">Mets en haut le rayon où tu passes en premier.</p>
        ${l.map((ry, k) => `<div class="ecarte ordre-ligne"><span><strong>${k + 1}. ${ry.emoji} ${ry.titre}</strong></span>
          <button data-o="${k}|-1" ${k ? "" : "disabled"} aria-label="Monter ${ry.titre}">↑</button><button data-o="${k}|1" ${k < l.length - 1 ? "" : "disabled"} aria-label="Descendre ${ry.titre}">↓</button></div>`).join("")}
        <button class="gros-bouton" data-fermer style="margin-top:14px">C'est bon</button>
      </div>`;
      fond.querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => {
        const [k, d] = b.dataset.o.split("|").map(Number), m = mags(), o = ordreRayons(id).map((r) => r.id);
        [o[k], o[k + d]] = [o[k + d], o[k]]; m.ordre[id] = o; sauverMags(m); dessiner();
      }));
      fond.querySelector("[data-fermer]").onclick = () => { fond.remove(); apres(); };
    };
    dessiner();
    fond.onclick = (e) => { if (e.target === fond) { fond.remove(); apres(); } };
    document.body.appendChild(fond);
  }
  // Mode magasin : comme un GPS, un seul rayon à la fois, dans l'ordre du parcours.
  function magasin() {
    document.body.classList.add("mode-magasin");
    garderEcranAllume();
    const lk = cleListe(), pl = planListe(lk); if (!pl) { location.replace("#/reglages"); return; }
    const coches = pl.coches || {};
    const ici = magActuel(), lignes = trierListe(pl).aAcheter;
    const etapes = ordreRayons(ici).filter((ry) => lignes.some((l) => l.rayon === ry.id));
    let idx = lireS("rayonMagasin", -1);
    if (idx < 0 || idx >= etapes.length) { idx = etapes.findIndex((ry) => lignes.some((l) => l.rayon === ry.id && !coches[l.cle])); if (idx < 0) idx = etapes.length; }
    const fini = idx >= etapes.length;
    const ry = etapes[idx];
    const items = ry ? lignes.filter((l) => l.rayon === ry.id).sort((a, b) => !!coches[a.cle] - !!coches[b.cle] || a.nom.localeCompare(b.nom)) : [];
    const resteRayon = items.filter((l) => !coches[l.cle]).length;
    const resteTotal = lignes.filter((l) => !coches[l.cle]).length;
    const suivant = etapes[idx + 1];
    app.innerHTML = `
      <section class="magasin">
        <div class="magasin-haut">
          <a class="bouton-rond" href="#/courses" aria-label="Quitter le mode magasin">${ICONE_FERMER}</a>
          <span class="gps-mag">${titreMag(ici)}</span>
          <div class="gps-points">${etapes.map((e, k) => `<span class="${k < idx ? "fait" : k === idx ? "ici" : ""}" title="${esc(e.titre)}">${e.emoji}</span>`).join("")}</div>
        </div>
        ${fini ? `<div class="magasin-fini"><p>${resteTotal ? `Parcours terminé. Il reste ${resteTotal} article${resteTotal > 1 ? "s" : ""} non cochés.` : "Tout est dans le panier !"}</p>
          ${resteTotal ? `<button class="gros-bouton secondaire" data-aller="0">Revoir les rayons</button>` : ""}
          <p class="aide">Tout ce que tu as coché est déjà dans ton stock.</p>
          ${aDater().length ? `<button class="gros-bouton" id="dater">${ICO.photo} Prendre les dates du frais (${aDater().length})</button>` : ""}
          <a class="gros-bouton ${aDater().length ? "secondaire" : ""}" href="#/" style="margin-top:12px">Voir ce que je peux manger</a></div>` : `
        <div class="gps-rayon">
          <p class="gps-etape">Rayon ${idx + 1} sur ${etapes.length}</p>
          <h1>${ry.titre}</h1>
          <p class="gps-reste">${resteRayon ? `${resteRayon} article${resteRayon > 1 ? "s" : ""} à prendre ici` : "✓ Rayon fini"}</p>
        </div>
        ${choixVue()}<div class="${vueCourses() === "grille" ? "grille-magasin" : ""}">
        ${items.map((x) => `<div class="article-m">
          <button class="article ${coches[x.cle] ? "pris" : ""}" data-cle="${esc(x.cle)}" aria-pressed="${!!coches[x.cle]}"><span class="art-photo" aria-hidden="true">${photoCourse(x)}</span><span class="coche" aria-hidden="true"></span>
            <span class="nom">${esc(maj(x.nom))}${marqueDe(x.nom) ? ` <b class="ma-marque">${esc(marqueDe(x.nom))}</b>` : ""}${x.saison ? ' <span class="badge-saison">de saison</span>' : ""}</span>
            ${qteLigne(x) ? `<span class="qte">${qteLigne(x)}</span>` : ""}</button>
          ${coches[x.cle] ? "" : `<button class="pas-ici" data-pasici="${esc(x.nom)}">Pas trouvé ici</button>`}</div>`).join("")}</div>
        <div class="gps-bas">
          ${idx > 0 ? `<button class="gros-bouton secondaire" data-aller="${idx - 1}" aria-label="Rayon précédent">${ICONE_RETOUR}</button>` : "<span></span>"}
          <button class="gros-bouton ${resteRayon ? "secondaire" : ""}" data-aller="${idx + 1}">${suivant ? `${resteRayon ? "Passer" : "Suivant"} : ${suivant.titre}` : "Fin des courses"} →</button>
        </div>`}
      </section>`;
    app.querySelectorAll("[data-aller]").forEach((b) => (b.onclick = () => { ecrireS("rayonMagasin", Number(b.dataset.aller)); magasin(); scrollTo(0, 0); }));
    brancherVue(() => garderPosition(magasin));
    app.querySelectorAll("[data-pasici]").forEach((b) => (b.onclick = () => {
      basculerAbsent(b.dataset.pasici, ici); toast(`Noté : pas trouvé chez ${titreMag(ici)}. Il reste dans ta liste.`, 3000);
      const reste = trierListe(plans()[lk]).aAcheter.filter((l) => l.rayon === ry.id && !plans()[lk].coches[l.cle]).length;
      if (!reste) { ecrireS("rayonMagasin", idx); }
      garderPosition(magasin);
    }));
    const bd = document.getElementById("dater"); if (bd) bd.onclick = () => daterLeFrais(magasin);
    app.querySelectorAll(".article").forEach((b) => (b.onclick = () => {
      const p = plans()[lk], cle = b.dataset.cle;
      if (p.coches[cle]) { delete p.coches[cle]; horsStock(p, cle); } else { p.coches[cle] = true; versStock(p, lignes.find((l) => l.cle === cle)); }
      sauverPlan(lk, p);
      if (navigator.vibrate) navigator.vibrate(30);
      b.classList.toggle("pris");
      const encore = items.filter((l) => !p.coches[l.cle]).length;
      if (!encore && p.coches[cle]) {
        toast(suivant ? `✓ Rayon fini ! Direction : ${suivant.titre}` : "✓ Dernier rayon fini !");
        setTimeout(() => { ecrireS("rayonMagasin", idx + 1); magasin(); scrollTo(0, 0); }, 900);
      } else setTimeout(() => garderPosition(magasin), 200);
    }));
  }

  /* ================= Magasins : Lidl ou Leclerc ================= */
  // Chaque magasin a son parcours (ordre des rayons) et ses « pas trouvé ici ».
  const MAGASINS = [{ id: "lidl", titre: "Lidl" }, { id: "leclerc", titre: "Leclerc" }];
  // Lidl a moins de références : ces produits n'y sont pas toujours. Je propose un remplaçant courant.
  const LIDL_RARES = [
    [/nouilles/, "spaghetti", "1 paquet (500 g)"],
    [/lentilles corail/, "lentilles vertes", "1 paquet (500 g)"],
    [/gingembre frais/, "gingembre en poudre", "1 pot"],
    [/ricotta/, "fromage frais nature", "1 pot (150 g)"],
    [/mascarpone/, "crème fraîche épaisse", "1 pot (20 cl)"],
    [/ciboulette|coriandre|aneth/, "persil", "1 bouquet"],
    [/patates? douces?/, "courge butternut", "1 pièce"],
    [/legumes pour wok/, "poêlée de légumes surgelée", "1 sachet"],
    [/bagels?/, "pains burger complets", "1 paquet de 4"],
    [/muffins anglais/, "pain de mie complet", "1 paquet"],
    [/boulgour/, "semoule", "1 paquet (500 g)"],
  ];
  const rareLidl = (l) => LIDL_RARES.find(([re]) => re.test(norm(l.nom)));
  const ORDRES = {
    lidl: ["legumes", "frais", "epicerie", "bonus", "divers", "surgeles", "maison"],
    leclerc: ["legumes", "epicerie", "frais", "bonus", "divers", "surgeles", "maison"],
  };
  const mags = () => Object.assign({ actuel: "leclerc", ordre: {}, absents: { lidl: [], leclerc: [] } }, lire("magasins", {}));
  const sauverMags = (m) => ecrire("magasins", m);
  const magActuel = () => mags().actuel;
  const titreMag = (id) => (MAGASINS.find((m) => m.id === id) || {}).titre || id;
  const autreMag = (id) => (id === "lidl" ? "leclerc" : "lidl");
  function ordreRayons(id) {
    const o = (mags().ordre[id] || ORDRES[id]).filter((r) => RAYON[r]);
    ORDRES[id].forEach((r) => { if (!o.includes(r)) o.push(r); });
    return o.map((r) => RAYON[r]);
  }
  const cleProduit = (nom) => norm(nom).replace(/\s*\(.*?\)/g, "").trim();
  const absentIci = (l, id) => (mags().absents[id || magActuel()] || []).includes(cleProduit(l.nom));
  function basculerAbsent(nom, id) {
    const m = mags(), k = cleProduit(nom); m.absents[id] = m.absents[id] || [];
    m.absents[id] = m.absents[id].includes(k) ? m.absents[id].filter((x) => x !== k) : m.absents[id].concat(k);
    sauverMags(m);
  }

  /* ================= Mon stock : rangement, dates, endroits ================= */
  // Un produit : { id, nom, n, date (AAAA-MM-JJ ou ""), code, lieu: frigo|congelo|placard,
  //   typeDate: dlc (« à consommer jusqu'au ») | ddm (« de préférence avant »), estimee (date devinée pour le frais sans étiquette),
  //   photo (adresse de l'image), aCompleter (nom à trouver plus tard), rayon, achete }
  // Les anciens produits n'ont pas lieu ni typeDate : ils sont complétés à la lecture, rien n'est perdu.
  const LIEUX = [["frigo", "Frigo"], ["congelo", "Congélo"], ["placard", "Placard"]];
  const LIEU_NOM = Object.fromEntries(LIEUX);
  const A_LA_CORBEILLE = /pommes? de terre|patates? douces?|oignon|\bail\b|echalote|banane|courge|potiron|butternut|avocat|\bpommes?\b|\bpoires?\b|\boranges?\b|clementine|mandarine|citron|kiwi|melon|\btomates?\b(?! (cerise|concass|pelee|en boite))|\bpain\b|baguette/;
  const AU_FRAIS = /emmental|gruyere|\bcomte\b|parmesan|cheddar|raclette|reblochon|camembert|\bbrie\b|\bfeta\b|chevre|ya?ourt|fromage|beurre|\bcreme\b|\blait\b|jambon|lardon|bacon|poulet|dinde|boeuf|steak|viande|hache|\bporc\b|saucisse|knack|chorizo|charcuterie|saumon|poisson|cabillaud|colin|crevette|\boeufs?\b|mozzarella|chevre|skyr|faisselle|ricotta|mascarpone|feta|pate (feuilletee|brisee|a pizza|sablee)|gnocchi|salade|mache|roquette|epinard|champignon|courgette|brocoli|poireau|carotte|\bchou|endive|concombre|radis|betterave|poivron|aubergine|haricots? verts?|fraise|framboise|cerise|raisin|persil|coriandre|basilic|menthe|tofu|houmous|celeri|fenouil|asperge|compote fraiche/;
  function lieuDe(nom, cats, rayon) {
    const t = norm(nom || ""), c = (cats || []).join(" ");
    if (/surgel|congel|\bglaces?\b|frozen/.test(t) || /frozen/.test(c) || rayon === "surgeles") return "congelo";
    if (/en boite|conserve|bocal|\buht\b|longue conservation|\bsec(he)?s?\b/.test(t) || /canned/.test(c)) return "placard";
    if (rayon === "frais") return "frigo";
    if (A_LA_CORBEILLE.test(t)) return "placard";
    if (AU_FRAIS.test(t) || /dairies|meats|fishes|refrigerated|yogurts|cheeses|hams|fresh-/.test(c)) return "frigo";
    return "placard";
  }
  // DLC : produits frais qui deviennent dangereux (viande, poisson, laitages frais, plats préparés).
  const DLC_PROBABLE = /ya?ourt|fromage (blanc|frais)|\bcreme\b|\blait\b(?!.*(uht|longue))|jambon|lardon|bacon|poulet|dinde|boeuf|steak|viande|hache|\bporc\b|saucisse|knack|charcuterie|saumon|poisson|cabillaud|colin|crevette|mozzarella|skyr|faisselle|ricotta|mascarpone|pate (feuilletee|brisee|a pizza|sablee)|gnocchi|tofu|houmous|sandwich|quiche|pizza|plat cuisine|taboule|salade (de|composee|piemont)/;
  const typeDateDe = (nom, lieu) => (lieu === "frigo" && DLC_PROBABLE.test(norm(nom || "")) ? "dlc" : "ddm");
  const completerProduit = (x) => {
    if (!x || typeof x !== "object") return x;
    if (!x.lieu) x.lieu = lieuDe(x.nom, null, x.rayon);
    if (!x.typeDate) x.typeDate = typeDateDe(x.nom, x.lieu);
    if (typeof x.n !== "number" || isNaN(x.n)) x.n = 1;
    return x;
  };
  const stock = () => lire("stock", []).filter((x) => x && x.nom).map(completerProduit);
  const sauverStock = (s) => ecrire("stock", s);
  // Une seule fois : les anciens produits reçoivent leur endroit et leur type de date (le reste ne bouge pas).
  if (!lire("stockV2", false)) { try { const s = lire("stock", []); if (Array.isArray(s)) ecrire("stock", s.filter((x) => x && x.nom).map(completerProduit)); ecrire("stockV2", true); } catch (e) {} }
  const joursRestants = (date) => (date ? Math.round((depuisCle(date) - depuisCle(aujourdhui())) / 864e5) : null);
  // DLC dépassée : on ne cuisine plus avec. DDM dépassée : souvent encore bon, on peut s'en servir.
  const perimeDLC = (x) => !!x.date && joursRestants(x.date) < 0 && x.typeDate !== "ddm";
  const utilisable = (x) => x.n > 0 && !perimeDLC(x);
  const MOTS_VIDES = ["de", "du", "des", "d", "la", "le", "les", "l", "en", "au", "aux", "a", "et", "nature", "frais", "fraiche", "boite", "sachet", "pot", "petite", "petit", "grand", "grande"];
  const mots = (s) => cleProduit(s).replace(/['’%-]/g, " ").split(/\s+/).map((w) => w.replace(/[sx]$/, "")).filter((w) => w.length > 2 && !MOTS_VIDES.includes(w));
  // Un article de la liste est en stock si tous ses mots importants sont dans le nom d'un produit du stock.
  function enStock(l) {
    const m = mots(l.nom); if (!m.length) return null;
    return stock().find((s) => utilisable(s) && !toutFait(s.nom, l.nom) && (memeType(l.nom, s.nom) || (memeType(l.nom, s.nom) === null && m.every((w) => mots(s.nom).includes(w))))) || null;
  }
  // Plein du mois : il en faut 5, tu en as 2, il en reste 3 à prendre (la quantité affichée change).
  function resteAuPlein(l, mois) {
    const n = mois && nbPaquets(l); if (!n || l.stock.n >= n) return false;
    const r = n - Math.max(1, Math.floor(l.stock.n)); if (r <= 0) return false;
    l.txt = String(qteLigne(l)).replace(RE_PAQUETS, (m, k, mot) => `${r} ${r > 1 ? mot : mot === "bocaux" ? "bocal" : mot.replace(/s$/, "")}`);
    return true;
  }
  // Tri de la liste pour le magasin choisi : à acheter, déjà en stock, plutôt dans l'autre magasin, chez toi.
  function trierListe(pl) {
    const lignes = listeDuPlan(pl), forcer = pl.forcer || {}, subst = pl.subst || {}, jai = pl.jaiDeja || {};
    lignes.forEach((l) => { const x = subst[l.cle]; if (x) { l.auLieuDe = l.nom; l.nom = x.nom; l.txt = x.qte; } });
    // La liste est la même dans les deux magasins : seul l'ordre des rayons change.
    const r = { lignes, aAcheter: [], dejaStock: [], ailleurs: [], placard: [], plein: [] }, mois = pl.type === "mois", retires = pl.retires || {};
    lignes.forEach((l) => {
      if (retires[l.cle] && !pl.coches[l.cle]) return;
      if (l.rayon === "placard") r.placard.push(l);
      else if (jai[l.cle] && !pl.coches[l.cle]) { l.jaiDeja = true; r.dejaStock.push(l); }
      else if (!forcer[l.cle] && !pl.coches[l.cle] && (l.stock = enStock(l)) && !resteAuPlein(l, mois)) r.dejaStock.push(l);
      else if (!mois && !forcer[l.cle] && !pl.coches[l.cle] && !l.ajout && !l.auLieuDe && !vaAuFrais(l.nom, l.rayon) && !(l.sources || []).some((x) => x.extra)) r.plein.push(l);
      else r.aAcheter.push(l);
    });
    return r;
  }
  function texteDate(date) {
    const j = joursRestants(date);
    if (j == null) return "Pas de date";
    if (j < 0) return `Périmé depuis ${-j} jour${j < -1 ? "s" : ""}`;
    if (j === 0) return "À finir aujourd'hui";
    if (j === 1) return "À finir demain";
    if (j <= 7) return `Encore ${j} jours`;
    const d = depuisCle(date); return `Jusqu'au ${d.getDate()} ${MOIS[d.getMonth()]}`;
  }
  const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  // L'étiquette courte de la liste : une couleur ET un mot (« Périmé », « Demain », « 3 jours »).
  function etiquetteDate(x) {
    const j = joursRestants(x.date), env = x.estimee ? "≈ " : "";
    if (j == null) return { cls: "sans", txt: "Sans date" };
    if (j < 0) return x.typeDate === "ddm" ? { cls: "passe", txt: "Date passée" } : { cls: "perime", txt: "Périmé" };
    if (j === 0) return { cls: "urgent", txt: env + "Aujourd'hui" };
    if (j === 1) return { cls: "urgent", txt: env + "Demain" };
    if (j <= 3) return { cls: "bientot", txt: `${env}${j} jours` };
    if (j <= 7) return { cls: "ok", txt: `${env}${j} jours` };
    const d = depuisCle(x.date); return { cls: "ok", txt: `${env}${d.getDate()} ${MOIS_COURT[d.getMonth()]}` };
  }
  const texteTypeDate = (x) => (!x.date ? "" : x.estimee ? "Date estimée" : x.typeDate === "dlc" ? "À consommer jusqu'au" : "De préférence avant");
  // « À manger vite » : périmé ou à finir dans les 3 jours.
  const urgent = (s) => s.n > 0 && s.date && joursRestants(s.date) <= 3;
  // Un ingrédient de recette est dans le stock si son mot principal (ou tout le nom du produit) y est.
  // Noms composés : « pomme de terre » n'est pas une pomme, « lait de coco » n'est pas du lait.
  const COMPOSES = ["pomme de terre", "patate douce", "lait de coco", "beurre de cacahuete", "fromage blanc", "fromage frais", "pate feuilletee", "pate brisee", "pate a pizza", "pate sablee", "pate a tartiner", "sucre glace", "haricots verts", "haricots rouges", "haricots blancs", "petits pois", "pois chiches", "creme de cassis", "jus d", "sauce soja", "noix de coco", "chocolat blanc"];
  const composeDe = (t) => COMPOSES.find((c) => norm(t).replace(/s\b/g, "").includes(c.replace(/s\b/g, ""))) || null;
  /* Reconnaître un produit même avec un nom d'emballage : « Coquillettes Barilla » = pâtes. Le premier type trouvé gagne. */
  const TYPES_PRODUITS = [
    ["pané", /\bpanee?s?\b|nuggets|cordons? bleus?/],
    ["cacahuète", /cacahu/],
    ["haricots verts", /haricots? (verts?|beurre|plats?|extra)/],
    ["petits pois", /petits? pois/], ["pois chiches", /pois chiche/],
    ["haricots rouges", /haricots? rouges?/], ["haricots blancs", /haricots? blancs?|flageolet|haricots? coco/],
    ["lentilles corail", /lentilles? corail/], ["lentilles", /lentille/],
    ["nouilles", /nouille|\bramen\b|\budon\b|\bsoba\b/],
    ["pâtes", /\bpates\b(?! (a |feuil|bris|sabl|d'am|de fruit|de foie|en croute))|coquillette|macaroni|spaghett|\bpenne|fusilli|farfalle|tagliatelle|linguin|torsade|\btorti\b|serpentini|coudes|papillons?|capellini|^panzani$|rigatoni|vermicelle|conchiglie|serpentini/],
    ["pâté", /\bpates? (de|en) /],
    ["riz à risotto", /risotto|arborio/], ["riz", /\briz\b(?! au lait)/],
    ["semoule", /semoule|couscous/], ["gnocchis", /gnocchi/],
    ["pommes de terre", /pommes? de terre|\bpdt\b|grenaille/], ["patate douce", /patates? douces?/],
    ["thon", /\bthon\b/], ["saumon fumé", /saumon fume/], ["saumon", /saumon/],
    ["poisson blanc", /poisson blanc|cabillaud|\bcolin\b|merlu|\blieu\b|eglefin|merlan|limande/],
    ["œufs", /\boeufs?\b/],
    ["cuisse de poulet", /(cuisse|pilon).*(poulet|dinde)|poulet entier/],
    ["poulet", /poulet|dinde/],
    ["bœuf haché", /steaks? hache|(viande|boeuf).*hache/],
    ["lardons", /lardon|allumettes? (fume|de porc)|bacon|poitrine fumee/],
    ["jambon", /jambon/],
    ["fromage frais", /fromage frais|\b(saint|st) moret|philadelphia|\bkiri\b|boursin/],
    ["fromage blanc", /fromage blanc|\bskyr\b|faisselle/],
    ["parmesan", /parmesan|parmigiano|grana padano/],
    ["mozzarella", /mozzarella/], ["cheddar", /cheddar/],
    ["fromage râpé", /fromages?.* rapee?s?|emmental|gruyere|\bcomte\b/],
    ["yaourt", /ya?ou?rte?s?\b|yogh?ourts?/],
    ["lait de coco", /(lait|creme) de coco/],
    ["beurre", /\bbeurre\b/],
    ["tomates en boîte", /tomates? (concass|pelee|en boite|cubes)|pulpe|passata|polpa|(coulis|puree|sauce).*tomate/],
    ["tomates cerises", /tomates? cerises?/], ["tomates", /\btomates?\b/],
    ["maïs", /\bmais\b/],
    ["carottes râpées", /carottes? rapee/], ["carottes", /carotte/],
    ["légumes mélangés", /poelee|(legumes|melange|mix).*(wok|surgele|soleil|grille|printan|campagn|mediterr|ratatouille)|macedoine|jardiniere/],
    ["épinards", /epinard/], ["brocoli", /brocoli/], ["courgettes", /courgette/], ["poireaux", /poireau/],
    ["poivrons", /poivron/], ["champignons", /champignon/], ["chou-fleur", /chou.?fleur/], ["aubergine", /aubergine/],
    ["oignon", /oignon/], ["échalote", /echalote/],
    ["tortillas", /tortilla|\bwraps?\b/],
    ["pain de mie", /pain de mie|toasts?\b/], ["pain à burger", /(pain|buns?).*burger|^buns?\b/],
    ["pain", /\bpain\b(?! (d'epice|au|aux))|baguette/],
    ["crème", /\bcreme\b/],
    ["lait", /\blait\b(?! (concentre|de |d'))/],
  ];
  // Ce qui dépanne pour un ingrédient (dans ce sens seulement : des carottes se râpent, l'inverse non).
  const ACCEPTE = { "carottes râpées": ["carottes"], "riz": ["riz à risotto"], "lait": [], "fromage râpé": ["parmesan"], "tomates cerises": ["tomates"] };
  // Plats préparés, biscuits, desserts : leur nom contient un ingrédient, mais ce n'est pas cet ingrédient.
  const TOUT_FAIT = /pizza|purees? (?!de tomate)|chips|gateau|biscuit|petits? beurre|soupe|veloute|quiche|lasagne|hachis|cassoulet|raviolis?|sandwich|salade (de|d'|nicoise|piemont)|saveur|gout |arome|bonbon|glace|brioche|cereale|crackers?|tortilla chips|creme (dessert|brulee|de cassis|de marron|solaire)|mousse|liegeois|riz au lait|semoule au lait|(yaourt|fromage blanc|skyr).*(vanille|fraise|fruit|framboise|peche|abricot|coco|citron|cafe|chocolat|miel)|pour (chien|chat)/;
  const typesMemo = {};
  const typeDe = (nom) => { const t = norm(nom); if (!(t in typesMemo)) { const f = TYPES_PRODUITS.find(([, re]) => re.test(t)); typesMemo[t] = f ? f[0] : null; } return typesMemo[t]; };
  const toutFait = (produit, ing) => { const m = norm(produit).match(TOUT_FAIT); return !!m && !norm(ing).includes(m[0].trim()); };
  // true / false quand les deux noms sont connus, null quand il faut comparer les mots.
  function memeType(ing, produit) {
    const a = typeDe(ing), b = typeDe(produit);
    if (!a || !b) return null;
    return a === b || (ACCEPTE[a] || []).includes(b);
  }
  // Légumes qui se remplacent bien à la poêle, au four ou dans des pâtes.
  const ECHANGES = [
    ["brocoli", "haricots verts", "petits pois", "chou-fleur", "courgettes", "épinards", "légumes mélangés"],
    ["courgettes", "poireaux", "champignons", "poivrons", "aubergine", "épinards", "légumes mélangés"],
    ["carottes", "patate douce", "légumes mélangés"],
  ];
  const PAS_ECHANGE = /ramen|soupe|veloute|puree|farci|gaspacho|ratatouille|salade|vinaigrette|burger/;
  function legumeRemplacant(ing, r, st) {
    const a = typeDe(ing.nom); if (!a || r.categorie !== "plat" || PAS_ECHANGE.test(norm(r.titre))) return null;
    const permis = ECHANGES.filter((g) => g.includes(a)).flat();
    return st.find((p) => permis.includes(typeDe(p.nom)) && !toutFait(p.nom, ing.nom)) || null;
  }
  // Donnent du goût, mais le plat marche aussi sans (sauf si c'est le nom du plat).
  const SANS_OK = ["oignon", "échalote"], SANS_OK_MOTS = /\bail\b|bouillon/;
  function produitPour(ing, st) {
    const nomIng = ing.nom + " " + (ing.achat || ""), sain = st.filter((x) => !toutFait(x.nom, nomIng));
    const exact = sain.find((x) => memeType(ing.nom, x.nom)); if (exact) return exact;
    st = sain.filter((x) => memeType(ing.nom, x.nom) === null);
    const mi = mots(ing.nom + " " + (ing.achat || "")); if (!mi.length) return null;
    const m0 = mots(ing.nom)[0] || mi[0], ci = composeDe(ing.nom + " " + (ing.achat || ""));
    return st.find((x) => { const ms = mots(x.nom); return ms.length && composeDe(x.nom) === ci && (ms.includes(m0) || ms.every((w) => mi.includes(w))); }) || null;
  }
  // Ingrédients facultatifs (déco, herbes, citron, salade d'accompagnement) : ils ne bloquent jamais une recette.
  const FACULTATIF = /salade|mache|roquette|jeunes pousses|persil|ciboulette|coriandre|basilic|menthe|aneth|thym|laurier|romarin|herbes|citron|graines|sesame|olives?|cornichon|piment|paprika|muscade|cannelle|vanille|sucre glace|pistache|amande|noix|noisette|ketchup|sauce soja|moutarde|miel|chapelure|clementine|kiwi|orange pour|fruits? pour/;
  // Familles de produits : un produit du stock peut en remplacer un autre de la même famille.
  const FAMILLES = [
    ["féculent", /\b(riz|pates|spaghetti|penne|fusilli|tagliatelle|macaroni|coquillette|nouilles|semoule|boulgour|quinoa|gnocchi)/],
    ["crème", /\b(creme|yaourt|fromage blanc|skyr|fromage frais|ricotta|mascarpone|lait de coco)/],
    ["fromage", /\b(fromage rape|emmental|gruyere|comte|parmesan|mozzarella|cheddar|raclette|reblochon|fromage en tranches|fromage)/],
    ["volaille", /\b(poulet|dinde|blanc de poulet|escalope)/],
    ["poisson", /\b(thon|sardine|maquereau|saumon|cabillaud|colin|merlu|lieu|poisson)/],
    ["légumineuse", /\b(lentille|pois chiche|haricots rouges|haricots blancs|flageolet)/],
    ["tomate", /\b(tomates concassees|coulis|sauce tomate|passata|pulpe de tomate)/],
    ["oignon", /\b(oignon|echalote)/],
    ["légume vert", /\b(epinard|courgette|brocoli|haricots verts|petits pois|poelee|legumes pour wok|legumes surgeles|blette|chou kale)/],
    ["pain", /\b(pain de mie|pain complet|baguette|pain)/],
    ["matière grasse", /\b(beurre|huile|margarine)/],
    ["lait", /\b(lait(?! de coco)|boisson vegetale)/],
    ["jambon", /\b(jambon|lardons|bacon|poulet fume)/],
  ];
  const familleDe = (nom) => { const t = norm(nom); if (/cacahuete|tartiner|pate (a|feuilletee|brisee|sablee)|coco/.test(t)) return null; const f = FAMILLES.find(([, re]) => re.test(t)); return f ? f[0] : null; };
  // Pour une recette : ce que tu as, ce qui peut être remplacé par ce que tu as, ce qui manque vraiment.
  // Un cocktail se fait avec les bons produits : « jus d'orange » n'est pas « jus d'ananas », et rien ne se remplace.
  const MOTS_VERRE = /^(rose|leger|bien|froide?|fraiche?|frais|feuille|baton|brin|rondelle|sucree|peu|petillante?|surgelee?|bouteille|canette|maison|pur|bio)$/;
  const motsVerre = (t) => mots(norm(t).replace(/eau (petillante|minerale gazeuse)|perrier|san pellegrino|badoit/g, "eau gazeuse").replace(/schweppes/g, "tonic")).filter((w) => !MOTS_VERRE.test(w));
  function produitVerre(i, st) {
    return st.find((x) => { const p = motsVerre(x.nom); return p.length && norm(i.nom).replace(/\(.*?\)/g, "").split(/ ou /).some((alt) => { const m = motsVerre(alt); return m.length && p.includes(m[0]) && (m.every((w) => p.includes(w)) || p.every((w) => m.includes(w))) && !(p.length === 1 && /^(jus|sirop|vin|creme|eau)$/.test(p[0])); }); }) || null;
  }
  function besoinsRecette(r, st, coches, avecAlcool) {
    const res = { ok: [], subs: [], sans: [], manque: [], vite: 0 };
    if (r.categorie === "cocktail") {
      ingredientsDe(r, avecAlcool).filter((i) => i.rayon !== "placard").forEach((i) => {
        const x = produitVerre(i, st);
        if (x) { res.ok.push(i); if (urgent(x)) res.vite++; } else if (!/romarin|cannelle|badiane|basilic|concombre/.test(norm(i.nom))) res.manque.push(i);
      });
      return res;
    }
    ingredientsDe(r, false).forEach((i) => {
      if (i.rayon === "placard") return;
      const cle = norm(i.achat || i.nom).replace(/s$/, "") + "|" + (i.u || "").replace(/s$/, "");
      const x = produitPour(i, st);
      if (x || (coches && coches[cle])) { res.ok.push(i); if (x && urgent(x)) res.vite++; return; }
      const fam = familleDe(i.nom);
      // L'ingrédient qui donne son nom au plat ne se remplace pas (pas de riz cantonais sans riz).
      const vedette = /féculent|poisson|volaille|légume|légumineuse|jambon|fromage/.test(fam || "") && mots(i.nom).some((w) => new RegExp("\\b" + w + "[sx]?\\b").test(norm(r.titre)));
      // Une tartiflette sans reblochon ou une raclette sans raclette, ce n'est plus le même plat.
      const y = fam && !vedette && !/reblochon|raclette/.test(norm(i.nom)) && st.find((p) => familleDe(p.nom) === fam && !toutFait(p.nom, i.nom)) || legumeRemplacant(i, r, st);
      if (y) { res.subs.push({ i, par: y }); if (urgent(y)) res.vite++; return; }
      // Facultatif, sauf s'il donne son nom au plat : pas de madeleines au citron sans citron.
      if (FACULTATIF.test(norm(i.nom))) { if (mots(i.nom).some((w) => mots(r.titre).includes(w))) res.manque.push(i); else (res.options = res.options || []).push(i); return; }
      if ((SANS_OK.includes(typeDe(i.nom)) || SANS_OK_MOTS.test(norm(i.nom))) && !mots(i.nom).some((w) => norm(r.titre).includes(w))) { res.sans.push(i); return; }
      res.manque.push(i);
    });
    // Un seul ingrédient du titre peut être échangé : au-delà, ce n'est plus la même recette.
    const duTitre = res.subs.filter((s) => mots(s.i.nom).some((w) => norm(r.titre).includes(w))).slice(1);
    if (duTitre.length) { res.subs = res.subs.filter((s) => !duTitre.includes(s)); res.manque.push(...duTitre.map((s) => s.i)); }
    return res;
  }
  // Recettes faisables avec le stock : celles qui utilisent le plus de produits (et d'abord ceux à finir vite).
  const BOISSON_4H = /^(smoothie-|chocolat-chaud)/; // rangées avec le 4 heures, pas avec l'apéro
  const GROUPES_STOCK = { petitdej: ["petitdej"], repas: ["plat", "entree"], dessert: ["dessert", "gouter"], gouter: ["gouter", "dessert"], apero: ["cocktail"] };
  // Même stock, mêmes réglages : même réponse. On ne refait pas le calcul à chaque ouverture de fiche.
  let memoRecettes = { cle: "", l: new Map() };
  function recettesDuStock(max, groupe, avecAlcool) {
    const cle = ["stock", "reglages", "ecartes", "avis"].map((k) => localStorage.getItem(k)).join("|") + aujourdhui(), q = [max, groupe, !!avecAlcool].join();
    if (memoRecettes.cle !== cle) memoRecettes = { cle, l: new Map() };
    if (!memoRecettes.l.has(q)) memoRecettes.l.set(q, calculerRecettes(max, groupe, avecAlcool));
    return memoRecettes.l.get(q).slice();
  }
  function calculerRecettes(max, groupe, avecAlcool) {
    const st = stock().filter(utilisable);
    if (!st.length) return [];
    const cats = groupe ? GROUPES_STOCK[groupe] : null;
    const vege = regimes().vege;
    return R.filter((r) => r.categorie !== "bebe" && (r.categorie !== "cocktail" || groupe === "gouter" || (groupe === "apero" && (!avecAlcool || r.alcool))) && !r.fete && !exclue(r) && (!vege || estVege(r)) && (!cats || (BOISSON_4H.test(r.id) ? groupe === "gouter" : cats.includes(r.categorie)))).map((r) => {
      const { ok, subs, sans, manque, vite } = besoinsRecette(r, st, null, avecAlcool);
      return { r, ok, subs, sans, manque, vite, score: ok.length * 2 + subs.length * 0.3 + vite * 3 - manque.length * 1.2 - sans.length * 0.2 - (sucree(r) ? 1 : 0) + bonusRegime(r) * 0.5 };
    }).filter((x) => x.ok.length + x.subs.length > 0 && x.manque.length <= 2) // jamais plus de 2 ingrédients à acheter
      // D'abord « Tu as tout », puis « il manque 1 ingrédient », puis le reste.
      // et, à égalité, les vraies recettes avant celles avec un échange.
      .sort((a, b) => Math.min(a.manque.length, 2) - Math.min(b.manque.length, 2) || Math.min(a.subs.length, 1) - Math.min(b.subs.length, 1) - (a.vite - b.vite) || b.score - a.score).slice(0, max || 8);
  }
  // Boutons « + poireau » : un appui met l'ingrédient dans la liste de courses.
  function boutonsManque(x, max) {
    const liste = plans()[lundiCourses()] || {};
    const dejaListe = (i) => (liste.ajouts || []).some((a) => norm(a.nom) === norm(i.achat || i.nom));
    return x.manque.slice(0, max).map((i) => { const n = i.achat || i.nom, d = dejaListe(i); return `<button class="ajout-manque ${d ? "fait" : ""}" data-manque="${esc(n)}|${esc(i.rayon || "divers")}" ${d ? "disabled" : ""} aria-label="Ajouter ${esc(n)} à ma liste de courses"><b>${d ? "✓" : "+"}</b> ${esc(n)}</button>`; }).join("") + (x.manque.length > max ? `<span>et ${x.manque.length - max} de plus</span>` : "");
  }
  const nomCourt = (i) => i.nom.replace(/\s*\(.*?\)/g, "");
  const texteSubs = (x) => {
    const l = (x.subs || []).slice(0, 2).map((y) => `${esc(maj(y.par.nom))} à la place de ${esc(nomCourt(y.i))}`);
    const s = (x.sans || []).map((i) => { const n = norm(i.nom); return /\bail\b/.test(n) ? "ail" : /bouillon/.test(n) ? "bouillon" : esc(nomCourt(i)); });
    return (l.length ? `<p class="remplace">${l.join(" · ")}</p>` : "") + (s.length ? `<p class="remplace">Sans ${s.join(" ni ")}, ça marche aussi</p>` : "");
  };
  // Une recette en petite carte, deux par ligne.
  function carteStock(x) {
    const r = x.r;
    return `<a class="carte-stock" href="${x.lien || `#/r/${r.id}`}"><img src="${photoMini(r.photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async">
      <strong>${esc(x.titre || r.titre)}</strong><small>${fmtDuree(r.duree)}${x.vite ? ", finit un produit pressé" : ""}</small></a>`;
  }
  function brancherManque(racine) {
    const app = racine || document.getElementById("app");
    app.querySelectorAll("[data-manque]").forEach((b) => (b.onclick = (e) => {
      e.preventDefault();
      const [nom, rayon] = b.dataset.manque.split("|"), lk = lundiCourses(), p = planDe(lk);
      if (!(p.ajouts || []).some((a) => norm(a.nom) === norm(nom))) { p.ajouts = (p.ajouts || []).concat({ nom, rayon }); sauverPlan(lk, p); }
      app.querySelectorAll(`[data-manque="${CSS.escape(b.dataset.manque)}"]`).forEach((x) => { x.classList.add("fait"); x.disabled = true; x.querySelector("b").textContent = "✓"; });
      if (navigator.vibrate) navigator.vibrate(20);
      toast(`${maj(nom)} : dans ta liste ✓`);
    }));
  }
  // Bonus pour le planning : une recette qui utilise mon stock passe devant.
  function bonusStock(r, st) {
    if (!st.length) return 0;
    return ingredientsDe(r, false).filter((i) => i.rayon !== "placard").reduce((t, i) => { const x = produitPour(i, st); return t + (x ? (urgent(x) ? 2.5 : 1) : 0); }, 0);
  }

  // Lecture du code-barres en direct (EAN-13, EAN-8). Le lecteur de Chrome s'il existe,
  // sinon une bibliothèque de secours rangée dans l'appli (img/zxing, gardée hors ligne).
  const chargerScript = (src) => new Promise((ok, non) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); non(new Error(src)); }; document.head.appendChild(s); });
  let lecteurMemo = null;
  function lecteurCodes() {
    if (lecteurMemo) return lecteurMemo;
    lecteurMemo = (async () => {
      if ("BarcodeDetector" in window) {
        try {
          const f = await BarcodeDetector.getSupportedFormats();
          if (f.includes("ean_13")) {
            const d = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"].filter((x) => f.includes(x)) });
            return async (video) => { const c = await d.detect(video); return c.length ? c[0].rawValue : ""; };
          }
        } catch (e) {}
      }
      if (!window.ZXing) await chargerScript("img/zxing/zxing.min.js");
      const Z = window.ZXing, indices = new Map(), lec = new Z.MultiFormatReader();
      indices.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
      indices.set(Z.DecodeHintType.TRY_HARDER, true);
      lec.setHints(indices);
      const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
      return async (video) => {
        const L = video.videoWidth || video.width, H = video.videoHeight || video.height; if (!L) return "";
        const l = Math.min(L, 1000), h = Math.round((H * l) / L); cv.width = l; cv.height = h; cx.drawImage(video, 0, 0, l, h);
        try { return lec.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))).getText(); } catch (e) { return ""; }
      };
    })();
    lecteurMemo.catch(() => { lecteurMemo = null; });
    return lecteurMemo;
  }
  window.lecteurCodes = lecteurCodes; // pour les tests
  function scanner(quandCode, options) {
    const opt = options || {};
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { aideCamera("lecteur", () => quandCode("")); return; }
    const fond = document.createElement("div");
    fond.className = "scan-fond";
    fond.innerHTML = `<video playsinline muted></video><div class="scan-cadre"></div><p role="status">Vise le code-barres</p>
      <div class="scan-actions">${opt.sansCode ? `<button class="gros-bouton secondaire" id="scan-sans">Fruits et légumes</button>` : ""}<button class="gros-bouton secondaire" id="scan-taper">Pas de code-barres</button></div>
      <button class="gros-bouton secondaire" id="scan-annuler">Annuler</button>`;
    document.body.appendChild(fond);
    const video = fond.querySelector("video"); let flux = null, fini = false;
    const fermer = () => { fini = true; if (flux) flux.getTracks().forEach((t) => t.stop()); fond.remove(); };
    fond.querySelector("#scan-annuler").onclick = fermer;
    fond.querySelector("#scan-taper").onclick = () => { fermer(); quandCode(""); };
    if (opt.sansCode) fond.querySelector("#scan-sans").onclick = () => { fermer(); opt.sansCode(); };
    Promise.all([lecteurCodes(), navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } } })]).then(([lire, f]) => {
      if (fini) { f.getTracks().forEach((t) => t.stop()); return; }
      flux = f; video.srcObject = f; video.play().catch(() => {});
      try { const t = f.getVideoTracks()[0], cap = t.getCapabilities ? t.getCapabilities() : {}; if ((cap.focusMode || []).includes("continuous")) t.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {}); } catch (e) {}
      const boucle = async () => {
        if (fini) return;
        try { const c = video.videoWidth ? await lire(video) : ""; if (c && /^\d{8,14}$/.test(c)) { if (navigator.vibrate) navigator.vibrate(60); fermer(); quandCode(c); return; } } catch (e) {}
        setTimeout(boucle, 200);
      };
      boucle();
    }).catch((e) => { const bloque = e && /NotAllowed|Permission|Security/i.test(e.name + " " + e.message); fermer(); aideCamera(bloque ? "bloque" : "lecteur", () => quandCode("")); });
  }
  // Appareil photo refusé ou téléphone qui ne lit pas les codes : on explique simplement, et on peut taper le nom.
  function aideCamera(cas, taper) {
    const installee = matchMedia("(display-mode: standalone)").matches;
    feuille(cas === "bloque" ? "📷 L'appareil photo est bloqué" : "📷 Le scan ne marche pas ici", `
      ${cas === "bloque" ? `<p>Pour scanner, l'appli doit pouvoir utiliser l'appareil photo.</p>
      <ol class="etapes-aide">${installee
        ? "<li>Ouvre les <b>Paramètres</b> du téléphone.</li><li>Touche <b>Applis</b>, puis <b>Chrome</b>.</li><li>Touche <b>Autorisations</b>, puis <b>Appareil photo</b>.</li><li>Choisis <b>Autoriser</b>, puis reviens ici et touche Scanner.</li>"
        : "<li>En haut, touche le <b>petit symbole</b> à gauche de l'adresse.</li><li>Touche <b>Autorisations</b> (ou Paramètres du site).</li><li>Mets <b>Appareil photo</b> sur <b>Autoriser</b>.</li><li>Recharge la page et touche Scanner.</li>"}</ol>`
      : `<p>Ce navigateur ne sait pas lire les codes-barres. Ouvre l'appli dans <b>Chrome</b> sur Android (ou l'appli installée) pour scanner.</p>`}
      <p>En attendant, tu peux taper le nom du produit.</p>
      <button class="gros-bouton" id="taper-nom">⌨️ Taper le nom</button>`);
    const b = document.getElementById("taper-nom"); if (b) b.onclick = () => { document.querySelectorAll(".feuille-fond").forEach((f) => f.remove()); taper(); };
  }
  // Ce qu'on sait d'un code-barres : d'abord la mémoire du téléphone (marche hors ligne), sinon Open Food Facts.
  // Mémoire : « codes » (code → nom, comme avant) et « cuisineProduits » (code → nom, photo, endroit, type de date).
  const memoireProduits = () => lire("cuisineProduits", {});
  function retenirProduit(code, info) {
    if (!code || !info || !info.nom) return;
    const m = memoireProduits(); m[code] = Object.assign({}, m[code] || {}, info); ecrire("cuisineProduits", m);
    const c = lire("codes", {}); c[code] = info.nom; ecrire("codes", c);
  }
  async function infoCode(code) {
    const m = memoireProduits()[code], ancien = lire("codes", {})[code];
    if (m && m.nom) return Object.assign({ connu: true }, m);
    if (ancien) return { nom: ancien, connu: true };
    if (!navigator.onLine) return null;
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000);
      const rep = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name_fr,product_name,generic_name_fr,brands,image_front_small_url,image_small_url,categories_tags`, { signal: ctl.signal });
      clearTimeout(t);
      const j = await rep.json(); const p = j.product || {};
      const nom = (p.product_name_fr || p.product_name || p.generic_name_fr || "").trim();
      if (!nom) return null;
      const cats = p.categories_tags || [], lieu = lieuDe(nom, cats);
      const info = { nom, marque: (p.brands || "").split(",")[0].trim(), photo: p.image_front_small_url || p.image_small_url || "", lieu, typeDate: typeDateDe(nom, lieu), cats: cats.slice(0, 8) };
      retenirProduit(code, info);
      if (info.photo) { const im = new Image(); im.src = info.photo; } // la photo passe dans le cache hors ligne
      return info;
    } catch (e) { return null; }
  }
  async function nomDuCode(code) { const i = await infoCode(code); return i ? i.nom : ""; }
  // Les produits rangés sans nom (hors ligne) : on le retrouve dès qu'il y a du réseau.
  let completionEnCours = false;
  async function completerInconnus() {
    if (completionEnCours || !navigator.onLine) return;
    const a = stock().filter((x) => x.aCompleter && x.code); if (!a.length) return;
    completionEnCours = true; let change = false;
    for (const x of a) {
      const i = await infoCode(x.code); if (!i || !i.nom) continue;
      const s = stock(), y = s.find((k) => k.id === x.id); if (!y) continue;
      Object.assign(y, { nom: i.nom, photo: y.photo || i.photo || "", aCompleter: false }); if (i.lieu && !y.lieuChoisi) y.lieu = i.lieu;
      sauverStock(s); change = true;
    }
    completionEnCours = false;
    if (change && location.hash.startsWith("#/stock")) { toast("Noms des produits complétés ✓"); garderPosition(stockPage); }
  }
  // Produit inconnu ou pas de réseau : juste le nom, en deux secondes. Le reste se complète plus tard.
  function nomRapide(code, suite) {
    const noms = [...new Set(R.flatMap((r) => r.ingredients.map((i) => i.achat || i.nom)).concat(FL.map((f) => f.nom)))].sort();
    const f = feuille(navigator.onLine ? "Produit inconnu" : "Pas de réseau", `
      <p>${navigator.onLine ? "Je ne connais pas ce code-barres." : "Je ne peux pas chercher le nom maintenant."} Écris le nom : je m'en souviendrai.</p>
      <input class="champ-bonus" id="nr-nom" list="nr-noms" placeholder="Nom (ex. : yaourts, pâtes…)" autocomplete="off" aria-label="Nom du produit" enterkeyhint="next">
      <datalist id="nr-noms">${noms.map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
      <button class="gros-bouton" id="nr-ok" style="margin-top:12px">Continuer</button>
      ${code ? `<button class="gros-bouton secondaire" id="nr-plus-tard" style="margin-top:10px">Je le nommerai plus tard</button>` : ""}`);
    f.querySelector("[data-fermer]").textContent = "Annuler";
    const champ = f.querySelector("#nr-nom"); setTimeout(() => champ.focus(), 120);
    const ok = () => { const v = champ.value.trim(); if (!v) { champ.focus(); return; } f.remove(); suite(v, false); };
    f.querySelector("#nr-ok").onclick = ok;
    champ.onkeydown = (e) => { if (e.key === "Enter") ok(); };
    const pt = f.querySelector("#nr-plus-tard"); if (pt) pt.onclick = () => { f.remove(); suite("", true); };
  }
  // Scanner un produit : code-barres → nom (et photo) → photo de la date → ranger → produit suivant.
  function scannerProduit() {
    scanner(async (code) => {
      if (!code) { feuilleProduit({}, false, true); return; }
      toast("Je cherche le produit…", 1800);
      const info = await infoCode(code);
      document.querySelectorAll(".toast").forEach((t) => t.remove());
      const suite = (nom, plusTard) => {
        const lieu = (info && info.lieu) || lieuDe(nom), base = { nom: nom || "", code, photo: (info && info.photo) || photoFL(nom), lieu, typeDate: (info && info.typeDate) || typeDateDe(nom, lieu), aCompleter: !!plusTard };
        if (nom && !info) retenirProduit(code, { nom, lieu, typeDate: base.typeDate });
        prendreDate(nom ? maj(nom) : "Nouveau produit", (d, type) => {
          if (d === null) return;
          feuilleProduit(Object.assign(base, { date: d || "", lue: !!d, typeDate: type || base.typeDate }), false, true);
        });
      };
      if (info && info.nom) suite(info.nom, false); else nomRapide(code, suite);
    }, { sansCode: () => grilleFruitsLegumes() });
  }
  // Scan depuis les courses : si l'article est dans la liste, il se coche ; sinon on propose de l'ajouter.
  function articlePourProduit(nom, lignes) {
    const alias = lire("codesAlias", {});
    const mp = mots(nom); if (!mp.length) return null;
    const fp = familleDe(nom);
    return lignes.find((l) => alias[norm(nom)] === l.cle)
      || lignes.find((l) => { const ml = mots(l.nom); return ml.length && ml.every((w) => mp.includes(w)); })
      || lignes.find((l) => { const ml = mots(l.nom); return ml.length && mp.includes(ml[0]) && composeDe(l.nom) === composeDe(nom); })
      || (fp ? lignes.find((l) => familleDe(l.nom) === fp && familleDe(l.nom) !== "matière grasse") : null) || null;
  }
  function scannerCourses() {
    scanner(async (code) => {
      let nom = "";
      if (code) { toast("Je cherche le produit…", 2500); nom = await nomDuCode(code); }
      resultatScanCourses(code, nom);
    });
  }
  function resultatScanCourses(code, nom) {
    const lk = cleListe(), pl = planListe(lk), coches = pl.coches || {};
    const restants = trierListe(pl).aAcheter.filter((l) => !coches[l.cle]);
    const cocher = (l, nomProduit) => {
      const p = plans()[lk]; p.coches[l.cle] = true; versStock(p, l); sauverPlan(lk, p);
      if (nomProduit) { const a = lire("codesAlias", {}); a[norm(nomProduit)] = l.cle; ecrire("codesAlias", a); }
      if (navigator.vibrate) navigator.vibrate([40, 40, 40]);
      document.querySelectorAll(".feuille-fond").forEach((f) => f.remove());
      toast(`${maj(l.nom)} : pris, et rangé dans ton stock`, 2500); if (location.hash.startsWith("#/courses")) garderPosition(courses);
    };
    const trouve = nom ? articlePourProduit(nom, restants) : null;
    if (trouve) { cocher(trouve, nom); return; }
    const noms = [...new Set(R.flatMap((r) => r.ingredients.map((i) => i.achat || i.nom)))].sort();
    document.querySelectorAll(".toast").forEach((t) => t.remove());
    restants.sort((a, b) => a.nom.localeCompare(b.nom));
    feuille(nom ? `📦 ${nom}` : code ? "Produit inconnu" : "Quel produit ?", `
      ${nom ? `<p>Pas dans cette liste.</p>` : `<p>${code ? (navigator.onLine ? "Je ne connais pas ce code-barres." : "Pas de connexion pour trouver le nom.") + " " : ""}Écris son nom : je m'en souviendrai la prochaine fois.</p>`}
      <input class="champ-bonus" id="scan-nom" list="scan-noms" value="${esc(nom)}" placeholder="Nom (ex. : pâtes, yaourts…)" autocomplete="off" aria-label="Nom du produit">
      <datalist id="scan-noms">${noms.map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
      <button class="gros-bouton" id="scan-liste" style="margin-top:12px">🛒 Ajouter à ma liste</button>
      <button class="gros-bouton secondaire" id="scan-stock" style="margin-top:10px">📦 Ajouter à ce que j'ai chez moi</button>
      ${restants.length ? `<p class="sous-section" style="margin:18px 0 8px">Ou c'est un article de ta liste ? Touche-le pour le cocher :</p>
      <div class="puces">${restants.slice(0, 40).map((l, k) => `<button class="puce" data-coche-scan="${k}">${esc(maj(l.nom))}</button>`).join("")}</div>` : ""}`);
    const champ = document.getElementById("scan-nom");
    const nomFinal = () => { const v = champ.value.trim(); if (!v) { champ.focus(); return ""; } if (code) { const c = lire("codes", {}); c[code] = v; ecrire("codes", c); } return v; };
    if (!nom) setTimeout(() => champ.focus(), 100);
    document.getElementById("scan-liste").onclick = () => {
      const v = nomFinal(); if (!v) return;
      const p = plans()[lk]; p.ajouts = (p.ajouts || []).concat({ nom: v, rayon: "divers" }); sauverPlan(lk, p);
      document.querySelectorAll(".feuille-fond").forEach((f) => f.remove()); toast(`${maj(v)} : dans ta liste ✓`);
      if (location.hash.startsWith("#/courses")) garderPosition(courses);
    };
    document.getElementById("scan-stock").onclick = () => {
      const v = nomFinal(); if (!v) return;
      const st = stock(), ex = st.find((x) => norm(x.nom) === norm(v));
      if (ex) ex.n = (ex.n || 0) + 1; else st.push({ id: Date.now().toString(36), nom: v, n: 1, date: "", code: code || "" });
      sauverStock(st); document.querySelectorAll(".feuille-fond").forEach((f) => f.remove()); toast(`${maj(v)} : dans ce que tu as chez toi ✓`);
      if (location.hash.startsWith("#/courses")) garderPosition(courses);
    };
    document.querySelectorAll("[data-coche-scan]").forEach((b) => (b.onclick = () => cocher(restants[Number(b.dataset.cocheScan)], champ.value.trim() || nom)));
  }
  const dateLongue = (k) => { const d = depuisCle(k); return `${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`; };
  function confirmerDate(nom, date, oui, non) {
    const f = document.createElement("div"); f.className = "feuille-fond";
    f.innerHTML = `<div class="feuille" role="dialog" aria-label="Vérifier la date"><h2>${esc(maj(nom))}</h2><p class="date-lue"><strong>${dateLongue(date)}</strong><span>${texteDate(date)}. C'est bien ça ?</span></p>
      <button class="gros-bouton" id="d-oui">Oui, c'est ça</button><button class="gros-bouton secondaire" id="d-non" style="margin-top:10px">Reprendre la photo</button>
      <label class="date-main">Ou corrige ici<input type="date" class="champ-bonus" value="${date}"></label></div>`;
    document.body.appendChild(f);
    f.querySelector("#d-oui").onclick = () => { const v = f.querySelector("input").value || date; f.remove(); oui(v); };
    f.querySelector("#d-non").onclick = () => { f.remove(); non(); };
    f.querySelector("input").onchange = (e) => { if (e.target.value) f.querySelector(".date-lue").innerHTML = `<strong>${dateLongue(e.target.value)}</strong><span>${texteDate(e.target.value)}</span>`; };
  }
  // Appareil photo sur la date. Rend la date lue, "" si le produit n'en a pas besoin, null si on arrête.
  function prendreDate(nom, rendre) {
    const fond = document.createElement("div"); fond.className = "scan-fond scan-date";
    fond.innerHTML = `<video playsinline muted></video><div class="scan-cadre"></div>
      <div class="sd-bas"><p>${nom ? `<strong>${esc(nom)}</strong>` : ""}2. Vise la date, bien dans le cadre</p><p class="sd-etat" role="status">J'ouvre l'appareil photo…</p>
      <button class="gros-bouton" id="sd-photo">Prendre la photo</button>
      <div class="sd-deux"><button class="gros-bouton secondaire" id="sd-taper">Choisir la date</button><button class="gros-bouton secondaire" id="sd-sans">Pas de date</button></div>
      <button class="sd-stop" id="scan-annuler">Arrêter</button></div>`;
    document.body.appendChild(fond);
    const video = fond.querySelector("video"), etat = (t) => { const e = fond.querySelector(".sd-etat"); if (e) e.textContent = t; };
    let flux = null, fini = false, occupe = false, derniere = "", essais = 0, demande = false;
    const fermer = (v, type) => { if (fini) return; fini = true; if (flux) flux.getTracks().forEach((t) => t.stop()); fond.remove(); if (v !== undefined) rendre(v, type); };
    const gagne = (d, type) => { if (navigator.vibrate) navigator.vibrate(60); fermer(d, type); };
    fond.querySelector("#scan-annuler").onclick = () => fermer(null);
    fond.querySelector("#sd-sans").onclick = () => fermer("");
    // La photo n'y arrive pas : de gros boutons, ou le calendrier.
    fond.querySelector("#sd-taper").onclick = () => {
      occupe = true; fini = false;
      if (flux) flux.getTracks().forEach((t) => t.stop());
      fond.classList.add("sd-choix");
      fond.querySelector(".sd-bas").innerHTML = `<p>${nom ? `<strong>${esc(nom)}</strong>` : ""}À manger avant :</p>${grilleDatesHTML("")}<button class="gros-bouton secondaire" id="sd-sans2">Pas de date</button><button class="sd-stop" id="scan-annuler">Arrêter</button>`;
      fond.querySelector("#scan-annuler").onclick = () => fermer(null);
      fond.querySelector("#sd-sans2").onclick = () => fermer("");
      brancherGrilleDates(fond, (v) => fermer(v));
    };
    // Zone lue : exactement ce qu'on voit dans le cadre blanc (la vidéo est recadrée pour remplir l'écran).
    const zone = () => {
      const v = video.getBoundingClientRect(), c = fond.querySelector(".scan-cadre").getBoundingClientRect(), L = video.videoWidth, H = video.videoHeight;
      const k = Math.max(v.width / L, v.height / H), dx = (L * k - v.width) / 2, dy = (H * k - v.height) / 2;
      return [(c.left - v.left + dx) / k, (c.top - v.top + dy) / k, c.width / k, c.height / k];
    };
    const essayer = async (appui) => {
      if (fini || !video.videoWidth) return;
      if (occupe) { if (appui) demande = true; return; } // une lecture est en cours : l'appui passe juste après
      occupe = true;
      if (appui) etat("Je lis la date…");
      try {
        const z = zone(); let r = null;
        // À l'appui : même image, plusieurs lectures (nette, puis recollée pour les dates en petits points).
        const photo = document.createElement("canvas"); photo.width = Math.round(z[2]); photo.height = Math.round(z[3]);
        photo.getContext("2d").drawImage(video, z[0], z[1], z[2], z[3], 0, 0, photo.width, photo.height);
        for (const flou of appui ? [0, 2, 4, 6] : [[0, 3, 5][essais++ % 3]]) { r = await LecteurDate.lire(photo, 0, 0, photo.width, photo.height, flou); if (r || fini) break; }
        if (fini) return;
        if (r && (appui || r.date === derniere)) { gagne(r.date, r.type); return; } // sans appui : il faut lire deux fois la même date
        if (r) derniere = r.date;
        else if (appui) etat("Pas réussi à la lire. Rapproche-toi, ou tape-la.");
      } catch (e) { etat("La lecture ne marche pas ici. Tape la date."); fini = fini || false; }
      occupe = false;
    };
    fond.querySelector("#sd-photo").onclick = () => { etat("Je lis la date…"); essayer(true); };
    if (!navigator.mediaDevices) { etat("Pas d'appareil photo ici. Tape la date."); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } } }).then(async (f) => {
      if (fini) { f.getTracks().forEach((t) => t.stop()); return; }
      flux = f; video.srcObject = f; video.play().catch(() => {});
      try { const t = f.getVideoTracks()[0], cap = t.getCapabilities ? t.getCapabilities() : {}; if ((cap.focusMode || []).includes("continuous")) t.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {}); } catch (e) {}
      etat("Je me prépare… (un peu long la première fois)");
      try { await LecteurDate.charger(); } catch (e) { etat(navigator.onLine ? "La lecture n'a pas pu démarrer. Tape la date." : "Il faut Internet la première fois. Tape la date."); return; }
      etat("Ne bouge plus, je lis…");
      while (!fini) { const a = demande; demande = false; await essayer(a); await new Promise((o) => setTimeout(o, 250)); }
    }).catch(() => etat("Je n'ai pas accès à l'appareil photo. Tape la date."));
  }
  // Gros boutons de date, quand la photo n'a pas marché (ou pour aller vite).
  const DATES_GROSSES = [[1, "Demain"], [3, "3 jours"], [7, "1 semaine"], [14, "2 semaines"], [30, "1 mois"], [90, "3 mois"], [180, "6 mois"], [365, "1 an"]];
  const grilleDatesHTML = (choisie) => `<div class="grille-dates">${DATES_GROSSES.map(([j, t]) => { const v = plusJours(aujourdhui(), j); return `<button class="gd ${choisie === v ? "oui" : ""}" data-gd="${v}">${t}<small>${dateCourte(v)}</small></button>`; }).join("")}</div>
    <label class="date-main">Autre date<input type="date" class="champ-bonus" data-gd-cal min="${plusJours(aujourdhui(), -400)}" value="${choisie || ""}"></label>`;
  const dateCourte = (k) => { const d = depuisCle(k); return `${d.getDate()} ${MOIS_COURT[d.getMonth()]}`; };
  function brancherGrilleDates(racine, choisir) {
    racine.querySelectorAll("[data-gd]").forEach((b) => (b.onclick = () => choisir(b.dataset.gd)));
    const c = racine.querySelector("[data-gd-cal]"); if (c) c.onchange = () => { if (c.value) choisir(c.value); };
  }
  // Ce que je rachète toujours : quand c'est fini, ça part dans la liste de courses.
  const listeToujours = () => lire("cuisineToujours", []);
  const estToujours = (x) => !!x.toujours || listeToujours().includes(cleProduit(x.nom));
  function poserToujours(nom, oui) {
    const k = cleProduit(nom), l = listeToujours().filter((y) => y !== k);
    ecrire("cuisineToujours", oui ? l.concat(k) : l);
  }
  const RAYON_DU_LIEU = { frigo: "frais", congelo: "surgeles", placard: "epicerie" };
  function ajouterAuxCourses(x) {
    const nom = x.nom.replace(/\s*\(.*?\)/g, "").trim();
    const frais = !estMaison(nom) && (x.lieu === "frigo" || estFL(nom) || estPain(nom)), lk = frais ? lundiCourses() : MOIS_CLE, p = planListe(lk); if (!p) return false;
    if (!frais && !p.fini && listeDuPlan(p).some((l) => !l.ajout && !(p.retires || {})[l.cle] && l.rayon !== "placard" && !(p.coches || {})[l.cle] && cleProduit(l.nom) === cleProduit(nom))) return true; // déjà prévu dans le plein
    const deja = (p.ajouts || []).find((a) => cleProduit(a.nom) === cleProduit(nom));
    if (deja) { const c = "ajout|" + deja.nom; if (p.coches && p.coches[c]) { delete p.coches[c]; if (p.ranges) delete p.ranges[c]; sauverPlan(lk, p); } return true; } // déjà acheté cette semaine : il revient sur la liste
    p.ajouts = (p.ajouts || []).concat({ nom, rayon: estMaison(nom) ? "maison" : estFL(nom) ? "legumes" : RAYON_DU_LIEU[x.lieu] || "divers" });
    sauverPlan(lk, p); return true;
  }
  // Sortir un produit du stock : « fini » (mangé), « jete » (à la poubelle) ou « supprime » (erreur de saisie).
  function sortirDuStock(id, comment, silencieux) {
    const s = stock(), x = s.find((y) => y.id === id); if (!x) return null;
    const encore = comment !== "supprime" && x.lot && x.n > 1; // plusieurs paquets achetés au plein : on n'en sort qu'un
    sauverStock(encore ? s.map((y) => (y.id === id ? { ...y, n: y.n - 1 } : y)) : s.filter((y) => y.id !== id));
    if (comment !== "supprime") ecrire("cuisineSorties", lire("cuisineSorties", []).concat({ nom: x.nom, comment, jour: aujourdhui() }).slice(-300));
    let msg = `${maj(x.nom)} : ${comment === "jete" ? "jeté" : comment === "fini" ? "fini" : "supprimé"}`;
    if (encore) msg += `, il t'en reste ${x.n - 1}`;
    else if (comment === "fini" && estToujours(x) && ajouterAuxCourses(x)) msg += ", remis dans ta liste de courses";
    else if (comment === "fini" && !vaAuFrais(x.nom, x.rayon) && x.lieu !== "frigo" && !estFL(x.nom) && ajouterAuxCourses(x)) msg += ", noté pour ton prochain plein";
    if (!silencieux) toast(msg + " ✓", 2800);
    return msg;
  }
  // La fiche d'un produit : ajouter (après un scan) ou modifier. Tout est sur un seul écran.
  function feuilleProduit(p, inconnu, enchainer) {
    const existant = p.id ? stock().find((s) => s.id === p.id) : null;
    const e = Object.assign({ nom: "", n: 1, date: "", lieu: "", typeDate: "" }, existant || p);
    if (!e.lieu) e.lieu = lieuDe(e.nom); if (!e.typeDate) e.typeDate = typeDateDe(e.nom, e.lieu);
    e.toujours = estToujours(e);
    let voirDates = !e.date && !e.lue, confirme = !e.lue;
    const noms = [...new Set(R.flatMap((r) => r.ingredients.map((i) => i.achat || i.nom)).concat(FL.map((f) => f.nom)))].sort();
    const fond = document.createElement("div");
    fond.className = "feuille-fond";
    const dessiner = () => {
      const img = e.photo || photoFL(e.nom);
      fond.innerHTML = `<div class="feuille fiche-produit" role="dialog" aria-label="Produit">
        <div class="fp-tete">${img ? `<img src="${esc(img)}" alt="" onerror="this.remove()">` : `<img class="fp-objet${imageProduit(e.nom, e.lieu).endsWith(".jpg") ? " photo" : ""}" src="${imageProduit(e.nom, e.lieu)}" alt="">`}
          <h2>${existant ? "Mon produit" : "Ranger ce produit"}</h2></div>
        ${inconnu || e.aCompleter ? `<p class="aide">${e.aCompleter ? "Nom à compléter : je le chercherai quand il y aura du réseau. Tu peux aussi l'écrire." : "Produit pas trouvé : écris son nom."}</p>` : ""}
        <input class="champ-bonus" id="p-nom" list="p-noms" value="${esc(e.aCompleter ? "" : e.nom)}" placeholder="${e.aCompleter ? "Nom (plus tard si tu veux)" : "Nom (ex. : pâtes, yaourts…)"}" autocomplete="off" aria-label="Nom du produit">
        <datalist id="p-noms">${noms.map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
        <div class="fp-ligne"><span class="fp-lab">Combien</span><div class="compteur grand-compteur"><button id="p-moins" aria-label="Un de moins">−</button><span>${e.n}</span><button id="p-plus" aria-label="Un de plus">+</button></div></div>
        <p class="fp-lab">Où je le range</p>
        <div class="segment trois fp-lieux" role="group" aria-label="Endroit">${LIEUX.map(([k, t]) => `<button data-lieu="${k}" class="${e.lieu === k ? "oui" : ""}" aria-pressed="${e.lieu === k}">${t}</button>`).join("")}</div>
        <p class="fp-lab">Date</p>
        ${e.date ? `<div class="date-lue ${e.lue && !confirme ? "a-confirmer" : ""}"><strong>${dateLongue(e.date)}</strong><span>${texteDate(e.date)}${e.lue && !confirme ? ". Date lue sur la photo : c'est bien ça ?" : ""}</span>
          ${e.lue && !confirme ? `<div class="sd-deux"><button class="gros-bouton" id="p-date-oui">Oui</button><button class="gros-bouton secondaire" id="p-date-non">Non, corriger</button></div>` : ""}</div>` : `<p class="aide" style="margin:0 0 8px">Pas de date pour l'instant : tu pourras l'ajouter plus tard.</p>`}
        ${e.date && !e.estimee ? `<div class="segment deux fp-type" role="group" aria-label="Type de date">
          <button data-type="dlc" class="${e.typeDate === "dlc" ? "oui" : ""}" aria-pressed="${e.typeDate === "dlc"}">Jusqu'au<small>DLC : après, on jette</small></button>
          <button data-type="ddm" class="${e.typeDate === "ddm" ? "oui" : ""}" aria-pressed="${e.typeDate === "ddm"}">De préférence<small>DDM : souvent encore bon</small></button></div>` : ""}
        <div class="sd-deux" style="margin-top:10px"><button class="gros-bouton secondaire" id="p-photo">${ICO.photo} Photo de la date</button><button class="gros-bouton secondaire" id="p-voir-dates" aria-expanded="${voirDates}">${e.date ? "Changer" : "Choisir"}</button></div>
        ${voirDates ? `<div class="fp-dates">${grilleDatesHTML(e.date)}<button class="lien" id="p-sans-date">Pas de date</button></div>` : ""}
        <label class="fp-toujours"><input type="checkbox" id="p-toujours" ${e.toujours ? "checked" : ""}><span><strong>J'en rachète toujours</strong><small>Quand c'est fini, il revient dans ma liste de courses</small></span></label>
        ${enchainer ? `<button class="gros-bouton" id="p-suite">Ranger, et produit suivant</button><button class="gros-bouton secondaire" id="p-ok" style="margin-top:10px">Ranger, j'ai fini</button>`
          : existant ? `<button class="gros-bouton" id="p-ok">Enregistrer</button>
            <div class="sd-deux fp-sortie"><button class="gros-bouton secondaire" id="p-fini">Fini</button><button class="gros-bouton secondaire" id="p-jete">Jeté</button></div>
            <button class="lien fp-suppr" id="p-suppr">Supprimer (erreur)</button>` : `<button class="gros-bouton" id="p-ok">Ranger dans mon stock</button>`}
        <button class="gros-bouton secondaire" id="p-annuler" style="margin-top:10px">Annuler</button>
      </div>`;
      const nomEl = fond.querySelector("#p-nom");
      nomEl.oninput = () => { e.nom = nomEl.value; if (e.nom) e.aCompleter = false; };
      const $ = (s) => fond.querySelector(s);
      const re = () => { e.nom = nomEl.value.trim() || (e.aCompleter ? e.nom : ""); dessiner(); };
      $("#p-moins").onclick = () => { if (e.n > 1) { e.n--; re(); } };
      $("#p-plus").onclick = () => { e.n++; re(); };
      fond.querySelectorAll("[data-lieu]").forEach((b) => (b.onclick = () => { e.lieu = b.dataset.lieu; e.lieuChoisi = true; re(); }));
      fond.querySelectorAll("[data-type]").forEach((b) => (b.onclick = () => { e.typeDate = b.dataset.type; re(); }));
      const oui = $("#p-date-oui"); if (oui) oui.onclick = () => { confirme = true; re(); };
      const non = $("#p-date-non"); if (non) non.onclick = () => { confirme = true; e.lue = false; voirDates = true; re(); };
      $("#p-voir-dates").onclick = () => { voirDates = !voirDates; re(); };
      if (voirDates) { brancherGrilleDates(fond, (v) => { e.date = v; e.lue = false; e.estimee = false; confirme = true; voirDates = false; re(); }); $("#p-sans-date").onclick = () => { e.date = ""; e.estimee = false; voirDates = false; re(); }; }
      $("#p-photo").onclick = () => prendreDate(e.nom, (d, type) => { if (d) { e.date = d; e.lue = true; e.estimee = false; confirme = false; if (type) e.typeDate = type; voirDates = false; re(); } });
      $("#p-toujours").onchange = (ev) => { e.toujours = ev.target.checked; };
      $("#p-annuler").onclick = () => fond.remove();
      const ranger = (encore) => {
        e.nom = nomEl.value.trim();
        if (!e.nom && e.aCompleter) e.nom = e.code ? `Produit ${e.code.slice(-4)}` : "Produit";
        if (!e.nom) { nomEl.focus(); return; }
        if (e.code && !e.aCompleter) retenirProduit(e.code, { nom: e.nom, lieu: e.lieu, typeDate: e.typeDate, photo: e.photo || "" });
        poserToujours(e.nom, e.toujours);
        const s = stock(), champs = { nom: e.nom, n: e.n, date: e.date, lieu: e.lieu, typeDate: e.typeDate, estimee: !!e.estimee, photo: e.photo || "", aCompleter: !!e.aCompleter, lieuChoisi: !!e.lieuChoisi };
        if (existant) { const k = s.findIndex((x) => x.id === existant.id); if (k >= 0) s[k] = Object.assign(s[k], champs); }
        else s.push(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), code: e.code || "", ajoute: aujourdhui() }, champs));
        sauverStock(s); fond.remove(); toast(existant ? "Enregistré ✓" : `${maj(e.nom)} : rangé au ${LIEU_NOM[e.lieu].toLowerCase()} ✓`);
        if (navigator.vibrate) navigator.vibrate(30);
        if (location.hash.startsWith("#/stock")) garderPosition(stockPage); else router();
        if (encore) setTimeout(scannerProduit, 60);
      };
      const suite = $("#p-suite"); if (suite) suite.onclick = () => ranger(true);
      $("#p-ok").onclick = () => ranger(false);
      if (existant) {
        const sortir = (c) => { fond.remove(); sortirDuStock(existant.id, c); if (location.hash.startsWith("#/stock")) garderPosition(stockPage); else router(); };
        $("#p-fini").onclick = () => sortir("fini");
        $("#p-jete").onclick = () => sortir("jete");
        $("#p-suppr").onclick = () => sortir("supprime");
      }
    };
    dessiner();
    fond.onclick = (ev) => { if (ev.target === fond) fond.remove(); };
    document.body.appendChild(fond);
    if (!e.nom && !e.aCompleter) setTimeout(() => { const i = fond.querySelector("#p-nom"); if (i) i.focus(); }, 80);
  }
  /* Fruits et légumes sans code-barres : une grille de gros boutons avec photo, ceux de saison d'abord.
     jours = combien de temps ça se garde à peu près (date estimée, modifiable). */
  const FL = [
    ["carottes", "carotte", 14], ["poireaux", "poireau", 10], ["brocoli", "brocoli", 5], ["chou-fleur", "chou-fleur", 6], ["épinards", "épinards", 3],
    ["endives", "endive", 7], ["champignons", "champignons", 4], ["courge", "courge", 30], ["chou", "chou", 14], ["courgettes", "courgette", 6],
    ["tomates", "tomate", 5], ["haricots verts", "haricots verts", 4], ["poivrons", "poivron", 7], ["aubergine", "aubergine", 6], ["concombre", "concombre", 6],
    ["salade", "laitue", 4], ["radis", "radis", 5], ["betteraves", "betterave", 7], ["pommes de terre", "pomme de terre", 30], ["oignons", "oignon", 30],
    ["ail", "ail", 60], ["avocat", "avocat", 4], ["patate douce", "patate douce", 21], ["navets", "navet", 10],
    ["céleri", "céleri", 10], ["fenouil", "fenouil", 7], ["asperges", "asperge", 3],
    ["pommes", "pomme", 21], ["poires", "poire", 7], ["clémentines", "clémentine", 10], ["oranges", "orange", 14], ["kiwis", "kiwi", 10], ["citrons", "citron", 21],
    ["bananes", "banane", 5], ["fraises", "fraise", 2], ["abricots", "abricot", 4], ["pêches", "pêche", 4], ["raisin", "raisin", 5], ["melon", "melon", 5],
    ["cerises", "cerise", 3], ["framboises", "framboise", 2], ["prunes", "prune", 4], ["figues", "figue", 3],
  ].map(([nom, saison, jours]) => ({ nom, saison, jours, id: norm(nom).replace(/[^a-z]+/g, "-"), photo: `img/fl/${norm(nom).replace(/[^a-z]+/g, "-")}.jpg` }));
  const flDe = (nom) => { const m = mots(nom || ""); if (!m.length) return null; return FL.find((f) => { const k = mots(f.nom); return k.length && k.every((w) => m.includes(w)) && composeDe(f.nom) === composeDe(nom); }) || null; };
  const estFL = (nom) => !!flDe(nom) && !/surgel|en boite|conserve|compote|jus|confiture|sirop|chips|rape/.test(norm(nom));
  const photoFL = (nom) => { if (!nom || !estFL(nom)) return ""; const f = flDe(nom); return f ? f.photo : ""; };
  const flTrie = () => { const m = moisActuel(); return FL.map((f) => ({ ...f, saisonOk: estDeSaison(f.saison, m) })).sort((a, b) => b.saisonOk - a.saisonOk); };
  function ajouterFL(f) {
    const s = stock(), ex = s.find((x) => flDe(x.nom) === f || cleProduit(x.nom) === cleProduit(f.nom));
    const date = plusJours(aujourdhui(), f.jours), lieu = lieuDe(f.nom);
    if (ex) { ex.n += 1; if (!ex.date || (ex.estimee && ex.date > date)) { ex.date = date; ex.estimee = true; } }
    else s.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nom: f.nom, n: 1, date, estimee: true, lieu, typeDate: "ddm", photo: f.photo, ajoute: aujourdhui() });
    sauverStock(s);
    return ex ? ex.n : 1;
  }
  function grilleFruitsLegumes() {
    const l = flTrie(), dans = () => { const st = stock(); return (f) => st.filter((x) => x.n > 0 && flDe(x.nom) === f).reduce((t, x) => t + x.n, 0); };
    const fond = document.createElement("div"); fond.className = "feuille-fond plein";
    const tuile = (f, n) => `<button class="tuile-fl ${n ? "oui" : ""}" data-fl="${f.id}" aria-label="${esc(maj(f.nom))}${n ? `, ${n} dans le stock` : ""}"><img src="${f.photo}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${esc(maj(f.nom))}</span>${n ? `<b>${n}</b>` : ""}</button>`;
    const dessiner = () => {
      const n = dans(), saison = l.filter((f) => f.saisonOk), autres = l.filter((f) => !f.saisonOk);
      fond.innerHTML = `<div class="feuille feuille-fl" role="dialog" aria-label="Fruits et légumes">
        <h2>Fruits et légumes</h2><p class="aide">Un appui = un de plus dans ton stock. La date est estimée, tu peux la changer.</p>
        <h3>De saison en ${MOIS[moisActuel() - 1]}</h3><div class="grille-fl">${saison.map((f) => tuile(f, n(f))).join("")}</div>
        <h3>Les autres</h3><div class="grille-fl">${autres.map((f) => tuile(f, n(f))).join("")}</div>
        <div class="fl-bas"><button class="gros-bouton" id="fl-fini">Terminé</button></div></div>`;
      fond.querySelectorAll("[data-fl]").forEach((b) => (b.onclick = () => {
        const f = FL.find((x) => x.id === b.dataset.fl), k = ajouterFL(f);
        if (navigator.vibrate) navigator.vibrate(20);
        b.classList.add("oui"); let badge = b.querySelector("b"); if (!badge) { badge = document.createElement("b"); b.appendChild(badge); } badge.textContent = k;
        toast(`${maj(f.nom)} : ${k} dans ton stock`, 1400);
      }));
      fond.querySelector("#fl-fini").onclick = fermer;
    };
    const fermer = () => { fond.remove(); if (location.hash.startsWith("#/stock")) garderPosition(stockPage); };
    dessiner();
    fond.onclick = (ev) => { if (ev.target === fond) fermer(); };
    document.body.appendChild(fond);
  }
  // Sans code-barres et pas un fruit ni un légume : écrire le nom, ou un appui sur un produit courant.
  function feuilleSansCode() {
    const items = FRIGO.filter((g) => !/legume|fruit/i.test(norm(g.g)));
    const f = feuille("Sans code-barres", `
      <button class="gros-bouton" id="sc-ecrire">Écrire le nom</button>
      <button class="gros-bouton secondaire" id="sc-fl" style="margin-top:10px">Fruits et légumes</button>
      <p class="aide" style="margin:16px 0 4px">Ou un appui sur un produit courant :</p>
      ${items.map((g) => `<h3>${g.g}</h3><div class="puces">${g.items.map((it) => `<button class="puce" data-rapide="${esc(it[0])}">${esc(maj(it[0]))}</button>`).join("")}</div>`).join("")}`);
    f.querySelector("[data-fermer]").textContent = "Terminé";
    f.querySelector("#sc-ecrire").onclick = () => { f.remove(); feuilleProduit({}, false, false); };
    f.querySelector("#sc-fl").onclick = () => { f.remove(); grilleFruitsLegumes(); };
    f.querySelectorAll("[data-rapide]").forEach((b) => (b.onclick = () => {
      const it = FRIGO_ITEMS.find(([n]) => n === b.dataset.rapide), nom = nomStock(it), s = stock(), ex = s.find((x) => cleProduit(x.nom) === cleProduit(nom) && !x.date);
      if (ex) ex.n += 1; else { const lieu = lieuDe(nom); s.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nom, n: 1, date: "", lieu, typeDate: typeDateDe(nom, lieu), ajoute: aujourdhui() }); }
      sauverStock(s); b.classList.add("oui"); b.textContent = "✓ " + maj(it[0]);
      if (navigator.vibrate) navigator.vibrate(20); toast(`${maj(it[0])} : dans ton stock`, 1400);
    }));
    f.addEventListener("click", (ev) => { if (ev.target.closest("[data-fermer]") && location.hash.startsWith("#/stock")) garderPosition(stockPage); });
  }
  const nomStock = ([n, , nom]) => nom || n;
  // Produits du stock qui correspondent à un bouton d'ajout (« beurre de cacahuète » n'est pas du beurre).
  const dansStock = (it, st) => st.filter((x) => x.n > 0 && it[1].test(norm(x.nom)) && composeDe(x.nom) === composeDe(nomStock(it)));
  /* ---------- Le coin maison : papier toilette, sopalin, lessive… Pas à manger, jamais dans les recettes ni les alertes.
     Rangé à part (clé cuisineMaison : nom → { nom, n }), et dans les courses au rayon « Maison ». ---------- */
  const MAISON = ["papier toilette", "sopalin", "mouchoirs", "liquide vaisselle", "pastilles lave-vaisselle", "lessive", "éponges", "sacs poubelle", "produit ménager", "papier alu", "film alimentaire", "gel douche", "shampoing", "dentifrice", "déodorant", "coton", "piles"];
  const RE_MAISON = /papier toilette|\bpq\b|sopalin|essuie[- ]tout|mouchoir|liquide vaisselle|lave[- ]vaisselle|pastilles?|lessive|adoucissant|eponge|sacs? (poubelle|congelation)|menager|javel|nettoyant|desinfectant|papier (alu|cuisson)|aluminium|film (alimentaire|etirable)|gel douche|savon|shampo|dentifrice|brosse a dents|deodorant|\bcoton|rasoir|hygienique|lingettes?|\bcouches\b|\bpiles?\b|ampoule|allumettes|bougies?|litiere|wc\b/;
  const estMaison = (nom) => RE_MAISON.test(norm(nom || ""));
  const idMaison = (nom) => norm(nom).replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
  const PHOTOS_MAISON = ["coton", "dentifrice", "deodorant", "eponges", "gel-douche", "lessive", "liquide-vaisselle", "mouchoirs", "papier-toilette", "pastilles-lave-vaisselle", "piles", "produit-menager", "sacs-poubelle", "shampoing", "sopalin"];
  const photoMaison = (nom) => { const i = idMaison(nom); return PHOTOS_MAISON.includes(i) ? `img/maison/${i}.jpg` : ""; };
  const maison = () => lire("cuisineMaison", {});
  // + ou − dans le coin maison. À zéro, l'article part dans les courses (sauf si on décoche justement aux courses).
  function changerMaison(nom, d, depuisCourses) {
    const m = maison(), k = cleProduit(nom), x = m[k] || { nom: maj(nom.replace(/\s*\(.*?\)/g, "").trim()), n: 0 };
    x.n = Math.max(0, x.n + d); m[k] = x; ecrire("cuisineMaison", m);
    if (x.n === 0 && d < 0 && !depuisCourses && ajouterAuxCourses({ nom: x.nom, lieu: "" })) toast(`Plus de ${x.nom.toLowerCase()} : ajouté aux courses`, 2200);
    return x.n;
  }
  // Sur ma liste = ajouté aux courses de la semaine et pas encore coché.
  const surLaListe = (nom) => [planDe(lundiCourses()), planMois()].some((p) => p && (p.ajouts || []).concat(p.type === "mois" && !p.fini ? BASES_MOIS.filter((b) => b[2] === "maison" && !sansMois().includes(cleAchat(b[0])) && !(p.retires || {})["base|" + b[0]] && !((maison()[cleProduit(b[0])] || {}).n > 0) && !(p.coches || {})["base|" + b[0]]).map((b) => ({ nom: b[0], base: true })) : []).some((a) => cleProduit(a.nom) === cleProduit(nom) && (a.base || !(p.coches || {})["ajout|" + a.nom])));
  function retirerDesCourses(nom) {
    [lundiCourses(), MOIS_CLE].forEach((lk) => {
      const p = planListe(lk); if (!p) return;
      p.ajouts = (p.ajouts || []).filter((a) => cleProduit(a.nom) !== cleProduit(nom));
      if (lk === MOIS_CLE) BASES_MOIS.forEach((b) => { if (cleProduit(b[0]) === cleProduit(nom)) p.retires = Object.assign({}, p.retires, { ["base|" + b[0]]: true }); });
      sauverPlan(lk, p);
    });
  }
  const articlesMaison = () => { const m = maison(), l = MAISON.map((n) => m[cleProduit(n)] || { nom: maj(n), n: 0 }); Object.entries(m).forEach(([k, x]) => { if (!MAISON.some((n) => cleProduit(n) === k)) l.push(x); }); return l; };
  function carteMaison() {
    const l = articlesMaison(), p = planDe(lundiCourses()), aRacheter = l.filter((x) => surLaListe(x.nom, p)).length, chez = l.filter((x) => x.n > 0).length;
    return `<button class="carte-maison" data-maison><span class="cm-photos" aria-hidden="true"><img src="img/maison/papier-toilette.jpg" alt=""><img src="img/maison/sopalin.jpg" alt=""></span>
      <span class="cm-txt"><strong>Le coin maison</strong><small>${chez ? `${chez} produit${chez > 1 ? "s" : ""} rangé${chez > 1 ? "s" : ""}` : "Papier toilette, sopalin, lessive…"}${aRacheter ? ` · ${aRacheter} sur ma liste` : ""}</small></span><span class="cm-fl" aria-hidden="true">›</span></button>`;
  }
  function feuilleMaison(apres) {
    const f = feuille("Le coin maison", `<div class="feuille-maison"></div>`);
    f.classList.add("plein");
    const zone = f.querySelector(".feuille-maison");
    const dessiner = () => {
      const p = planDe(lundiCourses());
      zone.innerHTML = `<p class="aide">Pas à manger. Touche + et − pour ce que tu as. À zéro, je l'ajoute à ta liste de courses.</p>
        <div class="grille-maison">${articlesMaison().map((x) => { const ph = photoMaison(x.nom), liste = surLaListe(x.nom, p); return `<div class="tuile-maison ${x.n ? "" : "vide"}">
          <span class="tm-photo">${ph ? `<img src="${ph}" alt="" loading="lazy">` : `<i aria-hidden="true">${esc(x.nom.slice(0, 1).toUpperCase())}</i>`}</span>
          <strong>${esc(x.nom)}</strong>
          <div class="pr-qte"><button data-m-moins="${esc(x.nom)}" aria-label="Un ${esc(x.nom.toLowerCase())} de moins">−</button><span>${x.n}</span><button data-m-plus="${esc(x.nom)}" aria-label="Un ${esc(x.nom.toLowerCase())} de plus">+</button></div>
          <button class="tm-liste ${liste ? "oui" : ""}" data-m-liste="${esc(x.nom)}" aria-pressed="${liste}">${liste ? "✓ Sur ma liste" : "+ À racheter"}</button></div>`; }).join("")}</div>
        <form class="ajout-manuel" id="m-ajout" style="margin-top:14px"><input id="m-nom" placeholder="Autre chose (ex. : litière)" autocomplete="off" aria-label="Autre produit de la maison"><button class="gros-bouton" aria-label="Ajouter">+</button></form>`;
      zone.querySelectorAll("[data-m-plus]").forEach((b) => (b.onclick = () => { changerMaison(b.dataset.mPlus, 1); if (navigator.vibrate) navigator.vibrate(15); dessiner(); }));
      zone.querySelectorAll("[data-m-moins]").forEach((b) => (b.onclick = () => { changerMaison(b.dataset.mMoins, -1); dessiner(); }));
      zone.querySelectorAll("[data-m-liste]").forEach((b) => (b.onclick = () => {
        const n = b.dataset.mListe;
        if (surLaListe(n)) { retirerDesCourses(n); toast(`${n} : retiré des courses`, 1400); } else { ajouterAuxCourses({ nom: n, lieu: "" }); toast(`${n} : sur ta liste de courses`, 1400); }
        dessiner();
      }));
      zone.querySelector("#m-ajout").onsubmit = (e) => { e.preventDefault(); const v = zone.querySelector("#m-nom").value.trim(); if (!v) return; const m = maison(); if (!m[cleProduit(v)]) { m[cleProduit(v)] = { nom: maj(v), n: 1 }; ecrire("cuisineMaison", m); } dessiner(); };
    };
    dessiner();
    f.querySelector("[data-fermer]").textContent = "Terminé";
    f.addEventListener("click", (ev) => { if (ev.target.closest("[data-fermer]") && apres) apres(); });
  }
  // Dans les courses : un appui ajoute papier toilette & co au rayon « Maison ».
  function blocMaisonCourses(pl) {
    const l = articlesMaison(), dans = l.filter((x) => surLaListe(x.nom, pl)).length;
    return `<details class="placard maison-courses"${lireS("maisonOuvert", false) ? " open" : ""}><summary>Pour la maison : papier toilette, sopalin…${dans ? ` (${dans})` : ""}</summary>
      <p class="aide">Un appui l'ajoute à ta liste, un deuxième l'enlève.</p>
      <div class="puces">${l.map((x) => { const d = surLaListe(x.nom, pl); return `<button class="puce ${d ? "oui" : ""}" data-m-courses="${esc(x.nom)}" aria-pressed="${d}">${d ? "✓ " : ""}${esc(x.nom)}${x.n ? ` <small>(${x.n} chez toi)</small>` : ""}</button>`; }).join("")}</div></details>`;
  }
  function brancherMaisonCourses(redessiner) {
    const d = app.querySelector(".maison-courses"); if (!d) return;
    d.addEventListener("toggle", () => ecrireS("maisonOuvert", d.open));
    d.querySelectorAll("[data-m-courses]").forEach((b) => (b.onclick = () => { const n = b.dataset.mCourses; if (surLaListe(n)) retirerDesCourses(n); else ajouterAuxCourses({ nom: n, lieu: "" }); ecrireS("maisonOuvert", true); redessiner(); }));
  }
  // L'écran Stock : le gros bouton Scanner, la recherche, les filtres, et tous les produits tout de suite.
  const triStock = (a, b) => (a.date || "9999") < (b.date || "9999") ? -1 : (a.date || "9999") > (b.date || "9999") ? 1 : a.nom.localeCompare(b.nom);
  function ligneProduit(x) {
    const et = etiquetteDate(x), img = x.photo || photoFL(x.nom) || photoVraie(x);
    return `<div class="produit2 et-${et.cls}">
      <button class="p2-ouvrir" data-modifier="${x.id}">
        <span class="p2-photo l-${x.lieu}">${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : clePhotoMarque(x.nom) ? `<img data-pm="${esc(clePhotoMarque(x.nom))}" alt="" hidden>` : ""}<b class="p2-objet${imageProduit(x.nom, x.lieu).endsWith(".jpg") ? " photo" : ""}" style="background-image:url(${imageProduit(x.nom, x.lieu)})"></b></span>
        <span class="p2-txt"><strong>${esc(maj(x.nom))}</strong>${x.aCompleter ? `<em class="p2-acompleter">À compléter</em>` : ""}
          <span class="p2-date ${et.cls}">${esc(et.txt)}</span><small>${LIEU_NOM[x.lieu]}${x.date ? " · " + (x.estimee ? "estimée" : x.typeDate === "dlc" ? "DLC" : "DDM") : ""}</small></span></button>
      <div class="pr-qte"><button data-moins="${x.id}" aria-label="Un ${esc(x.nom)} de moins">−</button><span aria-label="Quantité">${x.n}</span><button data-plus="${x.id}" aria-label="Un ${esc(x.nom)} de plus">+</button></div>
    </div>`;
  }
  function listeStockHTML(st, filtre, q) {
    const qn = norm(q || "").trim();
    const l = st.filter((x) => (filtre === "tout" || x.lieu === filtre) && (!qn || norm(x.nom).includes(qn))).sort(triStock);
    if (!st.length) return `<div class="vide-stock"><strong>Ton stock est vide</strong><p>Scanne ce que tu as, ou touche « Fruits et légumes ». Je te dirai quoi manger avec.</p></div>`;
    if (!l.length) return `<p class="vide">${qn ? `Rien qui s'appelle « ${esc(q)} »` : `Rien au ${LIEU_NOM[filtre].toLowerCase()}`}.</p>`;
    return l.map(ligneProduit).join("");
  }
  function stockPage() {
    completerInconnus();
    const st = stock().filter((x) => x.n > 0), filtre = lireS("stockFiltre", "tout"), q = lireS("stockRecherche", "");
    const nb = (k) => st.filter((x) => k === "tout" || x.lieu === k).length, vite = st.filter(urgent).length;
    app.innerHTML = `
      ${entete("Mon stock", st.length ? `${st.length} produit${st.length > 1 ? "s" : ""}${vite ? ` · ${vite} à manger vite` : ""}` : "Scanne ce que tu as chez toi")}
      <section class="bloc stock-haut">
        <button class="gros-bouton gros-scan" data-scan>${ICO.photo} Scanner un produit</button>
        <div class="sd-deux"><button class="gros-bouton secondaire" data-fl>Fruits et légumes</button><button class="gros-bouton secondaire" data-main>Sans code-barres</button></div>
        ${carteMaison()}
        ${st.length ? `<label class="stock-recherche">${ICONE_LOUPE}<input type="search" id="stock-q" value="${esc(q)}" placeholder="Chercher dans mon stock" aria-label="Chercher dans mon stock" autocomplete="off"></label>
        <div class="segment quatre stock-filtres" role="group" aria-label="Endroit">${[["tout", "Tout"]].concat(LIEUX).map(([k, t]) => `<button data-filtre-stock="${k}" class="${filtre === k ? "oui" : ""}" aria-pressed="${filtre === k}">${t}<small>${nb(k)}</small></button>`).join("")}</div>` : ""}
      </section>
      <section class="bloc stock-liste" id="stock-liste" aria-live="polite">${listeStockHTML(st, filtre, q)}</section>`;
    app.querySelectorAll("[data-scan]").forEach((b) => (b.onclick = scannerProduit));
    app.querySelectorAll("[data-fl]").forEach((b) => (b.onclick = grilleFruitsLegumes));
    app.querySelectorAll("[data-main]").forEach((b) => (b.onclick = feuilleSansCode));
    app.querySelectorAll("[data-maison]").forEach((b) => (b.onclick = () => feuilleMaison(() => garderPosition(stockPage))));
    app.querySelectorAll("[data-filtre-stock]").forEach((b) => (b.onclick = () => { ecrireS("stockFiltre", b.dataset.filtreStock); garderPosition(stockPage); }));
    const champ = document.getElementById("stock-q");
    const brancherLignes = () => {
      app.querySelectorAll("[data-moins]").forEach((b) => (b.onclick = () => changer(b.dataset.moins, -1)));
      app.querySelectorAll("[data-plus]").forEach((b) => (b.onclick = () => changer(b.dataset.plus, 1)));
      app.querySelectorAll("[data-modifier]").forEach((b) => (b.onclick = () => feuilleProduit({ id: b.dataset.modifier })));
    };
    if (champ) champ.oninput = () => { ecrireS("stockRecherche", champ.value); document.getElementById("stock-liste").innerHTML = listeStockHTML(stock().filter((x) => x.n > 0), lireS("stockFiltre", "tout"), champ.value); brancherLignes(); };
    // − jusqu'à zéro : le produit est fini (et revient dans les courses s'il est « toujours »).
    const changer = (id, d) => {
      const l = stock(), x = l.find((y) => y.id === id); if (!x) return;
      if (x.n + d <= 0) { sortirDuStock(id, "fini"); garderPosition(stockPage); return; }
      x.n += d; sauverStock(l);
      const ligne = app.querySelector(`[data-moins="${CSS.escape(id)}"]`); if (ligne) ligne.nextElementSibling.textContent = x.n;
      if (navigator.vibrate) navigator.vibrate(15);
    };
    brancherLignes();
  }
  // Un article coché en magasin part tout de suite dans le stock ; décoché, il en ressort.
  function versStock(pl, l) {
    if (!l || l.rayon === "placard" || l.rayon === "bonus") return;
    pl.ranges = pl.ranges || {}; if (pl.ranges[l.cle]) return;
    if (l.rayon === "maison" || estMaison(l.nom)) { changerMaison(l.nom, 1); pl.ranges[l.cle] = "maison"; return; } // papier toilette & co : dans le coin maison
    const nom = l.nom.replace(/\s*\(.*?\)/g, "").trim(), s = stock(), ex = s.find((x) => cleProduit(x.nom) === cleProduit(nom) && !x.date);
    const lot = pl.type === "mois" && pl.coches[l.cle] ? Math.max(1, nbPaquets(l)) : 1;
    let id = ex && ex.id;
    if (ex) { ex.n += lot; if (lot > 1) ex.lot = true; }
    else {
      // Rangé tout seul au bon endroit. Fruits et légumes : date estimée. Le reste : la date s'ajoute après.
      id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const lieu = lieuDe(nom, null, l.rayon), fl = estFL(nom) ? flDe(nom) : null;
      s.push({ id, nom, n: lot, ...(lot > 1 ? { lot: true } : {}), date: fl ? plusJours(aujourdhui(), fl.jours) : "", estimee: !!fl, lieu, typeDate: fl ? "ddm" : typeDateDe(nom, lieu), photo: fl ? fl.photo : "", rayon: l.rayon, achete: aujourdhui() });
    }
    sauverStock(s); pl.ranges[l.cle] = id; if (lot > 1) pl.lots = Object.assign({}, pl.lots, { [l.cle]: lot });
  }
  function horsStock(pl, cle) {
    const id = pl.ranges && pl.ranges[cle]; if (!id) return;
    delete pl.ranges[cle]; if (id === true) return;
    if (id === "maison") { const nom = cle.startsWith("ajout|") ? cle.slice(6) : ((listeDuPlan(pl) || []).find((y) => y.cle === cle) || {}).nom; if (nom) changerMaison(nom, -1, true); return; }
    const s = stock(), x = s.find((y) => y.id === id); if (x) { x.n -= (pl.lots || {})[cle] || 1; sauverStock(s.filter((y) => y.n > 0)); }
    if (pl.lots) delete pl.lots[cle];
  }
  // Produits frais achetés ces derniers jours et encore sans date.
  const aDater = () => stock().filter((x) => x.n > 0 && !x.date && !x.sansDate && x.rayon === "frais" && x.achete && x.achete >= plusJours(aujourdhui(), -3));
  function daterLeFrais(redessiner) {
    const file = aDater().map((x) => x.id), total = file.length;
    const suivant = () => {
      const id = file.shift(), x = id && stock().find((y) => y.id === id);
      if (!x) { redessiner(); toast("Dates enregistrées ✓"); return; }
      prendreDate(`${maj(x.nom)} (${total - file.length} sur ${total})`, (d) => {
        if (d === null) { redessiner(); return; }
        const poser = (date) => { const s = stock(), y = s.find((k) => k.id === id); if (y) { if (date) y.date = date; else y.sansDate = true; sauverStock(s); } suivant(); };
        if (d) confirmerDate(x.nom, d, poser, () => { file.unshift(id); suivant(); }); else poser("");
      });
    };
    suivant();
  }

  /* ================= Explorer : tout le reste, en un clic ================= */
  // Onglet « Recettes » : la recherche en haut, puis de gros boutons.
  function recettesPage() {
    const fe = feteProchaine ? feteProchaine() : null;
    const photo = (c) => photoMini(photoDe(c.photo) || (R.find(c.test) || {}).photo);
    const gros = (href, img, emoji, titre, sous) => `<a class="gros-choix" href="${href}">${img ? `<img src="${img}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async">` : ""}<span class="gc-texte"><strong>${titre}</strong><small>${sous}</small></span></a>`;
    const nb = (id) => R.filter(COLL[id].test).length;
    app.innerHTML = `
      ${entete("Recettes", R.length + " recettes faciles", "#/plus")}
      <a class="recherche-barre" href="#/recherche">${ICONE_LOUPE}<span>Chercher une recette, un ingrédient…</span></a>
      <nav class="gros-choix-liste" aria-label="Rubriques">
        ${gros("#/c/flemme", photo(COLL.flemme), "😴", "J'ai la flemme", "10-15 min, placard et surgelés")}
        ${gros("#/c/fetes", photo(COLL.fetes), fe ? fe.emoji : "🎉", "Fêtes", fe ? `${fe.titre} : menus simples` : "Menus simples")}
        ${gros("#/c/cocktail", photo(COLL.cocktail), "🍹", "Cocktails", "Avec ou sans alcool")}
      </nav>
      <h2 class="titre-section" style="margin:26px 20px 10px">Par type de repas</h2>
      <nav class="grille-coll" aria-label="Types de repas">
        ${["petitdej", "entree", "plat", "dessert", "gouter", "burger"].map((id) => `<a class="tuile" href="#/c/${id}"><img src="${photo(COLL[id])}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async"><span>${COLL[id].titre}<small>${nb(id)} recettes</small></span></a>`).join("")}
      </nav>
      <nav class="liste-liens" aria-label="Aussi">
        <a href="#/saison"><span aria-hidden="true">🥕</span><span><strong>De saison</strong><small>Fruits et légumes de ${MOIS[moisActuel() - 1]}</small></span>${ICONE_CHEVRON}</a>
        <a href="#/favoris"><span aria-hidden="true">❤️</span><span><strong>Mes favoris</strong><small>${favoris().length} recette${favoris().length > 1 ? "s" : ""}</small></span>${ICONE_CHEVRON}</a>
        <a href="#/cuissons"><span aria-hidden="true">🌡️</span><span><strong>Cuissons sûres</strong><small>Viandes, volailles, œufs, poissons</small></span>${ICONE_CHEVRON}</a>
        <a href="#/legumes"><span aria-hidden="true">🥫</span><span><strong>Frais, surgelé ou conserve ?</strong><small>Les légumes comparés</small></span>${ICONE_CHEVRON}</a>
      </nav>
      <p class="credits">Photos libres de droits · <a href="#/credits">crédits</a></p>`;
  }
  // Repères de cuisson pour manger sans risque. Le signe visuel d'abord ; la température si tu as un thermomètre.
  const CUISSONS = [
    ["🐔", "Poulet, dinde, canard", "Toujours bien cuit : plus de rose à l'intérieur, le jus qui coule est clair.", "74 °C à cœur"],
    ["🍔", "Viande hachée, steak haché, boulettes, saucisses", "Bien cuit au centre, brun partout, sans rose. Indispensable pour les enfants, les femmes enceintes et les personnes âgées.", "70 °C à cœur"],
    ["🐖", "Porc (rôti, côtes, filet mignon)", "Cuit jusqu'au centre : la chair est blanche ou à peine rosée, le jus est clair.", "70 °C à cœur"],
    ["🥩", "Bœuf ou agneau en morceau (steak, rôti, gigot)", "Saignant possible pour un adulte en bonne santé : l'extérieur doit être bien saisi. Bien cuit pour les enfants et les femmes enceintes.", "55-60 °C saignant, 70 °C bien cuit"],
    ["🐟", "Poisson", "La chair devient opaque et se détache en lamelles avec une fourchette.", "63 °C à cœur"],
    ["🥚", "Œufs", "Pour les enfants, les femmes enceintes et les personnes âgées : blanc et jaune bien fermes. Pas de mousse ou de mayonnaise aux œufs crus pour eux.", "Jaune et blanc pris"],
    ["🍲", "Restes réchauffés", "Réchauffe une seule fois, jusqu'à ce que ça fume et que ce soit brûlant au centre. Au frigo dans les 2 heures après la cuisson.", "74 °C"],
    ["🧊", "Décongélation", "Au frigo (pas sur le plan de travail). Une viande ou un poisson décongelé cru ne se recongèle pas ; une fois cuit, oui.", ""],
  ];
  function cuissonsPage() {
    app.innerHTML = `
      ${entete("Cuissons sûres", "Pour manger sans risque.", "#/recettes")}
      <section class="bloc">${CUISSONS.map(([e, t, v, temp]) => `<div class="carte-cuisson"><span aria-hidden="true">${e}</span><div><h2>${t}</h2><p>${v}</p>${temp ? `<p class="temp">🌡️ ${temp}</p>` : ""}</div></div>`).join("")}
      <p class="aide">Le thermomètre se plante au plus épais, sans toucher l'os. Repères de sécurité alimentaire courants ; pour un bébé, suis l'avis de ton médecin.</p></section>`;
  }
  function saisonPage() {
    const mois = moisActuel(), legFiche = (nom) => LEGUMES.find((l) => l.produit === nom);
    const liste = melangeDuJour(filtreRegime(R.filter((r) => deSaison(r) && r.categorie !== "bebe" && !exclue(r) && !horsFete(r)), 8), "saison").slice(0, 16);
    app.innerHTML = `
      ${entete("De saison en " + MOIS[mois - 1], "Meilleurs, moins chers, pleins de goût.", "#/recettes")}
      <section class="bloc">
        <div class="puces">
          ${legumesDuMois(mois).map((l) => legFiche(l) ? `<a class="puce saison-puce" href="#/legumes/${legFiche(l).id}">${maj(l)}</a>` : `<span class="puce saison-puce">${maj(l)}</span>`).join("")}
          ${fruitsDuMois(mois).map((f) => `<span class="puce saison-puce fruit">${maj(f)}</span>`).join("")}
        </div>
      </section>
      <section class="resultats">${liste.map((r) => ligneRecette(r)).join("")}</section>`;
  }
  const STOCK_FLEMME = [
    ["œufs (boîte de 12)", "frais"], ["thon au naturel (boîte)", "epicerie"], ["pâtes", "epicerie"], ["riz cuit en sachet", "epicerie"], ["semoule", "epicerie"],
    ["tortillas (wraps)", "epicerie"], ["tomates concassées (boîte de 400 g)", "epicerie"], ["haricots rouges (boîte)", "epicerie"], ["lentilles cuites (boîte)", "epicerie"],
    ["maïs (boîte)", "epicerie"], ["nouilles chinoises", "epicerie"], ["sauce soja", "epicerie"], ["fromage râpé", "frais"], ["gnocchis (rayon frais)", "frais"],
    ["haricots verts surgelés", "surgeles"], ["petits pois surgelés", "surgeles"], ["épinards surgelés", "surgeles"], ["poêlée de légumes surgelée", "surgeles"], ["légumes pour wok surgelés", "surgeles"],
  ];
  function frigoType() {
    const m = moisActuel();
    const fr = fruitsDuMois(m).slice(0, 3).map((f) => [f.endsWith("s") ? f : f + "s", "legumes"]);
    const lg = legumesDuMois(m).filter((l) => !["champignons", "mâche"].includes(l)).slice(0, 3).map((l) => [l, "legumes"]);
    return [
      ...fr, ["bananes", "legumes"], ...lg, ["carottes (1 kg)", "legumes"], ["salade", "legumes"], ["oignons", "legumes"], ["pommes de terre", "legumes"], ["citron", "legumes"],
      ["œufs (boîte de 12)", "frais"], ["yaourts nature", "frais"], ["fromage blanc", "frais"], ["lait", "frais"], ["blancs de poulet", "frais"], ["jambon", "frais"], ["fromage râpé", "frais"], ["beurre", "frais"],
      ["haricots verts surgelés", "surgeles"], ["épinards surgelés", "surgeles"], ["filets de poisson blanc", "surgeles"], ["fruits rouges surgelés", "surgeles"],
      ["pain complet", "epicerie"], ["pâtes", "epicerie"], ["riz", "epicerie"], ["flocons d'avoine", "epicerie"], ["thon au naturel (boîte)", "epicerie"], ["tomates concassées (boîte de 400 g)", "epicerie"], ["lentilles cuites (boîte)", "epicerie"], ["huile d'olive", "epicerie"],
    ];
  }
  /* ================= Sauvegarde ================= */
  const CLES_SAUVEGARDE = ["cuisineMoisSans", "cuisineVueCourses", "reglages", "plans", "ecartes", "stock", "magasins", "codes", "profil", "avis", "favoris", "portionsRecette", "alcool", "questionsIgnorees", "theme", "codesAlias", "mangesRecents", "cuisineProduits", "cuisineToujours", "cuisineSorties", "cuisineJournal", "cuisineMission", "cuisineDefi", "cuisineMissionsFaites", "cuisineMarques", "cuisineMaison", "cuisinePhotosMarques"];
  async function sauvegarder() {
    const donnees = { appli: "cuisine", version: 1, date: new Date().toISOString(), donnees: {} };
    CLES_SAUVEGARDE.forEach((k) => { const v = localStorage.getItem(k); if (v != null) donnees.donnees[k] = v; });
    const nom = `cuisine-sauvegarde-${aujourdhui()}.json`;
    const blob = new Blob([JSON.stringify(donnees, null, 1)], { type: "application/json" });
    const fichier = new File([blob], nom, { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [fichier] })) { await navigator.share({ files: [fichier], title: "Sauvegarde Cuisine" }); toast("Sauvegarde prête ✓"); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    toast("Sauvegarde téléchargée ✓");
  }
  function restaurer(fichier) {
    const lecteur = new FileReader();
    lecteur.onload = () => {
      try {
        const d = JSON.parse(lecteur.result);
        if (d.appli !== "cuisine" || !d.donnees) throw new Error("pas une sauvegarde");
        const date = d.date ? new Date(d.date).toLocaleDateString("fr-FR") : "?";
        if (!confirm(`Remplacer tes données actuelles par la sauvegarde du ${date} ?`)) return;
        CLES_SAUVEGARDE.forEach((k) => { if (k in d.donnees) localStorage.setItem(k, d.donnees[k]); else localStorage.removeItem(k); });
        appliquerTheme(); toast("Données récupérées ✓"); garderPosition(reglagesPage);
      } catch (e) { alert("Ce fichier n'est pas une sauvegarde de l'appli Cuisine."); }
    };
    lecteur.readAsText(fichier);
  }

  function coursesAjouter(type) {
    const conf = {
      flemme: { titre: "Stock flemme", sous: "De quoi faire un repas équilibré en 10 minutes, même quand le frigo est vide.", items: STOCK_FLEMME },
      frigo: { titre: "Remplir mon frigo", sous: "Une liste type pour la semaine, avec les fruits et légumes de " + MOIS[moisActuel() - 1] + ".", items: frigoType() },
      saison: { titre: "De saison en " + MOIS[moisActuel() - 1], sous: "Meilleurs, moins chers, et pleins de goût en ce moment.", items: legumesDuMois(moisActuel()).map((l) => [l, "legumes"]).concat(fruitsDuMois(moisActuel()).map((f) => [f.endsWith("s") ? f : f + "s", "legumes"])) },
    }[type];
    if (!reglages()) { location.replace("#/reglages"); return; }
    const lk = type === "flemme" ? MOIS_CLE : lundiCourses();
    const lireAj = () => planListe(lk).ajouts || [];
    const ecrireAj = (l) => { const p = plans()[lk]; p.ajouts = l; sauverPlan(lk, p); };
    const aj = lireAj();
    const dedans = (n) => aj.some((a) => a.nom === n);
    app.innerHTML = `
      ${entete(conf.titre, conf.sous, "#/courses")}
      <section class="bloc">
        <button class="gros-bouton" id="tout">${conf.items.every(([n]) => dedans(n)) ? "✓ Tout est dans ta liste" : "Tout ajouter à ma liste"}</button>
        ${RAYONS.map((ry) => {
          const l = conf.items.filter(([, r]) => r === ry.id);
          return l.length ? `<h2 class="rayon">${ry.titre}</h2><ul class="choix-recettes">${l.map(([n]) => `<li><button class="choix ${dedans(n) ? "oui" : ""}" data-n="${esc(n)}" data-r="${ry.id}" aria-pressed="${dedans(n)}"><span>${esc(maj(n))}${type !== "flemme" && estDeSaison(n.replace(/s$/, "")) ? ' <span class="badge-saison">de saison</span>' : ""}</span><span class="rond" aria-hidden="true"></span></button></li>`).join("")}</ul>` : "";
        }).join("")}
        <a class="gros-bouton secondaire" href="#/courses" style="margin-top:20px">Voir ma liste</a>
      </section>`;
    app.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => {
      const l = lireAj(), n = b.dataset.n;
      ecrireAj(l.some((a) => a.nom === n) ? l.filter((a) => a.nom !== n) : l.concat({ nom: n, rayon: b.dataset.r }));
      garderPosition(() => coursesAjouter(type));
    }));
    document.getElementById("tout").onclick = () => {
      const l = lireAj();
      conf.items.forEach(([n, r]) => { if (!l.some((a) => a.nom === n)) l.push({ nom: n, rayon: r }); });
      ecrireAj(l); toast("Ajouté à ta liste ✓"); garderPosition(() => coursesAjouter(type));
    };
  }

  /* ================= Guide frais / surgelé / boîte ================= */
  function guideLegumes() {
    app.innerHTML = `
      ${entete("Frais, surgelé ou en boîte ?", "Comment cuire chaque légume, et lequel choisir.", "#/recettes")}
      <a class="carte-action" href="#/surgele-congele" style="margin-bottom:20px">
        <span class="carte-action-emoji" aria-hidden="true">❄️</span>
        <span><strong>Surgelé ou congelé ?</strong>Ce n'est pas pareil : on t'explique.</span>
        ${ICONE_CHEVRON}
      </a>
      <nav class="grille-coll" aria-label="Légumes">
        ${LEGUMES.map((l) => `<a class="tuile" href="#/legumes/${l.id}"><img src="${photoMini(l.photo)}" alt="" onerror="pasDePhoto(this)" loading="lazy" decoding="async">${l.produit && estDeSaison(l.produit) ? '<span class="pastille-saison">De saison</span>' : ""}<span>${esc(l.nom)}</span></a>`).join("")}
      </nav>`;
  }
  function ficheLegume(l) {
    const col = (t, emoji, x) => `<div class="fsb"><h3>${emoji} ${t}</h3>${x.temps === "—" ? `<p class="aide">${esc(x.prep)}</p>` : `<p>${esc(x.prep)}</p><p><b>${esc(x.cuisson)}</b></p><p class="temps-fsb">⏱ ${esc(x.temps)}</p>`}</div>`;
    const points = (n) => `<span class="points" role="img" aria-label="${n} sur 3">${[1, 2, 3].map((k) => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span>`;
    const crit = [["vitamines", "Vitamines"], ["texture", "Texture"], ["sel", "Sel"], ["prix", "Prix"]];
    const recettes = R.filter((r) => r.categorie !== "bebe" && r.ingredients.some((i) => legumeDe(i) === l)).slice(0, 10);
    app.innerHTML = `
      <div class="fiche-photo"><img src="${l.photo}" alt="" onerror="pasDePhoto(this)"><a class="bouton-rond" href="#/legumes" aria-label="Retour">${ICONE_RETOUR}</a></div>
      <article class="fiche">
        <h1>${esc(l.nom)}</h1>
        ${l.produit ? `<p class="infos">${estDeSaison(l.produit) ? '<span class="badge-saison">de saison</span> en ce moment' : "Pas de saison en ce moment : pense au surgelé"}</p>` : ""}
        <h2>Comment le cuire</h2>
        <div class="trois-fsb">${col("Frais", "🥬", l.frais)}${col("Surgelé", "❄️", l.surgele)}${col("En boîte", "🥫", l.boite)}</div>
        <h2>Lequel est le mieux ?</h2>
        <table class="comparaison">
          <thead><tr><th><span class="cache-ecran">Critère</span></th><th>Frais</th><th>Surgelé</th><th>Boîte</th></tr></thead>
          <tbody>${crit.map(([k, t]) => `<tr><th>${t}</th>${l.comparaison[k].map(([n, txt]) => `<td>${points(n)}<small>${esc(txt)}</small></td>`).join("")}</tr>`).join("")}</tbody>
        </table>
        <div class="verdict"><strong>👉 Lequel choisir ?</strong>${esc(l.choix)}</div>
        ${recettes.length ? `<h2>Des recettes avec</h2><div class="resultats sans-marge">${recettes.map((r) => ligneRecette(r)).join("")}</div>` : ""}
      </article>`;
    scrollTo(0, 0);
  }
  function surgeleCongele() {
    app.innerHTML = `
      ${entete("Surgelé ou congelé ?", "Deux mots qu'on confond souvent.", "#/legumes")}
      <section class="bloc">${SURGELE_CONGELE.map((s) => `<div class="carte-info"><h2>${esc(s.titre)}</h2><p>${esc(s.texte)}</p></div>`).join("")}</section>`;
  }
  /* ================= Photos hors ligne ================= */
  const toutesPhotos = () => { const l = [...new Set(R.map((r) => r.photo).concat(LEGUMES.map((l) => l.photo)))]; return l.concat(toutesVoix(), window.LecteurDate ? LecteurDate.FICHIERS : [], l.map(photoMini), l.map(photoPetite)); };
  async function photosGardees() {
    if (!("caches" in window)) return 0;
    const c = await caches.open("cuisine-photos-2");
    const cles = (await c.keys()).map((k) => new URL(k.url).pathname);
    return toutesPhotos().filter((p) => cles.some((k) => k.endsWith("/" + p))).length;
  }
  async function majPhotos() { const el = document.getElementById("etat-photos"); if (el) el.textContent = `Photos gardées : ${await photosGardees()} sur ${toutesPhotos().length}`; }
  async function toutTelecharger() {
    const b = document.getElementById("tout-telecharger");
    if (!("caches" in window)) return;
    b.disabled = true; b.textContent = "Téléchargement…";
    const c = await caches.open("cuisine-photos-2");
    for (const p of toutesPhotos()) {
      try { if (!(await c.match(p))) { const rep = await fetch(p); if (rep.ok) await c.put(p, rep); } } catch (e) {}
      majPhotos();
    }
    b.disabled = false; b.textContent = "Tout télécharger"; majPhotos();
  }

  /* ================= Crédits ================= */
  function credits() {
    const tous = R.map((r) => [r.titre, CREDITS[r.id]]).concat(LEGUMES.map((l) => [l.nom, CREDITS["leg-" + l.id]]));
    app.innerHTML = `
      ${entete("Crédits photos", "Photos libres de droits (Wikimedia Commons, Flickr), réduites pour l'appli.", "#/reglages")}
      <section class="bloc">
        <ul class="liste-credits">
          ${tous.filter(([, c]) => c).map(([t, c]) => `<li><strong>${esc(t)}</strong><br>${esc(c.auteur)} · <a href="${c.page}" target="_blank" rel="noopener">${esc(c.licence)}</a></li>`).join("")}
        </ul>
      </section>`;
  }

  /* ================= Navigation ================= */
  function router() {
    const brut = location.hash.replace(/^#\/?/, "");
    const [chemin, requete] = brut.split("?");
    const h = chemin.split("/");
    // Raccourcis vers les deux vues de Mon stock (les anciens liens « frigo » et « avec » marchent toujours).
    if (h[0] === "avec" || h[0] === "frigo") {
      location.replace(h[0] === "frigo" ? "#/stock" : `#/manger/${h[1] === "petitdej" ? "petitdej" : h[1] === "dessert" ? "gouter" : "repas"}`); return;
    }
    document.body.classList.remove("mode-etape", "mode-magasin", "mode-salle"); couleurHaut(""); if (salle) salle.pause();
    document.querySelectorAll(".feuille-fond").forEach((f) => f.remove());
    etapeAffichee = null; taireVoix();
    if (!(h[0] === "courses" && h[1] === "magasin")) sessionStorage.removeItem("rayonMagasin");
    let onglet = "accueil";
    // Retour en arrière : on retrouve la page là où on l'avait laissée.
    const pile = lireS("pile", []), pos = lireS("positions", {});
    if (pile.length && pile[pile.length - 1] !== brut) pos[pile[pile.length - 1]] = posAvant;
    const retourArriere = pile.length > 1 && pile[pile.length - 2] === brut;
    if (retourArriere) pile.pop(); else if (pile[pile.length - 1] !== brut) pile.push(brut);
    ecrireS("pile", pile.slice(-30)); ecrireS("positions", pos);
    const page = (f, o) => { libererEcran(); if (o) onglet = o; f(); scrollTo(0, retourArriere ? pos[brut] || 0 : 0); sessionStorage.setItem("retour", "#/" + brut); };

    if (h[0] === "r" && parId(h[1])) {
      const r = parId(h[1]);
      if (h[2] === "fin") bravo(r);
      else if (h[2]) etape(r, Math.min(Math.max(1, Number(h[2]) || 1), r.etapes.length));
      else { libererEcran(); fiche(r, Number(new URLSearchParams(requete || "").get("n")) || 0); }
      onglet = null;
    } else if (h[0] === "c" && COLL[h[1]]) page(() => categorie(COLL[h[1]]), "plus");
    else if (h[0] === "recherche") page(recherche, "plus");
    else if (h[0] === "stock") page(stockPage, "stock");
    else if (h[0] === "scan" || h[0] === "scanner") { history.replaceState(null, "", "#/stock"); page(stockPage, "stock"); setTimeout(scannerProduit, 200); }
    else if (h[0] === "favoris") page(pageFavoris, "plus");
    else if (h[0] === "courses" && h[1] === "magasin") page(magasin, "courses");
    else if (h[0] === "courses" && h[1]) page(() => coursesAjouter(h[1]), "courses");
    else if (h[0] === "courses") page(courses, "courses");
    else if (h[0] === "semaine") page(semainePage, "plus");
    else if (h[0] === "manger" && RUBRIQUES.find((x) => x.id === h[1])) page(() => manger(h[1]), "accueil");
    else if (h[0] === "plus" && reglages()) page(plusPage, "plus");
    else if (h[0] === "reglages" || h[0] === "gouts" || h[0] === "plus") page(reglagesPage, "plus");
    else if (h[0] === "legumes" && h[1] && LEGUMES.find((l) => l.id === h[1])) page(() => ficheLegume(LEGUMES.find((l) => l.id === h[1])), "plus");
    else if (h[0] === "legumes") page(guideLegumes, "plus");
    else if (h[0] === "surgele-congele") page(surgeleCongele, "plus");
    else if (h[0] === "saison") page(saisonPage, "plus");
    else if (h[0] === "cuissons") page(cuissonsPage, "plus");
    else if (h[0] === "recettes" || h[0] === "explorer") page(recettesPage, "plus");
    else if (h[0] === "credits") page(credits, "plus");
    else page(accueil);
    document.body.classList.toggle("sans-onglets", !reglages());
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("actif", a.dataset.tab === onglet));
  }
  // Bouton retour d'Android : s'il y a une fenêtre ouverte (feuille, scan), il la ferme d'abord.
  const FENETRES = ".feuille-fond, .scan-fond";
  // retourAttendu : une fenêtre vient de se fermer et le « retour » est en route ; si une autre s'ouvre
  // entre-temps (scan → date), ce retour-là ne doit pas la fermer.
  let fenetreDansHistorique = false, retourAttendu = false;
  new MutationObserver(() => {
    const ouverte = !!document.querySelector(FENETRES);
    if (ouverte && !fenetreDansHistorique && !retourAttendu) { history.pushState({ fenetre: 1 }, "", location.href); fenetreDansHistorique = true; }
    else if (!ouverte && fenetreDansHistorique) { fenetreDansHistorique = false; if (history.state && history.state.fenetre) { retourAttendu = true; history.back(); } }
  }).observe(document.body, { childList: true });
  addEventListener("popstate", () => {
    if (retourAttendu) {
      retourAttendu = false;
      if (document.querySelector(FENETRES)) { history.pushState({ fenetre: 1 }, "", location.href); fenetreDansHistorique = true; }
      return;
    }
    if (!fenetreDansHistorique) return;
    fenetreDansHistorique = false;
    document.querySelectorAll(FENETRES).forEach((f) => { const b = f.querySelector("#scan-annuler"); if (b) b.click(); else if (f.fermer) f.fermer(); else f.remove(); });
  });
  let posAvant = 0;
  addEventListener("scroll", () => { posAvant = scrollY; }, { passive: true });
  addEventListener("hashchange", () => { document.querySelectorAll(".toast").forEach((t) => t.remove()); router(); });
  router();
  verifierMinuteur();
  setTimeout(alerteOuverture, 350);
  // L'appli reste souvent ouverte en arrière-plan : quand tu y reviens, le repas du moment et l'alerte sont à jour.
  let vueA = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { vueA = Date.now(); return; }
    if (Date.now() - vueA > 20 * 60000 && /^#?\/?$/.test(location.hash) && !document.querySelector(FENETRES)) { router(); setTimeout(alerteOuverture, 350); }
  });
  // La voix et le lecteur de dates se téléchargent une seule fois (environ 17 Mo), sans rien demander, sauf en économie de données.
  async function garderVoix(c) {
    if (lire("cuisineVoix", 0) === toutesVoix().length || (navigator.connection && navigator.connection.saveData)) return;
    let manque = 0;
    for (const f of LecteurDate.FICHIERS.concat(toutesVoix())) { if (!(await c.match(f))) { const rep = await fetch(f); if (rep.ok) await c.put(f, rep); else manque++; } }
    if (!manque) ecrire("cuisineVoix", toutesVoix().length);
  }
  // Les vignettes (2,5 Mo en tout) sont gardées en arrière-plan : les listes s'affichent même hors ligne.
  setTimeout(async () => {
    if (!("caches" in window) || !navigator.onLine) return;
    try {
      const c = await caches.open("cuisine-photos-2");
      if (lire("cuisineVignettes", 0) === R.length) { await garderVoix(c); return; }
      for (const p of [...new Set(R.map((r) => photoPetite(r.photo)))]) { if (p && !(await c.match(p))) { const rep = await fetch(p); if (rep.ok) await c.put(p, rep); } }
      ecrire("cuisineVignettes", R.length);
      await garderVoix(c);
    } catch (e) {}
  }, 4000);

  // Mise à jour automatique : à chaque ouverture, on regarde s'il y a une nouvelle version.
  // Si elle arrive dans les premières secondes (tu viens d'ouvrir l'appli), on recharge tout de suite ;
  // sinon, au moment où tu quittes l'appli, pour ne pas te couper en pleine recette.
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    const dejaControle = !!navigator.serviceWorker.controller;
    const ouverture = Date.now();
    let recharge = false;
    const recharger = () => { if (recharge) return; recharge = true; ecrireS("majFaite", 1); location.reload(); };
    if (lireS("majFaite", 0)) { sessionStorage.removeItem("majFaite"); setTimeout(() => toast("Appli mise à jour ✓", 2500), 600); }
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!dejaControle) return;
      if (document.visibilityState === "hidden" || Date.now() - ouverture < 15000 || window.majDemandee) recharger();
      else document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") recharger(); });
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
      const verifier = () => reg.update().catch(() => {});
      verifier();
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") verifier(); });
      setInterval(verifier, 30 * 60000);
    }).catch(() => {});
    // Bouton « Mettre à jour maintenant » : cherche la nouvelle version ; si rien ne vient,
    // on vide les fichiers de l'appli (pas tes données ni les photos) et on recharge depuis Internet.
    window.forcerMiseAJour = async (bouton) => {
      if (!navigator.onLine) { toast("Il faut Internet pour mettre à jour", 3000); return; }
      window.majDemandee = true; if (bouton) { bouton.disabled = true; bouton.textContent = "⏳ Je cherche…"; }
      try { const reg = await navigator.serviceWorker.getRegistration(); if (reg) await reg.update(); } catch (e) {}
      await new Promise((r) => setTimeout(r, 4000));
      if (recharge) return;
      try {
        const cles = await caches.keys();
        await Promise.all(cles.filter((k) => k.startsWith("cuisine-") && !k.startsWith("cuisine-photos")).map((k) => caches.delete(k)));
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.filter((r) => new URL(r.scope).pathname === new URL("./", location.href).pathname).map((r) => r.unregister()));
      } catch (e) {}
      recharger();
    };
  }
})();

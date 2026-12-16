(function () {
  "use strict";

  const app = document.getElementById("app");
  const R = window.RECETTES;
  const CREDITS = window.CREDITS || {};
  const LEGUMES = window.LEGUMES || [];

  /* ================= Outils ================= */
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const themeActuel = () => localStorage.getItem("theme") || (mq.matches ? "dark" : "light");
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
  const lire = (cle, defaut) => { try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; } };
  const ecrire = (cle, v) => localStorage.setItem(cle, JSON.stringify(v));
  const lireS = (cle, defaut) => { try { const v = JSON.parse(sessionStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; } };
  const ecrireS = (cle, v) => sessionStorage.setItem(cle, JSON.stringify(v));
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

  /* ================= Recettes : catégories, filtres ================= */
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
    { id: "bebe", titre: "Bébé", photo: "puree-carotte", test: (r) => r.categorie === "bebe" },
  ];
  const COLL = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]));
  const FILTRES = [
    { id: "rapide", titre: "Rapide", test: (r) => r.duree <= 20 },
    { id: "vege", titre: "Végé", test: (r) => !!r.vege },
    { id: "pour4", titre: "Pour 4", test: (r) => (r.pour || 1) >= 4 },
    { id: "leger", titre: "Léger", test: (r) => !!r.leger },
  ];
  const FETES = [
    { id: "noel", titre: "Noël", emoji: "🎄", debut: "11-20", fin: "12-25" },
    { id: "nouvelan", titre: "Nouvel An", emoji: "🥂", debut: "12-26", fin: "01-02" },
    { id: "chandeleur", titre: "Chandeleur", emoji: "🥞", debut: "01-20", fin: "02-02" },
    { id: "paques", titre: "Pâques", emoji: "🐣", debut: "03-20", fin: "04-25" },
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
  const etiquettes = (r) => FILTRES.filter((f) => f.test(r)).map((f) => f.titre).concat(r.alcool ? ["Avec ou sans alcool"] : []);
  const texteRecette = (r) => norm(r.titre + " " + (r.titreSans || "") + " " + r.ingredients.map((i) => i.nom + " " + (i.achat || "")).join(" "));
  window.pasDePhoto = (img) => { const p = img.parentNode; if (p) p.classList.add("sans-photo"); img.remove(); };
  const photoDe = (id) => { const r = parId(id); return r ? r.photo : ""; };

  const filtresActifs = () => lireS("filtres", []);
  const appliquerFiltres = (liste) => { const fs = filtresActifs(); return liste.filter((r) => FILTRES.every((f) => !fs.includes(f.id) || f.test(r))); };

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
  const nAimePas = (r) => { const p = profil(); if (!p) return false; const t = texteRecette(r); return (p.nAimePas || []).some((d) => { const g = DEGOUTS.find((x) => x.id === d); return g && g.re.test(t); }); };
  const exclue = (r) => nAimePas(r) || avisDe(r.id).down >= 2;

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
    return u ? n + " " + u : n;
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
    if (r.flemme) t.push("Flemme");
    if (r.duree <= 20) t.push("Rapide");
    if (r.vege && r.categorie !== "cocktail") t.push("Végé");
    if (r.plaisir) t.push("Plaisir");
    if (r.alcool) t.push("Avec ou sans alcool");
    if (r.leger) t.push("Léger");
    return t.slice(0, 2);
  }
  function carteHTML(r) {
    const et = etiquettesCarte(r);
    return `
      <a class="carte" href="#/r/${r.id}">
        <div class="carte-photo">
          <img src="${r.photo}" alt="" onerror="pasDePhoto(this)" loading="lazy">
          ${pastilles(r)}
          <span class="duree">${meta(r)}</span>
        </div>
        <div class="carte-texte">
          <h2>${esc(r.titre)}</h2>
          ${et.length ? `<ul class="trio">${et.map((e) => `<li class="${e === "Végé" ? "leg" : e === "Flemme" ? "flemme" : e === "Plaisir" ? "plaisir" : ""}">${esc(e)}</li>`).join("")}</ul>` : ""}
        </div>
      </a>`;
  }
  function miniCarte(r, sous) {
    return `<a class="mini" href="#/r/${r.id}">
      <div class="mini-photo"><img src="${r.photo}" alt="" onerror="pasDePhoto(this)" loading="lazy">${deSaison(r) ? '<span class="pastille-saison">De saison</span>' : ""}</div>
      <strong>${esc(r.titre)}</strong>
      <span>${sous || fmtDuree(r.duree) + " · " + DIFFICULTE[r.difficulte || 1]}</span>
    </a>`;
  }
  function ligneRecette(r, sous) {
    return `<a class="ligne-recette" href="#/r/${r.id}">
      <img src="${r.photo}" alt="" onerror="pasDePhoto(this)" loading="lazy">
      <span><strong>${esc(r.titre)}</strong><small>${sous || meta(r)}</small></span>
      ${ICONE_CHEVRON}
    </a>`;
  }
  function barreFiltres() {
    const fs = filtresActifs();
    return `<div class="filtres" aria-label="Filtres">
      ${FILTRES.map((f) => `<button class="puce ${fs.includes(f.id) ? "oui" : ""}" data-filtre="${f.id}" aria-pressed="${fs.includes(f.id)}">${fs.includes(f.id) ? "✓ " : ""}${f.titre}</button>`).join("")}
    </div>`;
  }
  function brancherFiltres(redessiner) {
    app.querySelectorAll("[data-filtre]").forEach((b) => (b.onclick = () => {
      const fs = filtresActifs(), id = b.dataset.filtre;
      ecrireS("filtres", fs.includes(id) ? fs.filter((x) => x !== id) : fs.concat(id));
      const barre = document.querySelector(".filtres");
      const y = Math.min(scrollY, barre ? barre.offsetTop : 0);
      redessiner(); scrollTo(0, y);
    }));
  }
  const vide = (t) => `<p class="vide" style="margin:0 20px">${t || "Aucune recette avec ces filtres. Enlève-en un pour voir plus d'idées."}</p>`;
  const entete = (titre, sous, retour) => `
    <header class="entete">
      ${retour ? `<a class="bouton-rond" href="${retour}" aria-label="Retour">${ICONE_RETOUR}</a>` : ""}
      <div style="flex:1;${retour ? "margin-left:14px" : ""}"><h1 class="${retour ? "h1-cat" : ""}">${titre}</h1>${sous ? `<p>${sous}</p>` : ""}</div>
    </header>`;

  /* ================= Fêtes ================= */
  function feteEnCours() {
    const d = new Date(), j = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const dedans = (f) => f.debut && (f.debut <= f.fin ? j >= f.debut && j <= f.fin : j >= f.debut || j <= f.fin);
    return FETES.find((x) => dedans(x) && R.some((r) => r.fete === x.id)) || null;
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
      <img src="${l[0].photo}" alt="" onerror="pasDePhoto(this)" loading="lazy">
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
  function suggestions(m) {
    let pool;
    if (m.id === "gouter") pool = R.filter((r) => r.categorie === "gouter" || (r.categorie === "cocktail" && !r.alcool));
    else if (m.cat === "petitdej") pool = R.filter((r) => r.categorie === "petitdej");
    else pool = R.filter((r) => r.categorie === "plat" && !r.fete);
    pool = pool.filter((r) => !exclue(r) && !horsFete(r));
    const jour = new Date().getDay(), semaineDeTravail = jour >= 1 && jour <= 5;
    const liste = melangeDuJour(pool, m.id);
    if (m.cat === "plat" && semaineDeTravail) liste.sort((a, b) => (a.duree > 30 || !!a.plaisir) - (b.duree > 30 || !!b.plaisir));
    return liste.slice(0, 6);
  }

  function accueil() {
    const m = momentDuJour();
    const d = new Date();
    const prevu = m.slot ? repasPrevu(aujourdhui(), m.slot) : null;
    const sugg = suggestions(m).filter((r) => !prevu || r.id !== prevu.id);
    const mois = moisActuel();
    const deSaisonListe = melangeDuJour(R.filter((r) => deSaison(r) && r.categorie !== "bebe" && !exclue(r) && !horsFete(r)), "saison").slice(0, 8);
    const legs = legumesDuMois(mois), fruits = fruitsDuMois(mois);
    const legFiche = (nom) => LEGUMES.find((l) => l.produit === nom);
    const conseil = CONSEILS[conseilDuJour()];

    app.innerHTML = `
      <header class="entete accueil-entete">
        <div>
          <p class="date-du-jour">${maj(JOURS[d.getDay()])} ${d.getDate()} ${MOIS[d.getMonth()]}</p>
          <h1>${salutation()} !</h1>
          <p>${m.question}</p>
        </div>
      </header>
      <a class="recherche-barre" href="#/recherche">${ICONE_LOUPE}<span>Une recette, un ingrédient…</span></a>
      ${profil() ? "" : `<a class="carte-action bienvenue" href="#/gouts"><span class="carte-action-emoji" aria-hidden="true">👋</span><span><strong>Faisons connaissance</strong>5 petites questions sur tes goûts pour préparer ta semaine.</span>${ICONE_CHEVRON}</a>`}

      <section class="moment">
        <h2 class="titre-section">${m.titre}</h2>
        ${prevu ? `<p class="sous-section">Prévu dans ta semaine</p>${carteHTML(prevu)}` : ""}
        ${prevu ? `<h3 class="titre-section petit">Ou plutôt…</h3>` : ""}
        <div class="defile">${sugg.map((r) => miniCarte(r)).join("")}</div>
      </section>

      ${banniereFete()}

      <a class="carte-action" href="#/frigo">
        <span class="carte-action-emoji" aria-hidden="true">🧊</span>
        <span><strong>Avec ce que j'ai dans le frigo</strong>Coche tes ingrédients, je te dis quoi cuisiner.</span>
        ${ICONE_CHEVRON}
      </a>

      <section>
        <h2 class="titre-section">De saison en ${MOIS[mois - 1]}</h2>
        <div class="puces defile-puces">
          ${legs.map((l) => legFiche(l) ? `<a class="puce saison-puce" href="#/legumes/${legFiche(l).id}">${maj(l)}</a>` : `<span class="puce saison-puce">${maj(l)}</span>`).join("")}
          ${fruits.map((f) => `<span class="puce saison-puce fruit">${maj(f)}</span>`).join("")}
        </div>
        <div class="defile">${deSaisonListe.map((r) => miniCarte(r)).join("")}</div>
      </section>

      <section>
        <h2 class="titre-section">Toutes les recettes</h2>
        <nav class="grille-coll" aria-label="Catégories">
          ${COLLECTIONS.map((c) => {
            const n = R.filter(c.test).length;
            return `<a class="tuile" href="#/c/${c.id}"><img src="${photoDe(c.photo) || (R.find(c.test) || {}).photo}" alt="" onerror="pasDePhoto(this)" loading="lazy"><span>${c.titre}<small>${n} recettes</small></span></a>`;
          }).join("")}
        </nav>
      </section>

      <section class="bloc">
        <div class="conseil-mini">
          <strong>💡 ${esc(conseil.titre)}</strong>
          <p>${esc(conseil.texte)}</p>
        </div>
      </section>
      <p class="credits">Photos libres de droits · <a href="#/credits">crédits</a> · Sans pub</p>`;
  }

  /* ================= Pages de catégorie ================= */
  function categorie(c) {
    const toutes = R.filter(c.test);
    const liste = c.id === "bebe" ? toutes : appliquerFiltres(toutes);
    let corps, intro = "";
    if (c.id === "fetes") {
      const f0 = feteEnCours();
      const ordre = FETES.slice().sort((a, b) => (f0 && b.id === f0.id) - (f0 && a.id === f0.id));
      corps = ordre.map((f) => {
        const l = liste.filter((r) => r.fete === f.id);
        return l.length ? `<h2 class="sous-titre">${f.emoji} ${f.titre}${f0 && f.id === f0.id ? ' <span class="bientot-fete">C\'est bientôt !</span>' : ""}</h2><section class="liste">${l.map(carteHTML).join("")}</section>` : "";
      }).join("") || vide();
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
      if (c.id === "cocktail") intro = `<p class="intro-coll">Chaque cocktail a la même base, avec ou sans alcool. Les versions sans alcool sont faites pour les enfants aussi.</p>`;
      corps = liste.length ? `<section class="liste">${liste.map(carteHTML).join("")}</section>` : vide();
    }
    app.innerHTML = `
      ${entete(c.titre, "", "#/")}
      ${intro}
      ${c.id === "bebe" ? "" : barreFiltres()}
      ${corps}
      ${c.id === "cocktail" ? '<p class="credits">L\'abus d\'alcool est dangereux pour la santé, à consommer avec modération. Pas d\'alcool pour les enfants ni pendant la grossesse.</p>' : ""}`;
    brancherFiltres(() => categorie(c));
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
    const etat = lireS("recherche", { q: "", coll: "" });
    function resultats() {
      const mots = norm(etat.q).split(/\s+/).filter(Boolean);
      let l = R.filter((r) => (etat.coll ? COLL[etat.coll].test(r) : r.categorie !== "bebe"));
      l = appliquerFiltres(l);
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
        ${l.length ? l.map((r) => ligneRecette(r)).join("") : vide("Rien trouvé. Essaie un autre mot, ou enlève un filtre.")}`;
    }
    app.innerHTML = `
      ${entete("Rechercher", "", "#/")}
      <div class="champ-recherche">${ICONE_LOUPE}<input id="q" type="search" placeholder="Pâtes, poulet, chocolat…" value="${esc(etat.q)}" autocomplete="off" enterkeyhint="search"></div>
      <div class="filtres colls">
        ${COLLECTIONS.map((c) => `<button class="puce ${etat.coll === c.id ? "oui" : ""}" data-coll="${c.id}">${etat.coll === c.id ? "✓ " : ""}${c.titre}</button>`).join("")}
      </div>
      ${barreFiltres().replace('class="filtres"', 'class="filtres sans-colle"')}
      <section id="resultats" class="resultats"></section>`;
    const q = document.getElementById("q");
    q.oninput = () => { etat.q = q.value; ecrireS("recherche", etat); dessinerResultats(); };
    q.onkeydown = (e) => { if (e.key === "Enter") q.blur(); };
    app.querySelectorAll("[data-coll]").forEach((b) => (b.onclick = () => {
      etat.coll = etat.coll === b.dataset.coll ? "" : b.dataset.coll; ecrireS("recherche", etat); garderPosition(recherche);
    }));
    brancherFiltres(recherche);
    dessinerResultats();
    if (!etat.q && !etat.coll) setTimeout(() => q.focus(), 50);
  }

  /* ================= Favoris ================= */
  function pageFavoris() {
    const l = favoris().map(parId).filter(Boolean);
    app.innerHTML = `
      ${entete("Mes favoris", "Touche le cœur sur une recette pour la garder ici.", "#/plus")}
      <section class="resultats">${l.length ? l.map((r) => ligneRecette(r)).join("") : vide("Pas encore de favori.")}</section>`;
  }

  /* ================= Frigo ================= */
  const FRIGO = [
    { g: "Légumes et fruits", items: [
      ["carottes", /carotte/], ["courgette", /courgette/], ["tomates", /\btomates?\b(?! concass| en boite)/], ["poireaux", /poireau/], ["brocoli", /brocoli/],
      ["épinards", /epinard/], ["champignons", /champignon/], ["pommes de terre", /pommes? de terre/], ["oignon", /oignon|echalote/], ["courge", /courge|potiron|butternut/],
      ["poivron", /poivron/], ["salade", /salade|mache|roquette|laitue/], ["avocat", /avocat/], ["pommes", /\bpommes?\b(?! de terre)/], ["bananes", /banane/], ["citron", /citron/], ["oranges, clémentines", /orange|clementine/],
    ] },
    { g: "Viande, poisson, œufs", items: [
      ["œufs", /oeuf/], ["poulet", /poulet/], ["steak haché, bœuf", /steak|boeuf/], ["jambon", /jambon/], ["lardons", /lardon/], ["thon", /thon/], ["saumon", /saumon/], ["poisson blanc", /poisson blanc|cabillaud|colin/],
    ] },
    { g: "Crèmerie", items: [
      ["fromage râpé", /fromage rape|emmental|parmesan|cheddar|raclette/], ["mozzarella", /mozzarella/], ["chèvre", /chevre/], ["crème", /creme fraiche|creme liquide/],
      ["lait", /\blait\b(?! de coco)/], ["yaourt", /yaourt/], ["fromage blanc", /fromage blanc/], ["fromage frais", /fromage frais/], ["beurre", /beurre/],
    ] },
    { g: "Placard et surgelés", items: [
      ["pâtes", /\bpates\b|spaghetti/], ["riz", /\briz\b/], ["semoule", /semoule/], ["nouilles", /nouilles/], ["wraps, tortillas", /tortilla|wrap/], ["pain", /\bpain|baguette|bagel/],
      ["lentilles", /lentille/], ["haricots rouges", /haricots rouges/], ["maïs", /\bmais\b/], ["tomates en boîte", /tomates concassees|sauce tomate/], ["farine", /farine/],
      ["chocolat", /chocolat/], ["flocons d'avoine", /flocons d'avoine/], ["légumes surgelés", /surgele/], ["gnocchis", /gnocchi/],
    ] },
  ];
  const FRIGO_ITEMS = FRIGO.flatMap((g) => g.items);
  function frigo() {
    const choisis = lireS("frigo", []);
    const actifs = FRIGO_ITEMS.filter(([n]) => choisis.includes(n));
    let res = [];
    if (actifs.length) {
      res = R.filter((r) => r.categorie !== "bebe" && !exclue(r)).map((r) => {
        const besoin = ingredientsDe(r, false).filter((i) => i.rayon !== "placard");
        const ok = besoin.filter((i) => actifs.some(([, re]) => re.test(norm(i.nom + " " + (i.achat || "")))));
        return { r, ok: ok.length, manque: besoin.filter((i) => !ok.includes(i)) };
      }).filter((x) => x.ok > 0).sort((a, b) => (a.manque.length + (sucree(a.r) ? 1.5 : 0)) - (b.manque.length + (sucree(b.r) ? 1.5 : 0)) || b.ok - a.ok).slice(0, 20);
    }
    app.innerHTML = `
      ${entete("Dans mon frigo", "Coche ce que tu as, je te propose des recettes.", "#/")}
      ${FRIGO.map((g) => `<section class="bloc"><h3 class="rayon">${g.g}</h3><div class="puces">
        ${g.items.map(([n]) => `<button class="puce ${choisis.includes(n) ? "oui" : ""}" data-ing="${esc(n)}" aria-pressed="${choisis.includes(n)}">${choisis.includes(n) ? "✓ " : ""}${maj(n)}</button>`).join("")}
      </div></section>`).join("")}
      <section class="bloc" id="propositions">
        <h2>${actifs.length ? "Tu peux faire" : "Coche au moins un ingrédient"}</h2>
        ${actifs.length ? (res.length ? res.map((x) => ligneRecette(x.r, x.manque.length ? "Il te manque : " + x.manque.slice(0, 3).map((i) => i.achat || i.nom).join(", ") + (x.manque.length > 3 ? "…" : "") : "✓ Tu as tout !")).join("") : vide("Aucune recette avec ces ingrédients.")) : ""}
        ${choisis.length ? '<button class="gros-bouton secondaire" id="raz" style="margin-top:16px">Tout décocher</button>' : ""}
      </section>`;
    app.querySelectorAll("[data-ing]").forEach((b) => (b.onclick = () => {
      const n = b.dataset.ing, l = lireS("frigo", []);
      ecrireS("frigo", l.includes(n) ? l.filter((x) => x !== n) : l.concat(n)); garderPosition(frigo);
    }));
    const raz = document.getElementById("raz"); if (raz) raz.onclick = () => { ecrireS("frigo", []); frigo(); };
  }

  /* ================= Fiche recette ================= */
  function fiche(r) {
    const base = r.pour || 1;
    const prefPortions = lire("portionsRecette", {});
    let portions = prefPortions[r.id] || base;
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
          <ul class="ingredients">
            ${ings.map((i, k) => {
              const leg = legumeDe(i);
              return `<li class="${ingSaison(i) ? "saison" : ""}">
                <span class="qte">${formatQte(i.q, i.u, portions / base)}</span>
                <span class="nom">${esc(i.nom)}${ingSaison(i) ? ' <span class="badge-saison">de saison</span>' : ""}
                  ${leg ? `<button class="lien-fsb" data-fsb="${k}">${ouvert === k ? "Masquer" : "Frais, surgelé ou en boîte ?"}</button>` : ""}
                  ${leg && ouvert === k ? adaptationHTML(leg) : ""}
                </span>
              </li>`;
            }).join("")}
            ${["plat", "entree"].includes(r.categorie) ? '<li><span class="qte">&nbsp;</span><span class="nom">sel, poivre</span></li>' : ""}
          </ul>

          <h2>Les étapes</h2>
          <ol class="etapes-apercu">
            ${r.etapes.map((e) => `<li>${esc(e.texte)}${e.minutes ? ` <strong>(${e.minutes} min)</strong>` : ""}</li>`).join("")}
          </ol>
        </article>
        <div class="fiche actions-fiche" style="padding-top:0">
          ${auPlanning ? `<button class="gros-bouton secondaire" id="planifier">📅 Ajouter à ma semaine</button>` : ""}
          <button class="gros-bouton secondaire" id="courses">${dansCourses(r.id) ? "✓ Ingrédients dans mes courses" : "🛒 Ajouter les ingrédients à mes courses"}</button>
        </div>
        <div class="barre-action">
          <a class="gros-bouton" href="#/r/${r.id}/1">👩‍🍳 Je cuisine</a>
        </div>
        ${c ? `<p class="credits">${c.fichier === "Illustration" ? "Illustration" : "Photo"} : ${esc(c.auteur)}, <a href="${c.page}" target="_blank" rel="noopener">${esc(c.licence)}</a></p>` : ""}`;

      document.getElementById("moins").onclick = () => { if (portions > 1) { portions--; sauver(); } };
      document.getElementById("plus").onclick = () => { if (portions < 20) { portions++; sauver(); } };
      document.getElementById("coeur").onclick = () => { basculerFavori(r.id); garderPosition(dessiner); };
      app.querySelectorAll("[data-alcool]").forEach((b) => (b.onclick = () => { avecAlcool = b.dataset.alcool === "1"; ecrire("alcool", avecAlcool); garderPosition(dessiner); }));
      app.querySelectorAll("[data-fsb]").forEach((b) => (b.onclick = () => { const k = Number(b.dataset.fsb); ouvert = ouvert === k ? null : k; garderPosition(dessiner); }));
      const pl = document.getElementById("planifier"); if (pl) pl.onclick = () => feuillePlanifier(r, () => garderPosition(dessiner));
      document.getElementById("courses").onclick = () => {
        const ex = lire("extras", []), deja = dansCourses(r.id);
        ecrire("extras", deja ? ex.filter((x) => x.id !== r.id) : ex.concat({ id: r.id, portions, alcool: avecAlcool }));
        toast(deja ? "Retiré de tes courses" : "Ajouté à tes courses ✓");
        garderPosition(dessiner);
      };
    }
    function sauver() { const p = lire("portionsRecette", {}); p[r.id] = portions; ecrire("portionsRecette", p); garderPosition(dessiner); }
    dessiner();
    scrollTo(0, 0);
  }
  const dansCourses = (id) => lire("extras", []).some((x) => x.id === id);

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

  function etape(r, n) {
    document.body.classList.add("mode-etape");
    garderEcranAllume();
    const e = r.etapes[n - 1], total = r.etapes.length, derniere = n === total;
    app.innerHTML = `
      <section class="etape">
        <div class="etape-haut">
          <a class="bouton-rond" href="#/r/${r.id}" aria-label="Quitter">${ICONE_FERMER}</a>
          <div class="progression"><div style="width:${(n / total) * 100}%"></div></div>
          <span class="num">${n}/${total}</span>
        </div>
        <div class="etape-texte">
          <p>${esc(e.texte)}</p>
          ${e.minutes ? `
            <div class="minuteur" id="minuteur">
              <span class="temps" id="temps">${String(e.minutes).padStart(2, "0")}:00</span>
              <button class="plus" id="plus1" aria-label="Ajouter une minute">+1</button>
              <button id="lancer">Lancer</button>
            </div>` : ""}
        </div>
        <div class="etape-bas">
          ${n > 1 ? `<a class="gros-bouton secondaire" href="#/r/${r.id}/${n - 1}" aria-label="Étape précédente">${ICONE_RETOUR}</a>` : `<span></span>`}
          <a class="gros-bouton" href="${derniere ? "#/r/" + r.id + "/fin" : "#/r/" + r.id + "/" + (n + 1)}">${derniere ? "Terminé !" : "Suivant"}</a>
        </div>
      </section>`;
    if (e.minutes) brancherMinuteur(r, n, e.minutes * 60); else etapeAffichee = null;
  }
  // Minuteur qui continue même si on change d'écran : il est gardé dans le téléphone.
  // { id, n, titre, fin (heure de fin), pause (secondes restantes si en pause), sonne }
  const minLire = () => lire("minuteur", null);
  const minEcrire = (m) => (m ? ecrire("minuteur", m) : localStorage.removeItem("minuteur"));
  const restant = (m) => (m.pause != null ? m.pause : (m.fin - Date.now()) / 1000);
  const mmss = (x) => { const s = Math.max(0, Math.ceil(x)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  let etapeAffichee = null; // { id, n, secondes } de l'étape à l'écran
  function brancherMinuteur(r, n, secondes) {
    etapeAffichee = { id: r.id, n, secondes };
    let local = secondes; // avant de lancer
    const boite = document.getElementById("minuteur");
    const aMoi = () => { const m = minLire(); return m && m.id === r.id && m.n === n ? m : null; };
    document.getElementById("lancer").onclick = () => {
      const m = aMoi();
      if (m && m.sonne) { minEcrire(null); local = secondes; }
      else if (m && m.pause != null) { m.fin = Date.now() + m.pause * 1000; m.pause = null; minEcrire(m); }
      else if (m) { m.pause = restant(m); minEcrire(m); }
      else {
        const autre = minLire();
        if (autre && !autre.sonne) toast("L'ancien minuteur est remplacé");
        minEcrire({ id: r.id, n, titre: r.titre, fin: Date.now() + local * 1000, pause: null, sonne: false });
        demanderNotifications();
      }
      majMinuteur();
    };
    document.getElementById("plus1").onclick = () => {
      const m = aMoi();
      if (m && m.sonne) minEcrire({ ...m, fin: Date.now() + 60000, pause: null, sonne: false });
      else if (m && m.pause != null) minEcrire({ ...m, pause: m.pause + 60 });
      else if (m) minEcrire({ ...m, fin: m.fin + 60000 });
      else local += 60;
      majMinuteur();
    };
    boite.dataset.local = "1";
    boite.majLocal = () => local;
    majMinuteur();
  }
  // Affichage : dans l'étape si on y est, sinon une pastille en bas de l'écran.
  function majMinuteur() {
    const m = minLire();
    const boite = document.getElementById("minuteur");
    const ici = boite && etapeAffichee && document.body.classList.contains("mode-etape");
    if (ici) {
      const temps = document.getElementById("temps"), lancer = document.getElementById("lancer");
      const mien = m && m.id === etapeAffichee.id && m.n === etapeAffichee.n ? m : null;
      boite.classList.toggle("fini", !!(mien && mien.sonne));
      if (!mien) { temps.textContent = mmss(boite.majLocal ? boite.majLocal() : etapeAffichee.secondes); lancer.textContent = "Lancer"; }
      else if (mien.sonne) { temps.textContent = "C'est l'heure !"; lancer.textContent = "OK"; }
      else { temps.textContent = mmss(restant(mien)); lancer.textContent = mien.pause != null ? "Reprendre" : "Pause"; }
    }
    let p = document.getElementById("pastille-minuteur");
    const montrer = m && !(ici && m.id === etapeAffichee.id && m.n === etapeAffichee.n);
    if (!montrer) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement("a"); p.id = "pastille-minuteur"; document.body.appendChild(p); }
    p.href = `#/r/${m.id}/${m.n}`;
    p.classList.toggle("sonne", !!m.sonne);
    p.innerHTML = m.sonne ? `⏰ <b>C'est l'heure !</b><span>${esc(m.titre)} · étape ${m.n}</span>`
      : `⏱ <b>${mmss(restant(m))}</b><span>${m.pause != null ? "En pause · " : ""}${esc(m.titre)}</span>`;
  }
  let derniereSonnerie = 0;
  function verifierMinuteur() {
    const m = minLire();
    if (m && !m.sonne && m.pause == null && restant(m) <= 0) {
      m.sonne = true; minEcrire(m); derniereSonnerie = Date.now(); sonnerie(); notifier(m);
    } else if (m && m.sonne && Date.now() - derniereSonnerie > 20000 && Date.now() - m.fin < 3 * 60000) {
      derniereSonnerie = Date.now(); sonnerie(); // on rappelle pendant 3 minutes
    }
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
        body: `${m.titre} · étape ${m.n}`, tag: "minuteur", renotify: true, requireInteraction: true,
        vibrate: [400, 200, 400, 200, 400], icon: "icones/icone-192.png", data: { url: `#/r/${m.id}/${m.n}` },
      }));
    } catch (e) {}
  }
  function bravo(r) {
    document.body.classList.add("mode-etape");
    app.innerHTML = `
      <section class="etape">
        <div class="etape-texte" style="text-align:center">
          <p style="font-size:64px">🍽️</p>
          <p>${r.categorie === "cocktail" ? "Santé !" : "Bon appétit !"}</p>
          <p style="font-size:22px;color:var(--texte-doux)">${equilibre(r) ? "Tu viens de cuisiner une assiette équilibrée." : "Profite bien, tu l'as bien mérité !"}</p>
        </div>
        <a class="gros-bouton" href="#/r/${r.id}">Retour à la recette</a>
      </section>`;
    libererEcran();
  }

  /* ================= Ma semaine ================= */
  const SLOTS = [{ id: "matin", titre: "Petit-déj" }, { id: "midi", titre: "Midi" }, { id: "soir", titre: "Soir" }];
  const planning = () => lire("planning", null);
  const sauverPlanning = (p) => ecrire("planning", p);
  function repasPrevu(jour, slot) {
    const p = planning(); if (!p) return null;
    const j = p.jours.find((x) => x.date === jour); const m = j && j.repas[slot];
    return m && m.id ? parId(m.id) : null;
  }
  const estSale = (r) => /oeuf|jambon|saumon|avocat|omelette/.test(texteRecette(r));
  function candidats(slot, plaisir) {
    if (slot === "matin") return R.filter((r) => r.categorie === "petitdej");
    return R.filter((r) => r.categorie === "plat" && !r.fete && (plaisir ? r.plaisir : !r.plaisir));
  }
  function choisir(slot, date, deja, plaisir) {
    const p = profil() || {};
    const d = depuisCle(date), jourOuvre = d.getDay() >= 1 && d.getDay() <= 5;
    let pool = candidats(slot, plaisir).filter((r) => !exclue(r) && !deja.has(r.id));
    if (!pool.length) pool = candidats(slot, plaisir).filter((r) => !exclue(r));
    if (!pool.length) pool = candidats(slot, false).filter((r) => !deja.has(r.id));
    const score = (r) => {
      const a = avisDe(r.id);
      let s = Math.random() * 3 + (deSaison(r) ? 1 : 0) + a.up * 1.5 - a.down * 2;
      if (slot !== "matin") {
        if (p.vege === "souvent" && r.vege) s += 1.5;
        if (p.vege === "parfois" && r.vege) s += 0.5;
        if (p.rapide && jourOuvre) s += r.duree <= 25 || r.flemme ? 1.5 : r.duree > 40 ? -2 : 0;
      } else {
        if (p.petitdej === "sale") s += estSale(r) ? 2 : 0;
        if (p.petitdej === "sucre") s += estSale(r) ? -2 : 0;
        if (jourOuvre && r.duree > 15) s -= 1;
      }
      return s;
    };
    pool.sort((a, b) => score(b) - score(a));
    return pool[0] ? pool[0].id : null;
  }
  function genererSemaine() {
    const p = profil() || { plaisir: 1 };
    const jours = [];
    const d0 = new Date(); d0.setHours(12, 0, 0, 0);
    for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); jours.push({ date: cleJour(d), repas: {} }); }
    // Repas plaisir : de préférence le samedi soir, puis le vendredi soir, puis le dimanche midi.
    const prefs = [[6, "soir"], [5, "soir"], [0, "midi"], [0, "soir"]];
    const plaisirs = [];
    prefs.forEach(([jd, s]) => { const j = jours.find((x) => depuisCle(x.date).getDay() === jd); if (j && plaisirs.length < (p.plaisir || 1)) plaisirs.push(j.date + s); });
    const deja = new Set();
    jours.forEach((j, i) => {
      j.repas.matin = { id: choisir("matin", j.date, deja, false) };
      const hier = i > 0 ? jours[i - 1].repas.soir : null;
      const rHier = hier && hier.id && !hier.reste ? parId(hier.id) : null;
      if (rHier && (rHier.pour || 1) >= 2 && !plaisirs.includes(j.date + "midi")) j.repas.midi = { id: rHier.id, reste: true };
      else { const id = choisir("midi", j.date, deja, plaisirs.includes(j.date + "midi")); deja.add(id); j.repas.midi = { id }; }
      const id = choisir("soir", j.date, deja, plaisirs.includes(j.date + "soir")); deja.add(id); j.repas.soir = { id };
    });
    sauverPlanning({ cree: aujourdhui(), jours });
    ecrire("coches", {});
  }
  const planningPerime = (p) => !p || p.jours[p.jours.length - 1].date < aujourdhui();

  function questionAvis() {
    const p = profil(); if (!p) return null;
    const ign = lire("questionsIgnorees", []), avis = lire("avis", {});
    const n = (g) => R.filter((r) => avis[r.id] && avis[r.id].down > 0 && g.re.test(texteRecette(r))).length;
    return DEGOUTS.find((g) => !(p.nAimePas || []).includes(g.id) && !ign.includes(g.id) && n(g) >= 3) || null;
  }

  function semainePage() {
    if (!profil()) { location.replace("#/gouts"); return; }
    const p = planning();
    const enf = profil().enfants || 0;
    const q = questionAvis();
    const auj = aujourdhui();
    const heure = new Date().getHours();
    const passe = (date, slot) => date < auj || (date === auj && heure >= { matin: 9, midi: 13, soir: 20 }[slot]);
    app.innerHTML = `
      ${entete("Ma semaine", "Petit-déj, midi et soir, pour 7 jours.")}
      ${q ? `<div class="question-gout bloc"><div class="encart">
        <strong>Tu n'aimes pas ${esc(q.titre)} ?</strong>
        <p>Tu as mis 👎 à plusieurs recettes qui en contiennent. Je ne déduis rien sans te demander.</p>
        <div class="deux-boutons"><button class="gros-bouton" data-q="oui">Oui, évite-les</button><button class="gros-bouton secondaire" data-q="non">Non, c'est autre chose</button></div>
      </div></div>` : ""}
      ${planningPerime(p) ? `
        <section class="bloc">
          <div class="carte-conseil"><p style="font-size:56px;margin:0">📅</p><h2>Ta semaine en un geste</h2><p>Je prépare 7 jours de repas d'après tes goûts, avec 1 ou 2 repas plaisir et les restes réutilisés.</p></div>
          <button class="gros-bouton" id="generer">Préparer ma semaine</button>
        </section>` : `
        <div class="bloc deux-boutons">
          <a class="gros-bouton" href="#/courses">🛒 Mes courses</a>
          <button class="gros-bouton secondaire" id="generer">🔄 Refaire</button>
        </div>
        ${p.jours.map((j) => {
          const d = depuisCle(j.date);
          return `<section class="jour ${j.date === auj ? "aujourdhui" : ""} ${j.date < auj ? "fini" : ""}">
            <h2>${j.date === auj ? "Aujourd'hui" : maj(JOURS[d.getDay()])} <small>${d.getDate()} ${MOIS[d.getMonth()]}</small></h2>
            ${SLOTS.map((s) => {
              const m = j.repas[s.id] || {}, r = m.id ? parId(m.id) : null;
              if (!r) return `<div class="repas vide-repas"><span class="slot">${s.titre}</span><button class="lien" data-changer="${j.date}|${s.id}">+ Proposer un repas</button></div>`;
              return `<div class="repas">
                <span class="slot">${s.titre}${r.plaisir ? ' <span class="mini-badge plaisir">Plaisir</span>' : ""}${m.reste ? ' <span class="mini-badge">Restes</span>' : ""}</span>
                <a class="repas-lien" href="#/r/${r.id}"><img src="${r.photo}" alt="" onerror="pasDePhoto(this)"><span>${esc(r.titre)}${m.reste ? "<small>Reste d'hier soir, à réchauffer</small>" : `<small>${fmtDuree(r.duree)}${m.enfants && enf ? ` · pour ${1 + enf}` : ""}</small>`}</span></a>
                <div class="repas-actions">
                  <button data-changer="${j.date}|${s.id}" aria-label="Changer ce repas">🔄 Changer</button>
                  ${enf && !m.reste ? `<button class="${m.enfants ? "oui" : ""}" data-enfants="${j.date}|${s.id}" aria-pressed="${!!m.enfants}">👧 ${m.enfants ? "Avec les enfants" : "Enfants ?"}</button>` : ""}
                  ${m.horsCourses && !m.reste && j.date >= aujourdhui() ? `<button data-remettre="${j.date}|${s.id}">🛒 Remettre dans mes courses</button>` : ""}
                  ${passe(j.date, s.id) ? `<button class="${m.avis === "up" ? "oui" : ""}" data-avis="${j.date}|${s.id}|up" aria-label="J'ai aimé">👍</button><button class="${m.avis === "down" ? "non" : ""}" data-avis="${j.date}|${s.id}|down" aria-label="Pas aimé">👎</button>` : ""}
                </div>
              </div>`;
            }).join("")}
          </section>`;
        }).join("")}`}
      <p class="credits"><a href="#/gouts">Modifier mes goûts</a> · Les 👍 et 👎 m'aident à mieux choisir. Une seule remarque ne change presque rien.</p>`;

    const gen = document.getElementById("generer");
    if (gen) gen.onclick = () => { if (planningPerime(p) || confirm("Refaire toute la semaine ? Les repas actuels seront remplacés.")) { genererSemaine(); semainePage(); scrollTo(0, 0); } };
    const trouver = (v) => { const [date, slot] = v.split("|"); const pl = planning(); const j = pl.jours.find((x) => x.date === date); return { pl, j, slot }; };
    app.querySelectorAll("[data-changer]").forEach((b) => (b.onclick = () => {
      const { pl, j, slot } = trouver(b.dataset.changer);
      const deja = new Set(pl.jours.flatMap((x) => SLOTS.map((s) => x.repas[s.id] && x.repas[s.id].id)).filter(Boolean));
      const ancien = j.repas[slot] || {};
      const plaisir = ancien.id && parId(ancien.id) && parId(ancien.id).plaisir;
      j.repas[slot] = { id: choisir(slot, j.date, deja, !!plaisir), enfants: ancien.enfants };
      sauverPlanning(pl); garderPosition(semainePage);
    }));
    app.querySelectorAll("[data-remettre]").forEach((b) => (b.onclick = () => {
      const { pl, j, slot } = trouver(b.dataset.remettre); delete j.repas[slot].horsCourses;
      sauverPlanning(pl); toast("Ajouté à tes courses ✓"); garderPosition(semainePage);
    }));
    app.querySelectorAll("[data-enfants]").forEach((b) => (b.onclick = () => {
      const { pl, j, slot } = trouver(b.dataset.enfants);
      j.repas[slot].enfants = !j.repas[slot].enfants; sauverPlanning(pl); garderPosition(semainePage);
    }));
    app.querySelectorAll("[data-avis]").forEach((b) => (b.onclick = () => {
      const [date, slot, sens] = b.dataset.avis.split("|");
      const { pl, j } = trouver(date + "|" + slot), m = j.repas[slot];
      const avis = lire("avis", {}); const a = avis[m.id] || { up: 0, down: 0 };
      if (m.avis) a[m.avis] = Math.max(0, a[m.avis] - 1);
      m.avis = m.avis === sens ? null : sens;
      if (m.avis) a[m.avis]++;
      avis[m.id] = a; ecrire("avis", avis); sauverPlanning(pl); garderPosition(semainePage);
    }));
    app.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => {
      if (b.dataset.q === "oui") { const pr = profil(); pr.nAimePas = (pr.nAimePas || []).concat(q.id); ecrire("profil", pr); const n = remplacerExclus(); toast(n ? `C'est noté, ${n} repas remplacé${n > 1 ? "s" : ""} ✓` : "C'est noté ✓"); }
      else ecrire("questionsIgnorees", lire("questionsIgnorees", []).concat(q.id));
      garderPosition(semainePage);
    }));
  }

  // Après un changement de goûts : on remplace les repas à venir qui ne conviennent plus.
  function remplacerExclus() {
    const pl = planning(); if (!pl || planningPerime(pl)) return 0;
    const auj = aujourdhui(); let n = 0;
    const deja = new Set(pl.jours.flatMap((x) => SLOTS.map((s) => x.repas[s.id] && x.repas[s.id].id)).filter(Boolean));
    pl.jours.forEach((j) => SLOTS.forEach((s) => {
      const m = j.repas[s.id]; const r = m && parId(m.id);
      if (!r || j.date < auj || !exclue(r)) return;
      j.repas[s.id] = { id: choisir(s.id, j.date, deja, !!r.plaisir), enfants: m.enfants }; n++;
    }));
    if (n) sauverPlanning(pl);
    return n;
  }
  function feuillePlanifier(r, apres) {
    if (!profil()) { location.hash = "#/gouts"; return; }
    let p = planning();
    if (planningPerime(p)) { genererSemaine(); p = planning(); }
    const slots = r.categorie === "petitdej" ? [SLOTS[0]] : SLOTS.slice(1);
    const fond = document.createElement("div");
    fond.className = "feuille-fond";
    fond.innerHTML = `<div class="feuille" role="dialog" aria-label="Ajouter à ma semaine">
      <h2>Quel jour ?</h2>
      <div class="grille-jours">
        ${p.jours.filter((j) => j.date >= aujourdhui()).map((j) => { const d = depuisCle(j.date); return slots.map((s) => `<button data-mettre="${j.date}|${s.id}">${j.date === aujourdhui() ? "Aujourd'hui" : maj(JOURS[d.getDay()])}<small>${s.titre}</small></button>`).join(""); }).join("")}
      </div>
      <button class="gros-bouton secondaire" id="annuler">Annuler</button>
    </div>`;
    document.body.appendChild(fond);
    const fermer = () => fond.remove();
    fond.onclick = (e) => { if (e.target === fond) fermer(); };
    fond.querySelector("#annuler").onclick = fermer;
    fond.querySelectorAll("[data-mettre]").forEach((b) => (b.onclick = () => {
      const [date, slot] = b.dataset.mettre.split("|"), pl = planning();
      pl.jours.find((x) => x.date === date).repas[slot] = { id: r.id };
      sauverPlanning(pl); fermer(); toast("Ajouté à ta semaine et à tes courses ✓"); apres && apres();
    }));
  }
  function toast(t) {
    const el = document.createElement("div"); el.className = "toast"; el.textContent = t;
    document.body.appendChild(el); setTimeout(() => el.remove(), 2200);
  }

  /* ================= Questionnaire de goûts ================= */
  function gouts() {
    const p = Object.assign({ enfants: 0, nAimePas: [], vege: "parfois", rapide: true, petitdej: "les2", plaisir: 1 }, profil() || {});
    const premiere = !profil();
    const choixUnique = (cle, options) => `<div class="segment n${options.length}" role="group">${options.map(([v, t]) => `<button data-cle="${cle}" data-val="${v}" class="${String(p[cle]) === String(v) ? "oui" : ""}">${t}</button>`).join("")}</div>`;
    app.innerHTML = `
      ${entete(premiere ? "Faisons connaissance" : "Mes goûts", premiere ? "5 petites questions pour préparer ta semaine. Tu pourras tout changer plus tard." : "Modifie quand tu veux.", premiere ? "" : "#/plus")}
      <section class="bloc question">
        <h2>1. Tes enfants mangent parfois avec toi ?</h2>
        <p class="aide">Combien d'enfants ? Tu cocheras dans la semaine les repas où ils sont là.</p>
        ${choixUnique("enfants", [[0, "Aucun"], [1, "1"], [2, "2"], [3, "3"], [4, "4+"]])}
      </section>
      ${p.nAimePas.length ? `<section class="bloc question">
        <h2>Aliments que tu as demandé d'éviter</h2>
        <p class="aide">Touche un aliment pour qu'il revienne dans tes repas.</p>
        <div class="puces">${p.nAimePas.map((id) => { const g = DEGOUTS.find((x) => x.id === id); return g ? `<button class="puce non" data-degout="${g.id}">✕ ${maj(g.titre.replace(/^(le |la |les |l')/, ""))}</button>` : ""; }).join("")}</div>
      </section>` : ""}
      <section class="bloc question">
        <h2>2. Des repas végétariens ?</h2>
        ${choixUnique("vege", [["rarement", "Rarement"], ["parfois", "1-2 par semaine"], ["souvent", "Souvent"]])}
      </section>
      <section class="bloc question">
        <h2>3. En semaine, tu as le temps ?</h2>
        ${choixUnique("rapide", [[true, "Vite fait"], [false, "J'ai le temps"]])}
      </section>
      <section class="bloc question">
        <h2>4. Au petit-déjeuner</h2>
        ${choixUnique("petitdej", [["sucre", "Sucré"], ["sale", "Salé"], ["les2", "Les deux"]])}
      </section>
      <section class="bloc question">
        <h2>5. Repas plaisir par semaine</h2>
        <p class="aide">Gourmands, assumés, sans culpabiliser. Plutôt le week-end.</p>
        ${choixUnique("plaisir", [[1, "1"], [2, "2"]])}
      </section>
      <div class="bloc"><button class="gros-bouton" id="ok">${premiere ? "C'est parti !" : "Enregistrer"}</button></div>`;
    app.querySelectorAll("[data-cle]").forEach((b) => (b.onclick = () => {
      const v = b.dataset.val; p[b.dataset.cle] = v === "true" ? true : v === "false" ? false : /^\d+$/.test(v) ? Number(v) : v;
      app.querySelectorAll(`[data-cle="${b.dataset.cle}"]`).forEach((x) => x.classList.toggle("oui", x === b));
    }));
    app.querySelectorAll("[data-degout]").forEach((b) => (b.onclick = () => {
      p.nAimePas = p.nAimePas.filter((x) => x !== b.dataset.degout); b.remove();
    }));
    document.getElementById("ok").onclick = () => {
      ecrire("profil", p);
      if (premiere || planningPerime(planning())) genererSemaine();
      else { const n = remplacerExclus(); if (n) toast(`${n} repas remplacé${n > 1 ? "s" : ""} dans ta semaine ✓`); }
      location.hash = "#/semaine";
    };
  }

  /* ================= Courses ================= */
  const RAYONS = [
    { id: "legumes", titre: "Fruits et légumes" }, { id: "frais", titre: "Frais" }, { id: "surgeles", titre: "Surgelés" },
    { id: "epicerie", titre: "Épicerie" }, { id: "divers", titre: "Ajoutés par toi" }, { id: "placard", titre: "À vérifier dans le placard" },
  ];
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
  
  // Repas à venir de la semaine (hors restes), avec le nombre de portions à cuisiner.
  function repasACuisiner() {
    const p = planning(); if (!p || planningPerime(p)) return [];
    const enf = (profil() || {}).enfants || 0, auj = aujourdhui();
    const liste = [];
    p.jours.forEach((j) => SLOTS.forEach((s) => {
      const m = j.repas[s.id]; if (!m || !m.id || j.date < auj || m.horsCourses) return;
      if (j.date === auj && new Date().getHours() >= { matin: 10, midi: 14, soir: 21 }[s.id]) return; // repas déjà passé
      if (m.reste) { const prec = [...liste].reverse().find((x) => x.id === m.id); if (prec) prec.besoin += 1; return; }
      liste.push({ id: m.id, date: j.date, slot: s.id, besoin: 1 + (m.enfants ? enf : 0) });
    }));
    return liste.map((x) => { const r = parId(x.id); const base = r.pour || 1; return Object.assign(x, { r, cuisine: Math.max(x.besoin, base), facteur: Math.max(x.besoin, base) / base }); });
  }
  function calculerListe() {
    const lignes = {};
    const ajouter = (r, facteur, avecAlcool) => ingredientsDe(r, avecAlcool).forEach((i) => {
      if (i.rayon === "placard") { const cle = "placard|" + (i.achat || i.nom); lignes[cle] = lignes[cle] || { cle, nom: i.achat || i.nom, q: 0, u: "", rayon: "placard" }; return; }
      const nom = i.achat || i.nom, u = i.u || "", cle = nom.replace(/s$/, "") + "|" + u.replace(/s$/, "");
      if (!lignes[cle]) lignes[cle] = { cle, nom, u, q: 0, rayon: i.rayon, saison: ingSaison(i) };
      else if (/s$/.test(u) && u.length > 2) lignes[cle].u = u;
      lignes[cle].q += i.q * facteur;
    });
    repasACuisiner().forEach((x) => ajouter(x.r, x.facteur, false));
    lire("extras", []).forEach((x) => { const r = parId(x.id); if (r) ajouter(r, x.portions / (r.pour || 1), x.alcool); });
    lire("ajouts", []).forEach((a) => { const cle = "ajout|" + a.nom; if (!Object.values(lignes).some((l) => norm(l.nom) === norm(a.nom))) lignes[cle] = { cle, nom: a.nom, q: 0, u: "", rayon: a.rayon || "divers", saison: estDeSaison(a.nom.replace(/s$/, "")) }; });
    // Même produit compté en pièces et en grammes : on regroupe en grammes.
    const POIDS = { carottes: 100, "pommes de terre": 150, oignons: 100, oignon: 100, courgettes: 200, courgette: 200, tomates: 120, poireaux: 200, poireau: 200, poivrons: 150, pommes: 150, poires: 150, bananes: 120 };
    Object.values(lignes).forEach((l) => {
      if (l.u !== "" || l.rayon === "placard" || !POIDS[l.nom]) return;
      const g = lignes[l.nom.replace(/s$/, "") + "|g"]; if (!g) return;
      g.q += l.q * POIDS[l.nom]; delete lignes[l.cle];
    });
    return Object.values(lignes);
  }

  function courses() {
    const coches = lire("coches", {});
    const lignes = calculerListe();
    const repas = repasACuisiner(), extras = lire("extras", []);
    const ligneHTML = (l) => `
      <li>
        <label class="case ${coches[l.cle] ? "fait" : ""}">
          <input type="checkbox" data-cle="${esc(l.cle)}" ${coches[l.cle] ? "checked" : ""}>
          <span class="coche" aria-hidden="true"></span>
          <span class="texte">${esc(maj(l.nom))}${l.saison ? ' <span class="badge-saison">de saison</span>' : ""}</span>
          ${l.q ? `<span class="qte-droite">${formatQte(l.q, l.u, 1)}</span>` : ""}
        </label>
      </li>`;
    const nb = lignes.length, faits = lignes.filter((l) => coches[l.cle]).length;
    const vignette = (r, cle, sous) => `
      <div class="repas-course" data-vignette="${esc(cle)}">
        <a href="#/r/${r.id}"><span class="rc-photo"><img src="${r.photo}" alt="" onerror="pasDePhoto(this)" loading="lazy"></span><strong>${esc(r.titre)}</strong><small>${sous}</small></a>
        <button class="rc-retirer" data-retirer="${esc(cle)}" aria-label="Retirer ${esc(r.titre)} des courses">✕</button>
      </div>`;
    const jourCourt = (x) => maj(JOURS[depuisCle(x.date).getDay()]).slice(0, 3) + ". " + SLOTS.find((s) => s.id === x.slot).titre.toLowerCase();
    const vignettes = repas.map((x) => vignette(x.r, "p|" + x.date + "|" + x.slot, jourCourt(x) + " · " + x.cuisine + " pers."))
      .concat(extras.map((x) => { const r = parId(x.id); return r ? vignette(r, "e|" + r.id, `${x.portions} ${r.categorie === "cocktail" ? "verre" : "pers."}${r.categorie === "cocktail" && x.portions > 1 ? "s" : ""}`) : ""; })).join("");
    const rien = !nb;
    app.innerHTML = `
      ${entete("Courses", rien ? "Ta liste est vide pour l'instant." : `${faits} sur ${nb} dans le panier`)}
      ${vignettes ? `
      <section class="bloc bloc-repas-courses">
        <h2 class="titre-section">Mes repas <small>${repas.length + extras.length}</small></h2>
        <div class="repas-courses">${vignettes}</div>
      </section>` : ""}
      ${rien ? `<section class="bloc liste-vide">
        <p class="vide">Choisis des repas : leurs ingrédients arrivent ici tout seuls, rangés par rayon.</p>
        <a class="gros-bouton" href="#/recherche">🍽️ Choisir des repas</a>
        <a class="gros-bouton secondaire" href="#/semaine" style="margin-top:12px">📅 Préparer ma semaine</a>
      </section>` : `
      <section class="bloc">
        <h2 class="titre-section">À acheter</h2>
        ${nb - faits ? `<a class="gros-bouton" href="#/courses/magasin" style="margin-bottom:8px">🛒 Je suis au magasin</a>` : ""}
        ${RAYONS.map((ry) => {
          const l = lignes.filter((x) => x.rayon === ry.id).sort((a, b) => !!coches[a.cle] - !!coches[b.cle] || a.nom.localeCompare(b.nom));
          return l.length ? `<h3 class="rayon">${ry.titre}</h3><ul class="liste-courses">${l.map(ligneHTML).join("")}</ul>` : "";
        }).join("")}
      </section>`}
      <section class="bloc">
        <form class="ajout-manuel" id="ajout">
          <input id="nouvel" placeholder="Ajouter un article…" autocomplete="off" enterkeyhint="done" aria-label="Ajouter un article">
          <button class="gros-bouton" aria-label="Ajouter">+</button>
        </form>
      </section>
      <section class="bloc">
        <h2>Compléter ma liste</h2>
        <div class="raccourcis">
          <a href="#/courses/flemme"><span>🥫</span>Stock flemme</a>
          <a href="#/courses/frigo"><span>🧺</span>Remplir mon frigo</a>
          <a href="#/courses/saison"><span>🥕</span>De saison</a>
        </div>
        ${rien ? "" : `<button class="gros-bouton secondaire" id="vider" style="margin-top:20px">Vider la liste</button>`}
      </section>`;

    app.querySelectorAll("[data-retirer]").forEach((b) => (b.onclick = () => {
      const [t, x, slot] = b.dataset.retirer.split("|");
      const v = b.closest(".repas-course"), nom = v.querySelector("strong").textContent;
      if (t === "e") ecrire("extras", lire("extras", []).filter((e) => e.id !== x));
      else { const pl = planning(); const j = pl && pl.jours.find((d) => d.date === x); if (j && j.repas[slot]) { j.repas[slot].horsCourses = true; sauverPlanning(pl); } }
      v.classList.add("sort");
      setTimeout(() => { garderPosition(courses); toast(`${nom} retiré de tes courses`); }, 220);
    }));
    app.querySelectorAll(".liste-courses input").forEach((c) => (c.onchange = () => {
      const co = lire("coches", {}); if (c.checked) co[c.dataset.cle] = true; else delete co[c.dataset.cle];
      ecrire("coches", co); setTimeout(() => garderPosition(courses), 250);
    }));
    document.getElementById("ajout").onsubmit = (e) => {
      e.preventDefault(); const v = document.getElementById("nouvel").value.trim(); if (!v) return;
      ecrire("ajouts", lire("ajouts", []).concat({ nom: v, rayon: "divers" })); garderPosition(courses);
      document.getElementById("nouvel").focus();
    };
    const vd = document.getElementById("vider");
    if (vd) vd.onclick = () => {
      if (confirm("Vider la liste ? Les repas de ta semaine restent dans ton planning.")) {
        const pl = planning(); if (pl) { pl.jours.forEach((j) => SLOTS.forEach((sl) => { if (j.repas[sl.id]) j.repas[sl.id].horsCourses = true; })); sauverPlanning(pl); }
        ecrire("coches", {}); ecrire("ajouts", []); ecrire("extras", []); courses(); scrollTo(0, 0); toast("Liste vidée");
      }
    };
  }

  // Mode « en magasin » : écran allumé, très gros, seulement ce qui reste à prendre.
  function magasin() {
    document.body.classList.add("mode-magasin");
    garderEcranAllume();
    const coches = lire("coches", {});
    const lignes = calculerListe();
    const reste = lignes.filter((l) => !coches[l.cle]), pris = lignes.filter((l) => coches[l.cle]);
    app.innerHTML = `
      <section class="magasin">
        <div class="magasin-haut">
          <a class="bouton-rond" href="#/courses" aria-label="Quitter le mode magasin">${ICONE_FERMER}</a>
          <div><strong>${reste.length ? `Encore ${reste.length} article${reste.length > 1 ? "s" : ""}` : "C'est tout bon !"}</strong>
          <div class="progression"><div style="width:${lignes.length ? (pris.length / lignes.length) * 100 : 100}%"></div></div></div>
        </div>
        ${reste.length ? RAYONS.map((ry) => {
          const l = reste.filter((x) => x.rayon === ry.id).sort((a, b) => a.nom.localeCompare(b.nom));
          return l.length ? `<h3 class="rayon">${ry.titre}</h3>${l.map((x) => `
            <button class="article" data-cle="${esc(x.cle)}"><span class="coche" aria-hidden="true"></span>
              <span class="nom">${esc(maj(x.nom))}${x.saison ? ' <span class="badge-saison">de saison</span>' : ""}</span>
              ${x.q ? `<span class="qte">${formatQte(x.q, x.u, 1)}</span>` : ""}</button>`).join("")}` : "";
        }).join("") : `<div class="magasin-fini"><p>🎉</p><p>Tout est dans le panier.</p><a class="gros-bouton" href="#/courses">Retour à ma liste</a></div>`}
        ${pris.length ? `<details class="deja-pris"><summary>Déjà dans le panier (${pris.length})</summary>
          ${pris.map((x) => `<button class="article pris" data-cle="${esc(x.cle)}"><span class="coche" aria-hidden="true"></span><span class="nom">${esc(maj(x.nom))}</span></button>`).join("")}
        </details>` : ""}
      </section>`;
    app.querySelectorAll(".article").forEach((b) => (b.onclick = () => {
      const co = lire("coches", {}), cle = b.dataset.cle;
      if (co[cle]) delete co[cle]; else co[cle] = true;
      ecrire("coches", co);
      if (navigator.vibrate) navigator.vibrate(30);
      b.classList.add("part");
      setTimeout(() => garderPosition(magasin), 220);
    }));
  }

  /* ================= Sauvegarde ================= */
  const CLES_SAUVEGARDE = ["profil", "planning", "avis", "favoris", "coches", "extras", "ajouts", "portionsRecette", "alcool", "questionsIgnorees", "theme"];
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
        appliquerTheme(); toast("Données récupérées ✓"); garderPosition(plus);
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
    const aj = lire("ajouts", []);
    const dedans = (n) => aj.some((a) => a.nom === n);
    app.innerHTML = `
      ${entete(conf.titre, conf.sous, "#/courses")}
      <section class="bloc">
        <button class="gros-bouton" id="tout">${conf.items.every(([n]) => dedans(n)) ? "✓ Tout est dans ta liste" : "Tout ajouter à ma liste"}</button>
        ${RAYONS.map((ry) => {
          const l = conf.items.filter(([, r]) => r === ry.id);
          return l.length ? `<h3 class="rayon">${ry.titre}</h3><ul class="choix-recettes">${l.map(([n]) => `<li><button class="choix ${dedans(n) ? "oui" : ""}" data-n="${esc(n)}" data-r="${ry.id}" aria-pressed="${dedans(n)}"><span>${esc(maj(n))}${type !== "flemme" && estDeSaison(n.replace(/s$/, "")) ? ' <span class="badge-saison">de saison</span>' : ""}</span><span class="rond" aria-hidden="true"></span></button></li>`).join("")}</ul>` : "";
        }).join("")}
        <a class="gros-bouton secondaire" href="#/courses" style="margin-top:20px">Voir ma liste</a>
      </section>`;
    app.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => {
      const l = lire("ajouts", []), n = b.dataset.n;
      ecrire("ajouts", l.some((a) => a.nom === n) ? l.filter((a) => a.nom !== n) : l.concat({ nom: n, rayon: b.dataset.r }));
      garderPosition(() => coursesAjouter(type));
    }));
    document.getElementById("tout").onclick = () => {
      const l = lire("ajouts", []);
      conf.items.forEach(([n, r]) => { if (!l.some((a) => a.nom === n)) l.push({ nom: n, rayon: r }); });
      ecrire("ajouts", l); toast("Ajouté à ta liste ✓"); garderPosition(() => coursesAjouter(type));
    };
  }

  /* ================= Guide frais / surgelé / boîte ================= */
  function guideLegumes() {
    app.innerHTML = `
      ${entete("Frais, surgelé ou en boîte ?", "Comment cuire chaque légume, et lequel choisir.", "#/plus")}
      <a class="carte-action" href="#/surgele-congele" style="margin-bottom:20px">
        <span class="carte-action-emoji" aria-hidden="true">❄️</span>
        <span><strong>Surgelé ou congelé ?</strong>Ce n'est pas pareil : on t'explique.</span>
        ${ICONE_CHEVRON}
      </a>
      <nav class="grille-coll">
        ${LEGUMES.map((l) => `<a class="tuile" href="#/legumes/${l.id}"><img src="${l.photo}" alt="" onerror="pasDePhoto(this)" loading="lazy">${l.produit && estDeSaison(l.produit) ? '<span class="pastille-saison">De saison</span>' : ""}<span>${esc(l.nom)}</span></a>`).join("")}
      </nav>`;
  }
  function ficheLegume(l) {
    const col = (t, emoji, x) => `<div class="fsb"><h3>${emoji} ${t}</h3>${x.temps === "—" ? `<p class="aide">${esc(x.prep)}</p>` : `<p>${esc(x.prep)}</p><p><b>${esc(x.cuisson)}</b></p><p class="temps-fsb">⏱ ${esc(x.temps)}</p>`}</div>`;
    const points = (n) => `<span class="points" aria-label="${n} sur 3">${[1, 2, 3].map((k) => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span>`;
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
          <thead><tr><th></th><th>Frais</th><th>Surgelé</th><th>Boîte</th></tr></thead>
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

  /* ================= Plus ================= */
  const ASSIETTE_SVG = `
    <svg class="assiette-svg" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" class="bord"/>
      <path d="M100 100 L100 18 A82 82 0 0 0 100 182 Z" class="leg"/>
      <path d="M100 100 L100 18 A82 82 0 0 1 182 100 Z" class="pro"/>
      <path d="M100 100 L182 100 A82 82 0 0 1 100 182 Z" class="fec"/>
      <text x="58" y="106">Légumes</text><text x="141" y="70">Protéine</text><text x="141" y="138">Féculent</text>
    </svg>`;
  let conseilIndex = null;
  function plus() {
    if (conseilIndex == null) conseilIndex = conseilDuJour();
    const c = CONSEILS[conseilIndex];
    const lien = (href, emoji, t, s) => `<a class="ligne-menu" href="${href}"><span class="emoji">${emoji}</span><span><strong>${t}</strong>${s ? `<small>${s}</small>` : ""}</span>${ICONE_CHEVRON}</a>`;
    app.innerHTML = `
      ${entete("Plus", "Outils, conseils et réglages.")}
      <nav class="menu">
        ${lien("#/favoris", "❤️", "Mes favoris", favoris().length + " recette" + (favoris().length > 1 ? "s" : ""))}
        ${lien("#/frigo", "🧊", "Avec ce que j'ai dans le frigo", "Coche, je propose")}
        ${lien("#/legumes", "🥦", "Frais, surgelé ou en boîte ?", "Cuisson et comparaison, légume par légume")}
        ${lien("#/surgele-congele", "❄️", "Surgelé ou congelé ?", "")}
        ${lien("#/courses/frigo", "🧺", "Remplir mon frigo", "La liste type pour la semaine")}
        ${lien("#/c/bebe", "👶", "Bébé", "Purées de diversification")}
        ${lien("#/gouts", "🍽️", "Mes goûts", "Enfants, aliments évités, végé…")}
      </nav>
      <section class="bloc">
        <h2>Le conseil du jour</h2>
        <div class="carte-conseil">${ASSIETTE_SVG}<h2>${esc(c.titre)}</h2><p>${esc(c.texte)}</p></div>
        <button class="gros-bouton secondaire" id="autre">Un autre conseil</button>
      </section>
      <section class="bloc">
        <h2>Affichage</h2>
        <div class="segment" role="group" aria-label="Thème">
          ${[["auto", "Auto"], ["light", "Clair"], ["dark", "Sombre"]].map(([v, t]) => `<button data-theme-choix="${v}" class="${(localStorage.getItem("theme") || "auto") === v ? "oui" : ""}">${t}</button>`).join("")}
        </div>
      </section>
      <section class="bloc">
        <h2>Hors ligne</h2>
        <div class="telechargement">
          <p id="etat-photos" style="margin:0">Photos gardées : …</p>
          <button class="gros-bouton secondaire" id="tout-telecharger" style="width:auto;padding:0 20px">Tout télécharger</button>
        </div>
      </section>
      <section class="bloc">
        <h2>Sauvegarde</h2>
        <p class="aide">Tes goûts, ta semaine, tes favoris et ta liste. Garde le fichier (dans Drive, tes mails…) pour tout récupérer sur un nouveau téléphone.</p>
        <button class="gros-bouton" id="sauver">💾 Sauvegarder mes données</button>
        <label class="gros-bouton secondaire" style="margin-top:12px">📂 Récupérer une sauvegarde<input type="file" id="fichier-sauvegarde" accept="application/json,.json" hidden></label>
      </section>
      <p class="credits"><a href="#/credits">Crédits photos</a> · Sans pub, sans compte. Tout reste dans ton téléphone.</p>`;
    document.getElementById("sauver").onclick = sauvegarder;
    document.getElementById("fichier-sauvegarde").onchange = (e) => { const f = e.target.files[0]; if (f) restaurer(f); e.target.value = ""; };
    majPhotos();
    document.getElementById("tout-telecharger").onclick = toutTelecharger;
    app.querySelectorAll("[data-theme-choix]").forEach((b) => (b.onclick = () => {
      if (b.dataset.themeChoix === "auto") localStorage.removeItem("theme"); else localStorage.setItem("theme", b.dataset.themeChoix);
      appliquerTheme(); garderPosition(plus);
    }));
    document.getElementById("autre").onclick = () => { conseilIndex = (conseilIndex + 1) % CONSEILS.length; garderPosition(plus); };
  }

  /* ================= Photos hors ligne ================= */
  const toutesPhotos = () => [...new Set(R.map((r) => r.photo).concat(LEGUMES.map((l) => l.photo)))];
  async function photosGardees() {
    if (!("caches" in window)) return 0;
    const c = await caches.open("cuisine-photos");
    const cles = (await c.keys()).map((k) => new URL(k.url).pathname);
    return toutesPhotos().filter((p) => cles.some((k) => k.endsWith("/" + p))).length;
  }
  async function majPhotos() { const el = document.getElementById("etat-photos"); if (el) el.textContent = `Photos gardées : ${await photosGardees()} sur ${toutesPhotos().length}`; }
  async function toutTelecharger() {
    const b = document.getElementById("tout-telecharger");
    if (!("caches" in window)) return;
    b.disabled = true; b.textContent = "Téléchargement…";
    const c = await caches.open("cuisine-photos");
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
      ${entete("Crédits photos", "Photos libres de droits (Wikimedia Commons, Flickr), réduites pour l'appli.", "#/plus")}
      <section class="bloc">
        <ul class="liste-credits">
          ${tous.filter(([, c]) => c).map(([t, c]) => `<li><strong>${esc(t)}</strong><br>${esc(c.auteur)} · <a href="${c.page}" target="_blank" rel="noopener">${esc(c.licence)}</a></li>`).join("")}
        </ul>
      </section>`;
  }

  /* ================= Navigation ================= */
  function router() {
    const brut = location.hash.replace(/^#\/?/, "");
    const h = brut.split("/");
    document.body.classList.remove("mode-etape", "mode-magasin");
    etapeAffichee = null;
    let onglet = "accueil";
    const page = (f, o) => { libererEcran(); if (o) onglet = o; f(); scrollTo(0, 0); sessionStorage.setItem("retour", "#/" + brut); };

    if (h[0] === "r" && parId(h[1])) {
      const r = parId(h[1]);
      if (h[2] === "fin") bravo(r);
      else if (h[2]) etape(r, Math.min(Math.max(1, Number(h[2]) || 1), r.etapes.length));
      else { libererEcran(); fiche(r); }
      onglet = null;
    } else if (h[0] === "c" && COLL[h[1]]) page(() => categorie(COLL[h[1]]));
    else if (h[0] === "recherche") page(recherche);
    else if (h[0] === "frigo") page(frigo);
    else if (h[0] === "favoris") page(pageFavoris, "plus");
    else if (h[0] === "courses" && h[1] === "magasin") page(magasin, "courses");
    else if (h[0] === "courses" && h[1]) page(() => coursesAjouter(h[1]), "courses");
    else if (h[0] === "courses") page(courses, "courses");
    else if (h[0] === "semaine") page(semainePage, "semaine");
    else if (h[0] === "gouts") page(gouts, "semaine");
    else if (h[0] === "legumes" && h[1] && LEGUMES.find((l) => l.id === h[1])) page(() => ficheLegume(LEGUMES.find((l) => l.id === h[1])), "plus");
    else if (h[0] === "legumes") page(guideLegumes, "plus");
    else if (h[0] === "surgele-congele") page(surgeleCongele, "plus");
    else if (h[0] === "plus" || h[0] === "conseil") page(plus, "plus");
    else if (h[0] === "credits") page(credits, "plus");
    else page(accueil);
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("actif", a.dataset.tab === onglet));
  }
  addEventListener("hashchange", () => { document.querySelectorAll(".toast").forEach((t) => t.remove()); router(); });
  router();
  verifierMinuteur();

  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();

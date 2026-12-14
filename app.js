(function () {
  "use strict";

  const app = document.getElementById("app");
  const R = window.RECETTES;
  const CREDITS = window.CREDITS || {};

  /* ---------- Thème clair / sombre ---------- */
  const mq = matchMedia("(prefers-color-scheme: dark)");
  function themeActuel() {
    return localStorage.getItem("theme") || (mq.matches ? "dark" : "light");
  }
  function appliquerTheme() {
    document.documentElement.dataset.theme = themeActuel();
  }
  mq.addEventListener("change", appliquerTheme);
  appliquerTheme();

  const ICONE_RETOUR = '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
  const ICONE_FERMER = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const LEGUMES_PRINCIPAUX = (r) => r.ingredients.filter((i) => i.produit && (r.categorie === "desserts" ? SAISON.fruits[i.produit] : SAISON.legumes[i.produit]) && i.produit !== "oignon" && i.produit !== "pomme de terre");
  const CATEGORIES = [
    { id: "petitdej", titre: "Petits-déjeuners", court: "Petit-déj", note: "Petit-déjeuner" },
    { id: "quotidien", titre: "Repas du quotidien", court: "Quotidien", note: "" },
    { id: "saison", titre: "Soupes et plats de saison", court: "Saison", note: "" },
    { id: "desserts", titre: "Desserts et goûters", court: "Desserts", note: "Dessert" },
    { id: "plaisir", titre: "Pour se faire plaisir", court: "Plaisir", note: "Gourmand, et c'est assumé" },
    { id: "fetes", titre: "Fêtes", court: "Fêtes", note: "Pour les fêtes" },
    { id: "apero", titre: "Apéro", court: "Apéro", note: "Pour l'apéro" },
    { id: "boissons", titre: "Boissons", court: "Boissons", note: "Boisson" },
  ];
  const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const FILTRES = [
    { id: "rapide", titre: "Rapide", test: (r) => r.duree <= 20 },
    { id: "vege", titre: "Végé", test: (r) => !!r.vege },
    { id: "pour4", titre: "Pour 4", test: (r) => (r.pour || 1) >= 4 },
    { id: "leger", titre: "Léger", test: (r) => !!r.leger },
    { id: "sansalcool", titre: "Sans alcool", test: (r) => !r.alcool, seulement: "boissons" },
  ];
  // Fêtes : période où elles sont mises en avant (mois-jour de début et de fin).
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
  const estDessert = (r) => !equilibre(r);
  const fmtDuree = (m) => (m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : ""));
  const filtresActifs = () => { try { return JSON.parse(sessionStorage.getItem("filtres")) || []; } catch (e) { return []; } };
  const appliquerFiltres = (liste) => {
    const fs = filtresActifs();
    return liste.filter((r) => FILTRES.every((f) => !fs.includes(f.id) || (f.seulement && f.seulement !== r.categorie) || f.test(r)));
  };
  const etiquettes = (r) => FILTRES.filter((f) => !f.seulement && f.test(r)).map((f) => f.titre)
    .concat(r.categorie === "boissons" ? [r.alcool ? "Avec alcool" : "Sans alcool"] : []);
  const deSaison = (r) => LEGUMES_PRINCIPAUX(r).some((i) => estDeSaison(i.produit));
  const ingSaison = (i) => i.produit && estDeSaison(i.produit);
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  /* ---------- Mémoire du téléphone ---------- */
  const lire = (cle, defaut) => { try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; } };
  const ecrire = (cle, v) => localStorage.setItem(cle, JSON.stringify(v));
  const getPortions = () => Number(localStorage.getItem("portions")) || 1;
  const setPortions = (p) => localStorage.setItem("portions", p);
  const semaine = () => lire("semaine", []).filter((id) => R.some((r) => r.id === id));
  function basculerSemaine(id) {
    const s = semaine();
    ecrire("semaine", s.includes(id) ? s.filter((x) => x !== id) : s.concat(id));
  }

  /* ---------- Quantités ---------- */
  function formatQte(q, u, portions) {
    let v = q * portions;
    if ((u === "g" || u === "cl") && v > 20) v = Math.round(v / 5) * 5;
    else if (portions % 1 !== 0) v = Math.max(0.5, Math.round(v * 2) / 2);
    let n;
    if (v === 0.5) n = "½";
    else if (v === 0.25) n = "¼";
    else if (v % 1 === 0.5) n = Math.floor(v) + " ½";
    else n = String(Math.round(v * 10) / 10).replace(".", ",");
    return u ? n + " " + u : n;
  }

  /* ---------- Écran 1 : Accueil (et pages de catégorie) ---------- */
  function carteHTML(r) {
    const et = etiquettes(r);
    return `
      <a class="carte" href="#/r/${r.id}">
        <div class="carte-photo">
          <img src="${r.photo}" alt="" onerror="this.remove()" loading="lazy">
          <span class="pastilles">
            ${deSaison(r) ? '<span class="pastille-saison">De saison</span>' : ""}
            ${r.vege && r.categorie !== "boissons" ? '<span class="pastille-vege">Végé</span>' : ""}
          </span>
          <span class="duree">${fmtDuree(r.duree)} · ${DIFFICULTE[r.difficulte || 1]}${r.pour ? " · pour " + r.pour : ""}</span>
        </div>
        <div class="carte-texte">
          <h2>${esc(r.titre)}</h2>
          <ul class="trio">
            ${equilibre(r) ? `
            <li class="leg">${esc(r.legume)}</li>
            <li>${esc(r.proteine)}</li>
            <li>${esc(r.feculent)}</li>` : `<li class="plaisir">${esc(CAT[r.categorie].court)}</li>`}
          </ul>
          ${et.length ? `<p class="etiquettes">${et.map(esc).join(" · ")}</p>` : ""}
        </div>
      </a>`;
  }

  function barreFiltres(cat) {
    const fs = filtresActifs();
    return `
      <div class="filtres" aria-label="Filtres">
        ${FILTRES.filter((f) => !f.seulement || f.seulement === cat).map((f) => `
          <button class="puce ${fs.includes(f.id) ? "oui" : ""}" data-filtre="${f.id}" aria-pressed="${fs.includes(f.id)}">${fs.includes(f.id) ? "✓ " : ""}${f.titre}</button>`).join("")}
      </div>`;
  }

  function brancherFiltres(redessiner) {
    app.querySelectorAll("[data-filtre]").forEach((b) => (b.onclick = () => {
      const fs = filtresActifs(), id = b.dataset.filtre;
      sessionStorage.setItem("filtres", JSON.stringify(fs.includes(id) ? fs.filter((x) => x !== id) : fs.concat(id)));
      const y = Math.min(scrollY, document.querySelector(".filtres").offsetTop);
      redessiner(); scrollTo(0, y);
    }));
  }

  const vide = `<p class="vide" style="margin:0 20px">Aucune recette avec ces filtres. Enlève-en un pour voir plus d'idées.</p>`;

  function banniereFete() {
    const id = prochaineFete(); if (!id) return "";
    const f = FETES.find((x) => x.id === id), l = R.filter((r) => r.fete === id);
    return `<a class="banniere-fete" href="#/c/fetes">
      <img src="${l[0].photo}" alt="" loading="lazy">
      <span><strong>${f.emoji} ${f.titre} approche</strong>${l.length} idées pour les fêtes</span>
    </a>`;
  }

  function accueil() {
    const heure = new Date().getHours();
    const moment = heure < 15 ? "ce midi" : "ce soir";
    const autres = CATEGORIES.filter((c) => c.id !== "quotidien" && R.some((r) => r.categorie === c.id));
    const liste = appliquerFiltres(R.filter((r) => r.categorie === "quotidien"));
    app.innerHTML = `
      <header class="entete">
        <div>
          <h1>Recettes</h1>
          <p>Qu'est-ce qu'on mange ${moment} ?</p>
        </div>
      </header>
      ${banniereFete()}
      <nav class="vignettes" aria-label="Autres catégories">
        ${autres.map((c) => {
          const r0 = R.find((r) => r.categorie === c.id);
          return `<a class="vignette" href="#/c/${c.id}"><img src="${r0.photo}" alt="" loading="lazy"><span>${c.titre}</span></a>`;
        }).join("")}
      </nav>
      ${barreFiltres("quotidien")}
      <section class="liste">${liste.length ? liste.map(carteHTML).join("") : vide}</section>
      <p class="credits">Photos libres de droits · <a href="#/credits">crédits</a></p>`;
    brancherFiltres(accueil);
  }

  function prochaineFete() {
    const d = new Date(), j = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const dedans = (f) => f.debut && (f.debut <= f.fin ? j >= f.debut && j <= f.fin : j >= f.debut || j <= f.fin);
    const f = FETES.find((x) => dedans(x) && R.some((r) => r.fete === x.id));
    return f ? f.id : null;
  }

  function categorie(c) {
    const liste = appliquerFiltres(R.filter((r) => r.categorie === c.id));
    let corps;
    if (c.id === "fetes") {
      const p = prochaineFete();
      const ordre = FETES.slice().sort((a, b) => (b.id === p) - (a.id === p));
      corps = ordre.map((f) => {
        const l = liste.filter((r) => r.fete === f.id);
        return l.length ? `<h2 class="sous-titre">${f.titre}${f.id === p ? ' <span class="bientot-fete">C\'est bientôt !</span>' : ""}</h2><section class="liste">${l.map(carteHTML).join("")}</section>` : "";
      }).join("") || vide;
    } else {
      corps = liste.length ? `<section class="liste">${liste.map(carteHTML).join("")}</section>` : vide;
    }
    app.innerHTML = `
      <header class="entete">
        <a class="bouton-rond" href="#/" aria-label="Retour">${ICONE_RETOUR}</a>
        <div style="flex:1;margin-left:14px"><h1 class="h1-cat">${c.titre}</h1></div>
      </header>
      ${barreFiltres(c.id)}
      ${corps}
      ${c.id === "boissons" ? '<p class="credits">L\'abus d\'alcool est dangereux pour la santé. À consommer avec modération.</p>' : ""}`;
    brancherFiltres(() => categorie(c));
  }

  /* ---------- Écran 2 : Fiche recette ---------- */
  function fiche(r) {
    const base = r.pour || 1;
    let portions = r.pour || getPortions();
    const c = CREDITS[r.id];

    function dessiner() {
      app.innerHTML = `
        <div class="fiche-photo">
          <img src="${r.photo}" alt="" onerror="this.remove()">
          <a class="bouton-rond" href="${r.categorie === "quotidien" ? "#/" : "#/c/" + r.categorie}" aria-label="Retour">${ICONE_RETOUR}</a>
        </div>
        <article class="fiche">
          <h1>${esc(r.titre)}</h1>
          <p class="infos">${fmtDuree(r.duree)} · ${r.etapes.length} étapes · ${DIFFICULTE[r.difficulte || 1]}${etiquettes(r).length ? " · " + etiquettes(r).join(" · ") : ""}</p>
          ${r.alcool ? '<p class="materiel">Contient de l\'alcool. À consommer avec modération.</p>' : ""}

          ${estDessert(r) ? `
          <div class="note-plaisir"><strong>${esc(CAT[r.categorie].note)}</strong>${r.pourquoi ? esc(r.pourquoi) : ""}</div>` : `
          <div class="assiette" aria-hidden="true">
            <div class="p-leg">½ ${esc(r.legume)}</div>
            <div class="p-pro">¼ ${esc(r.proteine)}</div>
            <div class="p-fec">¼ ${esc(r.feculent)}</div>
          </div>
          <p class="legende">${r.pourquoi ? esc(r.pourquoi) : "Ton assiette : moitié légumes, un quart protéine, un quart féculent."}</p>`}
          ${r.materiel ? `<p class="materiel"><strong>Matériel :</strong> ${esc(r.materiel)}</p>` : ""}

          <div class="portions">
            <h2>Ingrédients</h2>
            <div class="compteur">
              <button id="moins" aria-label="Moins de portions">−</button>
              <span>${portions} pers.</span>
              <button id="plus" aria-label="Plus de portions">+</button>
            </div>
          </div>
          <ul class="ingredients">
            ${r.ingredients.map((i) => `
              <li class="${ingSaison(i) ? "saison" : ""}">
                <span class="qte">${formatQte(i.q, i.u, portions / base)}</span>
                <span class="nom">${esc(i.nom)}${ingSaison(i) ? ' <span class="badge-saison">de saison</span>' : ""}</span>
              </li>`).join("")}
            <li><span class="qte">&nbsp;</span><span class="nom">sel, poivre</span></li>
          </ul>

          <h2>Les étapes</h2>
          <ol class="etapes-apercu">
            ${r.etapes.map((e) => `<li>${esc(e.texte)}${e.minutes ? ` <strong>(${e.minutes} min)</strong>` : ""}</li>`).join("")}
          </ol>
        </article>
        <div class="fiche" style="padding-top:0">
          <button class="gros-bouton secondaire" id="ajout">
            ${semaine().includes(r.id) ? "✓ Dans mes courses de la semaine" : "+ Ajouter à mes courses"}
          </button>
        </div>
        <div class="barre-action">
          <a class="gros-bouton" href="#/r/${r.id}/1">Commencer la recette</a>
        </div>
        ${c ? `<p class="credits">Photo : ${esc(c.auteur)}, <a href="${c.page}" target="_blank" rel="noopener">${esc(c.licence)}</a> (Wikimedia Commons)</p>` : ""}`;

      document.getElementById("ajout").onclick = () => { basculerSemaine(r.id); sauver(); };
      document.getElementById("moins").onclick = () => { if (portions > 1) { portions--; sauver(); } };
      document.getElementById("plus").onclick = () => { if (portions < 12) { portions++; sauver(); } };
    }
    function sauver() {
      if (!r.pour) setPortions(portions);
      const y = scrollY; dessiner(); scrollTo(0, y);
    }
    dessiner();
    scrollTo(0, 0);
  }

  /* ---------- Mode pas à pas + minuteur ---------- */
  let minuteur = null; // { reste, fin, intervalle, enPause }
  let verrouEcran = null;

  async function garderEcranAllume() {
    try { if ("wakeLock" in navigator && !verrouEcran) verrouEcran = await navigator.wakeLock.request("screen"); } catch (e) {}
  }
  function libererEcran() { if (verrouEcran) { verrouEcran.release(); verrouEcran = null; } }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && document.body.classList.contains("mode-etape")) { verrouEcran = null; garderEcranAllume(); }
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

  function arreterMinuteur() {
    if (minuteur) clearInterval(minuteur.intervalle);
    minuteur = null;
  }

  function etape(r, n) {
    arreterMinuteur();
    document.body.classList.add("mode-etape");
    garderEcranAllume();
    const e = r.etapes[n - 1];
    const total = r.etapes.length;
    const derniere = n === total;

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

    if (e.minutes) brancherMinuteur(e.minutes * 60);
  }

  function brancherMinuteur(secondes) {
    const boite = document.getElementById("minuteur");
    const temps = document.getElementById("temps");
    const lancer = document.getElementById("lancer");
    const plus1 = document.getElementById("plus1");
    let reste = secondes, fin = 0, enCours = false, intervalle = null;

    const afficher = () => {
      const s = Math.max(0, Math.ceil(reste));
      temps.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    };
    const tic = () => {
      reste = (fin - Date.now()) / 1000;
      if (reste <= 0) {
        reste = 0; clearInterval(intervalle); enCours = false;
        boite.classList.add("fini");
        temps.textContent = "C'est l'heure !";
        lancer.textContent = "OK";
        sonnerie();
      } else afficher();
    };
    lancer.onclick = () => {
      if (boite.classList.contains("fini")) {
        boite.classList.remove("fini"); reste = secondes; afficher(); lancer.textContent = "Lancer"; return;
      }
      if (enCours) {
        clearInterval(intervalle); enCours = false; lancer.textContent = "Reprendre";
      } else {
        fin = Date.now() + reste * 1000; enCours = true; lancer.textContent = "Pause";
        intervalle = setInterval(tic, 250);
      }
      minuteur = { intervalle };
    };
    plus1.onclick = () => {
      if (boite.classList.contains("fini")) { boite.classList.remove("fini"); reste = 0; lancer.textContent = "Lancer"; }
      reste += 60; if (enCours) fin += 60000; afficher();
    };
  }

  function bravo(r) {
    document.body.classList.add("mode-etape");
    app.innerHTML = `
      <section class="etape">
        <div class="etape-texte" style="text-align:center">
          <p style="font-size:64px">🍽️</p>
          <p>Bon appétit !</p>
          <p style="font-size:22px;color:var(--texte-doux)">${estDessert(r) ? "Profite bien, tu l'as bien mérité !" : "Tu viens de cuisiner une assiette équilibrée."}</p>
        </div>
        <a class="gros-bouton" href="#/">Retour aux idées</a>
      </section>`;
    libererEcran();
  }

  /* ---------- Écran 3 : Liste de courses ---------- */
  const RAYONS = [
    { id: "legumes", titre: "Fruits et légumes" },
    { id: "frais", titre: "Rayon frais" },
    { id: "surgeles", titre: "Surgelés" },
    { id: "epicerie", titre: "Épicerie" },
  ];
  const pluriel = (m) => (/[sx]$/.test(m) ? m : m + "s");

  function calculerListe() {
    const p = getPortions();
    const lignes = {};
    const placard = {};
    semaine().forEach((id) => {
      const r = R.find((x) => x.id === id);
      r.ingredients.forEach((i) => {
        if (i.rayon === "placard") { placard[i.achat || i.nom] = true; return; }
        const nom = i.achat || i.nom;
        const cle = nom + "|" + i.u;
        if (!lignes[cle]) lignes[cle] = { cle, nom, u: i.u, q: 0, rayon: i.rayon, saison: ingSaison(i) };
        lignes[cle].q += i.q * (r.pour ? 1 : p);
      });
    });
    lire("fruits", []).forEach((f) => {
      const cle = "fruit|" + f;
      lignes[cle] = { cle, nom: pluriel(f) + " (pour les desserts)", u: "", q: 0, rayon: "legumes", saison: estDeSaison(f) };
    });
    return { lignes: Object.values(lignes), placard: Object.keys(placard) };
  }

  function courses() {
    const sel = semaine();
    const coches = lire("coches", {});
    const fruits = lire("fruits", []);
    const { lignes, placard } = calculerListe();
    const p = getPortions();
    const mois = new Date().getMonth() + 1;

    const ligneHTML = (l) => `
      <li>
        <label class="case ${coches[l.cle] ? "fait" : ""} ${l.saison ? "saison" : ""}">
          <input type="checkbox" data-cle="${esc(l.cle)}" ${coches[l.cle] ? "checked" : ""}>
          <span class="coche" aria-hidden="true"></span>
          <span class="texte">${esc(l.nom.charAt(0).toUpperCase() + l.nom.slice(1))}${l.saison ? ' <span class="badge-saison">de saison</span>' : ""}</span>
          ${l.q ? `<span class="qte-droite">${formatQte(l.q, l.u, 1)}</span>` : ""}
        </label>
      </li>`;

    app.innerHTML = `
      <header class="entete"><div><h1>Courses</h1><p>Ta liste se fait toute seule.</p></div></header>

      <section class="bloc">
        <h2>1. Tes repas de la semaine</h2>
        ${CATEGORIES.map((c) => {
          const liste = R.filter((r) => r.categorie === c.id);
          return liste.length ? `
          <h3 class="rayon">${c.titre}</h3>
          <ul class="choix-recettes">
            ${liste.map((r) => `
              <li>
                <button class="choix ${sel.includes(r.id) ? "oui" : ""}" data-id="${r.id}" aria-pressed="${sel.includes(r.id)}">
                  <img src="${r.photo}" alt="" onerror="this.remove()">
                  <span>${esc(r.titre)}${r.pour ? `<small>pour ${r.pour}</small>` : ""}</span>
                  <span class="rond" aria-hidden="true"></span>
                </button>
              </li>`).join("")}
          </ul>` : "";
        }).join("")}
        <div class="portions">
          <h3>Pour combien ?<small>(recettes pour 1)</small></h3>
          <div class="compteur">
            <button id="moins" aria-label="Moins de portions">−</button>
            <span>${p} pers.</span>
            <button id="plus" aria-label="Plus de portions">+</button>
          </div>
        </div>
      </section>

      <section class="bloc">
        <h2>2. Un fruit de saison pour le dessert</h2>
        <div class="puces">
          ${fruitsDuMois(mois).map((f) => `
            <button class="puce ${fruits.includes(f) ? "oui" : ""}" data-fruit="${f}" aria-pressed="${fruits.includes(f)}">
              ${fruits.includes(f) ? "✓ " : "+ "}${f}
            </button>`).join("")}
        </div>
      </section>

      <section class="bloc">
        <h2>3. Ta liste</h2>
        ${lignes.length === 0 ? `<p class="vide">Coche au moins un repas au-dessus et ta liste apparaît ici.</p>` : `
          ${RAYONS.map((ry) => {
            const l = lignes.filter((x) => x.rayon === ry.id);
            return l.length ? `<h3 class="rayon">${ry.titre}</h3><ul class="liste-courses">${l.map(ligneHTML).join("")}</ul>` : "";
          }).join("")}
          ${placard.length ? `
            <h3 class="rayon">À vérifier dans le placard</h3>
            <ul class="liste-courses">${placard.map((n) => ligneHTML({ cle: "placard|" + n, nom: n, q: 0 })).join("")}</ul>` : ""}
          <button class="gros-bouton secondaire" id="nouvelle">Nouvelle semaine</button>
        `}
      </section>`;

    app.querySelectorAll(".choix").forEach((b) => (b.onclick = () => { basculerSemaine(b.dataset.id); garderPosition(courses); }));
    app.querySelectorAll(".puce").forEach((b) => (b.onclick = () => {
      const f = b.dataset.fruit, liste = lire("fruits", []);
      ecrire("fruits", liste.includes(f) ? liste.filter((x) => x !== f) : liste.concat(f));
      garderPosition(courses);
    }));
    app.querySelectorAll(".liste-courses input").forEach((c) => (c.onchange = () => {
      const co = lire("coches", {});
      if (c.checked) co[c.dataset.cle] = true; else delete co[c.dataset.cle];
      ecrire("coches", co);
      c.closest(".case").classList.toggle("fait", c.checked);
    }));
    document.getElementById("moins").onclick = () => { if (p > 1) { setPortions(p - 1); garderPosition(courses); } };
    document.getElementById("plus").onclick = () => { if (p < 6) { setPortions(p + 1); garderPosition(courses); } };
    const nv = document.getElementById("nouvelle");
    if (nv) nv.onclick = () => {
      if (confirm("Vider la liste et recommencer une nouvelle semaine ?")) {
        ecrire("semaine", []); ecrire("coches", {}); ecrire("fruits", []); courses(); scrollTo(0, 0);
      }
    };
  }

  function garderPosition(f) { const y = scrollY; f(); scrollTo(0, y); }

  /* ---------- Écran 4 : Conseil ---------- */
  const ASSIETTE_SVG = `
    <svg class="assiette-svg" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" class="bord"/>
      <path d="M100 100 L100 18 A82 82 0 0 0 100 182 Z" class="leg"/>
      <path d="M100 100 L100 18 A82 82 0 0 1 182 100 Z" class="pro"/>
      <path d="M100 100 L182 100 A82 82 0 0 1 100 182 Z" class="fec"/>
      <text x="58" y="106">Légumes</text>
      <text x="141" y="70">Protéine</text>
      <text x="141" y="138">Féculent</text>
    </svg>`;

  let conseilIndex = null;
  function conseil() {
    if (conseilIndex == null) conseilIndex = conseilDuJour();
    const c = CONSEILS[conseilIndex];
    const mois = new Date().getMonth() + 1;
    app.innerHTML = `
      <header class="entete"><div><h1>Plus</h1><p>Conseil, saison et réglages.</p></div></header>
      <section class="bloc">
        <h2>Le conseil du jour</h2>
        <div class="carte-conseil">
          ${ASSIETTE_SVG}
          <h2>${esc(c.titre)}</h2>
          <p>${esc(c.texte)}</p>
        </div>
        <button class="gros-bouton secondaire" id="autre">Un autre conseil</button>
      </section>
      <section class="bloc">
        <h2>De saison en ${MOIS[mois - 1]}</h2>
        <h3 class="rayon">Légumes</h3>
        <div class="puces">${legumesDuMois(mois).map((l) => `<span class="puce oui">${l}</span>`).join("")}</div>
        <h3 class="rayon">Fruits</h3>
        <div class="puces">${fruitsDuMois(mois).map((f) => `<span class="puce oui">${f}</span>`).join("")}</div>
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
      <p class="credits"><a href="#/credits">Crédits photos</a> · Sans pub, sans compte. Tout reste dans ton téléphone.</p>`;
    majPhotos();
    document.getElementById("tout-telecharger").onclick = toutTelecharger;
    app.querySelectorAll("[data-theme-choix]").forEach((b) => (b.onclick = () => {
      if (b.dataset.themeChoix === "auto") localStorage.removeItem("theme"); else localStorage.setItem("theme", b.dataset.themeChoix);
      appliquerTheme(); garderPosition(conseil);
    }));
    document.getElementById("autre").onclick = () => {
      conseilIndex = (conseilIndex + 1) % CONSEILS.length;
      conseil();
    };
  }

  /* ---------- Ma semaine (arrive à l'étape 3) ---------- */
  function semainePage() {
    app.innerHTML = `
      <header class="entete"><div><h1>Ma semaine</h1><p>Ton planning de 7 jours.</p></div></header>
      <section class="bloc">
        <div class="carte-conseil">
          <h2>Bientôt ici</h2>
          <p>Ton planning de la semaine (petit-déjeuner, midi et soir) arrive à l'étape 3. En attendant, choisis tes recettes dans l'onglet Recettes.</p>
        </div>
        <a class="gros-bouton" href="#/">Voir les recettes</a>
      </section>`;
  }

  /* ---------- Photos hors ligne ---------- */
  async function photosGardees() {
    if (!("caches" in window)) return 0;
    const c = await caches.open("cuisine-photos");
    const cles = (await c.keys()).map((k) => new URL(k.url).pathname);
    return R.filter((r) => cles.some((p) => p.endsWith("/" + r.photo))).length;
  }
  async function majPhotos() {
    const el = document.getElementById("etat-photos");
    if (el) el.textContent = `Photos gardées : ${await photosGardees()} sur ${R.length}`;
  }
  async function toutTelecharger() {
    const b = document.getElementById("tout-telecharger");
    if (!("caches" in window)) return;
    b.disabled = true; b.textContent = "Téléchargement…";
    const c = await caches.open("cuisine-photos");
    for (const r of R) {
      try { if (!(await c.match(r.photo))) { const rep = await fetch(r.photo); if (rep.ok) await c.put(r.photo, rep); } } catch (e) {}
      majPhotos();
    }
    b.disabled = false; b.textContent = "Tout télécharger";
    majPhotos();
  }

  /* ---------- Crédits photos ---------- */
  function credits() {
    app.innerHTML = `
      <header class="entete">
        <div><h1>Crédits photos</h1><p>Photos libres de droits (Wikimedia Commons, Flickr), réduites pour l'appli.</p></div>
      </header>
      <section class="bloc">
        <ul class="liste-credits">
          ${R.map((r) => {
            const c = CREDITS[r.id];
            return c ? `<li><strong>${esc(r.titre)}</strong><br>${esc(c.auteur)} · <a href="${c.page}" target="_blank" rel="noopener">${esc(c.licence)}</a></li>` : "";
          }).join("")}
        </ul>
        <a class="gros-bouton secondaire" href="#/plus">Retour</a>
      </section>`;
    scrollTo(0, 0);
  }

  /* ---------- Navigation ---------- */
  function router() {
    const h = location.hash.replace(/^#\/?/, "").split("/");
    document.body.classList.remove("mode-etape");
    arreterMinuteur();
    let onglet = "recettes";

    if (h[0] === "r" && R.find((x) => x.id === h[1])) {
      const r = R.find((x) => x.id === h[1]);
      if (h[2] === "fin") bravo(r);
      else if (h[2]) etape(r, Math.min(Math.max(1, Number(h[2]) || 1), r.etapes.length));
      else { libererEcran(); fiche(r); }
    } else if (h[0] === "c" && CAT[h[1]]) {
      libererEcran();
      categorie(CAT[h[1]]);
      scrollTo(0, 0);
    } else if (h[0] === "courses") {
      onglet = "courses";
      courses();
      scrollTo(0, 0);
    } else if (h[0] === "semaine") {
      onglet = "semaine";
      semainePage();
      scrollTo(0, 0);
    } else if (h[0] === "plus" || h[0] === "conseil") {
      onglet = "plus";
      conseil();
      scrollTo(0, 0);
    } else if (h[0] === "credits") {
      onglet = "plus";
      credits();
    } else {
      libererEcran();
      accueil();
      scrollTo(0, 0);
    }
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("actif", a.dataset.tab === onglet));
  }
  addEventListener("hashchange", router);
  router();

  /* ---------- Hors ligne ---------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();

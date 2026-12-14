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

  const ICONE_LUNE = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const ICONE_SOLEIL = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const ICONE_RETOUR = '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
  const ICONE_FERMER = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const deSaison = (r) => r.ingredients.some((i) => i.saison && i.rayon === "legumes");

  /* ---------- Quantités ---------- */
  function formatQte(q, u, portions) {
    const v = q * portions;
    let n;
    if (v === 0.5) n = "½";
    else if (v === 0.25) n = "¼";
    else if (v % 1 === 0.5) n = Math.floor(v) + " ½";
    else n = String(Math.round(v * 10) / 10).replace(".", ",");
    return u ? n + " " + u : n;
  }

  /* ---------- Écran 1 : Accueil ---------- */
  function accueil() {
    const heure = new Date().getHours();
    const moment = heure < 15 ? "ce midi" : "ce soir";
    app.innerHTML = `
      <header class="entete">
        <div>
          <h1>Cuisine</h1>
          <p>Qu'est-ce qu'on mange ${moment} ?</p>
        </div>
        <button class="bouton-rond" id="theme" aria-label="Changer de thème">
          ${themeActuel() === "dark" ? ICONE_SOLEIL : ICONE_LUNE}
        </button>
      </header>
      <section class="liste">
        ${R.map((r) => `
          <a class="carte" href="#/r/${r.id}">
            <div class="carte-photo">
              <img src="${r.photo}" alt="" loading="lazy">
              ${deSaison(r) ? '<span class="pastille-saison">De saison</span>' : ""}
              <span class="duree">${r.duree} min</span>
            </div>
            <div class="carte-texte">
              <h2>${esc(r.titre)}</h2>
              <ul class="trio">
                <li class="leg">${esc(r.legume)}</li>
                <li>${esc(r.proteine)}</li>
                <li>${esc(r.feculent)}</li>
              </ul>
            </div>
          </a>`).join("")}
      </section>
      <p class="credits">Photos : Wikimedia Commons, voir chaque recette.</p>`;
    document.getElementById("theme").onclick = () => {
      localStorage.setItem("theme", themeActuel() === "dark" ? "light" : "dark");
      appliquerTheme();
      accueil();
    };
  }

  /* ---------- Écran 2 : Fiche recette ---------- */
  function fiche(r) {
    let portions = Number(localStorage.getItem("portions")) || 1;
    const c = CREDITS[r.id];

    function dessiner() {
      app.innerHTML = `
        <div class="fiche-photo">
          <img src="${r.photo}" alt="">
          <a class="bouton-rond" href="#/" aria-label="Retour">${ICONE_RETOUR}</a>
        </div>
        <article class="fiche">
          <h1>${esc(r.titre)}</h1>
          <p class="infos">${r.duree} min · ${r.etapes.length} étapes</p>

          <div class="assiette" aria-hidden="true">
            <div class="p-leg">½ ${esc(r.legume)}</div>
            <div class="p-pro">¼ ${esc(r.proteine)}</div>
            <div class="p-fec">¼ ${esc(r.feculent)}</div>
          </div>
          <p class="legende">Ton assiette : moitié légumes, un quart protéine, un quart féculent.</p>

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
              <li class="${i.saison ? "saison" : ""}">
                <span class="qte">${formatQte(i.q, i.u, portions)}</span>
                <span class="nom">${esc(i.nom)}</span>
              </li>`).join("")}
            <li><span class="qte">&nbsp;</span><span class="nom">sel, poivre</span></li>
          </ul>

          <h2>Les étapes</h2>
          <ol class="etapes-apercu">
            ${r.etapes.map((e) => `<li>${esc(e.texte)}${e.minutes ? ` <strong>(${e.minutes} min)</strong>` : ""}</li>`).join("")}
          </ol>
        </article>
        <div class="barre-action">
          <a class="gros-bouton" href="#/r/${r.id}/1">Commencer la recette</a>
        </div>
        ${c ? `<p class="credits">Photo : ${esc(c.auteur)}, <a href="${c.page}" target="_blank" rel="noopener">${esc(c.licence)}</a> (Wikimedia Commons)</p>` : ""}`;

      document.getElementById("moins").onclick = () => { if (portions > 1) { portions--; sauver(); } };
      document.getElementById("plus").onclick = () => { if (portions < 6) { portions++; sauver(); } };
    }
    function sauver() {
      localStorage.setItem("portions", portions);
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
          <p style="font-size:22px;color:var(--texte-doux)">Tu viens de cuisiner une assiette équilibrée.</p>
        </div>
        <a class="gros-bouton" href="#/">Retour aux idées</a>
      </section>`;
    libererEcran();
  }

  /* ---------- Écrans 3 et 4 : prévus pour l'étape 2 ---------- */
  function bientot(titre, texte) {
    app.innerHTML = `<section class="bientot"><h1>${titre}</h1><p>${texte}</p></section>`;
  }

  /* ---------- Navigation ---------- */
  function router() {
    const h = location.hash.replace(/^#\/?/, "").split("/");
    document.body.classList.remove("mode-etape");
    arreterMinuteur();
    let onglet = "idees";

    if (h[0] === "r" && R.find((x) => x.id === h[1])) {
      const r = R.find((x) => x.id === h[1]);
      if (h[2] === "fin") bravo(r);
      else if (h[2]) etape(r, Math.min(Math.max(1, Number(h[2]) || 1), r.etapes.length));
      else { libererEcran(); fiche(r); }
    } else if (h[0] === "courses") {
      onglet = "courses";
      bientot("Liste de courses", "Arrive à l'étape 2 : tu cocheras tes recettes de la semaine et la liste se fera toute seule.");
    } else if (h[0] === "conseil") {
      onglet = "conseil";
      bientot("Conseil", "Arrive à l'étape 2 : un petit conseil simple chaque jour.");
    } else {
      libererEcran();
      accueil();
      scrollTo(0, 0);
    }
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("actif", a.dataset.tab === onglet));
  }
  addEventListener("hashchange", router);
  router();
})();

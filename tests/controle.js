// Contrôle complet de l'appli, lancé par GitHub avant chaque mise en ligne.
// Si une seule vérification échoue, la nouvelle version n'est pas publiée.
// En local : python3 -m http.server 8765 (dans le dossier de l'appli), puis node tests/controle.js
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.URL || 'http://localhost:8765/';
let axeChemin; try { axeChemin = require.resolve('axe-core/axe.min.js'); } catch (e) { axeChemin = process.env.AXE; }
const axeSrc = axeChemin ? fs.readFileSync(axeChemin, 'utf8') : null;
const erreurs = [];
const verif = (ok, msg) => { if (!ok) erreurs.push(msg); console.log((ok ? '  ok  ' : '  ÉCHEC  ') + msg); };
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const ECRANS = ['', 'manger/petitdej', 'manger/repas', 'manger/gouter', 'manger/apero', 'stock', 'semaine', 'courses', 'courses/magasin', 'plus', 'reglages', 'saison', 'recettes', 'c/fetes', 'c/cocktail', 'c/flemme', 'c/plat', 'frigo', 'legumes', 'cuissons', 'legumes/epinards', 'surgele-congele', 'favoris', 'recherche', 'credits', 'r/pates-tomate-carotte', 'r/parmentier-thon', 'courses/flemme', 'courses/frigo', 'courses/saison', 'stock', 'avec', 'r/dhal-lentilles', 'r/dhal-lentilles/1', 'r/mojito'];

async function nouvellePage(b, theme) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, colorScheme: theme, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.erreurs = []; p.on('pageerror', (e) => p.erreurs.push(e.message));
  // Open Food Facts simulé : le test ne dépend pas d'Internet.
  await ctx.route(/openfoodfacts/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name_fr: 'Pâtes complètes' } }) }));
  await p.goto(URL); await p.evaluate((t) => { localStorage.clear(); localStorage.setItem('theme', t); }, theme); await p.reload();
  await p.click('#ok');
  await p.evaluate(() => localStorage.setItem('alerteVue', '"non"')); // l'alerte d'ouverture a son propre test
  return { ctx, p };
}

(async () => {
  const b = await chromium.launch();
  for (const theme of ['light', 'dark']) {
    console.log(`\n== Tous les écrans (${theme === 'light' ? 'clair' : 'sombre'})`);
    const { ctx, p } = await nouvellePage(b, theme);
    await p.evaluate((st) => localStorage.setItem('stock', JSON.stringify(st)), [{ id: 'a', nom: 'Œufs', n: 6, date: jour(1) }, { id: 'b', nom: 'Lentilles corail', n: 1, date: '' }, { id: 'c', nom: 'Épinards', n: 1, date: '' }]);
    for (const r of ECRANS) {
      await p.goto(URL + '#/' + r); await p.waitForTimeout(300);
      const largeur = await p.evaluate(() => document.documentElement.scrollWidth);
      const vide = await p.evaluate(() => document.getElementById('app').innerText.trim().length < 10);
      verif(!vide && largeur <= 412, `#/${r} s'affiche (largeur ${largeur}px)`);
      if (axeSrc) {
        await p.addScriptTag({ content: axeSrc });
        const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((x) => x.id + ' : ' + x.nodes[0].target.join(' ')));
        verif(!v.length, `#/${r} accessibilité ${v.length ? '— ' + v.join(' ; ') : ''}`);
      }
    }
    verif(!p.erreurs.length, 'aucune erreur JavaScript ' + p.erreurs.join(' | '));
    await ctx.close();
  }

  console.log('\n== Mon stock, recettes et courses');
  const { ctx, p } = await nouvellePage(b, 'light');
  await p.goto(URL + '#/courses');
  const avant = await p.$$eval('.liste-courses li', (l) => l.length);
  verif(avant > 5, `la liste de courses a des articles (${avant})`);
  const textes = await p.$$eval('.liste-courses li', (l) => l.map((x) => x.innerText));
  verif(!textes.some((t) => /[¼½¾]|\d+[,.]\d+ (concombre|citron|oignon)/.test(t)), 'pas de quantité impossible à acheter');
  await p.evaluate((st) => localStorage.setItem('stock', JSON.stringify(st)), [{ id: 'a', nom: 'Œufs', n: 6, date: jour(1) }, { id: 'b', nom: 'Lentilles corail', n: 1, date: '' }, { id: 'c', nom: 'Épinards', n: 1, date: '' }, { id: 'd', nom: 'Lait', n: 1, date: jour(-2) }]);
  // L'écran de base : la cuisine. Tout est à l'écran, rien ne défile.
  await p.goto(URL + '#/'); await p.waitForTimeout(300);
  verif(await p.$$eval('[data-ouvre]', (a) => a.map((x) => x.dataset.ouvre).join()) === 'frigo,bar,cuisiner,panier,table', 'accueil : frigo, apéro, plan de travail, courses, table');
  verif(await p.$('#je-mange') !== null && await p.$('.salle-scan') !== null && await p.$('.salle-tete a[href="#/plus"]') !== null, 'accueil : « Je mange quoi ? », Scanner et le reste sont visibles');
  verif(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'accueil : tout tient sur le premier écran');
  const recouvre = () => p.evaluate(() => { const l = [...document.querySelectorAll('[data-ouvre], .salle-mission, .salle-boutons .gros-bouton, .salle-tete a, .salle-tete button')].map((e) => [e.textContent.trim() || e.getAttribute('aria-label'), e.getBoundingClientRect()]); const t = []; l.forEach(([n, a], i) => { if (a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight) t.push(n + ' hors écran'); l.slice(i + 1).forEach(([m, b]) => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) t.push(n + ' sur ' + m); }); }); return t; });
  for (const [w, h] of [[412, 915], [360, 640], [390, 780], [820, 1180]]) { await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => { location.hash = '#/plus'; }); await p.waitForTimeout(120); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(250); const t = await recouvre(); verif(!t.length, `accueil ${w}x${h} : aucun bouton l'un sur l'autre ${t.join(' ; ')}`); }
  await p.setViewportSize({ width: 412, height: 915 });
  for (const [id, attendu] of [['frigo', '[data-ls-scan]'], ['bar', '[data-ls-alcool]'], ['cuisiner', '[data-moment]'], ['panier', 'a[href="#/courses"]'], ['table', 'a[href="#/manger/petitdej"]']]) {
    await p.click(`[data-ouvre="${id}"]`); await p.waitForTimeout(450);
    verif(await p.$('.sur-scene ' + attendu.split(', ').join(', .sur-scene ')) !== null, `accueil : la fiche « ${id} » s'ouvre`);
    if (axeSrc) { await p.addScriptTag({ content: axeSrc }); const v = await p.evaluate(async () => (await axe.run('.feuille', { resultTypes: ['violations'] })).violations.map((x) => x.id + ' : ' + x.nodes[0].target.join(' '))); verif(!v.length, `fiche « ${id} » accessibilité ${v.join(' ; ')}`); }
    await p.click('.feuille [data-fermer]'); await p.waitForTimeout(200);
  }
  // « Je mange quoi ? » : quatre moments, jamais vides, même sans rien en stock.
  const gardeStock = await p.evaluate(() => localStorage.getItem('stock'));
  for (const [cas, st] of [['stock normal', null], ['stock vide', '[]']]) {
    await p.evaluate(([g, x]) => localStorage.setItem('stock', x || g), [gardeStock, st]);
    await p.click('#je-mange'); await p.waitForTimeout(400);
    for (const mo of ['petitdej', 'repas', 'gouter', 'apero']) {
      await p.click(`[data-moment="${mo}"]`); await p.waitForTimeout(150);
      const n = await p.$$eval('.sur-scene a[href^="#/r/"], .sur-scene [data-cuisiner]', (l) => l.length), large = await p.$eval('.feuille', (e) => e.scrollWidth <= e.clientWidth);
      verif(n >= 2 && large, `je mange quoi, ${mo}, ${cas} : ${n} recettes à toucher`);
      if (axeSrc) { await p.addScriptTag({ content: axeSrc }); const v = await p.evaluate(async () => (await axe.run('.feuille', { resultTypes: ['violations'] })).violations.map((x) => x.id + ' : ' + x.nodes[0].target.join(' '))); if (v.length) verif(false, `je mange quoi, ${mo}, ${cas}, accessibilité ${v.join(' ; ')}`); }
    }
    await p.click('.feuille [data-fermer]'); await p.waitForTimeout(250);
  }
  await p.evaluate((g) => localStorage.setItem('stock', g), gardeStock);
  // Les intérieurs : clayettes, placard, panier. Toucher un article le met dans le panier et dans le stock.
  await p.click('[data-ouvre="frigo"]'); await p.waitForTimeout(300);
  verif(await p.$$eval('.fg-produit img', (l) => l.length > 0 && l.every((i) => i.complete && i.naturalWidth > 0)), 'frigo : chaque produit a son image');
  await p.click('[data-ou="placard"]'); await p.waitForTimeout(200); verif(await p.$('.fg-placard') !== null, 'frigo : on passe au placard');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(250);
  const nStock = () => p.evaluate(() => JSON.parse(localStorage.getItem('stock')).reduce((n, x) => n + x.n, 0)), n1 = await nStock();
  await p.click('[data-ouvre="panier"]'); await p.waitForTimeout(300); await p.click('[data-prendre]'); await p.waitForTimeout(200);
  verif(await nStock() > n1 && await p.$('[data-prendre].pris') !== null, 'panier : un article touché part dans le stock');
  await p.click('[data-prendre].pris'); await p.waitForTimeout(200); verif(await nStock() === n1, 'panier : retouché, il en ressort');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(250);
  const imgs = await p.evaluate(async () => { const src = await (await fetch('app.js')).text(); return [...src.slice(src.indexOf('const OBJETS'), src.indexOf('const imageProduit')).matchAll(/\["(\w+)", \//g)].map((m) => m[1]); });
  verif(imgs.length > 40 && imgs.every((n) => fs.existsSync(__dirname + `/../img/p/${n}.webp`)), `objets 3D : ${imgs.length} images présentes`);
  // Mes marques : dans la liste, et la vraie photo d'un produit scanné dans le placard.
  const gMq = await p.evaluate(() => { const l = localStorage; const g = [l.stock, l.cuisineProduits || '']; l.stock = JSON.stringify([{ id: 'm1', nom: 'Coquillettes', n: 1, date: '', lieu: 'placard' }]); l.cuisineProduits = JSON.stringify({ 3038350012005: { nom: 'Torti', marque: 'Panzani', photo: 'icones/frigo-192.png' } }); return g; });
  await p.click('[data-ouvre="frigo"]'); await p.waitForTimeout(200); await p.click('[data-ou="placard"]'); await p.waitForTimeout(200);
  verif(await p.$('.fg-placard img.vraie') !== null, 'placard : la vraie photo du produit de ma marque');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(250);
  await p.evaluate((g) => { localStorage.stock = g[0]; if (g[1]) localStorage.cuisineProduits = g[1]; else localStorage.removeItem('cuisineProduits'); }, gMq);
  await p.goto(URL + '#/reglages'); await p.waitForTimeout(200); await p.fill('#mq-mot', 'café'); await p.fill('#mq-nom', 'Maison'); await p.click('#marque-ajout button'); await p.waitForTimeout(200);
  verif(await p.evaluate(() => JSON.parse(localStorage.cuisineMarques).map((x) => x.marque).join()) === 'Panzani,Heinz,Maison', 'mes marques : Panzani, Heinz, et on peut en ajouter');
  await p.goto(URL + '#/'); await p.waitForTimeout(250);
  // Missions : un produit pressé à sauver, réussie quand il est « Fini », jamais quand il est jeté.
  const mission = () => p.evaluate(() => JSON.parse(localStorage.getItem('cuisineMission')));
  await p.evaluate(() => localStorage.removeItem('cuisineMission')); await p.reload(); await p.waitForTimeout(300);
  verif((await mission()).type === 'sauver' && /œufs/i.test(await p.innerText('.salle-mission')), 'mission du jour : sauver les œufs qui périment demain');
  await p.click('[data-missions]'); await p.waitForTimeout(200);
  verif(await p.$$eval('.missions .ms-carte', (c) => c.length) === 2, 'missions : celle du jour et le défi de la semaine');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(200);
  const avantMission = await p.evaluate(() => localStorage.getItem('stock'));
  await p.click('[data-ouvre="frigo"]'); await p.waitForTimeout(200); await p.click('[data-fiche="a"]'); await p.waitForTimeout(350); await p.click('#p-fini'); await p.waitForTimeout(500);
  verif((await mission()).fait === true && await p.$('.salle-mission.faite') !== null, 'mission réussie quand le produit est « Fini »');
  await p.evaluate((x) => { localStorage.setItem('stock', x); localStorage.removeItem('cuisineMission'); localStorage.removeItem('cuisineSorties'); }, avantMission);
  await p.goto(URL + '#/r/dhal-lentilles/fin'); await p.waitForTimeout(200);
  verif(await p.evaluate(() => JSON.parse(localStorage.getItem('cuisineJournal')).some((x) => x.id === 'dhal-lentilles' && x.neuf)), 'une recette terminée est notée dans le journal');
  await p.evaluate((x) => { localStorage.setItem('stock', x); localStorage.removeItem('stockUtilise'); localStorage.removeItem('cuisineMission'); }, avantMission);
  const stock0 = await p.evaluate(() => localStorage.getItem('stock'));
  await p.evaluate((l) => localStorage.setItem('stock', JSON.stringify(l.map((nom, i) => ({ id: 'r' + i, nom, n: 1, date: '' })))), ['Coquillettes', 'Thon', 'Tomates concassées', 'Emmental râpé', 'Œufs', 'Jambon', 'Riz', 'Haricots verts', 'Carottes', 'Crème fraîche']);
  // Repas : deux plats différents, tous faisables, « Autre idée » change le premier.
  await p.goto(URL + '#/manger/repas'); await p.waitForTimeout(300);
  const deux = await p.$$eval('.vedette h2', (h) => h.map((x) => x.textContent));
  verif(deux.length === 2 && deux[0] !== deux[1], 'repas : deux plats différents (' + deux.join(' / ') + ')');
  await p.click('[data-autre]'); await p.waitForTimeout(200);
  const apres = await p.$$eval('.vedette h2', (h) => h.map((x) => x.textContent));
  verif(apres[0] !== deux[0] && apres[0] !== apres[1], '« Autre idée » propose un autre plat, toujours différent du second');
  verif(!(await p.innerText('#app')).match(/Il manque|À acheter|\+ /), 'repas : jamais « il te manque ça »');
  await p.evaluate((x) => localStorage.setItem('stock', x), stock0);
  // Apéro : avec ou sans alcool.
  await p.goto(URL + '#/manger/apero'); await p.waitForTimeout(300);
  verif(await p.$$eval('[data-verre]', (d) => d.length) > 3, 'apéro sans rien en stock : on choisit un verre');
  await p.click('[data-alcool="1"]'); await p.waitForTimeout(200);
  verif(/consommer avec modération/.test(await p.innerText('#app')), 'apéro avec alcool : avertissement affiché');
  await p.click('[data-alcool="0"]');
  // Stock : sans code-barres, un appui ajoute ; fruits et légumes en grille ; la fiche permet Fini / Jeté.
  await p.goto(URL + '#/stock'); await p.waitForTimeout(300);
  const noms = () => p.evaluate(() => JSON.parse(localStorage.getItem('stock')).map((x) => x.nom));
  verif(await p.$('[data-scan].gros-scan') !== null && await p.$$eval('[data-filtre-stock]', (b) => b.length) === 4, 'stock : gros bouton Scanner et filtres Tout / Frigo / Congélo / Placard');
  await p.click('[data-main]'); await p.waitForTimeout(200);
  await p.click('[data-rapide="riz"]'); await p.waitForTimeout(150);
  verif((await noms()).includes('riz'), 'sans code-barres : un appui sur « Riz » l\'ajoute au stock');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(200);
  await p.click('[data-fl]'); await p.waitForTimeout(250);
  verif(await p.$$eval('.tuile-fl img', (i) => i.length) >= 40, 'fruits et légumes : grille avec photos');
  await p.click('[data-fl="poireaux"]'); await p.waitForTimeout(150);
  verif((await noms()).includes('poireaux'), 'fruits et légumes : un appui ajoute');
  await p.click('#fl-fini'); await p.waitForTimeout(250);
  await p.click('.produit2 [data-modifier]'); await p.waitForTimeout(200);
  verif(await p.$('.feuille #p-fini') !== null && await p.$('.feuille #p-jete') !== null && await p.$$eval('.feuille [data-lieu]', (b) => b.length) === 3, 'fiche produit : endroit, Fini, Jeté');
  await p.click('#p-annuler'); await p.waitForTimeout(200);
  // Noms d'emballage reconnus, plats préparés ignorés, « Voir plus », loupes.
  const stockTest = (l) => p.evaluate((noms) => { localStorage.setItem('stock', JSON.stringify(noms.map((nom, i) => ({ id: 't' + i, nom, n: 1, date: '' })))); sessionStorage.setItem('avecGroupe', '"repas"'); sessionStorage.setItem('stockVue', '"faire"'); }, l);
  const titres = () => p.$$eval('.vedette h2, .carte-stock strong', (c) => c.map((x) => x.textContent));
  const stockAvant = await p.evaluate(() => localStorage.getItem('stock'));
  await stockTest(['Coquillettes Barilla', 'Thon entier albacore', 'Tomates pelées', 'Emmental râpé Président', 'Œufs plein air', 'Jambon supérieur', 'Riz basmati', 'Haricots verts extra-fins', 'Carottes', 'Crème fraîche entière']);
  await p.goto(URL + '#/manger/repas'); await p.reload(); await p.waitForTimeout(300);
  const faisables = await titres();
  verif(faisables.length >= 10 && faisables.includes('Pâtes thon-tomate'), `stock : noms d'emballage reconnus (${faisables.length} repas faisables)`);
  await stockTest(['Pizza jambon fromage', 'Pâté de campagne', 'Purée de carottes', 'Crème dessert vanille']);
  await p.goto(URL + '#/manger/repas'); await p.reload(); await p.waitForTimeout(300);
  verif((await titres()).length === 0, 'stock : les plats préparés ne comptent pas comme des ingrédients');
  await p.goto(URL + '#/'); await p.waitForTimeout(300);
  verif(await p.$('.salle-tete .loupe-haut') !== null, 'accueil : loupe en haut');
  await p.click('#je-mange'); await p.waitForTimeout(250);
  verif(await p.$('.sur-scene a[href="#/courses"]') !== null && await p.$('.sur-scene .vedette') === null, 'accueil : rien de faisable, on envoie aux courses');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(150);
  await p.evaluate((s) => localStorage.setItem('stock', s), stockAvant);
  // Un ingrédient qui donne son nom au plat n'est jamais oublié.
  const titresCitron = async (l) => { await stockTest(l); await p.goto(URL + '#/manger/gouter'); await p.reload(); await p.waitForTimeout(300); return (await titres()).filter((t) => /madeleines/i.test(t)).length; };
  verif(await titresCitron(['Œufs', 'Beurre']) === 0 && await titresCitron(['Œufs', 'Beurre', 'Citrons']) === 1, 'madeleines au citron : seulement si le citron est là');
  await p.evaluate((s) => localStorage.setItem('stock', s), stockAvant);
  // Alerte à l'ouverture : une fois par jour, avec une idée pour finir le produit.
  await p.evaluate((d) => { sessionStorage.setItem('garde', localStorage.getItem('stock')); localStorage.setItem('stock', JSON.stringify([{ id: 'v1', nom: 'Œufs', n: 6, date: d[0] }, { id: 'v2', nom: 'Jambon', n: 1, date: d[1] }, { id: 'v3', nom: 'Pâtes', n: 1, date: '' }, { id: 'v4', nom: 'Fromage râpé', n: 1, date: '' }])); localStorage.removeItem('alerteVue'); }, [jour(1), jour(-2)]);
  await p.goto('about:blank'); await p.goto(URL); await p.waitForTimeout(900);
  verif(await p.$$eval('.alerte .al-ligne', (l) => l.length) === 2, 'ouverture : alerte pour les produits qui périment');
  verif(await p.$$eval('.alerte .al-ligne.et-perime', (l) => l.length) === 1, 'ouverture : le périmé est marqué « Périmé »');
  await p.click('[data-al-jete="v2"]'); await p.waitForTimeout(150);
  verif(!(await p.evaluate(() => localStorage.getItem('stock'))).includes('v2'), '« Jeté » retire le produit du stock');
  await p.click('.alerte [data-fermer]'); await p.goto('about:blank'); await p.goto(URL); await p.waitForTimeout(900);
  verif(await p.$('.alerte') === null, 'ouverture : l\'alerte ne revient pas deux fois le même jour');
  await p.evaluate(() => { localStorage.setItem('alerteVue', '"non"'); localStorage.setItem('stock', sessionStorage.getItem('garde')); });
  // Scan simulé : la feuille s'ouvre avec le nom trouvé.
  await p.goto(URL + '#/stock'); await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.setItem('codes', JSON.stringify({ '3017620422003': 'Pâte à tartiner' })); });
  await p.goto(URL + '#/frigo'); await p.waitForTimeout(300); await p.click('[data-main]'); await p.waitForTimeout(300); await p.click('#sc-ecrire'); await p.waitForTimeout(200); await p.fill('#p-nom', 'Farine');
  verif(await p.$('.feuille') !== null, 'stock : la feuille d\'ajout s\'ouvre');
  await p.click('#p-ok'); await p.waitForTimeout(300);
  // Fin de recette : le stock est décompté une seule fois.
  await p.goto(URL + '#/r/dhal-lentilles/fin'); await p.waitForTimeout(300);
  verif(await p.$('.stock-utilise') !== null, 'fin de recette : bloc « Mon stock » affiché');
  await p.goto(URL + '#/r/dhal-lentilles'); await p.goto(URL + '#/r/dhal-lentilles/fin'); await p.waitForTimeout(300);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('stock')));
  verif(st.some((x) => /pinards/.test(x.nom)), 'épinards gardés tant qu\'on n\'a pas dit « C\'est fini »');
  // Courses : ce qu'on coche part dans le stock, ce qu'on décoche en ressort ; le frais demande sa date.
  await p.goto(URL + '#/courses'); await p.waitForTimeout(300);
  const nbStock = () => p.evaluate(() => JSON.parse(localStorage.getItem('stock')).reduce((n, x) => n + x.n, 0));
  const n0 = await nbStock(), premier = '.rayon-bloc .article-ligne .case'; const nomPremier = await p.$eval('.rayon-bloc .article-ligne input', (x) => x.dataset.cle);
  await p.click(premier); await p.waitForTimeout(400);
  verif(await nbStock() > n0, 'courses : un article coché arrive dans le stock');
  await p.click(`.article-ligne input[data-cle="${nomPremier}"] + .coche`); await p.waitForTimeout(400);
  verif(await nbStock() === n0, 'courses : décoché, il en ressort');
  await p.click('[data-options]'); await p.waitForTimeout(200);
  verif(await p.$('.menu-article [data-o="jai"]') !== null, 'courses : options d\'un article');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(200);
  // Mode « Je cuisine » : ingrédients de l'étape, minuteur, question.
  await p.goto(URL + '#/r/dhal-lentilles/1'); await p.waitForTimeout(300);
  verif(/150 g/.test(await p.innerText('.etape-ings').catch(() => '')), 'étape 1 : « 150 g de lentilles corail » affiché');
  await p.goto(URL + '#/r/dhal-lentilles/2'); await p.waitForTimeout(300);
  verif(await p.$('#lancer.lancer') !== null, 'étape 2 : gros bouton pour lancer le minuteur');
  verif(await p.$('a[aria-label^="Avant"]') !== null, 'étape 2 : retour à l\'étape précédente');
  await p.click('#question'); await p.waitForTimeout(200);
  verif(await p.$$eval('details.question', (d) => d.length) === 6, '« Une question ? » : 6 questions (dont « C\'est raté »)');
  await p.goto(URL + '#/r/dhal-lentilles'); await p.waitForTimeout(300);
  verif(!(await p.innerText('body')).includes('Frais, surgelé ou en boîte ?'), 'fiche : plus de lien répété sous les ingrédients');
  // Listes repliables
  await p.goto(URL + '#/c/fetes'); await p.waitForTimeout(300);
  verif(await p.$$eval('details.bloc-fete[open]', (d) => d.length) === 1, 'fêtes : une seule fête ouverte');
  await p.goto(URL + '#/courses'); await p.waitForTimeout(300);
  verif(await p.$('#scanner-courses') !== null, 'courses : gros bouton « Scanner »');
  verif(await p.$$eval('.en-magasin .choix-mag button', (d) => d.length) === 2, 'courses : Lidl | Leclerc');
  verif(await p.$$eval('details.rayon-bloc .compte-rayon', (d) => d.length) > 2, 'courses : rayons repliables avec compteur');
  // Deux listes : le plein du mois (ce qui se garde) et le frais de la semaine.
  const voir = async (k) => { await p.goto(URL + '#/courses'); await p.waitForTimeout(200); await p.click(`[data-onglet="${k}"]`); await p.waitForTimeout(250); return p.$$eval('details.rayon-bloc', (d) => d.flatMap((x) => [...x.querySelectorAll('input[data-cle]')].map((i) => x.dataset.rayon + ':' + i.dataset.cle))); };
  const plans = () => p.evaluate(() => JSON.parse(localStorage.getItem('plans')));
  await p.evaluate(() => { sessionStorage.setItem('gS', localStorage.stock); sessionStorage.setItem('gP', localStorage.plans); localStorage.stock = '[]'; localStorage.removeItem('plans'); });
  const lMois = await voir('mois');
  verif(lMois.length >= 30 && ['epicerie', 'surgeles', 'maison'].every((r) => lMois.some((x) => x.startsWith(r))) && !lMois.some((x) => /^(legumes|frais):/.test(x)), `plein du mois : épicerie, surgelés, maison, jamais de frais (${lMois.length})`);
  verif(new Set((await plans()).mois.jours.map((j) => j.date)).size === 28, 'plein du mois : 28 jours de repas');
  const lFrais = await voir('frais');
  verif(lFrais.some((x) => /^legumes/.test(x)) && !lFrais.some((x) => /^(surgeles|maison)/.test(x)), `frais de la semaine : pas de surgelés ni de maison (${lFrais.length})`);
  await p.click('[data-sem="prochaine"]'); await p.waitForTimeout(200); const nSem = await p.$$eval('.rayon-bloc input', (l) => l.length);
  await p.click('[data-portee="we"]'); await p.waitForTimeout(200); verif(await p.$$eval('.rayon-bloc input', (l) => l.length) < nSem, 'frais : « Juste le week-end » raccourcit la liste');
  await p.click('[data-portee=""]'); await p.waitForTimeout(150); await p.click('[data-sem="cette"]');
  // 4 boîtes cochées = 4 dans le stock, « Fini » en sort une, décoché elles ressortent toutes.
  await voir('mois'); const thon = await p.$$eval('.rayon-bloc .article-ligne', (l) => { const x = l.find((y) => /^Thon/.test(y.querySelector('.texte').textContent)); return [x.dataset.ligne, Number((x.querySelector('.qte-sous').textContent.match(/^\d+/) || [0])[0])]; });
  const coche = (c) => p.evaluate((k) => [...document.querySelectorAll('.rayon-bloc input')].find((i) => i.dataset.cle === k).click(), c), nThon = () => p.evaluate(() => (JSON.parse(localStorage.stock).find((x) => /thon/i.test(x.nom)) || { n: 0 }).n);
  await coche(thon[0]); await p.waitForTimeout(350); verif(thon[1] >= 4 && await nThon() === thon[1], `plein : ${thon[1]} boîtes de thon cochées, ${await nThon()} en stock`);
  await coche(thon[0]); await p.waitForTimeout(350); verif(await nThon() === 0, 'plein : décoché, tout ressort du stock');
  await p.evaluate(() => { localStorage.stock = JSON.stringify([{ id: 'th', nom: 'Thon au naturel', n: 2, lot: true, date: '', lieu: 'placard', rayon: 'epicerie' }]); });
  await voir('mois'); await p.reload(); await p.waitForTimeout(300);
  verif(await p.evaluate((n) => { const x = [...document.querySelectorAll('.rayon-bloc .article-ligne')].find((y) => /^Thon/.test(y.querySelector('.texte').textContent)); return !!x && x.querySelector('.qte-sous').textContent.startsWith(String(n - 2)); }, thon[1]), 'plein : ce qui est déjà en stock est déduit');
  const finir = async () => { await p.goto(URL + '#/stock'); await p.waitForTimeout(250); await p.click('[data-modifier="th"]'); await p.waitForTimeout(250); await p.click('#p-fini'); await p.waitForTimeout(300); };
  await finir(); verif(await nThon() === 1, '« Fini » ne sort qu\'une boîte');
  // Plein terminé : il ne reste que ce qui est noté pour le prochain.
  p.on('dialog', (d) => d.accept().catch(() => {}));
  const premierMois = (await voir('mois'))[0].replace(/^\w+:/, ''); await coche(premierMois); await p.waitForTimeout(350); await p.reload(); await p.waitForTimeout(300);
  await p.click('#plein-fini'); await p.waitForTimeout(300); verif((await voir('mois')).length === 0 && await p.$('.plein-etat') !== null, 'plein terminé : la liste se vide');
  if (axeSrc) { await p.addScriptTag({ content: axeSrc }); const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((x) => x.id + ' : ' + x.nodes[0].target.join(' '))); verif(!v.length, 'plein terminé : accessibilité ' + v.join(' ; ')); }
  await finir(); verif((await voir('mois')).some((x) => /thon/i.test(x)), 'un produit fini se note pour le prochain plein');
  await p.click('#plein-rouvrir'); await p.waitForTimeout(250); verif((await p.$$('.rayon-bloc input')).length > 20, 'plein : on peut le rouvrir');
  await p.evaluate(() => { const q = JSON.parse(localStorage.plans), d = new Date(); d.setDate(d.getDate() - 28); q.mois.depuis = d.toISOString().slice(0, 10); localStorage.plans = JSON.stringify(q); });
  await voir('mois'); await p.reload(); await p.waitForTimeout(300); const neuf = (await plans()).mois;
  verif(!Object.keys(neuf.coches).length && neuf.ajouts.some((a) => /thon/i.test(a.nom)), 'un mois plus tard : nouveau plein, avec ce qui était noté');
  // « Plus jamais » et le mode magasin du plein.
  await p.click('[data-options="base|café"]'); await p.waitForTimeout(150); await p.click('[data-o="jamais"]'); await p.waitForTimeout(250);
  verif(!(await voir('mois')).some((x) => /café/.test(x)), 'plein : « Plus jamais » enlève le café');
  await p.goto(URL + '#/reglages'); await p.waitForTimeout(200); await p.click('[data-remettre-mois="cafe"]'); await p.waitForTimeout(150); verif((await voir('mois')).some((x) => /café/.test(x)), 'réglages : il peut revenir');
  await p.goto(URL + '#/courses/magasin'); await p.waitForTimeout(250); verif(await p.$$eval('.article-m', (l) => l.length) > 5, 'plein : un rayon à la fois');
  // Une ancienne semaine « chez ma copine », avec un article coché : rien n'est perdu, les repas reviennent.
  const ancienne = await p.evaluate(() => { const q = JSON.parse(localStorage.plans), k = Object.keys(q).filter((x) => /^\d/.test(x)).sort()[0]; const a = q[k]; delete a.enPlus; a.type = 'copine'; a.v = 2; a.coupDeMain = { items: [], dessert: null }; a.ajouts = [{ nom: 'Chocapic', rayon: 'divers' }]; a.coches = { 'ajout|Chocapic': true }; a.jours.forEach((j) => { if (j.repas) { delete j.repas.midi; delete j.repas.soir; } }); delete q.mois; localStorage.plans = JSON.stringify(q); return k; });
  await p.goto(URL + '#/'); await p.reload(); await p.waitForTimeout(300); await voir('frais'); const rep = (await plans())[ancienne];
  verif(rep.type === 'moi' && rep.coches['ajout|Chocapic'] && rep.ajouts.length === 1 && rep.jours.some((j) => j.repas.soir), 'ancienne semaine : articles et coches gardés');
  verif(!/copine/i.test(await p.evaluate(async () => (await fetch('app.js')).text())), 'plus de partie « copine »');
  await p.evaluate(() => { localStorage.stock = sessionStorage.getItem('gS'); localStorage.plans = sessionStorage.getItem('gP'); });
  // Avec ce que tu as : onglets et bouton +
  await p.goto(URL + '#/avec'); await p.waitForTimeout(300);
  verif(/#\/manger\/repas$/.test(p.url()) && await p.$('.vedette, .faut-courses') !== null, 'ancien lien « Avec ce que tu as » : arrive sur Repas');
  // Retour : la position est gardée.
  await p.goto(URL + '#/c/plat'); await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, 1500)); await p.waitForTimeout(250);
  const y0 = await p.evaluate(() => window.scrollY);
  await p.evaluate(() => { location.hash = '#/r/mojito'; }); await p.waitForTimeout(300);
  await p.goBack(); await p.waitForTimeout(500);
  const y = await p.evaluate(() => window.scrollY);
  verif(y0 > 800 && Math.abs(y - y0) < 30, `retour : la liste reste à sa place (${y0} → ${y}px)`);
  // Magasin
  await p.goto(URL + '#/courses'); await p.click('[data-mag="lidl"]'); await p.waitForTimeout(200);
  verif(await p.$('.mag-lidl.oui, [data-mag="lidl"][aria-pressed="true"]') !== null, 'courses : choix Lidl en haut');
  await p.goto(URL + '#/courses/magasin'); await p.waitForTimeout(300);
  verif(await p.$('.gps-mag') !== null, 'mode magasin s\'ouvre');
  // Raccourci scanner
  await p.goto(URL + '#/scan'); await p.waitForTimeout(600);
  verif(/#\/stock$/.test(p.url()) && await p.$('.scan-fond, .feuille-fond') !== null, 'raccourci « Scanner » ouvre le scan');
  verif(!p.erreurs.filter((e) => !/play\(\)/.test(e)).length, 'aucune erreur JavaScript ' + p.erreurs.join(' | '));
  await ctx.close();

  // Lecture des dates : les formats qu'on trouve sur les emballages.
  const { extraire } = await (async () => { global.window = {}; require(__dirname + '/../dates.js'); return global.window.LecteurDate; })();
  const le28 = new Date(2026, 11, 28), dates = [["A consommer jusqu'au 12/01/27", '2027-01-12'], ['12.01.2027 14:32', '2027-01-12'], ['L2634 05 JAN 2027', '2027-01-05'], ['EXP 05/2027', '2027-05-31'], ['O5/O1/27', '2027-01-05'], ['Fab 20/12/26 DLC 09/01/27', '2027-01-09'], ['15 FÉV. 27', '2027-02-15'], ['31/02/27', null], ['3 560070 123456', null]];
  const ratees = dates.filter(([t, d]) => ((extraire(t, le28) || {}).date || null) !== d).map(([t]) => t);
  verif(!ratees.length, `dates : ${dates.length} formats reconnus ${ratees.join(' | ')}`);
  // La 3D : elle se dessine, on touche le frigo du doigt, et une seule scène sert toute la vie de l'appli.
  { const c3 = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }), g = await c3.newPage(), err = []; g.on('pageerror', (e) => err.push(e.message));
    await g.goto(URL); const gl = await g.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    if (!gl) console.log('  --    pas de WebGL ici : 3D non testée');
    else { await g.evaluate(() => sessionStorage.setItem('force3d', '1')); await g.click('#ok'); await g.waitForSelector('.salle.vivante', { timeout: 60000 });
      const f = await g.$eval('[data-ouvre="frigo"]', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.bottom + 45]; });
      await g.mouse.click(f[0], f[1]); await g.waitForSelector('.sur-scene [data-ls-scan]', { timeout: 20000 }).catch(() => err.push('le frigo ne répond pas au doigt'));
      await g.goto(URL + '#/plus'); await g.goto(URL + '#/'); await g.waitForSelector('.salle.vivante', { timeout: 30000 }); verif(await g.$$eval('.salle-toile', (l) => l.length) === 1, '3D : une seule toile après un aller-retour');
      // Retour au salon sans rien avoir changé : la page n'est pas refaite pendant que la caméra bouge.
      await g.evaluate(() => { document.querySelector('.salle').dataset.temoin = '1'; }); await g.click('[data-ouvre="bar"]'); await g.waitForSelector('.lieu-bar .fg-bar'); await g.click('.feuille [data-fermer]'); await g.waitForTimeout(1600);
      verif(await g.$('.salle[data-temoin="1"]') !== null && await g.$('.feuille') === null, '3D : retour au salon sans rien recalculer');
      verif(!err.length, '3D : elle s\'affiche et le frigo s\'ouvre au doigt ' + err.join(' | ')); }
    await c3.close(); }
  // La voix : chaque étape de chaque recette a son enregistrement.
  const pv = await (await b.newContext({ serviceWorkers: 'block' })).newPage(); await pv.goto(URL);
  const voix = await pv.evaluate(() => { const h = (t) => { let a = 5381; for (const c of t) a = ((a * 33) ^ c.codePointAt(0)) >>> 0; return a.toString(36); }; return window.RECETTES.flatMap((r) => r.etapes.map((e) => h(e.texte))); });
  const muettes = [...new Set(voix)].filter((v) => !fs.existsSync(__dirname + `/../img/voix/${v}.ogg`));
  verif(!muettes.length, `voix : chaque étape est enregistrée (${muettes.length} manquantes)`);

  console.log('\n== Fichiers hors ligne');
  const sw = fs.readFileSync(__dirname + '/../sw.js', 'utf8');
  const liste = [...sw.matchAll(/^\s*"([^"]+\.(?:js|css|png|html|webmanifest|woff2))",?$/gm)].map((m) => m[1]);
  liste.forEach((f) => verif(fs.existsSync(__dirname + '/../' + f), `fichier ${f} présent`));
  const credits = fs.readFileSync(__dirname + '/../credits.js', 'utf8');
  const sansCredit = fs.readdirSync(__dirname + '/../img').filter((f) => f.endsWith('.jpg') && !credits.includes(`"${f.replace('.jpg', '')}"`));
  const sansVignette = fs.readdirSync(__dirname + '/../img').filter((f) => f.endsWith('.jpg') && (!fs.existsSync(__dirname + '/../img/t/' + f) || !fs.existsSync(__dirname + '/../img/m/' + f)));
  verif(!sansVignette.length, 'chaque photo a sa vignette et sa miniature ' + sansVignette.slice(0, 5).join(', '));
  verif(!sansCredit.length, 'chaque photo a son crédit ' + sansCredit.slice(0, 5).join(', '));

  await b.close();
  console.log(erreurs.length ? `\n${erreurs.length} problème(s) : la mise en ligne est bloquée.` : '\nTout est bon.');
  process.exit(erreurs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

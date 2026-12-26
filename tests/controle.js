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
const ECRANS = ['', 'semaine', 'courses', 'courses/magasin', 'plus', 'reglages', 'saison', 'recettes', 'c/fetes', 'c/cocktail', 'c/flemme', 'c/plat', 'frigo', 'legumes', 'cuissons', 'legumes/epinards', 'surgele-congele', 'favoris', 'recherche', 'credits', 'r/pates-tomate-carotte', 'r/parmentier-thon', 'courses/flemme', 'courses/frigo', 'courses/saison', 'stock', 'avec', 'r/dhal-lentilles', 'r/dhal-lentilles/1', 'r/mojito'];

async function nouvellePage(b, theme) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, colorScheme: theme, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.erreurs = []; p.on('pageerror', (e) => p.erreurs.push(e.message));
  // Open Food Facts simulé : le test ne dépend pas d'Internet.
  await ctx.route(/openfoodfacts/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name_fr: 'Pâtes complètes' } }) }));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.click('[data-ici="moi"]'); await p.click('#ok');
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
  await p.goto(URL + '#/'); await p.waitForTimeout(300);
  verif(await p.$('.carte-vite') !== null, 'accueil : carte « À finir vite »');
  await p.goto(URL + '#/avec/repas'); await p.waitForTimeout(300);
  verif(await p.$('#choix-stock a[href$="/1"]') !== null, 'stock : un repas choisi en grand avec « Je cuisine »');
  const choix1 = await p.$eval('#choix-stock h2', (h) => h.textContent);
  await p.click('[data-autre-idee]'); await p.waitForTimeout(200);
  verif(await p.$eval('#choix-stock h2', (h) => h.textContent) !== choix1, '« Autre idée » propose un autre repas');
  verif(await p.$$eval('.carte-stock', (c) => c.length) > 0, 'stock : recettes proposées avec le stock');
  verif(await p.$('.tabbar a.actif[data-tab="stock"]') !== null, 'onglet « Mon stock » dans la barre du bas');
  // Un appui ajoute vraiment au stock, un deuxième enlève ; un produit daté n'est jamais effacé d'un appui.
  await p.goto(URL + '#/frigo'); await p.waitForTimeout(300);
  const noms = () => p.evaluate(() => JSON.parse(localStorage.getItem('stock')).map((x) => x.nom));
  await p.evaluate(() => { document.getElementById('ajout-vite').open = true; });
  await p.click('[data-rapide="riz"]'); await p.waitForTimeout(150);
  verif((await noms()).includes('riz') && await p.$('[data-rapide="riz"].oui') !== null, 'un appui sur « Riz » l\'ajoute au stock');
  await p.click('[data-rapide="riz"]'); await p.waitForTimeout(150);
  verif(!(await noms()).includes('riz'), 'un deuxième appui l\'enlève');
  await p.click('[data-rapide="œufs"]'); await p.waitForTimeout(200);
  verif(await p.$('.feuille #p-retirer') !== null && (await noms()).includes('Œufs'), 'œufs datés : la fiche s\'ouvre, rien n\'est effacé');
  await p.click('#p-annuler'); await p.waitForTimeout(200);
  // Noms d'emballage reconnus, plats préparés ignorés, « Voir plus », loupes.
  const stockTest = (l) => p.evaluate((noms) => { localStorage.setItem('stock', JSON.stringify(noms.map((nom, i) => ({ id: 't' + i, nom, n: 1, date: '' })))); sessionStorage.setItem('avecGroupe', '"repas"'); sessionStorage.setItem('stockVue', '"faire"'); }, l);
  const titres = () => p.$$eval('#choix-stock.tout h2, .carte-stock', (c) => c.filter((x) => x.tagName === 'H2' || x.querySelector('.tu-as-tout')).map((x) => (x.querySelector('strong') || x).textContent));
  const stockAvant = await p.evaluate(() => localStorage.getItem('stock'));
  await stockTest(['Coquillettes Barilla', 'Thon entier albacore', 'Tomates pelées', 'Emmental râpé Président', 'Œufs plein air', 'Jambon supérieur', 'Riz basmati', 'Haricots verts extra-fins', 'Carottes', 'Crème fraîche entière']);
  await p.goto(URL + '#/stock'); await p.reload(); await p.waitForTimeout(300);
  const faisables = await titres();
  verif(faisables.length >= 10 && faisables.includes('Pâtes thon-tomate'), `stock : noms d'emballage reconnus (${faisables.length} repas faisables)`);
  const nbCartes = await p.$$eval('.carte-stock', (c) => c.length); await p.click('[data-voir-plus="un"]'); await p.waitForTimeout(200);
  verif(await p.$$eval('.carte-stock', (c) => c.length) > nbCartes, 'stock : « Voir plus » montre plus de recettes');
  await p.click('.tete-stock .loupe-haut'); await p.waitForTimeout(200);
  verif(await p.$('#q') !== null && await p.$('.entete a[href="#/stock"]') !== null, 'loupe de Mon stock : recherche, avec retour au stock');
  await stockTest(['Pizza jambon fromage', 'Pâté de campagne', 'Purée de carottes', 'Crème dessert vanille']);
  await p.goto(URL + '#/stock'); await p.reload(); await p.waitForTimeout(300);
  verif((await titres()).length === 0, 'stock : les plats préparés ne comptent pas comme des ingrédients');
  await p.goto(URL + '#/'); await p.waitForTimeout(300);
  verif(await p.$('.accueil-entete .loupe-haut') !== null, 'accueil : loupe en haut');
  await p.evaluate((s) => localStorage.setItem('stock', s), stockAvant);
  // Accueil : les recettes faisables sont en haut, visibles sans défiler ; stock vide = invitation à le remplir.
  await p.goto(URL + '#/'); await p.waitForTimeout(300);
  verif(await p.$eval('.bloc-faisable', (b) => b.getBoundingClientRect().top) < 300, 'accueil : « Tu peux faire » tout en haut');
  await p.evaluate(() => { sessionStorage.setItem('garde', localStorage.getItem('stock')); localStorage.setItem('stock', '[]'); }); await p.reload(); await p.waitForTimeout(300);
  verif(await p.$('.bloc-faisable.vide-stock a[href="#/frigo"]') !== null, 'accueil : stock vide, bouton « Remplir mon stock »');
  await p.evaluate(() => localStorage.setItem('stock', sessionStorage.getItem('garde'))); await p.reload(); await p.waitForTimeout(300);
  // Menu ⋯ d'un repas : changer le repas.
  const menu = await p.$('[data-menu-repas]');
  verif(menu !== null, 'accueil : menu ⋯ sur les repas');
  if (menu) { await menu.click(); await p.waitForTimeout(200); verif(await p.$('.feuille [data-ecarter]') !== null, 'menu ⋯ : Pas réussi / J\'aime pas'); await p.click('.feuille [data-fermer]'); await p.waitForTimeout(200); }
  // Scan simulé : la feuille s'ouvre avec le nom trouvé.
  await p.goto(URL + '#/stock'); await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.setItem('codes', JSON.stringify({ '3017620422003': 'Pâte à tartiner' })); });
  await p.goto(URL + '#/frigo'); await p.waitForTimeout(300); await p.click('[data-main]'); await p.waitForTimeout(300); await p.fill('#p-nom', 'Farine');
  verif(await p.$('.feuille') !== null, 'stock : la feuille d\'ajout s\'ouvre');
  await p.click('#p-ok'); await p.waitForTimeout(300);
  // Fin de recette : le stock est décompté une seule fois.
  await p.goto(URL + '#/r/dhal-lentilles/fin'); await p.waitForTimeout(300);
  verif(await p.$('.stock-utilise') !== null, 'fin de recette : bloc « Mon stock » affiché');
  await p.goto(URL + '#/r/dhal-lentilles'); await p.goto(URL + '#/r/dhal-lentilles/fin'); await p.waitForTimeout(300);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('stock')));
  verif(st.some((x) => /pinards/.test(x.nom)), 'épinards gardés tant qu\'on n\'a pas dit « C\'est fini »');
  // Repas du jour : ce qui manque, et un repas faisable en un appui.
  await p.goto(URL + '#/'); await p.waitForTimeout(300);
  verif(await p.$('.repas-manque, .repas-ok') !== null || (new Date().getHours() >= 21), 'accueil : on voit s\'il manque des ingrédients pour le repas');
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
  verif(await p.$$eval('.choix-mag.collant button', (d) => d.length) === 2, 'courses : Lidl | Leclerc en haut');
  verif(await p.$$eval('details.rayon-bloc .compte-rayon', (d) => d.length) > 2, 'courses : rayons repliables avec compteur');
  // Semaine : un seul appui change le type, la liste suit.
  await p.goto(URL + '#/'); await p.waitForTimeout(300);
  verif(await p.$('.inter-semaine') !== null, 'accueil : interrupteur Chez moi / Chez ma copine');
  const typeAvant = await p.getAttribute('.inter-semaine .oui', 'data-type-auj');
  const autre = typeAvant === 'moi' ? 'copine' : 'moi';
  await p.click(`[data-type-auj="${autre}"]`); await p.waitForTimeout(300);
  verif(await p.getAttribute('.inter-semaine .oui', 'data-type-auj') === autre, 'accueil : la semaine change en un appui');
  await p.goto(URL + '#/semaine'); await p.waitForTimeout(300);
  verif(await p.$('[data-type-sem]') !== null, 'semaine : interrupteur présent');
  // Avec ce que tu as : onglets et bouton +
  await p.goto(URL + '#/avec'); await p.waitForTimeout(300);
  verif(await p.$$eval('.carte-stock', (c) => c.length) > 0, 'page « Avec ce que tu as » propose des recettes');
  const plus = await p.$('.ajout-manque');
  if (plus) { await plus.click(); await p.waitForTimeout(200); verif(await p.$('.ajout-manque.fait') !== null, 'bouton + : ajouté à la liste en un appui'); }
  await p.click('[data-groupe="dessert"]').catch(() => {}); await p.waitForTimeout(200);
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
  verif(/#\/courses$/.test(p.url()), 'raccourci « Scanner » ouvre les courses');
  verif(!p.erreurs.filter((e) => !/play\(\)/.test(e)).length, 'aucune erreur JavaScript ' + p.erreurs.join(' | '));
  await ctx.close();

  console.log('\n== Fichiers hors ligne');
  const sw = fs.readFileSync(__dirname + '/../sw.js', 'utf8');
  const liste = [...sw.matchAll(/^\s*"([^"]+\.(?:js|css|png|html|webmanifest))",?$/gm)].map((m) => m[1]);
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

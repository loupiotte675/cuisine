// Scénarios du stock, avec la caméra, le lecteur de code-barres et Open Food Facts simulés.
// Lancer : python3 -m http.server 8765 (dans le dossier de l'appli), puis node tests/stock.js
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/';
let echecs = 0;
const verif = (ok, t) => { console.log((ok ? '  ok     ' : '  ÉCHEC  ') + t); if (!ok) echecs++; };
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

// Caméra et lecteur simulés : le « code vu » se règle avec window.__code.
const SIMU = () => {
  window.__code = '';
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = '#' + Math.floor(Math.random() * 999); x.fillRect(0, 0, 640, 480); }, 100); return c.captureStream(10); };
  window.BarcodeDetector = class { static async getSupportedFormats() { return ['ean_13', 'ean_8']; } async detect() { return window.__code ? [{ rawValue: window.__code }] : []; } };
  addEventListener('load', () => { if (window.LecteurDate) { LecteurDate.charger = async () => {}; LecteurDate.lire = async () => (window.__date ? { date: window.__date, type: 'dlc' } : null); } });
};

(async () => {
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' });
  let offRequetes = 0;
  await ctx.route(/openfoodfacts\.org\/api/, (r) => { offRequetes++; const code = r.request().url().match(/product\/(\d+)/)[1];
    if (code === '3017620422003') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name_fr: 'Pâte à tartiner noisettes', brands: 'Marque', image_front_small_url: 'https://images.openfoodfacts.org/x.jpg', categories_tags: ['en:spreads'] } }) });
    if (code === '3250390000013') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name_fr: 'Yaourt nature', categories_tags: ['en:dairies', 'en:yogurts'] } }) });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 0 }) }); });
  // Recherche de la photo d'une marque (Panzani) sur Open Food Facts.
  await ctx.route(/openfoodfacts\.org\/cgi\/search/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ products: [{ brands: 'Barilla', image_front_small_url: 'https://images.openfoodfacts.org/barilla.jpg' }, { brands: 'Panzani', product_name: 'Spaghetti', image_front_small_url: 'https://images.openfoodfacts.org/panzani.jpg' }] }) }));
  await ctx.route(/images\.openfoodfacts\.org/, (r) => r.fulfill({ path: __dirname + '/../img/fl/pommes.jpg' }));
  await ctx.addInitScript(SIMU);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { console.log('  ÉCHEC  erreur JS : ' + e.message); echecs++; });
  const stock = () => p.evaluate(() => JSON.parse(localStorage.getItem('stock') || '[]'));
  const attendre = (sel) => p.waitForSelector(sel, { timeout: 5000 }).then(() => true, () => false);

  console.log('\n== Anciennes données conservées');
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.click('#ok'); await p.waitForTimeout(200);
  await p.evaluate((d) => { localStorage.setItem('stock', JSON.stringify([{ id: 'o1', nom: 'Lait demi-écrémé', n: 2, date: d[0] }, { id: 'o2', nom: 'Petits pois surgelés', n: 1, date: '' }, { id: 'o3', nom: 'Riz', n: 1, date: '' }, { id: 'o4', nom: 'Jambon', n: 1, date: d[1] }])); localStorage.setItem('codes', JSON.stringify({ '3000000000017': 'Biscuits' })); localStorage.removeItem('stockV2'); localStorage.setItem('alerteVue', JSON.stringify({ jour: new Date().toISOString().slice(0, 10) })); }, [jour(5), jour(-1)]);
  await p.goto(URL + '#/stock'); await p.reload(); await p.waitForTimeout(400);
  let st = await stock();
  verif(st.length === 4 && st.every((x) => x.lieu && x.typeDate), 'les 4 anciens produits sont gardés et complétés (endroit, type de date)');
  verif(st.find((x) => x.id === 'o2').lieu === 'congelo' && st.find((x) => x.id === 'o3').lieu === 'placard' && st.find((x) => x.id === 'o1').lieu === 'frigo', 'endroits devinés : surgelés → congélo, riz → placard, lait → frigo');
  verif(await p.$$eval('.produit2', (l) => l.length) === 4, 'tous les produits visibles tout de suite');
  verif((await p.$$eval('.produit2 strong', (l) => l.map((x) => x.textContent)))[0] === 'Jambon', 'ce qui périme en premier est en haut');
  verif(await p.$eval('.produit2 .p2-date', (e) => e.textContent) === 'Périmé', 'date dépassée affichée « Périmé »');
  await p.click('[data-filtre-stock="congelo"]'); await p.waitForTimeout(150);
  verif(await p.$$eval('.produit2', (l) => l.length) === 1, 'filtre Congélo');
  await p.click('[data-filtre-stock="tout"]'); await p.fill('#stock-q', 'riz'); await p.waitForTimeout(150);
  verif(await p.$$eval('.produit2', (l) => l.length) === 1, 'recherche « riz »');
  await p.fill('#stock-q', '');

  console.log('\n== Sécurité DLC / DDM dans les recettes');
  await p.evaluate((d) => { const s = JSON.parse(localStorage.getItem('stock')); s.push({ id: 'd1', nom: 'Œufs', n: 6, date: d, typeDate: 'dlc', lieu: 'frigo' }, { id: 'd2', nom: 'Pâtes', n: 1, date: d, typeDate: 'ddm', lieu: 'placard' }); localStorage.setItem('stock', JSON.stringify(s)); }, jour(-2));
  await p.goto(URL + '#/manger/repas'); await p.reload(); await p.waitForTimeout(400);
  verif(!/omelette/i.test((await p.$$eval('.vedette h2, .carte-stock strong', (c) => c.map((x) => x.textContent))).join(' ')), 'œufs en DLC dépassée : aucune omelette proposée');
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('stock')).filter((x) => !/^d/.test(x.id)); localStorage.setItem('stock', JSON.stringify(s)); });

  console.log('\n== Ajout par scan (produit connu d\'Open Food Facts)');
  await p.goto(URL + '#/stock'); await p.waitForTimeout(300);
  await p.click('[data-scan]');
  verif(await attendre('.scan-fond video'), 'le scanner s\'ouvre en direct');
  await p.evaluate(() => { window.__code = '3017620422003'; });
  verif(await attendre('.scan-date'), 'code lu → on passe à la photo de la date');
  verif(/Pâte à tartiner/i.test(await p.innerText('.scan-date')), 'nom trouvé sur Open Food Facts');
  await p.evaluate((d) => { window.__date = d; }, jour(20)); await p.click('#sd-photo');
  verif(await attendre('.fiche-produit .date-lue.a-confirmer'), 'date lue affichée, à confirmer');
  verif(await p.$('.fiche-produit .fp-tete img') !== null, 'photo du produit affichée');
  verif(await p.$('.fp-lieux [data-lieu].oui') !== null, 'endroit proposé tout seul');
  await p.click('#p-date-oui'); await p.waitForTimeout(100);
  await p.click('[data-lieu="placard"]'); await p.click('#p-toujours');
  await p.evaluate(() => { window.__code = ''; window.__date = ''; });
  await p.click('#p-suite');
  verif(await attendre('.scan-fond video'), '« produit suivant » relance le scanner sans revenir au menu');
  st = await stock(); const pat = st.find((x) => /tartiner/i.test(x.nom));
  verif(pat && pat.date === jour(20) && pat.lieu === 'placard' && pat.photo, 'produit rangé avec sa date, son endroit et sa photo');
  verif(await p.evaluate(() => !!JSON.parse(localStorage.getItem('cuisineProduits'))['3017620422003']), 'produit gardé en mémoire pour le hors ligne');

  console.log('\n== Produit inconnu');
  await p.evaluate(() => { window.__code = '3999999999990'; });
  verif(await attendre('#nr-nom'), 'inconnu : on demande juste le nom');
  await p.click('#nr-plus-tard');
  verif(await attendre('.scan-date'), '« plus tard » : on passe quand même à la date');
  await p.click('#sd-taper'); await p.waitForTimeout(100);
  verif(await p.$$eval('.scan-date .gd', (b) => b.length) === 8, 'date : choix avec de gros boutons');
  await p.click('.scan-date .gd >> nth=1');
  verif(await attendre('.fiche-produit'), 'fiche du produit');
  await p.click('#p-ok'); await p.waitForTimeout(300);
  st = await stock(); const inc = st.find((x) => x.code === '3999999999990');
  verif(inc && inc.aCompleter && inc.date === jour(3), 'rangé « à compléter » avec sa date (3 jours)');
  verif(/À compléter/.test(await p.innerText('#app')), 'la liste montre « À compléter »');

  console.log('\n== Hors ligne');
  await ctx.setOffline(true); const avant = offRequetes;
  await p.click('[data-scan]'); await attendre('.scan-fond video');
  await p.evaluate(() => { window.__code = '3017620422003'; });
  const okHL = await attendre('.scan-date');
  verif(okHL && /tartiner/i.test(await p.innerText('.scan-date')), 'hors ligne : produit déjà scanné reconnu de mémoire');
  verif(offRequetes === avant, 'aucune requête réseau pour un produit connu');
  await p.click('#scan-annuler'); await p.waitForTimeout(200);
  await p.click('[data-scan]'); await attendre('.scan-fond video');
  await p.evaluate(() => { window.__code = '3888888888881'; });
  verif(await attendre('#nr-nom'), 'hors ligne : produit inconnu → saisie rapide du nom');
  await p.fill('#nr-nom', 'Compote'); await p.click('#nr-ok');
  await attendre('.scan-date'); await p.click('#sd-sans');
  await attendre('.fiche-produit'); await p.click('#p-ok'); await p.waitForTimeout(300);
  verif((await stock()).some((x) => x.nom === 'Compote'), 'hors ligne : produit ajouté');
  await ctx.setOffline(false);

  console.log('\n== Produit fini → liste de courses');
  await p.goto(URL + '#/stock'); await p.waitForTimeout(300);
  const idPat = (await stock()).find((x) => /tartiner/i.test(x.nom)).id;
  await p.click(`[data-modifier="${idPat}"]`); await attendre('#p-fini');
  await p.click('#p-fini'); await p.waitForTimeout(300);
  verif(!(await stock()).some((x) => x.id === idPat), '« Fini » retire le produit');
  const ajouts = await p.evaluate(() => { const r = []; Object.values(JSON.parse(localStorage.getItem('plans') || '{}')).forEach((v) => (v.ajouts || []).forEach((a) => r.push(a.nom || a))); return r.join(' | '); });
  verif(/tartiner/i.test(ajouts), '« j\'en rachète toujours » → ajouté aux courses');
  verif((await p.evaluate(() => JSON.parse(localStorage.getItem('cuisineSorties') || '[]'))).some((x) => x.quoi === 'fini' || x.type === 'fini' || JSON.stringify(x).includes('fini')), 'sortie notée « fini »');

  console.log('\n== Courses cochées → stock');
  await p.goto(URL + '#/courses'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('details.rayon-bloc').forEach((d) => (d.open = true)));
  const nb0 = (await stock()).length;
  const cle = await p.$eval('.liste-courses input:not(:checked)', (c) => c.dataset.cle);
  await p.click(`.liste-courses input[data-cle="${cle}"]`, { force: true }); await p.waitForTimeout(300);
  st = await stock();
  verif(st.length >= nb0 && st.some((x) => x.achete), 'un article coché arrive dans le stock');
  const nouveau = st.find((x) => x.achete); verif(nouveau && nouveau.lieu, `il est rangé tout seul (${nouveau && nouveau.nom} → ${nouveau && nouveau.lieu})`);

  console.log('\n== Alerte « À manger vite » (une fois par jour, avec un plat)');
  await p.evaluate((d) => { localStorage.setItem('stock', JSON.stringify([{ id: 'u1', nom: 'Œufs', n: 6, date: d, typeDate: 'dlc', lieu: 'frigo' }, { id: 'u2', nom: 'Pâtes', n: 1, date: '', lieu: 'placard' }, { id: 'u3', nom: 'Fromage râpé', n: 1, date: d, lieu: 'frigo' }])); localStorage.removeItem('alerteVue'); }, jour(2));
  await p.goto('about:blank'); await p.goto(URL); await p.waitForTimeout(900);
  verif(/À manger vite/.test(await p.innerText('body')), 'popup à l\'ouverture');
  verif(await p.$('.alerte .al-idee, .alerte [href^="#/r/"]') !== null, 'un plat qui les utilise est proposé');
  await p.click('.alerte [data-fermer]'); await p.goto('about:blank'); await p.goto(URL); await p.waitForTimeout(900);
  verif(await p.$('.alerte') === null, 'pas une deuxième fois le même jour');

  console.log('\n== Coin maison (papier toilette, sopalin…)');
  await p.evaluate(() => { localStorage.removeItem('cuisineMaison'); localStorage.setItem('cuisineMoisSans', JSON.stringify(['papier toilette', 'sopalin'])); }); // hors des bases du plein : ils doivent venir des ajouts
  await p.goto(URL + '#/stock'); await p.waitForTimeout(300);
  verif(await p.$('.carte-maison') !== null, 'stock : la carte « Le coin maison » est visible');
  await p.click('.carte-maison'); await p.waitForTimeout(250);
  verif(await p.$$eval('.tuile-maison', (t) => t.length) >= 15 && await p.$('.tuile-maison img[src="img/maison/papier-toilette.jpg"]') !== null, 'coin maison : papier toilette, sopalin… avec photos');
  await p.click('[data-m-plus="Papier toilette"]'); await p.click('[data-m-plus="Papier toilette"]'); await p.waitForTimeout(100);
  const pq = () => p.evaluate(() => (JSON.parse(localStorage.getItem('cuisineMaison') || '{}')['papier toilette'] || {}).n);
  verif(await pq() === 2, '+ compte le papier toilette (2)');
  verif(!(await stock()).some((x) => /papier/i.test(x.nom)), 'il ne va pas dans le stock à manger');
  const ajoutsTxt = () => p.evaluate(() => JSON.stringify(Object.values(JSON.parse(localStorage.getItem('plans') || '{}')).map((v) => v.ajouts || [])));
  await p.click('[data-m-moins="Papier toilette"]'); await p.click('[data-m-moins="Papier toilette"]'); await p.waitForTimeout(150);
  verif(/Papier toilette","rayon":"maison"/.test(await ajoutsTxt()), 'à zéro : ajouté aux courses, rayon Maison');
  await p.click('[data-m-liste="Sopalin"]'); await p.waitForTimeout(100);
  verif(/Sopalin","rayon":"maison"/.test(await ajoutsTxt()), '« À racheter » : sopalin sur la liste');
  await p.fill('#m-nom', 'Litière'); await p.click('#m-ajout button'); await p.waitForTimeout(100);
  verif(await p.$('[data-m-plus="Litière"]') !== null, 'on peut ajouter autre chose (litière)');
  await p.click('.feuille [data-fermer]'); await p.waitForTimeout(200);
  await p.goto(URL + '#/courses'); await p.waitForTimeout(500);
  verif(/Maison \(pas à manger\)/.test(await p.innerText('#app')), 'courses : rayon « Maison »');
  await p.evaluate(() => { const d = document.querySelector('.maison-courses'); d.open = true; });
  await p.click('[data-m-courses="Piles"]'); await p.waitForTimeout(300);
  verif(/Piles","rayon":"maison"/.test(await ajoutsTxt()), 'courses : un appui ajoute les piles');
  await p.fill('#nouvel', 'liquide vaisselle'); await p.press('#nouvel', 'Enter'); await p.waitForTimeout(300);
  verif(/liquide vaisselle","rayon":"maison"/.test(await ajoutsTxt()), 'courses : « liquide vaisselle » tapé à la main va au rayon Maison');
  await p.evaluate(() => document.querySelectorAll('details.rayon-bloc').forEach((d) => (d.open = true)));
  await p.click('.rayon-bloc[data-rayon="maison"] input[data-cle="ajout|Piles"]', { force: true }); await p.waitForTimeout(200);
  verif(await p.evaluate(() => (JSON.parse(localStorage.getItem('cuisineMaison'))['piles'] || {}).n) === 1 && !(await stock()).some((x) => /piles/i.test(x.nom)), 'piles cochées aux courses → dans le coin maison, pas dans le frigo');

  console.log('\n== Vraies photos de marque');
  await p.evaluate(() => { localStorage.setItem('stock', JSON.stringify([{ id: 'k1', nom: 'Ketchup', n: 1, date: '', lieu: 'placard' }, { id: 'k2', nom: 'Spaghetti', n: 1, date: '', lieu: 'placard' }])); localStorage.removeItem('cuisinePhotosMarques'); sessionStorage.removeItem('photosMarquesEssayees'); });
  await p.goto(URL + '#/stock'); await p.reload(); await p.waitForTimeout(1200);
  verif(await p.$('[data-modifier="k1"] img[src="img/marques/heinz-ketchup.jpg"]') !== null, 'ketchup → vraie photo Heinz (rangée dans l\'appli)');
  verif(await p.$('[data-modifier="k2"] img[src*="panzani.jpg"]') !== null, 'spaghetti → photo Panzani trouvée sur Open Food Facts');
  verif(/panzani\.jpg/.test(await p.evaluate(() => localStorage.getItem('cuisinePhotosMarques'))), 'la photo Panzani est retenue pour le hors ligne');

  console.log('\n== Lecteur de secours (sans BarcodeDetector)');
  const p2 = await ctx.newPage(); await p2.addInitScript(() => { delete window.BarcodeDetector; });
  await p2.goto(URL); await p2.waitForTimeout(300);
  const lu = await p2.evaluate(async () => {
    const lire = await window.lecteurCodes();
    // Un EAN-13 dessiné à la main : 4006381333931.
    const code = '4006381333931', L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], G = L.map((x) => x.split('').map((b) => (b === '0' ? '1' : '0')).reverse().join('')), R = L.map((x) => x.split('').map((b) => (b === '0' ? '1' : '0')).join('')), P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
    let bits = '101'; const par = P[+code[0]];
    for (let i = 1; i < 7; i++) bits += (par[i - 1] === 'L' ? L : G)[+code[i]];
    bits += '01010'; for (let i = 7; i < 13; i++) bits += R[+code[i]]; bits += '101';
    const c = document.createElement('canvas'), m = 4; c.width = (bits.length + 20) * m; c.height = 200; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
    [...bits].forEach((b, i) => { if (b === '1') x.fillRect((i + 10) * m, 10, m, 180); });
    return { secours: !!window.ZXing && !('BarcodeDetector' in window), code: await lire(c) };
  });
  verif(lu.secours && lu.code === '4006381333931', `bibliothèque de secours : EAN-13 lu (${lu.code})`);
  await p2.close();

  await nav.close();
  console.log(echecs ? `\n${echecs} échec(s).` : '\nTout est bon.');
  process.exit(echecs ? 1 : 0);
})();

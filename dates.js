// Lire une date de péremption avec l'appareil photo.
// Tout se passe dans le téléphone (Tesseract, dossier img/ocr) : gratuit, rien n'est envoyé sur Internet.
// Les fichiers (environ 7 Mo) se chargent au premier usage, puis restent gardés hors ligne avec les photos.
window.LecteurDate = (() => {
  const DOSSIER = "img/ocr/";
  const FICHIERS = ["tesseract.min.js", "worker.min.js", "tesseract-core-simd-lstm.wasm.js", "eng.traineddata.gz"].map((f) => DOSSIER + f);
  const MOIS = { jan: 1, fev: 2, feb: 2, mar: 3, avr: 4, apr: 4, mai: 5, may: 5, jun: 6, juin: 6, jul: 7, juil: 7, aou: 8, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const cle = (a, m, j) => `${a}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`;
  const dernierJour = (a, m) => new Date(a, m, 0).getDate();

  // Trouve la date dans le texte lu. Plusieurs dates (fabrication et péremption) : on garde la plus lointaine.
  function extraire(texte, maintenant) {
    const auj = maintenant || new Date(), min = new Date(auj.getTime() - 60 * 864e5), max = new Date(auj.getFullYear() + 6, 11, 31);
    const t = String(texte || "").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    // Confusions courantes entre lettres et chiffres, seulement à côté d'un chiffre.
    const c = t.replace(/(?<=\d)[OQD](?=[\d\s./-]|$)/g, "0").replace(/(?<=^|[\s./-])[OQ](?=\d)/g, "0").replace(/(?<=\d)[IL|](?=[\d\s./-]|$)/g, "1").replace(/(?<=^|[\s./-])[IL|](?=\d)/g, "1");
    const trouves = [];
    const poser = (a, m, j, precis) => {
      a = Number(a); m = Number(m); j = Number(j); if (a < 100) a += 2000;
      if (m < 1 || m > 12 || j < 1 || j > dernierJour(a, m)) return;
      const d = new Date(a, m - 1, j, 12); if (d >= min && d <= max) trouves.push({ date: cle(a, m, j), precis });
    };
    let m;
    const jma = /(?<!\d)(\d{1,2})\s?[./\- ]\s?(\d{1,2})\s?[./\- ]\s?(20\d{2}|\d{2})(?![\d:])/g;
    while ((m = jma.exec(c))) { poser(m[3], m[2], m[1], true); jma.lastIndex = m.index + 1; }
    const lettres = /(?<!\d)(\d{1,2})\s?[./\- ]?\s?(JANV?|FEVR?|FEB|MARS?|AVR|APR|MAI|MAY|JUIN|JUN|JUIL|JUL|AOUT?|AUG|SEPT?|OCT|NOV|DEC)[A-Z]*\.?\s?[./\- ]?\s?(20\d{2}|\d{2})(?!\d)/g;
    while ((m = lettres.exec(c))) poser(m[3], MOIS[m[2].slice(0, 4).toLowerCase()] || MOIS[m[2].slice(0, 3).toLowerCase()], m[1], true);
    if (!trouves.length) { const colle = /(?<!\d)(\d{2})(\d{2})(20\d{2})(?!\d)/g; while ((m = colle.exec(c))) poser(m[3], m[2], m[1], true); }
    if (!trouves.length) { // « 05/2027 » : fin du mois
      const ma = /(?<![\d./-])(\d{1,2})\s?[./-]\s?(20\d{2})(?!\d)/g;
      while ((m = ma.exec(c))) if (m[1] >= 1 && m[1] <= 12) poser(m[2], m[1], dernierJour(Number(m[2]), Number(m[1])), false);
    }
    trouves.sort((x, y) => (x.date < y.date ? 1 : -1));
    if (!trouves.length) return null;
    // « À consommer jusqu'au » (DLC) ou « de préférence avant » (DDM), si c'est écrit à côté.
    const type = /JUSQU|\bDLC\b|USE BY/.test(c) ? "dlc" : /PREFERENCE|\bDDM\b|\bDLUO\b|AVANT FIN|BEST BEFORE|\bBBE\b/.test(c) ? "ddm" : "";
    return Object.assign({}, trouves[0], type ? { type } : {});
  }

  let travailleur = null;
  function charger() {
    if (travailleur) return travailleur;
    travailleur = (async () => {
      if (!window.Tesseract) await new Promise((ok, non) => { const s = document.createElement("script"); s.src = FICHIERS[0]; s.onload = ok; s.onerror = () => { s.remove(); non(new Error("lecteur")); }; document.head.appendChild(s); });
      const abs = (f) => new URL(f, document.baseURI).href;
      const w = await Tesseract.createWorker("eng", 1, { workerPath: abs(FICHIERS[1]), corePath: abs(FICHIERS[2]), langPath: abs(DOSSIER).replace(/\/$/, ""), workerBlobURL: false, gzip: true });
      await w.setParameters({ tessedit_pageseg_mode: "6" });
      return w;
    })();
    travailleur.catch(() => { travailleur = null; });
    return travailleur;
  }

  // Noir et blanc, contraste étiré. « flou » recolle les dates imprimées en petits points.
  function preparer(source, sx, sy, sl, sh, flou) {
    const l = 900, h = Math.round((sh / sl) * l), c = document.createElement("canvas"); c.width = l; c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (flou) x.filter = `blur(${flou}px)`;
    x.drawImage(source, sx, sy, sl, sh, 0, 0, l, h);
    const im = x.getImageData(0, 0, l, h), d = im.data, histo = new Uint32Array(256);
    for (let i = 0; i < d.length; i += 4) { const g = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; d[i] = g; histo[g]++; }
    const total = l * h; let bas = 0, haut = 255, s = 0;
    while (bas < 254 && (s += histo[bas]) < total * 0.02) bas++;
    s = 0; while (haut > bas + 1 && (s += histo[haut]) < total * 0.02) haut--;
    let clair = 0; for (let g = (bas + haut) >> 1; g < 256; g++) clair += histo[g];
    const inverser = clair < total / 2, k = 255 / (haut - bas); // texte clair sur fond foncé
    for (let i = 0; i < d.length; i += 4) { let g = Math.max(0, Math.min(255, (d[i] - bas) * k)); if (inverser) g = 255 - g; d[i] = d[i + 1] = d[i + 2] = g; d[i + 3] = 255; }
    x.filter = "none"; x.putImageData(im, 0, 0);
    return c;
  }
  async function lire(source, sx, sy, sl, sh, flou) {
    const w = await charger(), r = await w.recognize(preparer(source, sx, sy, sl, sh, flou));
    return extraire(r.data.text);
  }
  return { charger, lire, extraire, FICHIERS };
})();

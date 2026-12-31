/* La cuisine en 3D de l'accueil (bistrot). Elle montre l'état réel de l'appli :
   le frigo se remplit avec le stock, le panier se vide avec les courses, le plat du moment est sur la table.
   Utilisation : Cuisine3D.creer() → { toile, maj(etat), viser(id), surToucher, surCadre, marche, pause }.
   Une seule scène pour toute la vie de l'appli : la toile est rebranchée à chaque retour sur l'accueil. */
window.Cuisine3D = { creer() {
  const T = window.THREE, PI = Math.PI, calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const JOUR = "#573a30", NUIT = "#1c1518";
  const toile = document.createElement("canvas"); toile.className = "salle-toile"; toile.setAttribute("aria-hidden", "true");
  const R = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: !!window.__photo, powerPreference: "high-performance", preserveDrawingBuffer: !!window.__photo });
  // Finesse de l'image : raisonnable au départ, puis celle qui a bien marché la dernière fois sur ce téléphone.
  let finesse = Math.min(devicePixelRatio || 1, 1.6); try { finesse = Math.min(finesse, Number(localStorage.getItem("cuisineFinesse")) || 9); } catch (e) {}
  R.setPixelRatio(finesse); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = T.ACESFilmicToneMapping;
  const S = new T.Scene(), C = new T.PerspectiveCamera(24, 1, 1, 90), G = new T.Group(); S.add(G);

  /* ---------- lumière ---------- */
  { const e = new T.Scene(), b = (c, i, x, y, z, s) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); e.add(m); };
    e.background = new T.Color("#8d8780"); b("#fff", 7, 0, 9, 0, [9, .2, 9]); b("#ffe2b8", 5, 9, 3, 3, [.2, 6, 8]); b("#cfe0ff", 3, -3, 3, 9, [8, 5, .2]); b("#5b4a3c", 1, 0, -6, 0, [20, .2, 20]);
    const g = new T.PMREMGenerator(R); S.environment = g.fromScene(e, .04).texture; g.dispose(); }
  const ciel = new T.HemisphereLight("#fff6ea", "#a08468", .7), soleil = new T.DirectionalLight("#ffe3bd", 2.1);
  soleil.position.set(5, 9, 6.5); soleil.castShadow = true; soleil.shadow.mapSize.set(1536, 1536); soleil.shadow.bias = -.0004; soleil.shadow.normalBias = .025; soleil.shadow.radius = 5;
  Object.assign(soleil.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); S.add(ciel, soleil);

  /* ---------- textures dessinées ---------- */
  const hasard = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  function tex(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }
  const veines = (g, w, h, a, b) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; for (let i = 0; i < h / 5; i++) { g.globalAlpha = .07 + hasard() * .2; g.lineWidth = .6 + hasard() * 2; const y = hasard() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + hasard() * 10 - 5, w * .6, y + hasard() * 10 - 5, w, y + hasard() * 8 - 4); g.stroke(); } g.globalAlpha = 1; };
  const carreaux = (n, m, f, joint, e) => tex(1024, 1024, (g, w, h) => { g.fillStyle = joint; g.fillRect(0, 0, w, h); const a = w / n, b = h / m; for (let j = 0; j < m; j++) for (let i = -1; i < n; i++) { const o = f(i, j); g.fillStyle = o[0]; g.fillRect((i + (o[1] || 0)) * a + e, j * b + e, a - 2 * e, b - 2 * e); } });
  const ton = (c, d) => "#" + new T.Color(c).offsetHSL(0, 0, (hasard() - .5) * d).getHexString();
  const marbre = () => tex(1024, 512, (g, w, h) => { g.fillStyle = "#f6f3ee"; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.strokeStyle = "#8b8580"; g.globalAlpha = .08 + hasard() * .2; g.lineWidth = 1 + hasard() * 4; g.beginPath(); let x = hasard() * w, y = 0; g.moveTo(x, y); while (y < h) { x += hasard() * 70 - 20; y += 30; g.lineTo(x, y); } g.stroke(); } });
  const vapeurTex = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fffc"); r.addColorStop(1, "#fff0"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

  /* ---------- briques ---------- */
  let nuit = null;
  const mats = {}, lampes = [], vapeur = [], brillants = [];
  const M = (c, r = .6, m = 0, x) => { const k = typeof c === "string" ? c + r + m + (x ? JSON.stringify(x) : "") : null; if (k && mats[k]) return mats[k]; const o = new T.MeshStandardMaterial({ color: k ? c : "#fff", map: k ? null : c, roughness: r, metalness: m, envMapIntensity: nuit ? .18 : .45, ...x }); if (k) mats[k] = o; return o; };
  const lueur = (c) => { const k = "lueur" + c; if (!mats[k]) { mats[k] = new T.MeshStandardMaterial({ color: c, emissive: c }); brillants.push(mats[k]); } return mats[k]; };
  const add = (p, g, m, x = 0, y = 0, z = 0, o = {}) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); a.castShadow = o.s !== 0; a.receiveShadow = true; if (o.r) a.rotation.set(...o.r); if (o.e) a.scale.set(...o.e); p.add(a); return a; };
  function arrondi(w, h, d, r = .03) { r = Math.min(r, w / 2.1, h / 2.1, d / 2.1); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 1 }); g.translate(0, 0, -d / 2 + r); return g; }
  const bx = (p, m, w, h, d, x, y, z, r, o) => add(p, m.map ? new T.BoxGeometry(w, h, d) : arrondi(w, h, d, r), m, x, y, z, o);
  const cy = (p, m, a, b, h, x, y, z, o) => add(p, new T.CylinderGeometry(a, b, h, Math.max(a, b) < .04 ? 10 : 24), m, x, y, z, o);
  const sp = (p, m, r, x, y, z, o) => add(p, new T.SphereGeometry(r, r < .05 ? 10 : 18, r < .05 ? 7 : 12), m, x, y, z, o);
  const lt = (p, m, pts, x, y, z, o) => add(p, new T.LatheGeometry(pts.map((a) => new T.Vector2(...a)), 28), m, x, y, z, o);
  const tb = (p, m, pts, r, x = 0, y = 0, z = 0) => add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a))), 14, r, r < .012 ? 4 : 7), m, x, y, z);
  const sous = (p, x, y, z, s = 1, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; p.add(g); return g; };
  const grp = (id, x = 0, y = 0, z = 0) => { const g = sous(G, x, y, z); if (id) g.userData.id = id; return g; };
  const lum = (p, c, i, x, y, z, d) => { const l = new T.PointLight(c, 1, d, 1.8); l.position.set(x, y, z); l.userData.i = i; p.add(l); lampes.push(l); };
  // Des centaines d'objets deviennent quelques-uns : les matières unies partagent une seule matière, leur couleur est dans les sommets.
  const communes = {}, commune = (m) => { if (m.vertexColors) return m; if (m.map || m.transparent || m.side !== T.FrontSide || m.metalness > .1 || m.emissive.getHex()) return null; const k = m.roughness < .4 ? .3 : m.roughness < .7 ? .55 : .85; return communes[k] || (communes[k] = new T.MeshStandardMaterial({ vertexColors: true, roughness: k, envMapIntensity: nuit ? .18 : .45 })); };
  function fondre(g) {
    g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), lots = new Map(), vieux = [];
    (function visite(o) { for (const e of o.children) { if (e.userData.libre) continue; if (e.isMesh) { const c = commune(e.material), m = c || e.material, k = m.uuid + e.castShadow; if (!lots.has(k)) lots.set(k, { m, s: e.castShadow, l: [] }); lots.get(k).l.push(e); vieux.push(e); } visite(e); } })(g);
    for (const { m, s, l } of lots.values()) {
      const gs = l.map((e) => { const q = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry.clone(); q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, e.matrixWorld)); q.teinte = e.material.color; return q; });
      const f = new T.BufferGeometry(), total = gs.reduce((t, q) => t + q.attributes.position.count, 0);
      for (const [a, n] of [["position", 3], ["normal", 3], ["uv", 2]]) { if (a === "uv" && m.vertexColors) continue; const v = new Float32Array(total * n); let i = 0; for (const q of gs) { v.set(q.attributes[a].array, i); i += q.attributes[a].count * n; } f.setAttribute(a, new T.BufferAttribute(v, n)); }
      if (m.vertexColors) { const v = new Float32Array(total * 3); let i = 0; for (const q of gs) { const n = q.attributes.position.count; if (q.attributes.color) v.set(q.attributes.color.array, i); else for (let k = 0; k < n; k++) q.teinte.toArray(v, i + k * 3); i += n * 3; } f.setAttribute("color", new T.BufferAttribute(v, 3)); }
      const r = new T.Mesh(f, m); r.castShadow = s; r.receiveShadow = true; gs.forEach((q) => q.dispose()); g.add(r);
    }
    vieux.forEach((e) => { e.parent.remove(e); e.geometry.dispose(); });
  }
  const vider = (g) => { g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); g.clear(); };

  /* ---------- objets ---------- */
  const B1 = "#8a5a34", B2 = "#5c371d";
  const bois = M(tex(512, 256, (g, w, h) => veines(g, w, h, B1, B2)), .55), boisUni = M(B1, .6), laiton = M("#d8a448", .28, .85), inox = M("#c9ccce", .28, .85), noir = M("#1d1c1e", .35), noirMat = M("#26262a", .25), blanc = M("#fbf8f2", .25), vert = M("#5d8a45", .8), rouge = M("#9c2f26", .28, .1), meuble = M("#22383c", .45), bar = M("#7d2a22", .4), barClair = M("#8f3329", .4), verreM = M("#e6f2f5", .05, 0, { transparent: true, opacity: .38 });
  function bouteille(p, c, x, y, z, s = 1) { const g = sous(p, x, y, z, s); lt(g, M(c, .12, .1), [[0, 0], [.055, 0], [.06, .02], [.06, .2], [.05, .24], [.02, .29], [.02, .37], [.024, .37], [.024, .385], [0, .385]], 0, 0, 0); cy(g, M("#f3e7cf", .8), .062, .062, .09, 0, .12, 0); }
  function verre(p, x, y, z, c) { lt(p, verreM, [[0, 0], [.05, 0], [.05, .008], [.008, .015], [.008, .1], [.045, .13], [.058, .18], [.05, .23]], x, y, z, { s: 0 }); if (c) lt(p, M(c, .2), [[0, .105], [.04, .13], [.052, .175], [0, .175]], x, y, z, { s: 0 }); }
  function plante(p, x, y, z, s, pot) { const g = sous(p, x, y, z, s); lt(g, M(pot, .7), [[0, 0], [.11, 0], [.15, .24], [.165, .24], [.165, .28], [.13, .28], [.12, .25], [0, .25]], 0, 0, 0);
    for (let i = 0; i < 17; i++) { const a = i * 2.4, h = .18 + .32 * (1 - i / 20), o = .16 + .2 * (i / 17); add(g, new T.SphereGeometry(.13, 12, 8), M(["#4f7d43", "#6a9a52", "#3f6b3c"][i % 3], .7), Math.cos(a) * o, .25 + h, Math.sin(a) * o, { e: [1, .13, .5], r: [0, -a, .75 - i * .05] }); tb(g, vert, [[0, .25, 0], [Math.cos(a) * o * .5, .3 + h * .7, Math.sin(a) * o * .5], [Math.cos(a) * o, .25 + h, Math.sin(a) * o]], .007); } }
  const assiette = (p, x, y, z, r) => lt(p, blanc, [[0, .004], [r * .62, .004], [r, .03], [r, .04], [r * .62, .016], [0, .016]], x, y, z);
  function carotte(p, x, y, z, ry = 0, s = 1, rz = 0) { const g = sous(p, x, y, z, s, ry); g.rotation.z = rz; add(g, new T.CylinderGeometry(.034, .007, .26, 14), M("#ee7a24", .6), 0, 0, 0, { r: [0, 0, PI / 2] }); for (let i = -2; i < 3; i++) add(g, new T.ConeGeometry(.012, .14, 6), vert, .19, .01, i * .018, { r: [i * .25, 0, -PI / 2] }); }
  function boule(p, c, x, y, z, r, tige = "#5a3b22", e = [1, .9, 1]) { sp(p, M(c, .4), r, x, y, z, { e }); if (tige) cy(p, M(tige), .005, .007, .035, x, y + r * e[1] + .008, z, { r: [0, 0, .3] }); }
  function poireau(p, x, y, z, a, s = 1) { const g = sous(p, x, y, z, s); g.rotation.z = a; cy(g, M("#f4f3e2", .5), .032, .032, .26, 0, .1, 0); cy(g, M("#a9c66f", .6), .036, .032, .1, 0, .28, 0); for (let i = 0; i < 4; i++) add(g, new T.ConeGeometry(.03, .26, 6), M("#4a7c3c", .7), (i - 1.5) * .035, .43, 0, { r: [0, 0, (1.5 - i) * .25], e: [1, 1, .4] }); }
  const chou = (p, c, x, y, z, r) => { sp(p, M(c, .8), r, x, y, z, { e: [1, .85, 1] }); for (let i = 0; i < 7; i++) { const a = i * .9; sp(p, M(ton(c, .1), .8), r * .55, x + Math.cos(a) * r * .55, y + r * .2 * (i % 2), z + Math.sin(a) * r * .55, { e: [1, .8, 1] }); } };
  const long = (p, c, x, y, z, ry = .4) => { const g = sous(p, x, y, z, 1, ry); add(g, new T.CapsuleGeometry(.04, .17, 6, 12), M(c, .4), 0, 0, 0, { r: [0, 0, PI / 2] }); };
  // Un fruit ou un légume, reconnu à son nom. Renvoie faux si ce n'en est pas un.
  const FL = [[/carotte|panais/, (p, x, y, z) => { for (let i = 0; i < 3; i++) carotte(p, x, y + .035, z - .06 + i * .06, .1 * i, .85); }], [/clement|mandarin/, (p, x, y, z) => trio(p, "#f58a1f", x, y, z, .056, "#477a38")], [/orange/, (p, x, y, z) => trio(p, "#f07d18", x, y, z, .066, "#477a38")], [/citron/, (p, x, y, z) => trio(p, "#f4cf3a", x, y, z, .055, null, [1.2, .9, .9])], [/tomate/, (p, x, y, z) => trio(p, "#d8402c", x, y, z, .06, "#477a38")], [/pomme(?!s? de terre)|peche|abricot|prune|nectar/, (p, x, y, z) => trio(p, "#c93a2c", x, y, z, .06)], [/poire(?!au)/, (p, x, y, z) => trio(p, "#b9c24a", x, y, z, .055, "#5a3b22", [.9, 1.3, .9])], [/kiwi/, (p, x, y, z) => trio(p, "#7b5b36", x, y, z, .05, null, [1.2, .9, .9])], [/patate|pomme|navet|celeri|fenouil/, (p, x, y, z) => trio(p, "#cfa468", x, y, z, .058, null, [1.25, .85, .9])], [/oignon|\bail\b|echalote/, (p, x, y, z) => trio(p, "#d9a05a", x, y, z, .055, "#b98a4e")], [/betterave|radis/, (p, x, y, z) => trio(p, "#a82a58", x, y, z, .05, "#477a38")], [/courgette|concombre/, (p, x, y, z) => { long(p, "#4b7d3a", x, y + .04, z - .04); long(p, "#588d44", x, y + .04, z + .06, .2); }], [/aubergine/, (p, x, y, z) => long(p, "#4a2850", x, y + .05, z)], [/poivron/, (p, x, y, z) => { boule(p, "#cf3527", x - .05, y + .06, z, .062, "#477a38"); boule(p, "#eab22e", x + .07, y + .06, z + .03, .06, "#477a38"); }], [/courge|potiron|potimarron|butternut|melon/, (p, x, y, z) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; sp(p, M("#e0752a", .55), .065, x + Math.cos(a) * .045, y + .07, z + Math.sin(a) * .045, { e: [.8, 1.05, .8] }); } cy(p, M("#6d7a3c"), .012, .02, .06, x, y + .16, z); }], [/chou-?fleur|champignon/, (p, x, y, z) => bouquet(p, "#f6eeda", "#a9c980", x, y, z)], [/salade|laitue|epinard|mache|chou de bru|\bchou\b|endive|herbe|persil|basilic|haricots? verts?|asperge/, (p, x, y, z) => chou(p, "#79a955", x, y + .08, z, .085)], [/brocoli/, (p, x, y, z) => bouquet(p, "#3f7d35", "#8fbf62", x, y, z)], [/poireau/, (p, x, y, z) => { const g = sous(p, x - .1, y + .04, z, .55); g.rotation.z = -PI / 2; poireau(g, 0, 0, 0, 0); poireau(g, .08, 0, .06, 0); }], [/banane/, (p, x, y, z) => { for (let i = 0; i < 3; i++) { const k = i * .035; tb(p, M("#ffce2e", .5), [[-.12, .11, 0], [-.07, .045, k * .6], [.01, .03 + k * .3, k], [.09, .06 + k * .3, k * 1.2], [.13, .11 + k * .3, k * 1.3]], .026, x, y, z - .03); sp(p, M("#6b4a22"), .017, x + .133, y + .117 + k * .3, z - .03 + k * 1.3); } sp(p, M("#7d6a2a"), .024, x - .122, y + .12, z - .03); }], [/fraise/, (p, x, y, z) => { for (const [a, b, d] of [[-.06, 0, -.03], [.06, 0, -.02], [0, 0, .07], [0, .07, .01]]) { sp(p, M("#e02b3a", .4), .047, x + a, y + .05 + b, z + d, { e: [1, 1.15, 1] }); sp(p, M("#4a8a3c", .7), .03, x + a, y + .1 + b, z + d, { e: [1.2, .3, 1.2] }); } }], [/raisin|cerise|fraise|framboise|myrtille|figue/, (p, x, y, z, n) => { const c = /raisin|figue/.test(n) ? "#5b2a5a" : /myrtille/.test(n) ? "#3f4a86" : "#c22f3c"; for (let i = 0; i < 9; i++) sp(p, M(c, .35), .028, x - .06 + (i % 3) * .05, y + .03 + (i % 2) * .025, z - .05 + Math.floor(i / 3) * .05); }]];
  const bouquet = (p, c, t, x, y, z) => { cy(p, M(t, .7), .04, .035, .08, x, y + .04, z); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26); sp(p, M(ton(c, .06), .85), .036, x + Math.cos(a) * q * .1, y + .15 - q * q * .065, z + Math.sin(a) * q * .1); } };
  const trio = (p, c, x, y, z, r, t, e) => { for (const [a, b, d] of [[-r, 0, -r * .5], [r, 0, -r * .3], [0, 0, r * 1.2]]) boule(p, c, x + a, y + r * .9 + b, z + d, r, t, e); };
  const fruitLegume = (p, n, x, y, z) => { const f = /surgel|boite|conserve|compote|jus|puree|soupe/.test(n) ? null : FL.find(([re]) => re.test(n)); if (f) f[1](p, x, y, z, n); return !!f; };
  const barquette = (p, c, d, x, y, z) => { bx(p, blanc, .25, .03, .24, x, y + .018, z, .01); bx(p, M(c, .45), .2, .06, .16, x, y + .06, z, .025); for (let i = 0; i < 3; i++) bx(p, M(d, .5), .01, .062, .15, x - .05 + i * .05, y + .062, z, .004); };
  const pot = (p, c, x, y, z) => { cy(p, blanc, .06, .048, .12, x, y + .06, z); cy(p, M(c, .4), .063, .063, .013, x, y + .126, z); };
  const bocal = (p, c, x, y, z) => { cy(p, M(c, .35), .065, .065, .17, x, y + .085, z); cy(p, laiton, .067, .067, .03, x, y + .185, z); };
  // Un produit du frigo, posé sur sa clayette.
  function produit(p, n, x, y, z, i) {
    if (/\boeufs?\b/.test(n)) { bx(p, M("#d9b98c", .9), .27, .07, .22, x, y + .035, z, .02); for (let k = 0; k < 6; k++) sp(p, M("#e9c39c", .6), .038, x - .08 + (k % 3) * .08, y + .09, z - .045 + (k > 2) * .09, { e: [1, 1.25, 1] }); }
    else if (/ya?ourt|skyr|faisselle|fromage blanc|petits? suisse|dessert|mousse|compote/.test(n)) { pot(p, "#6aa8d8", x - .07, y, z); pot(p, "#e5637a", x + .07, y, z); pot(p, "#f0b63c", x, y, z + .12); }
    else if (/\blait\b|\bjus\b|soupe|bouillon/.test(n)) { bx(p, M("#fff", .4), .12, .27, .12, x, y + .135, z, .02); bx(p, M(/jus/.test(n) ? "#f08a24" : /soupe/.test(n) ? "#c8542b" : "#4b8fd0", .4), .123, .1, .123, x, y + .1, z, .01); }
    else if (/creme|mascarpone|ricotta|fromage frais/.test(n)) { cy(p, blanc, .085, .07, .11, x, y + .055, z); cy(p, M("#3f7fbf", .4), .088, .088, .014, x, y + .117, z); }
    else if (/beurre|margarine/.test(n)) { bx(p, blanc, .24, .02, .15, x, y + .01, z, .008); bx(p, M("#ffcf3f", .5), .18, .07, .1, x, y + .055, z, .012); }
    else if (/fromage|emmental|comte|gruyere|mozza|chevre|cheddar|parmesan|raclette|reblochon|camembert|feta|brie/.test(n)) add(p, new T.CylinderGeometry(.13, .13, .1, 24, 1, false, 0, 5.2), M(/mozza|chevre|feta|camembert|brie/.test(n) ? "#f6eedb" : "#f2c44b", .5), x, y + .05, z);
    else if (/saumon|truite|crevette/.test(n)) barquette(p, "#f3855f", "#ffd3bd", x, y, z);
    else if (/poisson|cabillaud|colin|thon|sardine|merlu|poulet|dinde|volaille/.test(n)) barquette(p, "#f0d3c0", "#fbeadd", x, y, z);
    else if (/jambon|lardon|bacon|saucisse|knack|charcut|saucisson|porc/.test(n)) barquette(p, "#e58f8c", "#f8d5cf", x, y, z);
    else if (/boeuf|steak|viande|hache|veau|agneau/.test(n)) barquette(p, "#a8322f", "#d98078", x, y, z);
    else if (/biere|vin|cidre|limonade|\beau\b|soda|coca|sirop|sauce|ketchup|mayo|vinaigr/.test(n)) { const g = sous(p, x, y, z, .85); bouteille(g, /ketchup|vin rouge|coca/.test(n) ? "#8d2b26" : /mayo|limonade|\beau\b/.test(n) ? "#dfe9e4" : "#4d7a43", 0, 0, 0); }
    else if (!fruitLegume(p, n, x, y, z)) { if (i % 2) bocal(p, ["#c8542b", "#6fa04c", "#d8a33c"][i % 3], x, y, z); else { bx(p, M(["#4b8fa0", "#c8773f", "#7f9a53"][i % 3], .5), .24, .11, .18, x, y + .055, z, .02); bx(p, blanc, .25, .025, .19, x, y + .12, z, .01); } }
  }
  // Les produits du placard et les verres : ils servent aux images des fiches (outils/vignettes.py).
  const EPICERIE = {
    pates: (p) => { bx(p, M("#2f6fb0", .45), .24, .36, .1, 0, .18, 0, .015); bx(p, M("#fff4d6", .4), .17, .17, .012, 0, .16, .052, .02); for (let i = 0; i < 11; i++) add(p, new T.CapsuleGeometry(.014, .05, 4, 8), M("#eab54a", .5), -.055 + (i % 4) * .037, .1 + Math.floor(i / 4) * .05, .062, { r: [0, 0, .7 * (i % 3) - .5] }); },
    riz: (p) => { bx(p, M("#d9513a", .45), .22, .32, .1, 0, .16, 0, .015); bx(p, blanc, .15, .13, .012, 0, .15, .052, .02); for (let i = 0; i < 16; i++) sp(p, M("#fffdf4", .5), .012, -.05 + (i % 6) * .02, .1 + Math.floor(i / 6) * .028, .062, { e: [1.8, .8, .8], r: [0, 0, i] }); },
    conserve: (p) => { cy(p, inox, .1, .1, .22, 0, .11, 0); cy(p, M("#e0503a", .45), .102, .102, .15, 0, .11, 0); cy(p, M("#ffe9b8", .5), .1035, .1035, .06, 0, .11, 0); cy(p, M("#e4e6e8", .3, .8), .088, .088, .004, 0, .222, 0); },
    pain: (p) => { for (let i = 0; i < 6; i++) { sp(p, M(i % 2 ? "#c98440" : "#d79650", .85), .1, -.15 + i * .06, .1, 0, { e: [.6, .95, 1.05] }); } bx(p, M("#e2a861", .9), .3, .07, .16, 0, .05, 0, .03); for (let i = 0; i < 4; i++) bx(p, M("#f3cf95", .9), .012, .012, .15, -.11 + i * .075, .194, 0, .004, { r: [0, .5, 0] }); },
    farine: (p) => { bx(p, M("#f7efe0", .9), .2, .28, .13, 0, .14, 0, .02); bx(p, M("#f7efe0", .9), .19, .05, .07, 0, .3, 0, .02); bx(p, M("#e8a13a", .6), .202, .09, .132, 0, .13, 0, .01); },
    chocolat: (p) => { const g = sous(p, 0, .02, 0); g.rotation.x = .25; bx(g, M("#5b3320", .4), .22, .3, .035, 0, .16, 0, .01); for (let i = 0; i < 6; i++) bx(g, M("#6e4029", .35), .058, .05, .02, -.068 + (i % 3) * .068, .2 + Math.floor(i / 3) * .062, .022, .012); bx(g, M("#d43f4a", .5), .235, .15, .045, 0, .08, 0, .01); },
    surgele: (p) => { bx(p, M("#7fc4e8", .35), .26, .32, .12, 0, .16, 0, .05); bx(p, M("#ffffff", .4), .19, .09, .012, 0, .24, .06, .03); for (let i = 0; i < 9; i++) sp(p, M(i % 3 ? "#5da047" : "#ee7a24", .5), .024, -.06 + (i % 5) * .03, .08 + Math.floor(i / 5) * .04, .062); },
    cereales: (p) => { bx(p, M("#f0a836", .45), .22, .34, .09, 0, .17, 0, .012); cy(p, M("#fff", .4), .07, .07, .01, 0, .15, .047, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 12; i++) sp(p, M(i % 4 ? "#c98a45" : "#b8323f", .7), .016, Math.cos(i * 2.4) * .012 * Math.sqrt(i) * 1.2, .15 + Math.sin(i * 2.4) * .014 * Math.sqrt(i), .056, { e: [1.3, 1, .6] }); },
    boite: (p) => { bx(p, M("#ff9a62", .5), .28, .13, .2, 0, .065, 0, .025); bx(p, M("#fff4e0", .35), .29, .035, .21, 0, .145, 0, .015); },
    bouteille: (p) => bouteille(p, "#4d7a43", 0, 0, 0, 1), sauce: (p) => bouteille(p, "#b8372b", 0, 0, 0, .9), eau: (p) => bouteille(p, "#a9d8ea", 0, 0, 0, 1),
  };
  const g2 = (p) => { p.children.forEach((o) => { if (o.material.transparent) o.renderOrder = 2; }); };
  function coupe(p, c, forme) {
    const v = M("#eaf6fa", .04, 0, { transparent: true, opacity: .22, depthWrite: false }), liq = M(c, .3), gl = M("#ffffff", .1, 0, { transparent: true, opacity: .5 });
    if (forme === "haut") { lt(p, v, [[0, 0], [.075, 0], [.085, .3], [.081, .3], [.072, .015], [0, .015]], 0, 0, 0); lt(p, liq, [[0, .018], [.07, .018], [.078, .25], [0, .25]], 0, 0, 0); for (let i = 0; i < 4; i++) bx(p, gl, .045, .045, .045, (i % 2 ? .025 : -.028), .19 + i * .024, (i > 1 ? .02 : -.02), .008, { r: [i, i * .7, .3] }); cy(p, M("#e24c3a", .5), .006, .006, .34, .03, .25, 0, { r: [0, 0, -.2] }); add(p, new T.CylinderGeometry(.052, .052, .012, 24), M("#f7c63c", .5), -.085, .3, .01, { r: [PI / 2, 0, 0] }); add(p, new T.CylinderGeometry(.043, .043, .014, 24), M("#ffe89a", .5), -.085, .3, .01, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) add(p, new T.SphereGeometry(.035, 10, 8), vert, .03 + i * .012, .29 + i * .012, .035, { e: [1, .25, .6], r: [.4, i * 1.4, .5] }); }
    else { lt(p, v, [[0, 0], [.07, 0], [.07, .008], [.009, .018], [.009, .15], [.06, .18], [.1, .25], [.095, .33], [.091, .33], [.096, .25], [.056, .185], [0, .16]], 0, 0, 0); lt(p, liq, [[0, .165], [.053, .188], [.092, .25], [.09, .29], [0, .29]], 0, 0, 0); g2(p); for (let i = 0; i < 3; i++) bx(p, gl, .042, .042, .042, -.035 + i * .036, .28, (i % 2) * .03, .008, { r: [i, i, .3] }); add(p, new T.CylinderGeometry(.05, .05, .012, 24, 1, false, 0, 4.2), M("#f58a1f", .5), .085, .33, .01, { r: [PI / 2, 0, 0] }); }
  }
  // Une image détourée d'un objet, pour les fiches. Ne sert qu'à l'outil.
  function vignette(genre, nom, c) {
    const g = new T.Group(), sc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .1, 20); sc.environment = S.environment;
    if (genre === "epicerie") EPICERIE[nom](g); else if (genre === "verre") coupe(g, c, nom); else if (genre === "panier") G.children.find((o) => o.userData.id === "panier").children.forEach((o) => { if (o.isMesh && o.material !== bois && o.material !== boisUni) g.add(new T.Mesh(o.geometry, o.material)); }); else produit(g, nom, 0, 0, 0, 0);
    const l = new T.DirectionalLight("#fff1dc", 2), h = new T.HemisphereLight("#ffffff", "#d8c2a8", .55); l.position.set(2, 3, 2.5); sc.add(g, l, h);
    const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), d = Math.max(s.y * 1.02, Math.hypot(s.x, s.z) * .88) * 3.35;
    cam.position.set(m.x + d * .42, m.y + d * .36, m.z + d * .83); cam.lookAt(m); R.setPixelRatio(1); R.setSize(320, 320, false); R.toneMapping = T.NoToneMapping; R.toneMappingExposure = 1; R.setClearColor(0, 0); R.render(sc, cam); return toile.toDataURL("image/png");
  }
  function chaise(p, x, z, ry) { const g = sous(p, x, 0, z, 1, ry), b = M(B2, .6); cy(g, noir, .23, .22, .05, 0, .5, 0); for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) cy(g, b, .02, .016, .5, a * .17, .24, c * .15, { r: [c * .08, 0, -a * .08] }); tb(g, b, [[-.2, .5, -.17], [-.22, .85, -.22], [0, 1, -.25], [.22, .85, -.22], [.2, .5, -.17]], .02); for (const k of [-.09, 0, .09]) cy(g, b, .009, .009, .47, k, .75, -.21, { r: [-.09, 0, 0] }); }

  /* ---------- la pièce ---------- */
  let porte, vitre, dedans, produitsPanier, dressage, ardoise;
  { const r = grp();
    bx(r, M("#3b2a22", .7), 6.5, .3, 6.5, -.05, -.17, -.05, .08);
    add(r, new T.BoxGeometry(6, .04, 6), M(carreaux(8, 8, (i, j) => [ton((i + j) % 2 ? "#e9e0d0" : "#2c2a2c", .04)], "#6b645c", 3), .35));
    const brique = M(carreaux(8, 18, (i, j) => [ton("#9a4f38", .13), (j % 2) * .5], "#5d4a40", 4), .9); brique.map.repeat.set(2.2, 1);
    // Le mur du fond laisse la place de la fenêtre.
    const mur = (w, h, x, y) => { const u = add(r, new T.BoxGeometry(w, h, .2), brique, x, y, -3.1).geometry.attributes, q = u.position; for (let i = 0; i < u.uv.count; i++) u.uv.setXY(i, (q.getX(i) + x) / 6, (q.getY(i) + y) / 3.3); };
    mur(4.15, 3.3, -1.075, 1.65); mur(.55, 3.3, 2.725, 1.65); mur(1.45, 1.5, 1.725, .75); mur(1.45, .65, 1.725, 2.975);
    add(r, new T.BoxGeometry(.2, 3.3, 6.2), M("#34424a", .9), -3.1, 1.65, -.1);
    bx(r, boisUni, 6.3, .07, .28, -.05, 3.33, -3.1); bx(r, boisUni, .28, .07, 6.3, -3.1, 3.33, -.05); bx(r, blanc, .04, .14, 6, -2.98, .09, 0, .01);
    const cadre = M("#191919", .5); bx(r, cadre, 1.55, .08, .26, 1.725, 2.67, -3.07); bx(r, cadre, 1.6, .08, .36, 1.725, 1.48, -3.02); for (const x of [1, 1.725, 2.45]) bx(r, cadre, .06, 1.15, .2, x, 2.07, -3.07); bx(r, cadre, 1.4, .04, .1, 1.725, 2.1, -3.07);
    vitre = add(r, new T.PlaneGeometry(1.5, 1.2), new T.MeshBasicMaterial(), 1.725, 2.07, -3.17, { s: 0 }); vitre.userData.libre = 1;
    plante(r, 2.2, 1.52, -2.95, .62, "#d8a448"); plante(r, 2.6, .02, -1.6, 1.35, "#2b2b2b");
    add(r, new T.BoxGeometry(4.55, .5, .03), M(carreaux(16, 4, (i, j) => [ton("#23454a", .05), (j % 2) * .5], "#10272b", 3), .2), .72, 1.19, -2.985, { s: 0 });
    const pts = []; for (let i = 0; i <= 24; i++) pts.push([-2.9 + 5.8 * i / 24, 3.1 - .28 * Math.abs(Math.sin(i / 24 * PI * 3)), -2.9]); tb(r, noir, pts, .008); pts.forEach((p, i) => i % 2 && sp(r, lueur("#ffcf7d"), .045, p[0], p[1] - .05, p[2], { s: 0 }));
    cy(r, M("#2a2624"), .008, .008, .75, 1.25, 2.93, 1.15, { s: 0 }); lt(r, M("#d8a448", .3, .75, { side: T.DoubleSide }), [[.03, 0], [.06, -.03], [.12, -.09], [.24, -.2], [.25, -.22]], 1.25, 2.55, 1.15, { s: 0 }); sp(r, lueur("#ffdf9e"), .06, 1.25, 2.38, 1.15, { s: 0 }); lum(r, "#ffc478", 7, 1.25, 2.1, 1.15, 5);
    fondre(r); }
  /* Le frigo : clayettes vides ici, les produits arrivent avec maj(). */
  { const g = grp("frigo", -2.35, 0, -2.5), int = M("#f7fafb", .4), w = 1.05, h = 2.25, d = .85;
    bx(g, rouge, .07, h, d, -w / 2, h / 2 + .06, 0); bx(g, rouge, .07, h, d, w / 2, h / 2 + .06, 0); bx(g, rouge, w + .07, .09, d, 0, h + .05, 0, .04); bx(g, rouge, w + .07, .12, d, 0, .12, 0, .04); bx(g, int, w, h, .05, 0, h / 2 + .05, -d / 2 + .03);
    const etagere = M("#d5e8ee", .1, 0, { transparent: true, opacity: .6 }); for (const y of [.62, 1.05, 1.48, 1.88]) add(g, new T.BoxGeometry(w - .08, .025, d - .14), etagere, 0, y, 0, { s: 0 });
    for (const x of [-.24, .24]) { bx(g, M("#e4eef0", .3), .45, .26, .6, x, .35, .03); bx(g, inox, .16, .02, .02, x, .4, .34, .005); }
    fondre(g); dedans = sous(g, 0, 0, 0); dedans.userData.libre = 1;
    porte = sous(g, -w / 2 - .03, 0, d / 2); bx(porte, rouge, w + .08, 1.62, .1, (w + .06) / 2, 1.5, .05, .045); bx(porte, rouge, w + .08, .6, .1, (w + .06) / 2, .37, .05, .045); bx(porte, laiton, .045, .55, .05, w - .02, 1.35, .15, .02); bx(porte, laiton, .045, .26, .05, w - .02, .47, .15, .02); bx(porte, int, w - .1, 1.4, .05, (w + .06) / 2, 1.5, -.02);
    for (const y of [1, 1.5]) { bx(porte, int, w - .16, .12, .13, (w + .06) / 2, y, -.1); for (let i = 0; i < 4; i++) bouteille(porte, ["#3d6b3a", "#f0ead8", "#b8452e", "#e0a838"][(i + (y > 1.2)) % 4], .24 + i * .19, y - .03, -.1, .85); }
    fondre(porte); lum(g, "#e8f6ff", 2.2, 0, 1.6, .75, 3); }
  { const g = grp("cuisiner", 0, 0, -2.62), x0 = -1.6, w = .76, H = x0 + 2.5 * w;
    bx(g, noir, 4.5, .12, .6, .72, .06, -.05, .01);
    for (let i = 0; i < 6; i++) { const x = x0 + w / 2 + i * w; if (i === 2) continue; bx(g, meuble, w - .01, .78, .66, x, .5, 0, .015); if (i % 2) for (const y of [.28, .54, .77]) { bx(g, meuble, w - .07, .21, .04, x, y, .34, .015); bx(g, laiton, .22, .025, .04, x, y + .04, .38, .01); } else { bx(g, meuble, w - .07, .7, .04, x, .5, .34, .015); bx(g, laiton, .025, .2, .04, x + .27, .68, .385, .01); } }
    bx(g, M("#2b2c2e", .3, .4), w - .01, .8, .68, H, .5, .01, .02); bx(g, M("#0f0f10", .08), w - .16, .42, .03, H, .42, .36, .03); bx(g, lueur("#ff9b45"), w - .3, .03, .02, H, .6, .372, .005, { s: 0 }); bx(g, laiton, w - .18, .035, .05, H, .71, .4, .015); for (let i = 0; i < 5; i++) cy(g, laiton, .028, .028, .04, H - .24 + i * .12, .82, .37, { r: [PI / 2, 0, 0] });
    bx(g, noirMat, 4.62, .07, .74, .7, .935, .02, .02); bx(g, M("#101113", .08), .7, .015, .56, H, .978, 0, .006);
    lt(g, inox, [[0, 0], [.13, 0], [.14, .02], [.14, .17], [.15, .175], [.13, .17], [.13, .03], [0, .03]], H - .18, .985, -.12); cy(g, M("#f6f1e4", .5), .128, .128, .02, H - .18, 1.11, -.12); tb(g, noir, [[0, 0, 0], [-.12, .03, .05], [-.24, .04, .1]], .014, H - .31, 1.12, -.09);
    lt(g, noir, [[0, 0], [.15, 0], [.19, .06], [.2, .06], [.16, -.004]], H + .13, .99, .08); tb(g, boisUni, [[0, 0, 0], [.05, .05, .13], [.08, .07, .28]], .017, H + .18, 1.03, .24); for (let i = 0; i < 9; i++) cy(g, M(["#ee7a24", "#7fa04c", "#f0d9a8"][i % 3], .5), .028, .028, .014, H + .06 + (i % 3) * .06, 1.01, .02 + Math.floor(i / 3) * .055, { r: [.2 * (i % 2), 0, .15] });
    const hotte = add(g, new T.CylinderGeometry(.2, .56, .5, 4, 1), laiton, H, 2.25, -.12, { r: [0, PI / 4, 0], e: [1, 1, .8] }); hotte.castShadow = true; bx(g, laiton, .84, .09, .66, H, 1.98, -.1); bx(g, laiton, .3, .9, .26, H, 2.86, -.2); lum(g, "#ffd9a0", 2.5, H, 1.75, .1, 3);
    bx(g, inox, .6, .012, .42, 1.78, .974, .03, .005); bx(g, M("#8c9092", .3, .7), .5, .012, .32, 1.78, .978, .03, .005); tb(g, laiton, [[0, 0, 0], [0, .3, 0], [0, .42, .08], [0, .38, .2], [0, .32, .21]], .018, 1.78, .97, -.24);
    bx(g, bois, .52, .035, .34, .95, .99, .08); carotte(g, .87, 1.035, .12, .5); carotte(g, .9, 1.035, .02, .2); for (let i = 0; i < 5; i++) cy(g, M("#ee7a24", .6), .03, .03, .012, 1.08 + (i % 3) * .04, 1.015 + (i > 2) * .012, (i % 2) * .06); bx(g, inox, .2, .008, .045, 1, 1.02, .2, .003); bx(g, noir, .12, .022, .03, 1.16, 1.022, .2, .01);
    lt(g, M("#e8d3a8", .4), [[0, 0], [.07, 0], [.08, .18], [.07, .18], [.065, .02], [0, .02]], -.55, .97, -.2); for (let i = 0; i < 5; i++) add(g, new T.CylinderGeometry(.009, .009, .32, 8), boisUni, -.55 + (i - 2) * .022, 1.2, -.2 + (i % 2) * .03, { r: [(i % 2) * .15, 0, (2 - i) * .12] });
    bouteille(g, "#8d8f2c", -.8, .97, -.2, .85); bouteille(g, "#e6dcc0", -.95, .97, -.18, .65);
    for (let i = 0; i < 4; i++) boule(g, ["#d0402e", "#e08b2a", "#8fb544", "#e08b2a"][i], 2.62 + (i % 2) * .12, 1.09, -.06 + (i > 1) * .12, .07); lt(g, blanc, [[0, 0], [.1, 0], [.19, .09], [.18, .09], [.09, .015], [0, .015]], 2.68, .97, 0);
    for (const y of [1.72, 2.18]) { bx(g, bois, 1.15, .045, .28, -.95, y, -.22); for (const x of [-1.4, -.5]) bx(g, laiton, .02, .16, .2, x, y - .1, -.25, .005); for (let i = 0; i < 5; i++) { const x = -1.38 + i * .215; if (y < 2) { cy(g, M(["#e2b65a", "#b0552e", "#f0e4c8", "#6c8f4e", "#7a3c22"][i], .5), .06, .06, .15 + .03 * (i % 3), x, y + .1 + .015 * (i % 3), -.2); cy(g, boisUni, .062, .062, .03, x, y + .2 + .03 * (i % 3), -.2); } else if (i < 3) for (let k = 0; k < 3; k++) lt(g, k % 2 ? noir : blanc, [[0, 0], [.05, 0], [.09, .06], [.085, .06], [0, .015]], x, y + .025 + k * .035, -.2); } }
    plante(g, -.56, 2.2, -.2, .55, "#efe7da"); fondre(g);
    for (let i = 0; i < 5; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: vapeurTex, transparent: true, depthWrite: false, opacity: 0 })); m.userData = { x: H - .18 + (i % 2) * .28, t: i / 5 }; m.position.set(m.userData.x, 1.2, -.05); g.add(m); vapeur.push(m); } }
  { const g = grp("bar", -2.66, 0, 1); bx(g, bar, .6, .98, 2.5, 0, .5, 0, .02); for (let i = 0; i < 5; i++) bx(g, barClair, .04, .76, .42, .31, .5, -.98 + i * .49, .015); bx(g, noirMat, .74, .07, 2.62, .03, 1.02, 0, .02); tb(g, laiton, [[0, 0, -1.15], [0, 0, 0], [0, 0, 1.15]], .018, .42, .2, 0);
    for (const y of [1.62, 2.1]) { bx(g, bois, .26, .045, 2.1, -.2, y, 0); for (let i = 0; i < 9; i++) { const z = -.9 + i * .225; if (y < 2 && i > 4) { verre(g, -.17, y + .02, z); continue; } bouteille(g, ["#3f6d3c", "#c7782c", "#7a2430", "#e9dfc4", "#2f6d7c", "#d9a935", "#a83a2c"][(i * 3 + (y > 2) * 2) % 7], -.18, y + .02, z, .82 + .14 * ((i * 5) % 3)); } bx(g, lueur("#ffd08a"), .02, .015, 2, -.08, y - .03, 0, .004, { s: 0 }); }
    lum(g, "#ffbd6e", 3, .35, 1.8, 0, 3.4); bx(g, bois, .3, .03, .5, .05, 1.075, .35); for (let i = 0; i < 4; i++) cy(g, M("#e6b877", .8), .05, .05, .025, .05, 1.1, .18 + i * .1); for (let i = 0; i < 6; i++) sp(g, M(i % 2 ? "#5d7a35" : "#3a2740", .35), .022, .1 + (i % 2) * .04, 1.11, .2 + i * .05);
    verre(g, .12, 1.06, -.35, "#f0862c"); verre(g, 0, 1.06, -.58, "#d94a5c"); cy(g, inox, .045, .06, .2, .08, 1.15, -.85); cy(g, inox, .03, .045, .07, .08, 1.28, -.85); for (let i = 0; i < 3; i++) boule(g, "#f08a24", .02 + (i % 2) * .08, 1.1, .82 + i * .085, .05, null); fondre(g); }
  { const g = grp("panier", -1.25, 0, 2.2); g.scale.setScalar(1.35); cy(g, bois, .33, .33, .05, 0, .4, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; cy(g, boisUni, .025, .02, .4, Math.cos(a) * .22, .2, Math.sin(a) * .22, { r: [Math.sin(a) * .15, 0, -Math.cos(a) * .15] }); }
    for (let i = 0; i < 7; i++) add(g, new T.TorusGeometry(.215 + i * .013, .024, 8, 36), M(i % 2 ? "#c99a5b" : "#b58346", .85), 0, .455 + i * .036, 0, { r: [PI / 2, 0, 0] }); cy(g, M("#8d6436", .9), .25, .21, .12, 0, .5, 0); for (let i = 0; i < 24; i++) { const a = i * PI / 12; cy(g, M("#a97a40", .9), .012, .012, .26, Math.cos(a) * .27, .56, Math.sin(a) * .27, { r: [Math.sin(a) * .3, 0, -Math.cos(a) * .3] }); }
    tb(g, M("#c99a5b", .85), [[-.28, .66, 0], [-.24, .95, 0], [0, 1.08, 0], [.24, .95, 0], [.28, .66, 0]], .021); fondre(g); produitsPanier = sous(g, 0, 0, 0); }
  { const g = grp("table", 1.2, 0, 1.1); g.scale.setScalar(1.22); cy(g, M(marbre(), .15), .72, .72, .05, 0, .8, 0); add(g, new T.TorusGeometry(.72, .025, 8, 48), laiton, 0, .8, 0, { r: [PI / 2, 0, 0] }); cy(g, noir, .05, .05, .75, 0, .4, 0); cy(g, noir, .1, .36, .06, 0, .05, 0);
    chaise(g, -.95, -.1, PI / 2); chaise(g, .1, -.98, 0); chaise(g, .95, .15, -PI / 2);
    lt(g, M("#e9f3f5", .08, 0, { transparent: true, opacity: .45 }), [[0, 0], [.06, 0], [.075, .1], [.045, .2], [.055, .25]], -.22, .82, -.42, { s: 0 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; tb(g, vert, [[0, .02, 0], [Math.cos(a) * .03, .22, Math.sin(a) * .03], [Math.cos(a) * .1, .38 + .04 * (i % 2), Math.sin(a) * .1]], .005, -.22, .82, -.42); sp(g, M(["#f2b8a0", "#fff3df", "#d9512f"][i % 3], .7), .045, -.22 + Math.cos(a) * .1, 1.21 + .04 * (i % 2), -.42 + Math.sin(a) * .1, { e: [1, .7, 1] }); }
    assiette(g, 0, .82, .08, .37); for (const [x, r] of [[-.45, 0], [-.5, 0], [.45, 0]]) bx(g, inox, .016, .007, .26, x, .829, .1, .003); verre(g, .42, .82, -.25, "#d94a5c"); verre(g, .22, .82, -.42); fondre(g); dressage = sous(g, 0, 0, 0); }
  { const g = grp("cuisiner"); bx(g, bois, .05, .86, 1.12, -2.97, 2.25, -1.3); fondre(g); const c = document.createElement("canvas"); c.width = 560; c.height = 416; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ardoise = add(g, new T.PlaneGeometry(1.02, .76), new T.MeshStandardMaterial({ map: t, roughness: .95 }), -2.935, 2.25, -1.3, { r: [0, PI / 2, 0], s: 0 }); ardoise.userData.toile = c; ardoise.userData.libre = 1; }
  // Toute la pièce fixe ne fait plus qu'un bloc. Pour savoir ce que le doigt touche, une boîte invisible par lieu suffit.
  const boites = [];
  if (!window.__photo) {
    G.updateMatrixWorld(true); const tout = sous(G, 0, 0, 0), fixes = [];
    for (const g of [...G.children]) { if (g === tout) continue; const m = g.children.filter((o) => o.isMesh && !o.userData.libre); if (g.userData.id) { const b = new T.Box3(); m.concat(g.children.filter((o) => o.userData.libre && o.isMesh)).forEach((o) => b.expandByObject(o)); b.id = g.userData.id; boites.push(b); } fixes.push(...m); }
    fixes.forEach((m) => tout.attach(m)); fondre(tout);
  }

  /* ---------- l'état réel de l'appli ---------- */
  const vu = {};
  const change = (k, v) => { const j = JSON.stringify(v); if (vu[k] === j) return false; vu[k] = j; reveil(); R.shadowMap.needsUpdate = true; return true; };
  function ecrireArdoise(plat) {
    const c = ardoise.userData.toile, g = c.getContext("2d"), w = c.width, L = []; g.fillStyle = "#1f2523"; g.fillRect(0, 0, w, c.height); g.textAlign = "center"; g.fillStyle = "#f0b35a"; g.font = '800 46px "Bricolage", sans-serif'; g.fillText(plat ? plat.quand : "Aujourd'hui", w / 2, 72);
    g.fillStyle = "#f4eee0"; let t = 56; do { t -= 4; g.font = `700 ${t}px "Bricolage", sans-serif`; L.length = 0; for (const m of (plat ? plat.titre : "On fait les courses").split(" ")) { const d = L[L.length - 1]; if (d && g.measureText(d + " " + m).width < w - 60) L[L.length - 1] = d + " " + m; else L.push(m); } } while (L.length > 3 && t > 30);
    L.slice(0, 4).forEach((l, i) => g.fillText(l, w / 2, 150 + i * (t + 8) + (3 - Math.min(3, L.length)) * 22)); if (plat) { g.fillStyle = "#f0b35a"; g.font = '700 42px "Bricolage", sans-serif'; g.fillText(plat.duree, w / 2, c.height - 40); } ardoise.material.map.needsUpdate = true; }
  function maj(e) {
    if (change("frigo", e.frigo)) { vider(dedans);
      const bac = e.frigo.filter((x) => FL.some(([re]) => re.test(x.n)) && !/surgel|boite|conserve|compote|jus|puree|soupe|fromage|creme/.test(x.n)), reste = e.frigo.filter((x) => !bac.includes(x));
      const places = []; for (const y of [1.493, 1.063, 1.893]) for (const x of [.28, -.02, -.32]) places.push([x, y, .12]);
      const pose = (x, q, i) => { produit(dedans, x.n, q[0], q[1], q[2], i); if (x.vite) sp(dedans, lueur("#ff4a2a"), .03, q[0] + .1, q[1] + .3, q[2] + .12, { s: 0 }); };
      reste.slice(0, 9).forEach((x, i) => pose(x, places[i], i)); [...bac, ...reste.slice(9)].slice(0, 3).forEach((x, i) => pose(x, [.28 - i * .3, .633, .12], i)); fondre(dedans); }
    if (change("panier", [Math.min(e.panier, 9), e.saison])) { vider(produitsPanier); const s = e.saison.length ? e.saison : ["pomme"]; for (let i = 0; i < Math.min(e.panier, 9); i++) { const a = i * 2.2, r = i < 6 ? .15 : .06, n = s[i % s.length], g = sous(produitsPanier, Math.cos(a) * r, i < 6 ? .57 : .66, Math.sin(a) * r, .82, a); if (/poireau/.test(n)) poireau(g, 0, .02, 0, .3); else fruitLegume(g, n, 0, 0, 0); } fondre(produitsPanier); }
    if (change("plat", e.plat && e.plat.photo)) { vider(dressage); if (e.plat && e.plat.photo) { const im = new Image(), p = e.plat.photo; im.onload = () => { if (vu.plat !== JSON.stringify(p)) return; const t = tex(384, 384, (g, w) => { const c = Math.min(im.width, im.height); g.fillStyle = "#fff"; g.fillRect(0, 0, w, w); g.drawImage(im, (im.width - c) / 2, (im.height - c) / 2, c, c, 0, 0, w, w); }); const o = add(dressage, new T.CircleGeometry(.29, 48), new T.MeshStandardMaterial({ map: t, roughness: .5, envMapIntensity: nuit ? .15 : .4 }), 0, .852, .08, { r: [-PI / 2, 0, PI / 4], s: 0 }); o.castShadow = false; reveil(); }; im.src = p; } }
    if (change("ardoise", e.plat)) { ecrireArdoise(e.plat); if (document.fonts) document.fonts.load('700 40px "Bricolage"').then(() => { ecrireArdoise(e.plat); reveil(); }).catch(() => {}); }
    if (change("nuit", !!e.nuit)) { nuit = !!e.nuit; S.background = new T.Color(nuit ? NUIT : JOUR); ciel.intensity = nuit ? .35 : .7; ciel.color.set(nuit ? "#8fa0d8" : "#fff6ea"); soleil.intensity = nuit ? .45 : 2.1; soleil.color.set(nuit ? "#8ea4e6" : "#ffe3bd"); R.toneMappingExposure = nuit ? 1.15 : 1.1; for (const l of lampes) l.intensity = l.userData.i * (nuit ? 1 : .5); brillants.forEach((m) => { m.emissiveIntensity = nuit ? 2.2 : 1.4; }); S.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) o.material.envMapIntensity = nuit ? .18 : .45; }); vitre.material.color.set(nuit ? "#16213f" : "#bfe0f2"); }
  }

  /* ---------- caméra, gestes, images ---------- */
  const VISE = { frigo: [-2.35, 1.35, -2.4, .45], cuisiner: [.4, 1.5, -2.6, .5], bar: [-2.7, 1.45, 1, 1.05], panier: [-1.25, .85, 2.2, .7], table: [1.2, 1.05, 1.1, .75] };
  const ETIQ = { frigo: [-2.4, 3.05, -2.5], cuisiner: [1, .2, -1.9], bar: [-2.75, 2.85, 1.2], panier: [-1, -.12, 2.55], table: [2.05, -.05, 2] };
  let az = PI / 4, azV = az, cible = null, proche = 0, doigt = null, ouv = .45, L = 1, H = 1, bas = 0, actif = false, image = 0, t0 = 0, bouge = 0, lent = 0, nb = 0, rendu = 0;
  const vise = new T.Vector3(0, .75, 0), but = new T.Vector3(), V = new T.Vector3();
  const api = { toile, maj, surToucher: null, surCadre: null, viser(id) { cible = id; reveil(); }, marche, pause, taille, vignette, nuit: () => nuit, compte: () => R.info.render.calls };
  function taille(marge) { if (marge != null) bas = marge; const p = toile.parentElement; if (!p) return; const w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; L = w; H = h; R.setPixelRatio(finesse); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); reveil(); }
  function reveil() { bouge = performance.now(); if (actif && !image) { t0 = bouge; image = requestAnimationFrame(tour); } }
  // « tout » : de retour d'une page, la caméra est déjà en place et l'image est prête avant d'être montrée.
  function marche(tout) { const enRoute = actif && image; actif = true; if (toile.clientWidth !== L || toile.clientHeight !== H) taille(); if (tout && !enRoute && !cible) { azV = az; proche = 0; ouv = .45; vise.set(0, .85, 0); cadrer(.016); R.render(S, C); } else if (tout) R.render(S, C); reveil(); }
  function pause() { actif = false; cible = null; cancelAnimationFrame(image); image = 0; }
  function cadrer(dt) {
    const k = calme ? 1 : 1 - Math.exp(-dt * 5.5), v = cible && VISE[cible]; let reste = 0; const vers = (a, b) => { reste = Math.max(reste, Math.abs(b - a)); return a + (b - a) * k; };
    proche = vers(proche, v ? 1 : 0); { const g = doigt && !v ? 1 - Math.exp(-dt * 22) : k, b = v ? v[3] : az; reste = Math.max(reste, Math.abs(b - azV)); azV += (b - azV) * g; }
    const f = Math.tan(C.fov * PI / 360), D = Math.max(3.92 / (f * C.aspect), 4.15 / f);
    if (v) but.set(v[0], v[1], v[2]); else but.set(0, .85, 0); reste = Math.max(reste, vise.distanceTo(but)); vise.lerp(but, k);
    const d = D * (1 - .5 * proche), e = .63; C.setViewOffset(L, H, 0, H * (.3 * proche - .04 * (1 - proche)), L, H); C.position.set(vise.x + Math.sin(azV) * Math.cos(e) * d, vise.y + Math.sin(e) * d, vise.z + Math.cos(azV) * Math.cos(e) * d); C.far = d + 30; C.updateProjectionMatrix(); C.lookAt(vise); C.updateMatrixWorld();
    const o = cible === "frigo" ? 1.75 : .45; if (Math.abs(o - ouv) > .004) { ouv += (o - ouv) * k; if (Math.abs(o - ouv) <= .004) { ouv = o; R.shadowMap.needsUpdate = true; } reste = 1; } porte.rotation.y = -ouv;
    if (api.surCadre) { const q = {}; for (const id in ETIQ) { V.set(...ETIQ[id]).project(C); q[id] = [(V.x + 1) / 2 * L, (1 - V.y) / 2 * H]; } api.surCadre(q); }
    return reste > .002;
  }
  function tour(t) {
    image = 0; if (!actif || !toile.isConnected) { actif = false; return; }
    const ecart = t - t0, dt = Math.min(.05, Math.max(.001, ecart / 1e3)); t0 = t;
    if (cadrer(dt)) bouge = t;
    if (!calme) for (const m of vapeur) { const u = m.userData; u.t = (u.t + dt * .3) % 1; m.position.y = 1.12 + u.t * .65; m.position.x = u.x + Math.sin(u.t * 6) * .04; m.scale.setScalar(.12 + u.t * .3); m.material.opacity = .4 * Math.sin(u.t * PI); }
    // Rien ne bouge à part la vapeur : 25 images par seconde suffisent, le téléphone chauffe moins.
    const actifLa = doigt || t - bouge < 300; if (actifLa || t - rendu > 38) { rendu = t; R.render(S, C); }
    // Pendant un mouvement, si ça descend sous 45 images par seconde, on allège tout de suite, et on s'en souvient.
    if (actifLa && ecart > 0 && ecart < 120) { lent = nb ? lent * .85 + ecart * .15 : ecart; if (++nb > 14 && lent > 22 && finesse > 1) { finesse = Math.max(1, finesse * .82); nb = 0; try { localStorage.setItem("cuisineFinesse", finesse.toFixed(2)); } catch (e) {} taille(); } } else nb = 0;
    // Une fiche est ouverte et la caméra est arrivée, ou rien ne bouge depuis 25 s : on arrête de dessiner.
    if (t - bouge < (cible ? 500 : 25000) && !document.hidden && !image) image = requestAnimationFrame(tour);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) reveil(); });
  const rayon = new T.Raycaster();
  toile.onpointerdown = (e) => { doigt = { x: e.clientX, y: e.clientY, a: az, m: 0 }; try { toile.setPointerCapture(e.pointerId); } catch (x) {} reveil(); };
  toile.onpointermove = (e) => { if (!doigt) return; const d = e.clientX - doigt.x; doigt.m = Math.max(doigt.m, Math.hypot(d, e.clientY - doigt.y)); if (doigt.m > 5) { az = Math.min(PI / 4 + .5, Math.max(PI / 4 - .5, doigt.a - d * .005)); reveil(); } };
  toile.onpointercancel = () => { doigt = null; };
  toile.onpointerup = (e) => { const g = doigt; doigt = null; if (!g || g.m > 8) return; const b = toile.getBoundingClientRect(); rayon.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), C); const p = new T.Vector3(), l = boites.map((q) => [q.id, rayon.ray.intersectBox(q, p) ? p.distanceTo(rayon.ray.origin) : Infinity]).sort((x, y) => x[1] - y[1])[0]; if (l && l[1] < Infinity && api.surToucher) api.surToucher(l[0]); };
  toile.addEventListener("webglcontextlost", (e) => { e.preventDefault(); pause(); if (api.surPerte) api.surPerte(); });
  addEventListener("resize", () => { if (actif) taille(); });
  return api;
} };

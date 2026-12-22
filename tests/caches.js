// Mise à jour de l'appli : ses anciens caches partent, ceux des autres applis restent. Lancer : node tests/caches.js
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
const R = path.join(__dirname, ".."), sw = fs.readFileSync(path.join(R, "sw.js"), "utf8"), V = /VERSION = "(.+?)"/.exec(sw)[1];
let ancienne = true;
const types = { html: "text/html", js: "text/javascript", css: "text/css", png: "image/png", webmanifest: "application/manifest+json" };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html";
  if (u === "/sw.js" && ancienne) { r.writeHead(200, { "Content-Type": types.js }); return r.end(sw.replace(V, "cuisine-v0")); }
  fs.readFile(path.join(R, u), (e, b) => { r.writeHead(e ? 404 : 200, { "Content-Type": types[u.split(".").pop()] || "application/octet-stream" }); r.end(b); });
});
(async () => {
  await new Promise((o) => srv.listen(0, o));
  const b = await chromium.launch(), c = await b.newContext(), p = await c.newPage();
  await p.goto(`http://localhost:${srv.address().port}/`);
  await p.evaluate(() => navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready));
  const autres = ["sport-test", "archipel-test", "anglais-test", "autre"];
  await p.evaluate(async (l) => { for (const n of l) await (await caches.open(n)).put("/temoin", new Response(n)); }, [...autres, "cuisine-photos-2"]);
  assert((await p.evaluate(() => caches.keys())).includes("cuisine-v0"));
  ancienne = false;
  await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update())).catch(() => {});
  let cles = [];
  for (let i = 0; i < 100; i++) { await new Promise((o) => setTimeout(o, 200)); cles = await p.evaluate(() => caches.keys()).catch(() => []); if (cles.includes(V) && !cles.includes("cuisine-v0")) break; }
  console.log("Caches après la mise à jour :", cles.join(", "));
  assert(cles.includes(V) && !cles.includes("cuisine-v0"), "l'ancien cache de l'appli doit partir");
  for (const n of [...autres, "cuisine-photos-2"]) assert.equal(await p.evaluate(async (n) => (await (await caches.open(n)).match("/temoin"))?.text(), n), n, n + " doit survivre");
  await c.setOffline(true); await new Promise((o) => srv.close(o) || srv.closeAllConnections());
  await p.reload(); assert((await p.textContent("body")).trim().length > 50, "hors ligne");
  console.log("OK  les autres caches survivent, l'appli marche hors ligne"); await b.close(); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });

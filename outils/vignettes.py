"""Refait les images détourées des produits et des verres (img/p/*.webp) à partir des objets 3D de cuisine3d.js.
Lancer : python3 -m http.server 8765 (dans le dossier de l'appli), puis python3 outils/vignettes.py"""
import base64, io, os
from PIL import Image
from playwright.sync_api import sync_playwright
NOMS = dict(carotte="carotte", clementine="clementine", orange="orange", citron="citron", tomate="tomate", pomme="pomme", poire="poire", kiwi="kiwi", patate="patate", oignon="oignon", betterave="betterave", courgette="courgette", aubergine="aubergine", poivron="poivron", courge="courge", salade="salade", brocoli="brocoli", choufleur="chou-fleur", chou="chou", poireau="poireau", banane="banane", raisin="raisin", fraise="fraise",
  oeufs="oeufs", yaourt="yaourt", lait="lait", jus="jus", soupe="soupe brique", creme="creme", beurre="beurre", fromage="emmental", mozzarella="mozzarella", saumon="saumon", poisson="poulet", jambon="jambon", viande="steak")
EPICERIE = ["pates", "riz", "conserve", "pain", "farine", "chocolat", "surgele", "cereales", "boite", "bouteille", "sauce", "eau"]
VERRES = dict(orange="#f58a24", rouge="#c8283c", rose="#f28a9c", vert="#a9cf6a", jaune="#f7cf4c", clair="#dff0ec", ambre="#c97a2c", brun="#7a4a2c")
ici = os.path.join(os.path.dirname(__file__), "..", "img", "p")
def ranger(nom, url):
    im = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
    im.thumbnail((220, 220)); im.save(os.path.join(ici, nom + ".webp"), quality=86, method=6)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"]); g = b.new_page()
    g.add_init_script("window.__photo = 1"); g.goto("http://localhost:8765/#/reglages"); g.add_script_tag(url="img/three/three.min.js"); g.evaluate("window.__s = Cuisine3D.creer(), 1")
    for n, mot in NOMS.items(): ranger(n, g.evaluate("m => __s.vignette('produit', m)", mot))
    for n in EPICERIE: ranger(n, g.evaluate("m => __s.vignette('epicerie', m)", n))
    for n, c in VERRES.items():
        for f in ("haut", "coupe"): ranger(f"verre-{f}-{n}", g.evaluate("([f, c]) => __s.vignette('verre', f, c)", [f, c]))
    ranger("panier", g.evaluate("__s.vignette('panier')")); b.close()

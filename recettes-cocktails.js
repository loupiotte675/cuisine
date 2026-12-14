// Cocktails : une même base, et un bouton « avec alcool / sans alcool ».
// seulement: "alcool" → ingrédient de la version avec alcool ; "sans" → seulement sans alcool.
// Peu sucrés : eau gazeuse, fruits, un peu de sirop. Pour 1 verre sauf "pour".
window.RECETTES.push(
  {
    id: "mojito", categorie: "cocktail", alcool: true, leger: true, difficulte: 1,
    titre: "Mojito", titreSans: "Virgin mojito", photo: "img/mojito.jpg", duree: 5,
    pourquoi: "Menthe, citron vert, eau pétillante : frais et peu sucré. La version sans alcool est un vrai cocktail.",
    ingredients: [
      { q: 0.5, u: "", nom: "citron vert", achat: "citrons verts", rayon: "legumes" },
      { q: 8, u: "", nom: "feuilles de menthe", achat: "menthe fraîche", rayon: "legumes" },
      { q: 1, u: "c. à café", nom: "sucre de canne", achat: "sucre de canne", rayon: "epicerie" },
      { q: 4, u: "cl", nom: "rhum blanc", achat: "rhum blanc", rayon: "epicerie", seulement: "alcool" },
      { q: 12, u: "cl", nom: "eau gazeuse", achat: "eau gazeuse", rayon: "epicerie" },
      { q: 1, u: "poignée", nom: "glaçons", rayon: "placard" },
    ],
    etapes: [
      { texte: "Coupe le demi-citron vert en 4. Mets-le dans le verre avec la menthe et le sucre." },
      { texte: "Écrase doucement avec le manche d'une cuillère en bois pour faire sortir le jus et le parfum." },
      { texte: "Ajoute les glaçons (et le rhum pour la version avec alcool), complète d'eau gazeuse, mélange." },
    ],
  },
  {
    id: "petillant-pamplemousse", categorie: "cocktail", alcool: true, leger: true, difficulte: 1,
    titre: "Pétillant pamplemousse-romarin", titreSans: "Pétillant pamplemousse-romarin", photo: "img/petillant-pamplemousse.jpg", duree: 5,
    pourquoi: "Un apéritif chic et peu sucré : le pamplemousse rose est de saison en hiver.",
    ingredients: [
      { q: 8, u: "cl", nom: "jus de pamplemousse rose", achat: "pamplemousses roses", rayon: "legumes" },
      { q: 8, u: "cl", nom: "crémant ou vin blanc pétillant", achat: "crémant", rayon: "epicerie", seulement: "alcool" },
      { q: 10, u: "cl", nom: "limonade peu sucrée ou eau gazeuse", achat: "eau gazeuse", rayon: "epicerie", seulement: "sans" },
      { q: 1, u: "", nom: "brin de romarin", achat: "romarin", rayon: "legumes" },
      { q: 1, u: "poignée", nom: "glaçons", rayon: "placard" },
    ],
    etapes: [
      { texte: "Presse le pamplemousse. Mets les glaçons et le brin de romarin dans un verre à pied." },
      { texte: "Verse le jus, puis complète avec le pétillant (crémant ou limonade). Ne mélange pas trop pour garder les bulles." },
    ],
  },
  {
    id: "sangria", categorie: "cocktail", alcool: true, difficulte: 1, pour: 6,
    titre: "Sangria aux fruits", titreSans: "Sangria sans alcool", photo: "img/sangria.jpg", duree: 15,
    pourquoi: "À préparer à l'avance dans un grand pichet. Sans alcool, le jus de raisin la rend toute aussi belle.",
    ingredients: [
      { q: 75, u: "cl", nom: "vin rouge léger", achat: "vin rouge", rayon: "epicerie", seulement: "alcool" },
      { q: 75, u: "cl", nom: "jus de raisin rouge", achat: "jus de raisin rouge", rayon: "epicerie", seulement: "sans" },
      { q: 1, u: "", nom: "orange", achat: "oranges", rayon: "legumes", produit: "orange" },
      { q: 1, u: "", nom: "pomme", achat: "pommes", rayon: "legumes", produit: "pomme" },
      { q: 1, u: "", nom: "citron", achat: "citron", rayon: "legumes", produit: "citron" },
      { q: 50, u: "cl", nom: "eau gazeuse", achat: "eau gazeuse", rayon: "epicerie" },
      { q: 1, u: "", nom: "bâton de cannelle", achat: "cannelle en bâton", rayon: "epicerie" },
    ],
    etapes: [
      { texte: "Coupe l'orange, le citron et la pomme en petits morceaux, avec la peau." },
      { texte: "Mets-les dans un pichet avec le vin (ou le jus de raisin) et la cannelle. Au frigo au moins 2 heures." },
      { texte: "Au moment de servir, ajoute l'eau gazeuse et des glaçons." },
    ],
  },
  {
    id: "pina-colada", categorie: "cocktail", alcool: true, difficulte: 1,
    titre: "Piña colada légère", titreSans: "Piña colada sans alcool", photo: "img/pina-colada.jpg", duree: 5,
    pourquoi: "Allégée avec du lait de coco léger et du jus d'ananas, sans crème ni sirop.",
    materiel: "un blender (ou un shaker, ou un bocal bien fermé)",
    ingredients: [
      { q: 12, u: "cl", nom: "jus d'ananas", achat: "jus d'ananas", rayon: "epicerie" },
      { q: 4, u: "cl", nom: "lait de coco léger", achat: "lait de coco (petite brique)", rayon: "epicerie" },
      { q: 3, u: "cl", nom: "rhum blanc", achat: "rhum blanc", rayon: "epicerie", seulement: "alcool" },
      { q: 1, u: "poignée", nom: "glaçons", rayon: "placard" },
    ],
    etapes: [
      { texte: "Mets tout dans le blender avec les glaçons et mixe 20 secondes." },
      { texte: "Verse dans un grand verre. Un morceau d'ananas sur le bord pour la déco." },
    ],
  },
  {
    id: "kir-cassis", categorie: "cocktail", alcool: true, leger: true, difficulte: 1,
    titre: "Kir pétillant au cassis", titreSans: "Pétillant cassis", photo: "img/kir-cassis.jpg", duree: 2,
    pourquoi: "L'apéritif de fête le plus simple. Sans alcool, les enfants trinquent avec les grands.",
    ingredients: [
      { q: 1, u: "cl", nom: "crème de cassis", achat: "crème de cassis", rayon: "epicerie", seulement: "alcool" },
      { q: 2, u: "cl", nom: "sirop de cassis", achat: "sirop de cassis", rayon: "epicerie", seulement: "sans" },
      { q: 12, u: "cl", nom: "crémant", achat: "crémant", rayon: "epicerie", seulement: "alcool" },
      { q: 12, u: "cl", nom: "eau gazeuse bien froide", achat: "eau gazeuse", rayon: "epicerie", seulement: "sans" },
    ],
    etapes: [
      { texte: "Verse le cassis au fond d'une flûte." },
      { texte: "Complète doucement avec le crémant (ou l'eau gazeuse) bien frais." },
    ],
  },
  {
    id: "punch-iles", categorie: "cocktail", alcool: true, difficulte: 1, pour: 8,
    titre: "Punch des îles", titreSans: "Punch des îles sans alcool", photo: "img/punch-iles.jpg", duree: 10,
    pourquoi: "Un grand saladier pour recevoir, sans sucre ajouté : les jus suffisent.",
    ingredients: [
      { q: 50, u: "cl", nom: "jus d'orange", achat: "jus d'orange", rayon: "frais" },
      { q: 50, u: "cl", nom: "jus d'ananas", achat: "jus d'ananas", rayon: "epicerie" },
      { q: 2, u: "", nom: "citrons verts", achat: "citrons verts", rayon: "legumes" },
      { q: 20, u: "cl", nom: "rhum ambré", achat: "rhum ambré", rayon: "epicerie", seulement: "alcool" },
      { q: 50, u: "cl", nom: "eau gazeuse", achat: "eau gazeuse", rayon: "epicerie" },
      { q: 1, u: "pincée", nom: "cannelle et muscade", rayon: "placard" },
    ],
    etapes: [
      { texte: "Mélange les jus, le jus des citrons verts, les épices (et le rhum) dans un grand saladier." },
      { texte: "Au frais au moins 1 heure. Ajoute l'eau gazeuse et des glaçons au moment de servir." },
    ],
  },
  {
    id: "moscow-mule", categorie: "cocktail", alcool: true, leger: true, difficulte: 1,
    titre: "Moscow mule au concombre", titreSans: "Ginger mule au concombre", photo: "img/moscow-mule.jpg", duree: 3,
    pourquoi: "Le gingembre pique gentiment, le concombre rafraîchit. Prends une ginger beer peu sucrée.",
    ingredients: [
      { q: 4, u: "cl", nom: "vodka", achat: "vodka", rayon: "epicerie", seulement: "alcool" },
      { q: 12, u: "cl", nom: "ginger beer", achat: "ginger beer", rayon: "epicerie" },
      { q: 0.5, u: "", nom: "citron vert", achat: "citrons verts", rayon: "legumes" },
      { q: 3, u: "", nom: "rondelles de concombre", achat: "concombre", rayon: "legumes", produit: "concombre" },
      { q: 1, u: "poignée", nom: "glaçons", rayon: "placard" },
    ],
    etapes: [
      { texte: "Remplis un verre de glaçons et de rondelles de concombre." },
      { texte: "Presse le demi-citron vert, ajoute la vodka (version avec alcool) et complète de ginger beer." },
    ],
  },
  {
    id: "sunrise", categorie: "cocktail", alcool: true, difficulte: 1,
    titre: "Tequila sunrise", titreSans: "Sunrise des enfants", photo: "img/sunrise.jpg", duree: 3,
    pourquoi: "Le dégradé orange-rouge fait toujours son effet. La version enfants est la préférée des goûters d'anniversaire.",
    ingredients: [
      { q: 4, u: "cl", nom: "tequila", achat: "tequila", rayon: "epicerie", seulement: "alcool" },
      { q: 12, u: "cl", nom: "jus d'orange", achat: "jus d'orange", rayon: "frais" },
      { q: 1, u: "cl", nom: "sirop de grenadine", achat: "sirop de grenadine", rayon: "epicerie" },
      { q: 1, u: "poignée", nom: "glaçons", rayon: "placard" },
    ],
    etapes: [
      { texte: "Mets les glaçons dans un grand verre, verse le jus d'orange (et la tequila)." },
      { texte: "Verse doucement la grenadine le long du verre : elle tombe au fond et fait le lever de soleil. Ne mélange pas !" },
    ],
  },
  {
    id: "margarita-fraise", categorie: "cocktail", alcool: true, leger: true, difficulte: 1,
    titre: "Margarita à la fraise", titreSans: "Frozen fraise-citron vert", photo: "img/margarita-fraise.jpg", duree: 5,
    pourquoi: "Avec des fraises surgelées, pas besoin de glaçons et c'est bon toute l'année.",
    materiel: "un blender",
    ingredients: [
      { q: 100, u: "g", nom: "fraises (surgelées ou fraîches)", achat: "fraises surgelées", rayon: "surgeles", produit: "fraise" },
      { q: 1, u: "", nom: "citron vert", achat: "citrons verts", rayon: "legumes" },
      { q: 3, u: "cl", nom: "tequila", achat: "tequila", rayon: "epicerie", seulement: "alcool" },
      { q: 1, u: "c. à café", nom: "miel", rayon: "placard" },
      { q: 5, u: "cl", nom: "eau", rayon: "placard", seulement: "sans" },
    ],
    etapes: [
      { texte: "Mixe les fraises avec le jus du citron vert, le miel (et la tequila, ou l'eau)." },
      { texte: "Passe le bord du verre dans le jus de citron puis dans le sucre. Verse." },
    ],
  },
  {
    id: "vin-chaud", categorie: "cocktail", fete: "noel", alcool: true, difficulte: 1, pour: 6,
    titre: "Vin chaud aux épices", titreSans: "Jus de pomme chaud aux épices", photo: "img/vin-chaud.jpg", duree: 20,
    pourquoi: "L'odeur de Noël dans toute la maison. Sans alcool, avec du jus de pomme, c'est un délice.",
    ingredients: [
      { q: 75, u: "cl", nom: "vin rouge", achat: "vin rouge", rayon: "epicerie", seulement: "alcool" },
      { q: 1, u: "L", nom: "jus de pomme", achat: "jus de pomme", rayon: "epicerie", seulement: "sans" },
      { q: 1, u: "", nom: "orange", achat: "oranges", rayon: "legumes", produit: "orange" },
      { q: 2, u: "", nom: "bâtons de cannelle", achat: "cannelle en bâton", rayon: "epicerie" },
      { q: 2, u: "", nom: "étoiles de badiane (anis étoilé)", achat: "badiane", rayon: "epicerie" },
      { q: 2, u: "c. à soupe", nom: "miel", rayon: "placard" },
    ],
    etapes: [
      { texte: "Coupe l'orange en rondelles. Mets tout dans une casserole." },
      { texte: "Fais chauffer à feu très doux, sans jamais faire bouillir.", minutes: 15 },
      { texte: "Sers bien chaud dans des tasses." },
    ],
  },
  {
    id: "citronnade-gingembre", categorie: "cocktail", alcool: true, leger: true, difficulte: 1, pour: 4,
    titre: "Gin fizz citron-gingembre", titreSans: "Citronnade maison menthe-gingembre", photo: "img/citronnade-gingembre.jpg", duree: 10,
    pourquoi: "Une vraie citronnade maison, bien moins sucrée qu'un soda.",
    ingredients: [
      { q: 3, u: "", nom: "citrons", achat: "citron", rayon: "legumes", produit: "citron" },
      { q: 1, u: "morceau", nom: "gingembre frais (2 cm)", achat: "gingembre frais", rayon: "legumes" },
      { q: 3, u: "c. à soupe", nom: "miel", rayon: "placard" },
      { q: 1, u: "L", nom: "eau gazeuse", achat: "eau gazeuse", rayon: "epicerie" },
      { q: 16, u: "cl", nom: "gin", achat: "gin", rayon: "epicerie", seulement: "alcool" },
      { q: 1, u: "bouquet", nom: "menthe", achat: "menthe fraîche", rayon: "legumes" },
    ],
    etapes: [
      { texte: "Presse les citrons. Râpe le gingembre. Mélange avec le miel jusqu'à ce qu'il fonde." },
      { texte: "Verse dans un pichet avec la menthe (et le gin), complète d'eau gazeuse et de glaçons." },
    ],
  },
  {
    id: "smoothie-banane-kiwi", categorie: "cocktail", vege: true, leger: true, difficulte: 1,
    titre: "Smoothie banane-kiwi-épinards", photo: "img/smoothie-banane-kiwi.jpg", duree: 5,
    pourquoi: "Vert, mais on ne sent pas du tout les épinards : la banane adoucit tout.",
    materiel: "un blender",
    ingredients: [
      { q: 1, u: "", nom: "banane", achat: "bananes", rayon: "legumes", produit: "banane" },
      { q: 1, u: "", nom: "kiwi", achat: "kiwis", rayon: "legumes", produit: "kiwi" },
      { q: 1, u: "poignée", nom: "jeunes pousses d'épinards", achat: "jeunes pousses d'épinards", rayon: "legumes", produit: "épinards" },
      { q: 15, u: "cl", nom: "lait ou boisson végétale", achat: "lait", rayon: "frais" },
    ],
    etapes: [
      { texte: "Épluche la banane et le kiwi, coupe-les en morceaux." },
      { texte: "Mixe tout jusqu'à ce que ce soit bien lisse. Bois tout de suite." },
    ],
  },
  {
    id: "smoothie-fruits-rouges", categorie: "cocktail", vege: true, leger: true, difficulte: 1,
    titre: "Smoothie fruits rouges et yaourt", photo: "img/smoothie-fruits-rouges.jpg", duree: 5,
    pourquoi: "Avec des fruits rouges surgelés, il est frais sans glaçons et bon toute l'année.",
    materiel: "un blender",
    ingredients: [
      { q: 100, u: "g", nom: "fruits rouges surgelés", achat: "fruits rouges surgelés", rayon: "surgeles" },
      { q: 0.5, u: "", nom: "banane", achat: "bananes", rayon: "legumes", produit: "banane" },
      { q: 1, u: "", nom: "yaourt nature", achat: "yaourts nature", rayon: "frais" },
      { q: 10, u: "cl", nom: "lait", achat: "lait", rayon: "frais" },
    ],
    etapes: [
      { texte: "Mets tout dans le blender, mixe bien." },
      { texte: "Trop épais ? Ajoute un peu de lait. Pas assez sucré ? Une cuillère de miel." },
    ],
  }
);

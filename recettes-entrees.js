// Entrées. Quantités pour 1 personne sauf "pour".
window.RECETTES.push(
  {
    id: "salade-carottes-orange", categorie: "entree", difficulte: 1, vege: true, leger: true,
    titre: "Carottes râpées à l'orange et au cumin", photo: "img/salade-carottes-orange.jpg", duree: 10,
    pourquoi: "Une entrée qui réveille en plein hiver : carotte et orange sont de saison ensemble.",
    ingredients: [
      { q: 2, u: "", nom: "carottes", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 1, u: "", nom: "orange", achat: "oranges", rayon: "legumes", produit: "orange" },
      { q: 1, u: "c. à soupe", nom: "huile d'olive", rayon: "placard" },
      { q: 1, u: "pincée", nom: "cumin", rayon: "placard" },
    ],
    etapes: [
      { texte: "Épluche les carottes et râpe-les avec le côté à gros trous de la râpe." },
      { texte: "Presse la moitié de l'orange. Coupe l'autre moitié en petits morceaux." },
      { texte: "Mélange carottes, morceaux d'orange, jus, huile, cumin, sel et poivre. C'est meilleur après 10 minutes au frigo." },
    ],
  },
  {
    id: "salade-endives-noix", categorie: "entree", difficulte: 1, vege: true, leger: true,
    titre: "Salade d'endives, pomme et noix", photo: "img/salade-endives-noix.jpg", duree: 10,
    pourquoi: "Croquant, sucré, un peu amer : l'entrée d'hiver qui plaît même à ceux qui n'aiment pas les endives.",
    ingredients: [
      { q: 1, u: "", nom: "endive", achat: "endives", rayon: "legumes", produit: "endive" },
      { q: 0.5, u: "", nom: "pomme", achat: "pommes", rayon: "legumes", produit: "pomme" },
      { q: 1, u: "poignée", nom: "cerneaux de noix", rayon: "epicerie" },
      { q: 1, u: "c. à café", nom: "moutarde", rayon: "placard" },
      { q: 1, u: "c. à soupe", nom: "huile", rayon: "placard" },
      { q: 1, u: "c. à café", nom: "vinaigre", rayon: "placard" },
    ],
    etapes: [
      { texte: "Dans le saladier, mélange moutarde, vinaigre, huile, sel et poivre : c'est ta vinaigrette." },
      { texte: "Coupe l'endive en rondelles (enlève le petit cône dur à la base, c'est lui qui est amer)." },
      { texte: "Coupe la pomme en dés. Mélange tout avec les noix au dernier moment." },
    ],
  },
  {
    id: "oeufs-mimosa", categorie: "entree", fete: "paques", difficulte: 1, vege: true, pour: 4,
    titre: "Œufs mimosa", photo: "img/oeufs-mimosa.jpg", duree: 20,
    pourquoi: "Le grand classique des repas de famille, très facile, que les enfants adorent préparer.",
    ingredients: [
      { q: 6, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 3, u: "c. à soupe", nom: "mayonnaise", rayon: "epicerie" },
      { q: 1, u: "", nom: "salade verte", achat: "salade", rayon: "legumes", produit: "mâche" },
      { q: 1, u: "pincée", nom: "paprika (pour la couleur)", rayon: "placard" },
    ],
    etapes: [
      { texte: "Plonge les œufs dans l'eau bouillante avec une cuillère.", minutes: 10 },
      { texte: "Passe-les sous l'eau froide, puis écale-les (enlève la coquille)." },
      { texte: "Coupe-les en deux dans la longueur. Retire les jaunes et écrase-les à la fourchette avec la mayonnaise." },
      { texte: "Remplis les blancs avec ce mélange à la petite cuillère. Une pincée de paprika, sur un lit de salade." },
    ],
  },
  {
    id: "veloute-carottes", categorie: "entree", difficulte: 1, vege: true, leger: true, pour: 4,
    titre: "Velouté de carottes au lait de coco", photo: "img/veloute-carottes.jpg", duree: 30,
    pourquoi: "Doux et orange vif, il se garde 3 jours au frigo : une entrée prête pour toute la semaine.",
    materiel: "un mixeur plongeant",
    ingredients: [
      { q: 800, u: "g", nom: "carottes", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 1, u: "", nom: "oignon", achat: "oignons", rayon: "legumes", produit: "oignon" },
      { q: 20, u: "cl", nom: "lait de coco", achat: "lait de coco (petite brique)", rayon: "epicerie" },
      { q: 1, u: "", nom: "cube de bouillon de légumes", rayon: "placard" },
      { q: 1, u: "c. à café", nom: "curry (si tu aimes)", rayon: "placard" },
    ],
    etapes: [
      { texte: "Épluche et coupe les carottes en rondelles et l'oignon en morceaux." },
      { texte: "Mets-les dans une casserole, couvre d'eau juste à hauteur, ajoute le cube. Laisse cuire à couvert.", minutes: 20 },
      { texte: "Ajoute le lait de coco et le curry, puis mixe jusqu'à ce que ce soit bien lisse. Goûte, sale et poivre." },
    ],
  },
  {
    id: "soupe-poireaux", categorie: "entree", difficulte: 1, vege: true, leger: true, pour: 4,
    titre: "Soupe poireaux-pommes de terre", photo: "img/soupe-poireaux.jpg", duree: 35,
    pourquoi: "La soupe de grand-mère : trois ingrédients, et ça réchauffe tout l'hiver.",
    materiel: "un mixeur plongeant (ou un presse-purée)",
    ingredients: [
      { q: 3, u: "", nom: "poireaux", achat: "poireaux", rayon: "legumes", produit: "poireau" },
      { q: 3, u: "", nom: "pommes de terre", achat: "pommes de terre", rayon: "legumes", produit: "pomme de terre" },
      { q: 1, u: "", nom: "cube de bouillon de légumes", rayon: "placard" },
      { q: 4, u: "c. à soupe", nom: "crème fraîche légère", achat: "crème fraîche légère", rayon: "frais" },
    ],
    etapes: [
      { texte: "Coupe les poireaux en rondelles et rince-les bien dans une passoire (il y a souvent de la terre)." },
      { texte: "Épluche les pommes de terre et coupe-les en cubes." },
      { texte: "Mets tout dans une grande casserole, couvre d'eau, ajoute le cube. Laisse cuire à couvert.", minutes: 25 },
      { texte: "Mixe, ajoute la crème, sale et poivre." },
    ],
  },
  {
    id: "rillettes-thon", categorie: "entree", fete: "anniversaire", difficulte: 1, leger: true, pour: 4,
    titre: "Rillettes de thon express", photo: "img/rillettes-thon.jpg", duree: 5,
    pourquoi: "À tartiner sur du pain grillé ou des bâtonnets de carotte : l'apéro qui se fait en 5 minutes.",
    ingredients: [
      { q: 1, u: "", nom: "boîte de thon au naturel (140 g)", achat: "thon au naturel (boîte)", rayon: "epicerie" },
      { q: 100, u: "g", nom: "fromage frais (type Saint Moret)", achat: "fromage frais", rayon: "frais" },
      { q: 0.5, u: "", nom: "citron", achat: "citron", rayon: "legumes", produit: "citron" },
      { q: 4, u: "", nom: "carottes (pour tremper)", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 1, u: "", nom: "baguette", rayon: "epicerie" },
    ],
    etapes: [
      { texte: "Égoutte le thon. Écrase-le à la fourchette avec le fromage frais et le jus du demi-citron. Poivre." },
      { texte: "Coupe les carottes en bâtonnets et la baguette en tranches (grillées, c'est encore mieux)." },
      { texte: "Sers dans un petit bol au milieu des bâtonnets et du pain." },
    ],
  },
  {
    id: "salade-lentilles", categorie: "entree", difficulte: 1, vege: true, leger: true, pour: 2,
    titre: "Salade de lentilles, carotte et échalote", photo: "img/salade-lentilles.jpg", duree: 10,
    pourquoi: "Les lentilles en boîte sont déjà cuites : une entrée qui cale, riche en fibres.",
    ingredients: [
      { q: 1, u: "", nom: "boîte de lentilles cuites (400 g)", achat: "lentilles cuites (boîte)", rayon: "epicerie" },
      { q: 1, u: "", nom: "carotte", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 1, u: "", nom: "échalote", achat: "échalotes", rayon: "legumes" },
      { q: 1, u: "c. à café", nom: "moutarde", rayon: "placard" },
      { q: 2, u: "c. à soupe", nom: "huile", rayon: "placard" },
      { q: 1, u: "c. à soupe", nom: "vinaigre", rayon: "placard" },
    ],
    etapes: [
      { texte: "Verse les lentilles dans une passoire et rince-les à l'eau froide." },
      { texte: "Râpe la carotte, coupe l'échalote très finement." },
      { texte: "Mélange moutarde, vinaigre, huile, sel, poivre, puis ajoute tout le reste." },
    ],
  },
  {
    id: "tomates-mozzarella", categorie: "entree", difficulte: 1, vege: true, leger: true,
    titre: "Tomates mozzarella au basilic", photo: "img/tomates-mozzarella.jpg", duree: 5,
    pourquoi: "L'entrée de l'été, quand les tomates ont du goût. Hors saison, préfère les tomates cerises.",
    ingredients: [
      { q: 2, u: "", nom: "tomates", achat: "tomates", rayon: "legumes", produit: "tomate" },
      { q: 0.5, u: "", nom: "boule de mozzarella", achat: "mozzarella", rayon: "frais" },
      { q: 4, u: "", nom: "feuilles de basilic", achat: "basilic (pot ou bouquet)", rayon: "legumes" },
      { q: 1, u: "c. à soupe", nom: "huile d'olive", rayon: "placard" },
    ],
    etapes: [
      { texte: "Coupe les tomates et la mozzarella en tranches." },
      { texte: "Alterne-les sur l'assiette, glisse le basilic entre les tranches." },
      { texte: "Un filet d'huile d'olive, sel, poivre. C'est prêt." },
    ],
  }
);

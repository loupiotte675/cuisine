// Desserts et goûters (vague 3).
window.RECETTES.push(
  {
    id: "pommes-au-four", categorie: "dessert", difficulte: 1, vege: true, leger: true, pour: 2,
    titre: "Pommes au four, cannelle et miel", photo: "img/pommes-au-four.jpg", duree: 35,
    pourquoi: "Le dessert le plus simple de l'hiver : le four fait tout le travail.",
    ingredients: [
      { q: 2, u: "", nom: "pommes", achat: "pommes", rayon: "legumes", produit: "pomme" },
      { q: 2, u: "c. à café", nom: "miel", rayon: "placard" },
      { q: 1, u: "pincée", nom: "cannelle", rayon: "placard" },
      { q: 1, u: "noisette", nom: "beurre", achat: "beurre", rayon: "frais" },
    ],
    etapes: [
      { texte: "Préchauffe le four à 180 °C. Retire le cœur des pommes avec un couteau pointu (sans les traverser)." },
      { texte: "Pose-les dans un plat, mets dans le trou le miel, la cannelle et le beurre." },
      { texte: "Enfourne jusqu'à ce qu'elles soient toutes tendres.", minutes: 30 },
    ],
  },
  {
    id: "oranges-cannelle", categorie: "dessert", difficulte: 1, vege: true, leger: true,
    titre: "Oranges à la cannelle", photo: "img/oranges-cannelle.jpg", duree: 5,
    pourquoi: "Frais et léger après un repas copieux. En plein dans la saison des agrumes.",
    ingredients: [
      { q: 1, u: "", nom: "orange", achat: "oranges", rayon: "legumes", produit: "orange" },
      { q: 1, u: "pincée", nom: "cannelle", rayon: "placard" },
      { q: 1, u: "c. à café", nom: "miel", rayon: "placard" },
    ],
    etapes: [
      { texte: "Épluche l'orange à vif : coupe le haut et le bas, puis enlève la peau et le blanc en suivant l'arrondi." },
      { texte: "Coupe-la en rondelles, saupoudre de cannelle, un filet de miel. Encore meilleur bien frais." },
    ],
  },
  {
    id: "fondant-chocolat", categorie: "dessert", plaisir: true, difficulte: 1, vege: true, pour: 6,
    titre: "Fondant au chocolat", photo: "img/fondant-chocolat.jpg", duree: 35,
    pourquoi: "Le gâteau qu'on rate jamais. Le plaisir, sans culpabiliser : une part, c'est parfait.",
    ingredients: [
      { q: 200, u: "g", nom: "chocolat noir pâtissier", achat: "chocolat noir pâtissier", rayon: "epicerie" },
      { q: 120, u: "g", nom: "beurre", achat: "beurre", rayon: "frais" },
      { q: 100, u: "g", nom: "sucre", rayon: "placard" },
      { q: 3, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 50, u: "g", nom: "farine", rayon: "placard" },
    ],
    etapes: [
      { texte: "Préchauffe le four à 180 °C. Beurre un moule." },
      { texte: "Fais fondre chocolat et beurre au micro-ondes, 30 secondes à la fois, en remuant entre chaque." },
      { texte: "Ajoute le sucre, puis les œufs un par un, puis la farine. Mélange bien." },
      { texte: "Verse dans le moule et enfourne. Le centre doit rester un peu tremblant.", minutes: 20 },
    ],
  },
  {
    id: "panna-cotta", categorie: "dessert", difficulte: 2, vege: false, pour: 4,
    titre: "Panna cotta aux fruits rouges", photo: "img/panna-cotta.jpg", duree: 15,
    pourquoi: "À préparer la veille quand tu reçois : le jour J, il n'y a plus qu'à servir.",
    materiel: "4 verres ou ramequins",
    ingredients: [
      { q: 40, u: "cl", nom: "crème liquide", achat: "crème liquide", rayon: "frais" },
      { q: 40, u: "g", nom: "sucre", rayon: "placard" },
      { q: 2, u: "", nom: "feuilles de gélatine", achat: "gélatine en feuilles", rayon: "epicerie" },
      { q: 200, u: "g", nom: "fruits rouges surgelés", achat: "fruits rouges surgelés", rayon: "surgeles" },
      { q: 1, u: "c. à café", nom: "extrait de vanille", rayon: "placard" },
    ],
    etapes: [
      { texte: "Mets la gélatine à tremper dans un bol d'eau froide.", minutes: 5 },
      { texte: "Chauffe la crème avec le sucre et la vanille sans faire bouillir. Hors du feu, ajoute la gélatine essorée et remue." },
      { texte: "Verse dans les verres et mets au frigo au moins 4 heures." },
      { texte: "Fais chauffer les fruits rouges 3 minutes avec 1 c. à soupe de sucre : c'est le coulis. Verse sur les panna cotta.", minutes: 3 },
    ],
  },
  {
    id: "gateau-yaourt", categorie: "gouter", difficulte: 1, vege: true, pour: 8,
    titre: "Gâteau au yaourt", photo: "img/gateau-yaourt.jpg", duree: 45,
    pourquoi: "On mesure tout avec le pot de yaourt : pas besoin de balance. Le premier gâteau à faire avec les enfants.",
    ingredients: [
      { q: 1, u: "", nom: "yaourt nature (le pot sert de mesure)", achat: "yaourts nature", rayon: "frais" },
      { q: 3, u: "pots", nom: "farine", rayon: "placard" },
      { q: 1.5, u: "pot", nom: "sucre", rayon: "placard" },
      { q: 0.5, u: "pot", nom: "huile", rayon: "placard" },
      { q: 3, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 1, u: "sachet", nom: "levure chimique", rayon: "placard" },
    ],
    etapes: [
      { texte: "Préchauffe le four à 180 °C. Verse le yaourt dans un saladier et garde le pot." },
      { texte: "Ajoute, en mesurant avec le pot : le sucre, les œufs, l'huile, puis la farine et la levure. Mélange." },
      { texte: "Verse dans un moule beurré et enfourne. Une lame de couteau plantée doit ressortir sèche.", minutes: 35 },
    ],
  },
  {
    id: "cookies-avoine", categorie: "gouter", difficulte: 1, vege: true, pour: 12,
    titre: "Cookies flocons d'avoine et pépites de chocolat", photo: "img/cookies-avoine.jpg", duree: 25,
    pourquoi: "Moins de sucre et plus d'avoine que les cookies du commerce, et tout aussi bons.",
    ingredients: [
      { q: 100, u: "g", nom: "flocons d'avoine", rayon: "epicerie" },
      { q: 100, u: "g", nom: "farine", rayon: "placard" },
      { q: 80, u: "g", nom: "beurre mou", achat: "beurre", rayon: "frais" },
      { q: 60, u: "g", nom: "sucre roux", achat: "sucre roux", rayon: "epicerie" },
      { q: 1, u: "", nom: "œuf", achat: "œufs", rayon: "frais" },
      { q: 80, u: "g", nom: "pépites de chocolat", achat: "pépites de chocolat", rayon: "epicerie" },
      { q: 0.5, u: "sachet", nom: "levure chimique", rayon: "placard" },
    ],
    etapes: [
      { texte: "Préchauffe le four à 180 °C. Mélange le beurre mou et le sucre, puis l'œuf." },
      { texte: "Ajoute farine, levure, flocons et pépites. Mélange avec les mains." },
      { texte: "Fais 12 boules, pose-les espacées sur une plaque avec du papier cuisson, aplatis-les un peu." },
      { texte: "Enfourne. Ils sont encore mous en sortant, ils durcissent en refroidissant.", minutes: 12 },
    ],
  },
  {
    id: "brochettes-fruits", categorie: "gouter", fete: "anniversaire", difficulte: 1, vege: true, leger: true, pour: 4,
    titre: "Brochettes de fruits, chocolat fondu", photo: "img/brochettes-fruits.jpg", duree: 15,
    pourquoi: "Le goûter d'anniversaire qui fait manger des fruits sans s'en rendre compte.",
    materiel: "des piques à brochettes",
    ingredients: [
      { q: 2, u: "", nom: "bananes", achat: "bananes", rayon: "legumes", produit: "banane" },
      { q: 2, u: "", nom: "kiwis", achat: "kiwis", rayon: "legumes", produit: "kiwi" },
      { q: 2, u: "", nom: "clémentines", achat: "clémentines", rayon: "legumes", produit: "clémentine" },
      { q: 1, u: "", nom: "pomme", achat: "pommes", rayon: "legumes", produit: "pomme" },
      { q: 50, u: "g", nom: "chocolat noir", achat: "chocolat noir pâtissier", rayon: "epicerie" },
    ],
    etapes: [
      { texte: "Coupe les fruits en gros morceaux (citron sur la pomme et la banane pour qu'elles ne noircissent pas)." },
      { texte: "Enfile-les sur les piques, en alternant les couleurs." },
      { texte: "Fais fondre le chocolat au micro-ondes et fais-le couler en filets dessus avec une cuillère." },
    ],
  },
  {
    id: "riz-au-lait", categorie: "gouter", difficulte: 1, vege: true, pour: 4,
    titre: "Riz au lait à la vanille", photo: "img/riz-au-lait.jpg", duree: 40,
    pourquoi: "Doux et réconfortant, il se garde 3 jours au frigo dans des petits pots.",
    ingredients: [
      { q: 100, u: "g", nom: "riz rond", achat: "riz rond", rayon: "epicerie" },
      { q: 75, u: "cl", nom: "lait", achat: "lait", rayon: "frais" },
      { q: 50, u: "g", nom: "sucre", rayon: "placard" },
      { q: 1, u: "c. à café", nom: "extrait de vanille", rayon: "placard" },
    ],
    etapes: [
      { texte: "Mets le riz dans une casserole d'eau bouillante 2 minutes, puis égoutte.", minutes: 2 },
      { texte: "Remets-le avec le lait et la vanille, à feu très doux. Remue souvent pour qu'il n'attache pas.", minutes: 30 },
      { texte: "Quand il est crémeux, ajoute le sucre. Sers tiède ou froid." },
    ],
  }
);

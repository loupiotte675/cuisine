// Petits-déjeuners (vague 2). Quantités pour 1 personne sauf "pour".
window.RECETTES.push(
  {
    id: "porridge-pomme", categorie: "petitdej", difficulte: 1, vege: true, leger: true,
    titre: "Porridge pomme-cannelle", photo: "img/porridge-pomme.jpg", duree: 10,
    pourquoi: "Les flocons d'avoine calent jusqu'à midi, la pomme apporte le fruit du matin.",
    ingredients: [
      { q: 40, u: "g", nom: "flocons d'avoine", rayon: "epicerie" },
      { q: 20, u: "cl", nom: "lait", rayon: "frais" },
      { q: 1, u: "", nom: "pomme", achat: "pommes", rayon: "legumes", produit: "pomme" },
      { q: 1, u: "pincée", nom: "cannelle", rayon: "placard" },
      { q: 1, u: "c. à café", nom: "miel", rayon: "placard" },
    ],
    etapes: [
      { texte: "Mets les flocons et le lait dans une petite casserole, feu doux. Remue souvent.", minutes: 5 },
      { texte: "Pendant ce temps, coupe la pomme en petits dés (pas besoin de l'éplucher)." },
      { texte: "Verse dans un bol, ajoute la pomme, la cannelle et un filet de miel." },
    ],
  },
  {
    id: "tartines-fromage-blanc", categorie: "petitdej", difficulte: 1, vege: true, leger: true,
    titre: "Tartines complètes, fromage blanc et fruits", photo: "img/tartines-fromage-blanc.jpg", duree: 5,
    pourquoi: "Pain complet, un laitage et un fruit : le trio gagnant du petit-déjeuner.",
    ingredients: [
      { q: 2, u: "", nom: "tranches de pain complet", achat: "pain complet", rayon: "epicerie" },
      { q: 100, u: "g", nom: "fromage blanc", rayon: "frais" },
      { q: 1, u: "", nom: "kiwi", achat: "kiwis", rayon: "legumes", produit: "kiwi" },
      { q: 1, u: "c. à café", nom: "miel", rayon: "placard" },
    ],
    etapes: [
      { texte: "Fais griller le pain." },
      { texte: "Étale le fromage blanc, pose le kiwi en rondelles et un filet de miel." },
    ],
  },
  {
    id: "oeufs-brouilles", categorie: "petitdej", difficulte: 1, vege: true,
    titre: "Œufs brouillés, pain complet et clémentine", photo: "img/oeufs-brouilles.jpg", duree: 10,
    pourquoi: "Un petit-déjeuner salé et protéiné, idéal les jours chargés.",
    ingredients: [
      { q: 2, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 1, u: "noisette", nom: "beurre", achat: "beurre", rayon: "frais" },
      { q: 1, u: "", nom: "tranche de pain complet", achat: "pain complet", rayon: "epicerie" },
      { q: 1, u: "", nom: "clémentine", achat: "clémentines", rayon: "legumes", produit: "clémentine" },
    ],
    etapes: [
      { texte: "Bats les œufs dans un bol avec du sel et du poivre." },
      { texte: "Fais fondre le beurre dans une poêle à feu doux. Verse les œufs et remue sans arrêt avec une cuillère en bois.", minutes: 3 },
      { texte: "Arrête quand c'est encore un peu crémeux. Sers sur le pain grillé, avec la clémentine." },
    ],
  },
  {
    id: "yaourt-muesli-kiwi", categorie: "petitdej", difficulte: 1, vege: true, leger: true,
    titre: "Yaourt, muesli et kiwi", photo: "img/yaourt-muesli-kiwi.jpg", duree: 3,
    pourquoi: "Prêt en 3 minutes, sans cuisson. Choisis un muesli sans sucre ajouté.",
    ingredients: [
      { q: 1, u: "", nom: "yaourt nature", achat: "yaourts nature", rayon: "frais" },
      { q: 4, u: "c. à soupe", nom: "muesli", rayon: "epicerie" },
      { q: 1, u: "", nom: "kiwi", achat: "kiwis", rayon: "legumes", produit: "kiwi" },
    ],
    etapes: [
      { texte: "Verse le yaourt dans un bol, ajoute le muesli et le kiwi coupé en dés. C'est prêt !" },
    ],
  },
  {
    id: "overnight-oats", categorie: "petitdej", difficulte: 1, vege: true,
    titre: "Flocons d'avoine de la veille, banane-chocolat", photo: "img/overnight-oats.jpg", duree: 5,
    pourquoi: "Tu le prépares le soir en 5 minutes, et le matin il n'y a plus qu'à manger.",
    ingredients: [
      { q: 40, u: "g", nom: "flocons d'avoine", rayon: "epicerie" },
      { q: 1, u: "", nom: "yaourt nature", achat: "yaourts nature", rayon: "frais" },
      { q: 10, u: "cl", nom: "lait", rayon: "frais" },
      { q: 1, u: "", nom: "banane", achat: "bananes", rayon: "legumes", produit: "banane" },
      { q: 1, u: "c. à café", nom: "cacao non sucré", rayon: "placard" },
    ],
    etapes: [
      { texte: "Le soir : mélange dans un bocal les flocons, le yaourt, le lait et le cacao." },
      { texte: "Ajoute la moitié de la banane écrasée. Ferme et mets au frigo pour la nuit." },
      { texte: "Le matin : ajoute le reste de banane en rondelles. Ça se mange froid." },
    ],
  },
  {
    id: "pancakes-banane", categorie: "petitdej", difficulte: 1, vege: true,
    titre: "Pancakes à la banane (3 ingrédients)", photo: "img/pancakes-banane.jpg", duree: 15,
    pourquoi: "Pas de sucre ajouté : la banane bien mûre suffit à sucrer.",
    ingredients: [
      { q: 1, u: "", nom: "banane bien mûre", achat: "bananes", rayon: "legumes", produit: "banane" },
      { q: 2, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 3, u: "c. à soupe", nom: "flocons d'avoine", rayon: "epicerie" },
      { q: 1, u: "c. à café", nom: "huile", achat: "huile d'olive", rayon: "placard" },
    ],
    etapes: [
      { texte: "Écrase la banane à la fourchette. Ajoute les œufs et les flocons, mélange bien." },
      { texte: "Graisse une poêle avec un essuie-tout huilé, feu moyen. Verse de petites cuillerées de pâte." },
      { texte: "Retourne quand des bulles apparaissent.", minutes: 2 },
      { texte: "Encore une minute de l'autre côté, et recommence jusqu'à la fin de la pâte.", minutes: 1 },
    ],
  },
  {
    id: "fromage-blanc-fruits-rouges", categorie: "petitdej", difficulte: 1, vege: true, leger: true,
    titre: "Fromage blanc, fruits rouges et pistaches", photo: "img/fromage-blanc-fruits-rouges.jpg", duree: 5,
    pourquoi: "En hiver, les fruits rouges surgelés sont parfaits : cueillis mûrs, vite surgelés, ils gardent leurs vitamines.",
    ingredients: [
      { q: 150, u: "g", nom: "fromage blanc", rayon: "frais" },
      { q: 80, u: "g", nom: "fruits rouges surgelés", achat: "fruits rouges surgelés", rayon: "surgeles" },
      { q: 1, u: "poignée", nom: "pistaches non salées", rayon: "epicerie" },
      { q: 1, u: "c. à café", nom: "miel", rayon: "placard" },
    ],
    etapes: [
      { texte: "La veille, mets les fruits rouges dans un bol au frigo pour qu'ils décongèlent. Pressé ? 1 minute au micro-ondes." },
      { texte: "Verse le fromage blanc dans un bol, ajoute les fruits avec leur jus, les pistaches concassées et le miel." },
    ],
  },
  {
    id: "tartine-avocat-oeuf", categorie: "petitdej", difficulte: 1, vege: true,
    titre: "Tartine avocat et œuf", photo: "img/tartine-avocat-oeuf.jpg", duree: 12,
    pourquoi: "Un petit-déjeuner salé qui tient au ventre, parfait le week-end.",
    ingredients: [
      { q: 1, u: "", nom: "grande tranche de pain complet", achat: "pain complet", rayon: "epicerie" },
      { q: 0.5, u: "", nom: "avocat", achat: "avocats", rayon: "legumes" },
      { q: 1, u: "", nom: "œuf", achat: "œufs", rayon: "frais" },
      { q: 1, u: "filet", nom: "citron", achat: "citrons", rayon: "legumes", produit: "citron" },
    ],
    etapes: [
      { texte: "Fais cuire l'œuf dans l'eau bouillante (œuf mollet).", minutes: 6 },
      { texte: "Pendant ce temps, fais griller le pain et écrase l'avocat avec un filet de citron, sel et poivre." },
      { texte: "Passe l'œuf sous l'eau froide, écale-le et pose-le sur la tartine." },
    ],
  },
  {
    id: "pain-perdu-pommes", categorie: "petitdej", difficulte: 1, vege: true, pour: 2,
    titre: "Pain perdu aux pommes (week-end)", photo: "img/pain-perdu-pommes.jpg", duree: 20,
    pourquoi: "Le petit plaisir du dimanche, avec des pommes poêlées pour le fruit.",
    ingredients: [
      { q: 4, u: "", nom: "tranches de pain un peu rassis", achat: "pain complet", rayon: "epicerie" },
      { q: 2, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 20, u: "cl", nom: "lait", rayon: "frais" },
      { q: 2, u: "", nom: "pommes", achat: "pommes", rayon: "legumes", produit: "pomme" },
      { q: 20, u: "g", nom: "beurre", achat: "beurre", rayon: "frais" },
      { q: 1, u: "c. à soupe", nom: "sucre", rayon: "placard" },
      { q: 1, u: "pincée", nom: "cannelle", rayon: "placard" },
    ],
    etapes: [
      { texte: "Coupe les pommes en lamelles. Fais-les dorer dans une poêle avec la moitié du beurre et la cannelle.", minutes: 5 },
      { texte: "Mets-les de côté. Bats les œufs, le lait et le sucre dans une assiette creuse." },
      { texte: "Trempe chaque tranche de pain des deux côtés, puis fais-la dorer dans la poêle avec le reste du beurre.", minutes: 2 },
      { texte: "Retourne et laisse dorer l'autre côté.", minutes: 2 },
      { texte: "Sers avec les pommes par-dessus." },
    ],
  },
  {
    id: "omelette-jambon-fromage", categorie: "petitdej", difficulte: 1, duree: 8,
    titre: "Omelette jambon-fromage express", photo: "img/omelette-jambon-fromage.jpg",
    pourquoi: "Salé et protéiné : de quoi tenir jusqu'à midi sans grignoter.",
    ingredients: [
      { q: 2, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 1, u: "", nom: "tranche de jambon", achat: "tranches de jambon", rayon: "frais" },
      { q: 20, u: "g", nom: "emmental râpé", rayon: "frais" },
      { q: 1, u: "", nom: "tranche de pain complet", achat: "pain complet", rayon: "epicerie" },
    ],
    etapes: [
      { texte: "Bats les œufs avec du sel et du poivre. Coupe le jambon en morceaux." },
      { texte: "Verse les œufs dans une poêle huilée chaude. Ajoute jambon et fromage.", minutes: 3 },
      { texte: "Plie l'omelette en deux et sers avec le pain." },
    ],
  },
  {
    id: "muffins-banane", categorie: "petitdej", difficulte: 1, vege: true, pour: 6,
    titre: "Muffins à la banane (6, à l'avance)", photo: "img/muffins-banane.jpg", duree: 35,
    pourquoi: "Prépare-les le dimanche : 6 petits-déjeuners prêts à emporter, peu sucrés.",
    ingredients: [
      { q: 2, u: "", nom: "bananes bien mûres", achat: "bananes", rayon: "legumes", produit: "banane" },
      { q: 2, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 150, u: "g", nom: "farine", rayon: "placard" },
      { q: 40, u: "g", nom: "sucre", rayon: "placard" },
      { q: 5, u: "cl", nom: "lait", rayon: "frais" },
      { q: 3, u: "c. à soupe", nom: "huile", achat: "huile d'olive", rayon: "placard" },
      { q: 1, u: "sachet", nom: "levure chimique", rayon: "epicerie" },
    ],
    etapes: [
      { texte: "Allume le four à 180 °C. Écrase les bananes dans un saladier." },
      { texte: "Ajoute les œufs, le sucre, le lait et l'huile. Mélange. Puis la farine et la levure." },
      { texte: "Remplis 6 moules à muffins aux trois quarts. Enfourne.", minutes: 20 },
      { texte: "Laisse refroidir. Ils se gardent 4 jours dans une boîte." },
    ],
  },
  {
    id: "tartine-cacahuete-banane", categorie: "petitdej", difficulte: 1, vege: true, duree: 3,
    titre: "Tartine beurre de cacahuète et banane", photo: "img/tartine-cacahuete-banane.jpg",
    pourquoi: "Rapide et rassasiant. Prends un beurre de cacahuète 100 % cacahuètes, sans sucre.",
    ingredients: [
      { q: 2, u: "", nom: "tranches de pain complet", achat: "pain complet", rayon: "epicerie" },
      { q: 1, u: "c. à soupe", nom: "beurre de cacahuète", rayon: "epicerie" },
      { q: 1, u: "", nom: "banane", achat: "bananes", rayon: "legumes", produit: "banane" },
    ],
    etapes: [
      { texte: "Fais griller le pain, étale le beurre de cacahuète et ajoute la banane en rondelles." },
    ],
  },
  {
    id: "granola-maison", categorie: "petitdej", difficulte: 1, vege: true, pour: 8,
    titre: "Granola maison (un bocal pour la semaine)", photo: "img/granola-maison.jpg", duree: 30,
    pourquoi: "Beaucoup moins sucré que celui du commerce. À manger avec un yaourt et un fruit.",
    ingredients: [
      { q: 250, u: "g", nom: "flocons d'avoine", rayon: "epicerie" },
      { q: 80, u: "g", nom: "amandes ou noix", achat: "cerneaux de noix", rayon: "epicerie" },
      { q: 3, u: "c. à soupe", nom: "miel", rayon: "placard" },
      { q: 3, u: "c. à soupe", nom: "huile", achat: "huile d'olive", rayon: "placard" },
      { q: 1, u: "c. à café", nom: "cannelle", rayon: "placard" },
    ],
    etapes: [
      { texte: "Allume le four à 160 °C. Mélange tous les ingrédients dans un saladier." },
      { texte: "Étale sur une plaque avec du papier cuisson. Enfourne.", minutes: 12 },
      { texte: "Remue avec une cuillère, puis remets au four jusqu'à ce que ce soit doré.", minutes: 10 },
      { texte: "Laisse refroidir complètement (ça devient croustillant), puis range dans un bocal." },
    ],
  },
  {
    id: "tartine-saumon", categorie: "petitdej", difficulte: 1, duree: 5,
    titre: "Tartine fromage frais et saumon fumé (dimanche)", photo: "img/tartine-saumon.jpg",
    pourquoi: "Un brunch facile pour le dimanche. Le saumon apporte de bonnes graisses.",
    ingredients: [
      { q: 2, u: "", nom: "tranches de pain complet", achat: "pain complet", rayon: "epicerie" },
      { q: 2, u: "c. à soupe", nom: "fromage frais", rayon: "frais" },
      { q: 1, u: "", nom: "tranche de saumon fumé", achat: "saumon fumé (tranches)", rayon: "frais" },
      { q: 1, u: "filet", nom: "citron", achat: "citrons", rayon: "legumes", produit: "citron" },
    ],
    etapes: [
      { texte: "Fais griller le pain, étale le fromage frais, pose le saumon et un filet de citron. Poivre." },
    ],
  },
  {
    id: "wrap-oeuf-fromage", categorie: "petitdej", difficulte: 1, vege: true, duree: 8,
    titre: "Wrap œuf-fromage à emporter", photo: "img/wrap-oeuf-fromage.jpg",
    pourquoi: "Se mange en marchant : pratique les matins pressés.",
    ingredients: [
      { q: 1, u: "", nom: "tortilla de blé", achat: "tortillas de blé", rayon: "epicerie" },
      { q: 2, u: "", nom: "œufs", achat: "œufs", rayon: "frais" },
      { q: 20, u: "g", nom: "emmental râpé", rayon: "frais" },
      { q: 1, u: "poignée", nom: "épinards frais", achat: "épinards frais", rayon: "legumes", produit: "épinards" },
    ],
    etapes: [
      { texte: "Fais des œufs brouillés dans une poêle avec les épinards.", minutes: 3 },
      { texte: "Pose-les sur la tortilla chaude avec le fromage. Roule bien serré, emballe dans du papier alu." },
    ],
  }
);

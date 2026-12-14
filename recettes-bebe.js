// Bébé : purées de diversification, d'après les repères officiels français
// (Santé publique France, brochure « Pas à pas, votre enfant mange comme un grand », mangerbouger.fr).
// Sans sel ni sucre ajoutés. Préparées en petite quantité, elles se congèlent en portions.
// age = âge à partir duquel la recette convient ; texture = lisse, écrasée ou petits morceaux.
window.RECETTES.push(
  {
    id: "puree-carotte", categorie: "bebe", age: 4, ageTexte: "dès 4-6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Purée de carottes", photo: "img/puree-carotte.jpg", duree: 25,
    pourquoi: "Douce et légèrement sucrée, c'est souvent la toute première purée.",
    materiel: "un mixeur, un bac à glaçons pour congeler",
    ingredients: [
      { q: 400, u: "g", nom: "carottes", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 4, u: "c. à café", nom: "huile de colza (1 par portion, à ajouter au moment de servir)", achat: "huile de colza", rayon: "placard" },
    ],
    etapes: [
      { texte: "Lave-toi les mains. Épluche les carottes, coupe-les en rondelles." },
      { texte: "Fais-les cuire à la vapeur ou à l'eau, sans sel, jusqu'à ce qu'elles s'écrasent toutes seules.", minutes: 20 },
      { texte: "Mixe très finement avec un peu d'eau de cuisson : la purée doit être bien lisse." },
      { texte: "Au moment de servir, ajoute 1 cuillère à café d'huile. Au début, quelques cuillères suffisent." },
      { texte: "Le reste : au frigo 48 h maximum, ou en bac à glaçons au congélateur." },
    ],
  },
  {
    id: "puree-courgette", categorie: "bebe", age: 4, ageTexte: "dès 4-6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Purée de courgettes", photo: "img/puree-courgette.jpg", duree: 20,
    pourquoi: "Très douce, presque sans goût fort : parfaite pour découvrir les légumes verts.",
    materiel: "un mixeur",
    ingredients: [
      { q: 400, u: "g", nom: "courgettes", achat: "courgettes", rayon: "legumes", produit: "courgette" },
      { q: 1, u: "", nom: "petite pomme de terre (pour épaissir)", achat: "pommes de terre", rayon: "legumes", produit: "pomme de terre" },
      { q: 4, u: "c. à café", nom: "huile de colza", achat: "huile de colza", rayon: "placard" },
    ],
    etapes: [
      { texte: "Lave les courgettes, épluche-les une fois sur deux (une bande sur deux). Coupe en morceaux avec la pomme de terre épluchée." },
      { texte: "Cuis à la vapeur ou à l'eau sans sel.", minutes: 15 },
      { texte: "Mixe bien lisse. Ajoute 1 c. à café d'huile par portion au moment de servir." },
    ],
  },
  {
    id: "puree-haricots-verts", categorie: "bebe", age: 4, ageTexte: "dès 4-6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Purée de haricots verts", photo: "img/puree-haricots-verts.jpg", duree: 25,
    pourquoi: "Les haricots verts surgelés extra-fins sont parfaits : déjà équeutés, sans fils.",
    materiel: "un mixeur",
    ingredients: [
      { q: 300, u: "g", nom: "haricots verts extra-fins (surgelés ou frais)", achat: "haricots verts surgelés", rayon: "surgeles", produit: "haricots verts" },
      { q: 1, u: "", nom: "pomme de terre", achat: "pommes de terre", rayon: "legumes", produit: "pomme de terre" },
      { q: 4, u: "c. à café", nom: "huile de colza", achat: "huile de colza", rayon: "placard" },
    ],
    etapes: [
      { texte: "Cuis les haricots et la pomme de terre épluchée à l'eau sans sel. Ils doivent être très tendres.", minutes: 20 },
      { texte: "Mixe longtemps, puis passe au tamis ou au presse-purée si des fils restent." },
      { texte: "Ajoute 1 c. à café d'huile par portion au moment de servir." },
    ],
  },
  {
    id: "puree-patate-douce", categorie: "bebe", age: 4, ageTexte: "dès 4-6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Purée de patate douce", photo: "img/puree-patate-douce.jpg", duree: 25,
    pourquoi: "Naturellement douce et onctueuse, les bébés l'adorent souvent.",
    materiel: "un mixeur ou une fourchette",
    ingredients: [
      { q: 400, u: "g", nom: "patate douce", achat: "patates douces", rayon: "legumes" },
      { q: 4, u: "noisettes", nom: "beurre doux (1 par portion)", achat: "beurre", rayon: "frais" },
    ],
    etapes: [
      { texte: "Épluche la patate douce, coupe-la en cubes." },
      { texte: "Cuis à la vapeur ou à l'eau sans sel.", minutes: 20 },
      { texte: "Mixe avec un peu d'eau de cuisson. Ajoute une petite noisette de beurre par portion." },
    ],
  },
  {
    id: "compote-pomme-bebe", categorie: "bebe", age: 4, ageTexte: "dès 4-6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Compote de pommes sans sucre", photo: "img/compote-pomme-bebe.jpg", duree: 20,
    pourquoi: "Pas besoin de sucre : la pomme bien cuite est déjà douce.",
    materiel: "un mixeur",
    ingredients: [
      { q: 4, u: "", nom: "pommes douces (Golden, Gala)", achat: "pommes", rayon: "legumes", produit: "pomme" },
    ],
    etapes: [
      { texte: "Épluche les pommes, enlève le cœur, coupe en morceaux." },
      { texte: "Cuis à couvert avec un fond d'eau (3 c. à soupe), à feu doux.", minutes: 15 },
      { texte: "Mixe bien lisse. Sans sucre, jamais de miel avant 1 an." },
    ],
  },
  {
    id: "compote-poire", categorie: "bebe", age: 4, ageTexte: "dès 4-6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Compote de poires", photo: "img/compote-pomme-bebe.jpg", duree: 15,
    pourquoi: "Bien mûre, la poire se mixe en une compote très fine.",
    materiel: "un mixeur",
    ingredients: [
      { q: 4, u: "", nom: "poires bien mûres", achat: "poires", rayon: "legumes", produit: "poire" },
    ],
    etapes: [
      { texte: "Épluche les poires, enlève le cœur, coupe en morceaux." },
      { texte: "Cuis à couvert avec un fond d'eau, à feu doux.", minutes: 10 },
      { texte: "Mixe. Plus tard (vers 8 mois), tu pourras juste l'écraser à la fourchette." },
    ],
  },
  {
    id: "puree-brocoli-pdt", categorie: "bebe", age: 6, ageTexte: "dès 6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Purée brocoli et pomme de terre", photo: "img/puree-brocoli-pdt.jpg", duree: 25,
    pourquoi: "La pomme de terre adoucit le goût du brocoli.",
    materiel: "un mixeur",
    ingredients: [
      { q: 250, u: "g", nom: "brocoli (frais ou surgelé)", achat: "brocoli", rayon: "legumes", produit: "brocoli" },
      { q: 2, u: "", nom: "pommes de terre", achat: "pommes de terre", rayon: "legumes", produit: "pomme de terre" },
      { q: 4, u: "c. à café", nom: "huile de colza", achat: "huile de colza", rayon: "placard" },
    ],
    etapes: [
      { texte: "Coupe le brocoli en bouquets (garde surtout les têtes). Épluche et coupe les pommes de terre." },
      { texte: "Cuis le tout à la vapeur ou à l'eau sans sel.", minutes: 20 },
      { texte: "Mixe finement, ajoute 1 c. à café d'huile par portion." },
    ],
  },
  {
    id: "puree-petits-pois", categorie: "bebe", age: 6, ageTexte: "dès 6 mois", texture: "Lisse", vege: true, difficulte: 1, pour: 4,
    titre: "Purée de petits pois et carottes", photo: "img/puree-petits-pois.jpg", duree: 20,
    pourquoi: "Les petits pois surgelés sont tendres et sucrés. Bien mixés, leur peau ne gêne pas.",
    materiel: "un mixeur",
    ingredients: [
      { q: 200, u: "g", nom: "petits pois surgelés", achat: "petits pois surgelés", rayon: "surgeles", produit: "petits pois" },
      { q: 2, u: "", nom: "carottes", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 4, u: "c. à café", nom: "huile de colza", achat: "huile de colza", rayon: "placard" },
    ],
    etapes: [
      { texte: "Épluche et coupe les carottes. Cuis-les avec les petits pois à l'eau sans sel.", minutes: 15 },
      { texte: "Mixe très longtemps, puis passe au tamis pour enlever les petites peaux." },
      { texte: "1 c. à café d'huile par portion au moment de servir." },
    ],
  },
  {
    id: "puree-carotte-poulet", categorie: "bebe", age: 6, ageTexte: "dès 6 mois", texture: "Lisse", difficulte: 1, pour: 1,
    titre: "Purée carotte-panais et poulet", photo: "img/puree-carotte-poulet.jpg", duree: 25,
    pourquoi: "Premier repas avec de la viande : 10 g par jour suffisent à cet âge (2 cuillères à café).",
    materiel: "un mixeur",
    ingredients: [
      { q: 1, u: "", nom: "carotte", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 0.5, u: "", nom: "panais", achat: "panais", rayon: "legumes", produit: "panais" },
      { q: 10, u: "g", nom: "blanc de poulet (2 c. à café une fois mixé)", achat: "blancs de poulet", rayon: "frais" },
      { q: 1, u: "c. à café", nom: "huile de colza", achat: "huile de colza", rayon: "placard" },
    ],
    etapes: [
      { texte: "Cuis carotte et panais épluchés à l'eau sans sel.", minutes: 20 },
      { texte: "Cuis le poulet à la vapeur ou dans l'eau des légumes : il doit être bien cuit, sans rose.", minutes: 10 },
      { texte: "Mixe le poulet très finement d'abord, puis avec les légumes. Ajoute l'huile." },
    ],
  },
  {
    id: "puree-epinards-poisson", categorie: "bebe", age: 6, ageTexte: "dès 6 mois", texture: "Lisse", difficulte: 1, pour: 1,
    titre: "Purée épinards, pomme de terre et poisson blanc", photo: "img/puree-epinards-poisson.jpg", duree: 25,
    pourquoi: "Le poisson, 2 fois par semaine dès la diversification. Bien cuit, sans arêtes.",
    materiel: "un mixeur",
    ingredients: [
      { q: 80, u: "g", nom: "épinards surgelés", achat: "épinards surgelés", rayon: "surgeles", produit: "épinards" },
      { q: 1, u: "", nom: "pomme de terre", achat: "pommes de terre", rayon: "legumes", produit: "pomme de terre" },
      { q: 10, u: "g", nom: "filet de poisson blanc (cabillaud, colin)", achat: "filets de poisson blanc", rayon: "surgeles" },
      { q: 1, u: "noisette", nom: "beurre doux", achat: "beurre", rayon: "frais" },
    ],
    etapes: [
      { texte: "Cuis la pomme de terre épluchée et les épinards à l'eau sans sel.", minutes: 15 },
      { texte: "Cuis le poisson à la vapeur. Émiette-le avec les doigts pour vérifier qu'il n'y a aucune arête.", minutes: 8 },
      { texte: "Mixe tout avec le beurre." },
    ],
  },
  {
    id: "ecrase-potiron-boeuf", categorie: "bebe", age: 8, ageTexte: "dès 8 mois", texture: "Écrasée", difficulte: 1, pour: 1,
    titre: "Écrasé de potiron et bœuf", photo: "img/ecrase-potiron-boeuf.jpg", duree: 25,
    pourquoi: "Vers 8 mois, on passe à l'écrasé à la fourchette et à 20 g de viande par jour (4 cuillères à café).",
    ingredients: [
      { q: 150, u: "g", nom: "potiron ou butternut", achat: "courge (potiron ou butternut)", rayon: "legumes", produit: "courge" },
      { q: 1, u: "", nom: "petite pomme de terre", achat: "pommes de terre", rayon: "legumes", produit: "pomme de terre" },
      { q: 20, u: "g", nom: "bœuf haché (5 % de matières grasses)", achat: "bœuf haché", rayon: "frais" },
      { q: 1, u: "c. à café", nom: "huile de colza", achat: "huile de colza", rayon: "placard" },
    ],
    etapes: [
      { texte: "Épluche et coupe potiron et pomme de terre. Cuis à l'eau sans sel.", minutes: 20 },
      { texte: "Cuis le bœuf dans une petite poêle, sans gras, jusqu'à ce qu'il soit bien cuit à cœur.", minutes: 4 },
      { texte: "Écrase les légumes à la fourchette, mélange avec la viande émiettée finement et l'huile." },
    ],
  },
  {
    id: "pates-legumes-bebe", categorie: "bebe", age: 10, ageTexte: "dès 10 mois", texture: "Petits morceaux", difficulte: 1, pour: 1,
    titre: "Petites pâtes, légumes fondants et poulet", photo: "img/pates-legumes-bebe.jpg", duree: 20,
    pourquoi: "Vers 10 mois, de petits morceaux bien tendres apprennent à mâcher. Reste à côté pendant le repas.",
    ingredients: [
      { q: 20, u: "g", nom: "petites pâtes (alphabet, coquillettes)", achat: "petites pâtes", rayon: "epicerie" },
      { q: 0.5, u: "", nom: "courgette", achat: "courgettes", rayon: "legumes", produit: "courgette" },
      { q: 1, u: "", nom: "carotte", achat: "carottes", rayon: "legumes", produit: "carotte" },
      { q: 20, u: "g", nom: "blanc de poulet", achat: "blancs de poulet", rayon: "frais" },
      { q: 1, u: "c. à café", nom: "huile d'olive", rayon: "placard" },
    ],
    etapes: [
      { texte: "Coupe carotte et courgette en tout petits dés. Cuis-les à l'eau sans sel.", minutes: 12 },
      { texte: "Ajoute les pâtes dans la même eau et le poulet en tout petits morceaux.", minutes: 8 },
      { texte: "Égoutte, ajoute l'huile. Vérifie que chaque morceau s'écrase facilement entre tes doigts." },
    ],
  }
);

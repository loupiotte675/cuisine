// Calendrier simplifié des fruits et légumes de saison en France métropolitaine.
// Mois : 1 = janvier … 12 = décembre.
window.SAISON = {
  legumes: {
    "brocoli":     [9, 10, 11, 12, 1, 2, 3],
    "poireau":     [9, 10, 11, 12, 1, 2, 3, 4],
    "carotte":     [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "oignon":      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "chou-fleur":  [9, 10, 11, 12, 1, 2, 3, 4],
    "épinards":    [10, 11, 12, 1, 2, 3, 4, 5],
    "endive":      [10, 11, 12, 1, 2, 3, 4],
    "champignons": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "courge":      [9, 10, 11, 12, 1, 2],
    "chou":        [10, 11, 12, 1, 2, 3],
    "courgette":   [6, 7, 8, 9],
    "tomate":      [6, 7, 8, 9],
    "haricots verts": [6, 7, 8, 9],
    "petits pois": [5, 6, 7],
    "mâche":       [10, 11, 12, 1, 2, 3],
    "panais":      [10, 11, 12, 1, 2, 3],
    "pomme de terre": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "poivron":     [7, 8, 9, 10],
    "aubergine":   [7, 8, 9],
    "concombre":   [5, 6, 7, 8, 9],
    "laitue":      [4, 5, 6, 7, 8, 9, 10],
    "radis":       [4, 5, 6, 7],
    "asperge":     [4, 5, 6],
    "betterave":   [9, 10, 11, 12, 1, 2, 3],
    "navet":       [10, 11, 12, 1, 2, 3],
    "fenouil":     [6, 7, 8, 9, 10, 11],
    "chou de Bruxelles": [10, 11, 12, 1, 2],
    "céleri":      [9, 10, 11, 12, 1, 2, 3],
  },
  fruits: {
    "pomme":       [8, 9, 10, 11, 12, 1, 2, 3, 4],
    "poire":       [8, 9, 10, 11, 12, 1, 2],
    "clémentine":  [11, 12, 1, 2],
    "orange":      [12, 1, 2, 3, 4],
    "kiwi":        [11, 12, 1, 2, 3, 4],
    "citron":      [12, 1, 2, 3, 4],
    "banane":      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "fraise":      [4, 5, 6, 7],
    "abricot":     [6, 7, 8],
    "pêche":       [6, 7, 8, 9],
    "prune":       [7, 8, 9],
    "raisin":      [8, 9, 10],
    "framboise":   [6, 7, 8, 9],
    "melon":       [6, 7, 8, 9],
    "cerise":      [5, 6, 7],
    "myrtille":    [7, 8, 9],
    "rhubarbe":    [4, 5, 6],
    "figue":       [8, 9, 10],
    "mandarine":   [11, 12, 1, 2],
  },
};

window.estDeSaison = function (produit, mois) {
  mois = mois || new Date().getMonth() + 1;
  const m = SAISON.legumes[produit] || SAISON.fruits[produit];
  return !!m && m.includes(mois);
};

// Fruits de saison du mois (sans la banane, toujours là, ni le citron, peu pratique en dessert).
window.fruitsDuMois = function (mois) {
  mois = mois || new Date().getMonth() + 1;
  return Object.keys(SAISON.fruits).filter(
    (f) => f !== "banane" && f !== "citron" && SAISON.fruits[f].includes(mois)
  );
};
window.legumesDuMois = function (mois) {
  mois = mois || new Date().getMonth() + 1;
  return Object.keys(SAISON.legumes).filter(
    (l) => l !== "oignon" && l !== "pomme de terre" && SAISON.legumes[l].includes(mois)
  );
};

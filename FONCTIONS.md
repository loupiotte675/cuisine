# Où trouver chaque fonction (barre du bas : Aujourd'hui | Mon stock | Courses | Recettes | Plus)

Tout ce qui sert souvent est à 2 appuis maximum. Aucun appui long ni geste caché.

## Aujourd'hui
- 🔍 Chercher (en haut à droite) : chercher une recette ou un ingrédient
- Tout en haut : « Tu peux faire N repas maintenant » (recettes faisables avec ton stock), ou « Remplir mon stock » s'il est vide
- Repas du jour (matin, midi, soir) avec photo, et ce qu'il manque
- Bouton ⋯ de chaque repas : 🔄 Changer · 😣 Pas réussi · 👎 J'aime pas
- Dans ⋯ aussi, s'il manque quelque chose : « Un repas faisable » et « J'ai tout »
- 👩‍🍳 Je cuisine (le prochain repas), « Reprendre à l'étape N » si une recette est en cours
- 📅 Ma semaine : toute la semaine, changer un repas, week-end avec ou sans les enfants, refaire la semaine
- Interrupteur « Chez moi / Chez ma copine »
- 🛒 Mes courses (avec la progression), « Je suis chez Lidl/Leclerc » (un rayon à la fois)
- Raccourcis : Flemme, Cocktails, Fêtes, 📷 Scanner
- Conseil nutrition du jour

## Mon stock (une seule page, remplace Mon frigo, Ce que j'ai chez moi et Avec ce que tu as)
- Je mange quoi ? : Petit-déj / Repas / Dessert, un repas choisi en grand (« Je cuisine » ou « Autre idée »), puis les autres en grille ; « + poireau » met l'ingrédient dans la liste de courses
- 🔍 en haut : chercher une recette
- Noms d'emballage reconnus (« Coquillettes Barilla » = pâtes) : `TYPES_PRODUITS` ; plats préparés ignorés : `TOUT_FAIT` ; légumes échangeables : `ECHANGES` (app.js)
- « Voir N de plus » montre toutes les recettes
- Mes produits (bouton en haut à droite) : scanner, ajouter à la main, ajouter en un appui, quantités, dates, à finir vite

## Courses
- Lidl | Leclerc toujours visibles en haut (la liste reste la même, seul l'ordre des rayons change)
- Cette semaine / Semaine prochaine
- Liste courte : un seul nom par produit (`MEME_ACHAT` dans app.js), les repas de la semaine se partagent les ingrédients, 3 petits-déj qui tournent en semaine
- 📷 Scanner un produit (coche l'article, ou propose de l'ajouter à la liste ou à « ce que j'ai chez moi »)
- Liste par rayon, quantités d'achat, rayons repliables avec compteur, articles cochés en bas
- Sous chaque article : ✓ J'ai déjà · ⇄ Remplacer (· ✕ Retirer pour un ajout à la main)
- ↕️ Changer l'ordre des rayons
- Déjà chez toi, Mon bonus plaisir, À vérifier chez toi (placard), recettes ajoutées en plus
- Ajouter un article à la main
- 📦 Ce que j'ai chez moi (ouvre Mon stock), Stock flemme, Remplir mon frigo, De saison

## Recettes
- Recherche
- Gros boutons : J'ai la flemme, Avec mon stock, Fêtes (10 fêtes, menus veille / jour même, dont galette des rois, Saint-Valentin, fête des mères et des pères, repas d'été), Cocktails (sans / avec alcool)
- Par type : petits-déjeuners, entrées, plats, desserts, goûters, burgers
- De saison, Mes favoris, Cuissons sûres, Frais / surgelé / conserve
- Fiche recette : portions, ❄️ frais-surgelé-boîte, Une question ?, ajouter aux courses, favoris
- Mode Je cuisine : une étape par écran, quantités de l'étape, plusieurs minuteurs, écran allumé,
  C'est prêt quand…, 🆘 C'est raté ?, reprise à la même étape

## Plus (une seule page)
- Cette semaine chez moi / chez ma copine, jour de changement
- Week-end avec les enfants (oui / non, combien à table)
- Ventre fragile, Tes envies (léger, plus de protéines, végé)
- Aliments évités, repas écartés
- Ordre des rayons de chaque magasin
- Thème clair / sombre, photos hors ligne, sauvegarde et restauration, crédits photos

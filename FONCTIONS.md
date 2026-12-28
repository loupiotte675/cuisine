# Où trouver chaque fonction (barre du bas : Manger | Scanner | Mon stock | Courses)

Règle de base : l'appli part de ce qu'il a chez lui. Elle ne propose jamais, sur les écrans du quotidien, un plat où il manque quelque chose.
Look : `frigo.css` (chargé après `style.css`), lettres Bricolage Grotesque, icône frigo ouvert. Pas d'emojis dans l'interface.

## Manger (écran de base)
- Un plat conseillé pour le moment : « Je cuisine » ou « Autre idée » (`proposer` dans app.js : d'abord ce qui périme, pas deux fois la même chose midi et soir, pas ce qu'il a mangé ces derniers jours)
- Quatre portes : Petit-déj, Repas, 4 heures, Apéro (avec ou sans alcool dedans). Dans chacune, des petits sous-menus (`SOUS_MENUS`)
- Scanner, Mon stock, Courses
- Rien de faisable : un seul message, « il faut faire des courses »
- Cette semaine chez moi / chez ma copine
- Tout le reste : recettes, ma semaine, fêtes, favoris, réglages (`#/plus`)
- À l'ouverture, une fois par jour : alerte sur ce qui périme dans les 2 jours, avec un plat pour le finir (`alerteOuverture`)

## Scanner
- Code-barres (Open Food Facts), puis la date avec l'appareil photo (`dates.js` et `img/ocr`, tout dans le téléphone), puis « Ranger, et produit suivant »

## Mon stock
- Quantités, dates, à manger vite, ajout en un appui sans code-barres
- Fin de recette ou « Déjà mangé » : les produits utilisés sortent du stock

## Courses
- Liste courte : `BUDGET` produits différents par semaine (app.js), herbes et déco dans « À vérifier chez toi »
- Un article coché part tout de suite dans le stock, décoché il en ressort (`versStock`, `horsStock`)
- « Prendre les dates du frais » enchaîne les produits frais achetés
- Lidl ou Leclerc, un rayon à la fois ; bouton ⋯ : déjà chez moi, mettre autre chose, retirer

## Je cuisine
- Une voix lit chaque étape (`img/voix`, un fichier par texte d'étape, nom = `cleVoix(texte)`), gardée hors ligne. Si le texte d'une étape change, il faut réenregistrer sa voix, sinon le contrôle bloque la mise en ligne.

## Recettes
- Recherche
- Gros boutons : J'ai la flemme, Fêtes (10 fêtes, menus veille / jour même, dont galette des rois, Saint-Valentin, fête des mères et des pères, repas d'été), Cocktails (sans / avec alcool)
- Par type : petits-déjeuners, entrées, plats, desserts, goûters, burgers
- De saison, Mes favoris, Cuissons sûres, Frais / surgelé / conserve
- Fiche recette : portions, ❄️ frais-surgelé-boîte, Une question ?, ajouter aux courses, favoris
- Mode Je cuisine : une étape par écran, quantités de l'étape, plusieurs minuteurs, écran allumé,
  C'est prêt quand…, 🆘 C'est raté ?, reprise à la même étape

## Réglages
- Cette semaine chez moi / chez ma copine, jour de changement
- Week-end avec les enfants (oui / non, combien à table)
- Ventre fragile, Tes envies (léger, plus de protéines, végé)
- Aliments évités, repas écartés
- Ordre des rayons de chaque magasin
- Thème clair / sombre, photos hors ligne, sauvegarde et restauration, crédits photos

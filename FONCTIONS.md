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
- À l'ouverture, une fois par jour : « À manger vite », ce qui périme dans les 3 jours, avec un plat pour le finir (`alerteOuverture`, `platPourFinir`)

## Scanner
- Code-barres en direct, EAN-13 et EAN-8 (`lecteurCodes` : le lecteur de Chrome, sinon `img/zxing`, gardé hors ligne)
- Nom et photo par Open Food Facts, retenus pour le hors ligne (`infoCode`, clé `cuisineProduits` ; l'ancienne clé `codes` reste écrite)
- Inconnu ou hors ligne : juste le nom, ou « plus tard » (`nomRapide`, rangé « À compléter », complété dès qu'il y a du réseau par `completerInconnus`)
- Puis la date en photo (`prendreDate`, `dates.js` et `img/ocr`) : la date lue est toujours à confirmer ; sinon gros boutons (`grilleDatesHTML`). DLC ou DDM lu sur l'étiquette quand c'est écrit
- Endroit proposé tout seul (`lieuDe`), puis « Ranger, et produit suivant »
- Fruits et légumes : grille de photos, ceux de saison d'abord (`FL`, `grilleFruitsLegumes`, photos dans `img/fl`)

## Mon stock
- Gros bouton Scanner, recherche, filtres Tout / Frigo / Congélo / Placard, tout visible, ce qui périme d'abord en haut (`stockPage`, `ligneProduit`)
- Date en couleur et en mots : Périmé, Aujourd'hui, Demain, 3 jours… (`etiquetteDate`)
- Un appui ouvre la fiche (`feuilleProduit`) : endroit, date, DLC/DDM, « J'en rachète toujours », Fini, Jeté, Supprimer (`sortirDuStock`, journal `cuisineSorties`)
- « Fini » + « J'en rachète toujours » (`cuisineToujours`) : l'article va dans les courses (`ajouterAuxCourses`)
- Sécurité : un produit à DLC dépassée n'est jamais utilisé dans une recette (`utilisable`, `perimeDLC`) ; une DDM dépassée reste utilisable
- Recettes : au plus 2 ingrédients manquants (`recettesDuStock`) ; sel, huile, épices jamais suivis (rayon placard)
- Anciennes données : complétées à la lecture (`completerProduit`), réécrites une fois (drapeau `stockV2`)
- Fin de recette : « Qu'est-ce qui est fini ? » en un écran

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

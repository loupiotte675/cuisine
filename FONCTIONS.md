# Où trouver chaque fonction (barre du bas : Manger | Scanner | Mon stock | Courses)

Règle de base : l'appli part de ce qu'il a chez lui. Un plat où il manque quelque chose n'est jamais conseillé en premier : il est rangé à part, avec un seul achat, et seulement quand le stock donne peu d'idées.
Look : `frigo.css` (chargé après `style.css`), lettres Bricolage Grotesque, icône frigo ouvert. Pas d'emojis dans l'interface.

## La cuisine (écran de base, `accueil` dans app.js, `cuisine3d.js`, `salle.css`)
- Une cuisine de bistrot en 3D, en plein écran. On touche un objet ou son étiquette, la caméra s'approche et sa fiche s'ouvre (`ouvrirLieu`) :
  Frigo (scanner, produits à finir d'abord), Je cuisine (le plat du moment), Apéro (avec ou sans alcool), Courses, À table (petit-déj, deux repas, 4 heures, ma semaine)
- « Je mange quoi ? » (`contenuMoment`) : Matin, Repas, 4 heures ou Apéro, ouvert sur le moment de la journée. Dedans : le plat conseillé, ce que tu as d'autre, la fête du moment (`blocFete`), et, à part, les recettes à un seul achat avec le bouton pour l'ajouter. Jamais vide
- Les intérieurs (`ouvrirLieu`, fin de `salle.css`) : chaque lieu a son décor en couleur, même en thème sombre. Frigo, congélo, placard et bar en étagères ; panier où l'on touche ce qu'on prend ; assiettes sur la nappe ; plat dans la poêle. Une phrase du jour par lieu (`PHRASES`)
- Objets en 3D détourés dans `img/p` (`imageProduit`, `imageVerre`), refaits par `outils/vignettes.py`
- Mes marques (`marques`, clé `cuisineMarques`, Réglages) : Panzani pour les pâtes, Heinz pour les sauces au départ ; affichées dans les courses. Vraie photo (`photoVraie`) : le produit scanné, sinon une photo rangée dans l'appli (`img/marques`, Heinz), sinon cherchée sur Open Food Facts quand il y a du réseau et gardée (`chercherPhotoMarque`, clé `cuisinePhotosMarques`), sinon objet 3D
- Thème clair par défaut ; Sombre ou Comme le téléphone dans Réglages
- Toujours visibles : « Je mange quoi ? », Scanner, loupe, menu « Tout le reste » (`#/plus`)
- La scène montre l'état réel (`etatSalle`) : produits du frigo, panier selon ce qui reste à acheter et la saison, photo du plat sur la table, ardoise, jour ou nuit
- Pas de carte graphique ou souci de 3D : la photo `icones/salle-jour.jpg` ou `salle-nuit.jpg`, avec les mêmes boutons. Si la scène change, refaire ces photos et `COINS`
- La finesse baisse toute seule si le téléphone rame, et le dessin s'arrête après 25 s sans bouger
- Mission du jour (`missionDuJour`, clé `cuisineMission`) : sauver un produit pressé, sinon ranger 3 produits, avancer les courses ou cuisiner. Défi de la semaine (`defiSemaine`, clé `cuisineDefi`) : un légume de saison ou un plat jamais fait. Tout est ouvert, rien à débloquer, aucune série à tenir
- `cuisineJournal` : les recettes terminées (`noterCuisine`)

## Manger
- Un plat conseillé pour le moment : « Je cuisine » ou « Autre idée » (`proposer` dans app.js : d'abord ce qui périme, pas deux fois la même chose midi et soir, pas ce qu'il a mangé ces derniers jours)
- Quatre pages : Petit-déj, Repas, 4 heures, Apéro. Dans chacune, des petits sous-menus (`SOUS_MENUS`)
- Rien de faisable : un seul message, « il faut faire des courses »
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

## Le coin maison (écran Stock, carte « Le coin maison »)
- Papier toilette, sopalin, lessive… rangés à part, jamais dans les recettes ni les alertes (`MAISON`, `feuilleMaison`, clé `cuisineMaison`, photos `img/maison`)
- + et − ; à zéro, l'article part dans les courses ; « À racheter » l'ajoute tout de suite
- Courses : rayon « Maison (pas à manger) », bloc « Pour la maison » (un appui ajoute), un article tapé comme « liquide vaisselle » y va tout seul (`estMaison`) ; coché, il revient dans le coin maison

## Courses
- Deux listes (`ongletCourses`) : « Plein du mois » (`planMois`, rangé dans `plans` sous la clé `mois`) et « Frais de la semaine » (`planDe`)
- Plein du mois : épicerie, surgelés et maison des 28 prochains jours de repas, plus `BASES_MOIS`, moins le stock (`resteAuPlein`). Il suit les repas tant que rien n'est coché, puis ne bouge plus. « Mon plein est terminé » n'y laisse que ce qui est noté pour le prochain ; il repart seul 27 jours après le premier article coché
- Frais : fruits, légumes, viande, laitages, pain (`vaAuFrais`), plus deux fruits, un légume et deux laitages (`enPlus`). « Juste le week-end » (`portee`). Ce que la semaine demande d'autre est replié dans « Dans ton plein du mois »
- Plusieurs paquets cochés au plein : autant dans le stock (`lot`), « Fini » n'en sort qu'un. Un produit d'épicerie fini se note pour le prochain plein (`ajouterAuxCourses`)
- `BUDGET` : nombre de produits différents (frais par semaine, sec par mois) ; herbes et déco dans « À vérifier chez toi »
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
- Jour où commence la semaine ; produits jamais mis dans le plein du mois (`cuisineMoisSans`)
- Week-end avec les enfants (oui / non, combien à table)
- Ventre fragile, Tes envies (léger, plus de protéines, végé)
- Aliments évités, repas écartés
- Ordre des rayons de chaque magasin
- Thème clair / sombre, photos hors ligne, sauvegarde et restauration, crédits photos

- **Courses en grille** : la liste de courses et le mode magasin s'affichent en tuiles avec photo, 2 par ligne. Bouton « ▦ Grille / ☰ Liste » pour changer (retenu).

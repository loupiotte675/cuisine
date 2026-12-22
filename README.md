# Cuisine

Une appli simple pour mieux manger au quotidien, en partant de ses habitudes (pâtes, croques…) :

- **Idées** : des repas équilibrés d'office (un légume, une protéine, un féculent), avec une grande photo.
- **Fiche recette** : ingrédients, étapes très simples, minuteur intégré.
- **Courses** : on coche les repas de la semaine, la liste se fait toute seule (fruits et légumes de saison en vert).
- **Conseil** : un petit conseil simple par jour. Pas de calories.

PWA installable sur Android, fonctionne hors ligne. Zéro pub, aucun compte : tout reste dans le téléphone.

Photos : Wikimedia Commons (auteurs et licences dans `credits.js` et l'écran « Crédits photos » de l'appli).

## Mettre à jour l'appli

Après chaque modification, changer `VERSION` dans `sw.js` (ex. `cuisine-v2`) pour que les téléphones récupèrent la nouvelle version.

**Caches partagés** : toutes mes applis sont sur la même adresse (`loupiotte675.github.io`) et partagent leurs caches. `sw.js` ne supprime que les anciens caches de cette appli, ceux dont le nom commence par `cuisine-`. Ne jamais toucher aux autres, sinon les autres applis ne marchent plus hors ligne. Vérification : `node tests/caches.js` (un cache `sport-test` doit survivre) ; elle est lancée automatiquement avant chaque mise en ligne.

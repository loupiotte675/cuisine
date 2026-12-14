// Petits conseils simples. Pas de calories, pas de chiffres compliqués.
window.CONSEILS = [
  { titre: "Moitié pâtes, moitié légumes", texte: "Dans ton assiette de pâtes, mets autant de légumes que de pâtes. Tu manges autant, mais c'est plus équilibré." },
  { titre: "Une seule casserole", texte: "Jette des légumes coupés (brocoli, haricots verts, petits pois surgelés) dans l'eau des pâtes 4 minutes avant la fin. Zéro vaisselle en plus." },
  { titre: "Les surgelés, c'est bien", texte: "Les légumes surgelés nature sont aussi bons pour toi que les frais. Garde toujours un sachet d'épinards ou de haricots verts au congélateur." },
  { titre: "Le pain complet", texte: "Pour tes croques, prends du pain de mie complet. Il cale plus longtemps que le pain blanc." },
  { titre: "Un croque + une salade", texte: "Un croque tout seul, c'est un peu juste. Ajoute une salade ou des carottes râpées à côté : ça remplit la moitié de l'assiette." },
  { titre: "Les lentilles, c'est une protéine", texte: "Pas de viande ce soir ? Les lentilles, les pois chiches et les œufs font très bien l'affaire." },
  { titre: "Un fruit pour finir", texte: "Termine ton repas par un fruit de saison : une clémentine ou une pomme. C'est le dessert le plus simple qui soit." },
  { titre: "Cuisine pour deux, mange deux fois", texte: "Fais deux portions et garde la deuxième au frigo dans une boîte. Demain midi, c'est déjà prêt." },
  { titre: "L'œuf, le dépanneur", texte: "Un œuf au plat sur tes pâtes ou ton croque, et voilà ta protéine. Il se cuit en 3 minutes." },
  { titre: "Bois de l'eau", texte: "À table, l'eau suffit. Les sodas et les jus, c'est plutôt pour les grandes occasions." },
  { titre: "Le fromage, en petite quantité", texte: "Le fromage donne du goût : une petite poignée suffit. Pas besoin d'en recouvrir toute l'assiette." },
  { titre: "Les épinards fondent", texte: "Une grosse poignée d'épinards frais fond en 1 minute dans la poêle et devient minuscule. Tu peux en mettre partout." },
  { titre: "Mange assis, sans écran", texte: "Prends 15 minutes pour manger à table. Tu sens mieux quand tu n'as plus faim." },
  { titre: "La sauce tomate maison", texte: "Une boîte de tomates concassées avec un oignon, c'est déjà un légume dans ton assiette. Moins salé qu'une sauce toute prête." },
  { titre: "Les carottes râpées", texte: "Râper deux carottes prend 2 minutes. Avec une cuillère de moutarde et d'huile, c'est une entrée parfaite à côté d'un croque." },
  { titre: "Varie les pâtes", texte: "Essaie de temps en temps les pâtes complètes. Le goût est un peu différent, mais elles tiennent mieux au ventre." },
  { titre: "Fais une liste", texte: "Choisis 3 ou 4 recettes pour la semaine et fais ta liste. Tu achètes juste ce qu'il faut et tu jettes moins." },
  { titre: "Les légumes de saison", texte: "En saison, les légumes ont plus de goût et coûtent moins cher. Regarde les produits en vert dans l'appli." },
  { titre: "Le sel, à la fin", texte: "Goûte avant de saler. Le parmesan, le jambon et le thon sont déjà salés." },
  { titre: "Une soupe, c'est des légumes", texte: "Une brique de soupe de légumes en entrée, et la moitié de ton assiette est faite." },
  { titre: "L'huile d'olive", texte: "Pour cuire et pour assaisonner, une cuillère d'huile d'olive ou de colza suffit. Pas besoin d'en faire couler beaucoup." },
  { titre: "Grignoter malin", texte: "Petit creux à 17 h ? Une pomme, un yaourt ou une poignée de noix, plutôt qu'un paquet de gâteaux." },
];

// Conseil du jour : change chaque jour, le même toute la journée.
window.conseilDuJour = function () {
  const d = new Date();
  const jour = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  return jour % CONSEILS.length;
};

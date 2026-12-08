// DONNÉES FICTIVES pour les tests uniquement. Ne jamais les afficher dans l'appli.
export const INGREDIENTS_TEST = {
  a: { nom: 'Ingrédient A', ciqualCode: 'TEST-A', kcalPour100g: 300, proteinesPour100g: 50, rayon: 'epicerie', unite: 'g' },
  b: { nom: 'Ingrédient B', ciqualCode: 'TEST-B', kcalPour100g: 100, proteinesPour100g: 5, rayon: 'fruits-legumes', unite: 'g' },
  o: { nom: 'Œuf test', ciqualCode: 'TEST-O', kcalPour100g: 140, proteinesPour100g: 12, rayon: 'frais', unite: 'piece', grammesParPiece: 50 },
  p: { nom: 'Poisson test', ciqualCode: 'TEST-P', kcalPour100g: 150, proteinesPour100g: 22, rayon: 'poissonnerie', unite: 'g' },
};

const r = (id, creneau, ingredients, contientPoisson = false) => ({
  id, nom: `Recette ${id}`, creneau, cuisson: 'plaques', contientPoisson, minutes: 15, ingredients, etapes: ['Cuire.'],
});

export const RECETTES_TEST = [
  r('pd1', 'petit-dej', [{ cle: 'a', quantite: 60 }, { cle: 'b', quantite: 150 }]),
  r('pd2', 'petit-dej', [{ cle: 'o', quantite: 3 }, { cle: 'b', quantite: 100 }]),
  r('pd3', 'petit-dej', [{ cle: 'a', quantite: 50 }, { cle: 'o', quantite: 1 }]),
  r('co1', 'collation', [{ cle: 'a', quantite: 30 }, { cle: 'b', quantite: 100 }]),
  r('co2', 'collation', [{ cle: 'o', quantite: 2 }]),
  r('co3', 'collation', [{ cle: 'a', quantite: 40 }]),
  r('de1', 'dejeuner', [{ cle: 'a', quantite: 100 }, { cle: 'b', quantite: 250 }]),
  r('de2', 'dejeuner', [{ cle: 'p', quantite: 200 }, { cle: 'b', quantite: 250 }], true),
  r('de3', 'dejeuner', [{ cle: 'a', quantite: 90 }, { cle: 'o', quantite: 2 }, { cle: 'b', quantite: 200 }]),
  r('di1', 'diner', [{ cle: 'a', quantite: 100 }, { cle: 'b', quantite: 200 }]),
  r('di2', 'diner', [{ cle: 'p', quantite: 200 }, { cle: 'b', quantite: 300 }], true),
  r('di3', 'diner', [{ cle: 'a', quantite: 80 }, { cle: 'o', quantite: 2 }, { cle: 'b', quantite: 250 }]),
];

export const PLATS_TEST = [
  { id: 'pizza', nom: 'Pizza', ciqualCode: 'TEST-PZ', kcalPour100g: 250, proteinesPour100g: 10 },
];

export const BIBLIO_TEST = { ingredients: INGREDIENTS_TEST, recettes: RECETTES_TEST, plats: PLATS_TEST };

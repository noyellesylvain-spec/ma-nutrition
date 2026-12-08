import { BIBLIO } from './nutrition.js';

export const ORDRE_RAYONS = ['fruits-legumes', 'frais', 'poissonnerie', 'epicerie', 'surgeles'];
export const NOMS_RAYONS = {
  'fruits-legumes': 'Fruits et légumes', frais: 'Frais', poissonnerie: 'Poissonnerie', epicerie: 'Épicerie', surgeles: 'Surgelés',
};

export function dateDuJour(debut, indexJour) {
  const d = new Date(`${debut}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + indexJour);
  return d.toISOString().slice(0, 10);
}

const nombre = (x) => String(Math.round(x * 100) / 100).replace('.', ',');

export function affichageQuantite(quantite, unite) {
  if (unite === 'piece') return String(quantite);
  return quantite >= 1000 ? `${nombre(quantite / 1000)} kg` : `${Math.round(quantite)} g`;
}

export function genererListe(semaine, repasAilleurs = [], biblio = BIBLIO) {
  if (!semaine) return [];
  const parId = Object.fromEntries(biblio.recettes.map((r) => [r.id, r]));
  const remplaces = new Set(repasAilleurs.map((r) => `${r.date}|${r.creneau}`));
  const totaux = {};
  semaine.jours.forEach((jour, d) => {
    const date = semaine.debut ? dateDuJour(semaine.debut, d) : null;
    for (const repas of jour.repas) {
      if (date && remplaces.has(`${date}|${repas.creneau}`)) continue;
      for (const { cle, quantite } of parId[repas.recetteId].ingredients) {
        totaux[cle] = (totaux[cle] ?? 0) + quantite * repas.facteurPortion;
      }
    }
  });
  const parRayon = {};
  for (const [cle, total] of Object.entries(totaux)) {
    const ing = biblio.ingredients[cle];
    const quantite = ing.unite === 'piece' ? Math.ceil(total - 1e-9) : Math.round(total);
    (parRayon[ing.rayon] ??= []).push({ cle, nom: ing.nom, quantite, unite: ing.unite, affichage: affichageQuantite(quantite, ing.unite) });
  }
  return ORDRE_RAYONS.filter((r) => parRayon[r]).map((rayon) => ({
    rayon, articles: parRayon[rayon].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')),
  }));
}

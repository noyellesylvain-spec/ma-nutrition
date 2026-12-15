import { el, NOMS_CRENEAUX, fmt } from './dom.js';
import { BIBLIO, nutritionRecette } from '../nutrition.js';
import { estimerRepasAilleurs, PORTIONS } from '../ailleurs.js';
import { PLATS_AILLEURS } from '../data/plats-ailleurs.js';
import { affichageQuantite } from '../courses.js';

const recettes = Object.fromEntries(BIBLIO.recettes.map((r) => [r.id, r]));
const NOMS_PORTIONS = { petite: 'Petite', normale: 'Normale', grosse: 'Grosse' };

export function carteRepas(repas, { ailleurs = null, action = null, cle = null } = {}) {
  if (ailleurs) {
    const plat = PLATS_AILLEURS.find((p) => p.id === ailleurs.platId);
    const n = estimerRepasAilleurs(ailleurs.platId, ailleurs.portion);
    return el('div', { class: 'carte repas', dataset: cle ? { repas: cle } : {} },
      el('div', { class: 'infos' },
        el('div', { class: 'creneau' }, `${NOMS_CRENEAUX[repas.creneau]} · mangé ailleurs`),
        el('div', { class: 'nom' }, plat?.nom ?? ailleurs.platId),
        el('div', { class: 'chiffres' }, `≈ ${fmt(n.kcal)} kcal · ${fmt(n.proteinesG)} g de protéines`),
        el('div', { class: 'estimation' }, `Estimation : portion ${NOMS_PORTIONS[ailleurs.portion].toLowerCase()} (${PORTIONS[ailleurs.portion]} g) × valeurs Ciqual « ${plat?.nomCiqual ?? '?'} ».`)),
      action);
  }
  const r = recettes[repas.recetteId];
  const n = nutritionRecette(r, repas.facteurPortion);
  return el('div', { class: 'carte repas', dataset: cle ? { repas: cle } : {} },
    el('div', { class: 'infos' },
      el('div', { class: 'creneau' }, NOMS_CRENEAUX[repas.creneau]),
      el('div', { class: 'nom' }, r.nom),
      el('div', { class: 'chiffres' }, `≈ ${fmt(n.kcal)} kcal · ${fmt(n.proteinesG)} g de protéines · ${r.minutes} min`),
      el('details', {},
        el('summary', {}, 'Ingrédients et étapes'),
        el('ul', {}, r.ingredients.map(({ cle: c, quantite }) => {
          const ing = BIBLIO.ingredients[c];
          const q = quantite * repas.facteurPortion;
          return el('li', {}, `${ing.nom} : ${ing.unite === 'piece' ? Math.ceil(q - 1e-9) : affichageQuantite(Math.round(q), 'g')}`);
        })),
        el('ol', {}, r.etapes.map((e) => el('li', {}, e))),
        repas.facteurPortion !== 1 ? el('p', { class: 'estimation' }, `Portion ajustée × ${String(repas.facteurPortion).replace('.', ',')} pour coller à ta cible.`) : null)),
    action);
}

import { PLATS_AILLEURS } from './data/plats-ailleurs.js';
import { BIBLIO } from './nutrition.js';
import { nutritionRecette } from './nutrition.js';
import { calculerBesoins } from './besoins.js';
import { dateDuJour } from './courses.js';

export const PORTIONS = Object.freeze({ petite: 250, normale: 350, grosse: 500 });
const BIBLIO_COMPLETE = { ...BIBLIO, plats: PLATS_AILLEURS };

export function estimerRepasAilleurs(platId, portion, biblio = BIBLIO_COMPLETE) {
  const plat = biblio.plats.find((p) => p.id === platId);
  if (!plat) throw new Error(`Plat inconnu : ${platId}`);
  if (!(portion in PORTIONS)) throw new Error(`Portion inconnue : ${portion}`);
  if (plat.kcalPour100g == null || plat.proteinesPour100g == null) throw new Error(`Valeurs Ciqual manquantes pour ${plat.nom}.`);
  const g = PORTIONS[portion];
  return { kcal: Math.round((plat.kcalPour100g * g) / 100), proteinesG: Math.round((plat.proteinesPour100g * g) / 100), estimation: true };
}

export function ajouterRepasAilleurs(etat, repas) {
  const autres = etat.repasAilleurs.filter((r) => !(r.date === repas.date && r.creneau === repas.creneau));
  return { ...etat, repasAilleurs: [...autres, { ...repas }] };
}

function jourPlanifie(semaine, date) {
  if (!semaine?.debut) return null;
  const index = semaine.jours.findIndex((_, d) => dateDuJour(semaine.debut, d) === date);
  return index === -1 ? null : semaine.jours[index];
}

export function bilanJour(etat, date, biblio = BIBLIO_COMPLETE) {
  const ailleurs = etat.repasAilleurs.filter((r) => r.date === date);
  const jour = jourPlanifie(etat.semaine, date);
  const parId = Object.fromEntries(biblio.recettes.map((r) => [r.id, r]));
  let kcal = 0, proteinesG = 0;
  for (const r of ailleurs) {
    const n = estimerRepasAilleurs(r.platId, r.portion, biblio);
    kcal += n.kcal; proteinesG += n.proteinesG;
  }
  if (jour) {
    for (const repas of jour.repas) {
      if (ailleurs.some((r) => r.creneau === repas.creneau)) continue;
      const n = nutritionRecette(parId[repas.recetteId], repas.facteurPortion, biblio);
      kcal += n.kcal; proteinesG += n.proteinesG;
    }
  }
  const cible = jour ? jour.cible : (({ kcal: k, proteinesG: p }) => ({ kcal: k, proteinesG: p }))(calculerBesoins(etat.profil, false));
  const manque = cible.proteinesG - proteinesG;
  const conseil = jour && proteinesG < cible.proteinesG * 0.9
    ? `Il te manque environ ${Math.round(manque)} g de protéines aujourd’hui (estimation). Ajoute un skyr, du fromage blanc ou des œufs au prochain repas.`
    : null;
  return { consomme: { kcal, proteinesG }, cible, conseil };
}

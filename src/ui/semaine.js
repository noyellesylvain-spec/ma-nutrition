import { el, JOURS, fmt, indexJour } from './dom.js';
import { echangerRepas } from '../planning.js';
import { carteRepas } from './repas.js';
import { dateDuJour } from '../courses.js';
import { BIBLIO, nutritionRecette } from '../nutrition.js';

const recettes = Object.fromEntries(BIBLIO.recettes.map((r) => [r.id, r]));

export function ecranSemaine(etat, { majEtat }) {
  const { semaine } = etat;
  const aujourdhui = indexJour();
  return el('div', {},
    el('h1', {}, 'Ta semaine'),
    el('p', { class: 'sous-titre' }, 'Un repas ne te tente pas ? Appuie sur « Changer ».'),
    semaine.jours.map((jour, d) => {
      const date = dateDuJour(semaine.debut, d);
      const ailleurs = etat.repasAilleurs.filter((r) => r.date === date);
      const total = jour.repas.reduce((t, r) => (ailleurs.some((a) => a.creneau === r.creneau) ? t : t + nutritionRecette(recettes[r.recetteId], r.facteurPortion).proteinesG), 0);
      return el('section', {},
        el('h2', { class: 'jour-titre' }, el('span', {}, JOURS[d], d === aujourdhui ? ' ' : '', d === aujourdhui ? el('span', { class: 'badge' }, 'aujourd’hui') : null),
          el('span', { class: 'estimation' }, `≈ ${fmt(jour.cible.kcal)} kcal · ${fmt(total)}/${fmt(jour.cible.proteinesG)} g prot.`)),
        jour.repas.map((r) => carteRepas(r, {
          cle: `${d}-${r.creneau}`,
          ailleurs: ailleurs.find((a) => a.creneau === r.creneau),
          action: el('button', { class: 'petit', onclick: () => majEtat({ ...etat, semaine: { ...echangerRepas(semaine, d, r.creneau, Date.now() % 1e9), debut: semaine.debut } }) }, 'Changer'),
        })));
    }));
}

import { el } from './dom.js';
import { genererListe, NOMS_RAYONS } from '../courses.js';

export function ecranCourses(etat, { majEtat }) {
  const liste = genererListe(etat.semaine, etat.repasAilleurs);
  const cocher = (cle, valeur) => majEtat({ ...etat, coches: { ...etat.coches, [cle]: valeur } });
  return el('div', {},
    el('h1', {}, 'Courses'),
    el('p', { class: 'sous-titre' }, 'Pour toute la semaine. Coche au fur et à mesure.'),
    liste.map(({ rayon, articles }) => el('section', {},
      el('h2', {}, NOMS_RAYONS[rayon]),
      el('div', { class: 'carte' }, articles.map((a) => {
        const id = `article-${a.cle}`;
        return el('div', { class: 'article' },
          el('input', { type: 'checkbox', id, checked: Boolean(etat.coches[a.cle]), onchange: (e) => cocher(a.cle, e.target.checked) }),
          el('label', { for: id }, el('span', {}, a.nom), el('span', {}, a.affichage)));
      })))),
    el('p', { class: 'estimation' }, 'PST : quantité en poids réhydraté (la table Ciqual ne donne que cette forme). Regarde ton paquet pour savoir combien en acheter sèches.'));
}

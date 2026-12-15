import { el, JOURS } from './dom.js';
import { validerProfil, FACTEURS_ACTIVITE } from '../besoins.js';
import { importerEtat } from '../storage.js';
import { telechargerSauvegarde } from './bandeau.js';

const NOMS_ACTIVITE = { sedentaire: 'Sédentaire (bureau, peu de marche)', leger: 'Léger (un peu de marche, 1 à 3 séances)', modere: 'Modéré (3 à 5 séances)', eleve: 'Élevé (6 séances et plus ou métier physique)' };

export function ecranProfil(etat, { majEtat, aller }) {
  const p = etat.profil ?? {};
  const champ = (id, libelle, attrs) => [el('label', { for: id }, libelle), el('input', { id, inputmode: 'decimal', ...attrs })];
  const erreurs = el('div', { class: 'erreurs', role: 'alert' });
  const nombre = (id) => { const v = document.getElementById(id).value.replace(',', '.').trim(); return v === '' ? undefined : Number(v); };

  const enregistrer = (e) => {
    e.preventDefault();
    const profil = {
      sexe: document.getElementById('sexe').value || undefined,
      age: nombre('age'), tailleCm: nombre('taille'), poidsKg: nombre('poids'),
      activite: document.getElementById('activite').value || undefined,
      deficitKcal: nombre('deficit'), proteinesGParKg: nombre('proteines'),
      joursDeSeance: [...document.querySelectorAll('input[name=seance]:checked')].map((c) => Number(c.value)),
      creeLe: p.creeLe ?? new Date().toISOString(),
    };
    const liste = validerProfil(profil);
    erreurs.replaceChildren(...liste.map((m) => el('p', {}, m)));
    if (liste.length) return;
    majEtat({ ...etat, profil }, { regenerer: true });
    aller('aujourdhui');
  };

  const importer = async (e) => {
    const fichier = e.target.files[0];
    if (!fichier) return;
    try {
      majEtat(importerEtat(await fichier.text()), { regenerer: false });
      erreurs.replaceChildren(el('p', { style: 'color:var(--accent)' }, 'Sauvegarde restaurée ✅'));
    } catch (err) { erreurs.replaceChildren(el('p', {}, err.message)); }
  };

  return el('div', {},
    el('h1', {}, 'Ton profil'),
    el('p', { class: 'sous-titre' }, 'Ces infos restent sur ton téléphone. Elles servent à estimer tes besoins.'),
    el('form', { class: 'carte', onsubmit: enregistrer, novalidate: true },
      el('label', { for: 'sexe' }, 'Sexe (utilisé par la formule de calcul)'),
      el('select', { id: 'sexe' }, el('option', { value: '' }, 'Choisir'), el('option', { value: 'homme', selected: p.sexe === 'homme' }, 'Homme'), el('option', { value: 'femme', selected: p.sexe === 'femme' }, 'Femme')),
      champ('age', 'Âge (ans)', { value: p.age ?? '' }),
      champ('taille', 'Taille (cm)', { value: p.tailleCm ?? '' }),
      champ('poids', 'Poids (kg)', { value: p.poidsKg ?? '' }),
      el('label', { for: 'activite' }, 'Niveau d’activité'),
      el('select', { id: 'activite' }, el('option', { value: '' }, 'Choisir'),
        Object.keys(FACTEURS_ACTIVITE).map((a) => el('option', { value: a, selected: p.activite === a }, NOMS_ACTIVITE[a]))),
      el('label', {}, 'Jours de salle (un peu plus de glucides ces jours-là)'),
      el('div', { class: 'jours' }, JOURS.map((j, i) => el('label', {}, el('input', { type: 'checkbox', name: 'seance', value: String(i), checked: (p.joursDeSeance ?? []).includes(i) }), j.slice(0, 3)))),
      champ('deficit', 'Déficit calorique (kcal par jour)', { value: p.deficitKcal ?? 400 }),
      champ('proteines', 'Protéines (g par kg, entre 1,6 et 2,2)', { value: String(p.proteinesGParKg ?? 1.8).replace('.', ',') }),
      erreurs,
      el('p', {}, el('button', { class: 'principal', type: 'submit' }, 'Enregistrer'))),
    el('h2', {}, 'Sauvegarde'),
    el('div', { class: 'carte' },
      el('p', { class: 'estimation' }, 'Tes données ne sont que sur ce téléphone. Sauvegarde-les de temps en temps (fichier à garder dans Fichiers ou iCloud).'),
      etat.profil ? el('p', {}, el('button', { onclick: () => telechargerSauvegarde(etat, majEtat) }, 'Sauvegarder mes données')) : null,
      el('label', { for: 'import' }, 'Restaurer une sauvegarde'),
      el('input', { id: 'import', type: 'file', accept: 'application/json,.json', onchange: importer })),
    el('h2', {}, 'Sources'),
    el('div', { class: 'carte sources' },
      el('p', {}, 'Valeurs nutritionnelles : table Ciqual, ANSES, ', el('a', { href: 'https://ciqual.anses.fr', target: '_blank', rel: 'noopener' }, 'ciqual.anses.fr'), '.'),
      el('p', {}, 'Dépense énergétique : équation de Mifflin-St Jeor (1990).'),
      el('p', {}, 'Protéines : Morton et al., British Journal of Sports Medicine, 2018, ', el('a', { href: 'https://bjsm.bmj.com/content/52/6/376', target: '_blank', rel: 'noopener' }, 'bjsm.bmj.com'), '.'),
      el('p', {}, 'Ces chiffres sont des estimations, pas un avis médical.')));
}

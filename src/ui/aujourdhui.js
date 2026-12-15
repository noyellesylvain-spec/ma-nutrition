import { el, fmt, dateLocale, indexJour } from './dom.js';
import { bilanJour, ajouterRepasAilleurs, PORTIONS } from '../ailleurs.js';
import { calculerBesoins } from '../besoins.js';
import { PLATS_AILLEURS } from '../data/plats-ailleurs.js';
import { CRENEAUX } from '../planning.js';
import { NOMS_CRENEAUX } from './dom.js';
import { carteRepas } from './repas.js';

const NOMS_PORTIONS = { petite: 'Petite', normale: 'Normale', grosse: 'Grosse' };

function ouvrirAilleurs(etat, date, majEtat) {
  const d = document.getElementById('dialogue');
  const etapeCreneau = () => d.replaceChildren(
    el('h2', {}, 'C’était quel repas ?'),
    el('div', { class: 'choix' }, CRENEAUX.map((c) => el('button', { onclick: () => etapePlat(c) }, NOMS_CRENEAUX[c]))),
    el('button', { onclick: () => d.close() }, 'Annuler'));
  const etapePlat = (creneau) => d.replaceChildren(
    el('h2', {}, 'Tu as mangé quoi, à peu près ?'),
    el('div', { class: 'choix' }, PLATS_AILLEURS.map((p) => el('button', { onclick: () => etapePortion(creneau, p.id) }, p.nom))),
    el('button', { onclick: () => d.close() }, 'Annuler'));
  const etapePortion = (creneau, platId) => d.replaceChildren(
    el('h2', {}, 'Quelle portion ?'),
    el('div', { class: 'choix' }, Object.keys(PORTIONS).map((portion) => el('button', {
      onclick: () => { d.close(); majEtat(ajouterRepasAilleurs(etat, { date, creneau, platId, portion })); },
    }, NOMS_PORTIONS[portion]))),
    el('button', { onclick: () => d.close() }, 'Annuler'));
  etapeCreneau();
  d.showModal();
}

export function ecranAujourdhui(etat, { majEtat }) {
  const date = dateLocale();
  const jour = etat.semaine?.jours[indexJour()];
  const bilan = bilanJour(etat, date);
  const seance = (etat.profil.joursDeSeance ?? []).includes(indexJour());
  const methode = calculerBesoins(etat.profil, seance).methode;
  const ailleurs = etat.repasAilleurs.filter((r) => r.date === date);
  const pct = (a, b) => `${Math.min(100, Math.round((a / b) * 100))}%`;
  const explication = el('p', { class: 'estimation', hidden: true }, methode);

  return el('div', {},
    el('h1', {}, 'Aujourd’hui'),
    el('p', { class: 'sous-titre' }, new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), seance ? ' · jour de séance 💪' : ''),
    el('div', { class: 'carte' },
      el('div', { class: 'cibles' },
        el('div', { class: 'cible' }, el('div', { class: 'valeur' }, `${fmt(bilan.cible.kcal)}`), el('div', { class: 'libelle' }, 'kcal visées'),
          el('div', { class: 'barre' }, el('span', { style: `width:${pct(bilan.consomme.kcal, bilan.cible.kcal)}` })),
          el('div', { class: 'libelle' }, `${fmt(bilan.consomme.kcal)} kcal au programme`)),
        el('div', { class: 'cible' }, el('div', { class: 'valeur' }, `${fmt(bilan.cible.proteinesG)} g`), el('div', { class: 'libelle' }, 'protéines visées'),
          el('div', { class: 'barre' }, el('span', { style: `width:${pct(bilan.consomme.proteinesG, bilan.cible.proteinesG)}` })),
          el('div', { class: 'libelle' }, `${fmt(bilan.consomme.proteinesG)} g au programme`))),
      el('button', { class: 'lien', onclick: () => { explication.hidden = !explication.hidden; } }, 'Ce sont des estimations : voir le calcul'),
      explication),
    bilan.conseil ? el('div', { class: 'carte conseil' }, bilan.conseil) : null,
    el('button', { class: 'principal', onclick: () => ouvrirAilleurs(etat, date, majEtat) }, 'J’ai mangé ailleurs'),
    el('h2', {}, 'Tes repas'),
    jour ? jour.repas.map((r) => carteRepas(r, { ailleurs: ailleurs.find((a) => a.creneau === r.creneau) }))
      : ailleurs.map((a) => carteRepas({ creneau: a.creneau }, { ailleurs: a })));
}

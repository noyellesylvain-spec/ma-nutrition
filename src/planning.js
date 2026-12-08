import { calculerBesoins } from './besoins.js';
import { nutritionRecette, BIBLIO } from './nutrition.js';

export const CRENEAUX = ['petit-dej', 'collation', 'dejeuner', 'diner'];
export const FACTEURS = [0.75, 1, 1.25, 1.5];
export const MAX_POISSON_SEMAINE = 3;
const TIRAGES = 50;

function aleatoire(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const choisir = (liste, rnd) => liste[Math.floor(rnd() * liste.length)];

function score(kcal, prot, cible) {
  const manqueProt = Math.max(0, cible.proteinesG * 0.9 - prot) / cible.proteinesG;
  return manqueProt * 1000 + (Math.abs(kcal - cible.kcal) / cible.kcal) * 100;
}

// Meilleure combinaison de portions pour des recettes fixées (4^4 = 256 essais).
function meilleuresPortions(recettes, cible, biblio, figes = {}) {
  const nut = recettes.map((r) => FACTEURS.map((f) => nutritionRecette(r, f, biblio)));
  let meilleur = null;
  const options = recettes.map((_, i) => (i in figes ? [FACTEURS.indexOf(figes[i])] : [0, 1, 2, 3]));
  const parcourir = (i, choix) => {
    if (i === recettes.length) {
      let k = 0, p = 0;
      choix.forEach((f, j) => { k += nut[j][f].kcal; p += nut[j][f].proteinesG; });
      const s = score(k, p, cible);
      if (!meilleur || s < meilleur.s) meilleur = { s, facteurs: choix.map((f) => FACTEURS[f]) };
      return;
    }
    for (const f of options[i]) parcourir(i + 1, [...choix, f]);
  };
  parcourir(0, []);
  return meilleur;
}

export function genererSemaine(profil, joursDeSeance, graine, biblio = BIBLIO) {
  const rnd = aleatoire(graine);
  const parCreneau = Object.fromEntries(CRENEAUX.map((c) => [c, biblio.recettes.filter((r) => r.creneau === c)]));
  const jours = [];
  let poisson = 0;
  for (let d = 0; d < 7; d++) {
    const cible = (({ kcal, proteinesG }) => ({ kcal, proteinesG }))(calculerBesoins(profil, joursDeSeance.includes(d)));
    const veille = jours[d - 1];
    let meilleur = null;
    for (let t = 0; t < TIRAGES; t++) {
      let poissonJour = 0;
      const recettes = CRENEAUX.map((c, i) => {
        let candidates = parCreneau[c].filter((r) => !veille || r.id !== veille.repas[i].recetteId);
        if (poisson + poissonJour >= MAX_POISSON_SEMAINE) candidates = candidates.filter((r) => !r.contientPoisson);
        const r = choisir(candidates.length ? candidates : parCreneau[c].filter((x) => !x.contientPoisson), rnd);
        if (r.contientPoisson) poissonJour++;
        return r;
      });
      const res = meilleuresPortions(recettes, cible, biblio);
      if (!meilleur || res.s < meilleur.s) meilleur = { ...res, recettes, poissonJour };
    }
    poisson += meilleur.poissonJour;
    jours.push({
      cible,
      repas: CRENEAUX.map((creneau, i) => ({ creneau, recetteId: meilleur.recettes[i].id, facteurPortion: meilleur.facteurs[i] })),
    });
  }
  return { jours };
}

export function echangerRepas(semaine, jour, creneau, graine, biblio = BIBLIO) {
  const rnd = aleatoire(graine);
  const parId = Object.fromEntries(biblio.recettes.map((r) => [r.id, r]));
  const i = CRENEAUX.indexOf(creneau);
  const actuel = semaine.jours[jour].repas[i];
  const poissonAilleurs = semaine.jours.flatMap((j) => j.repas).filter((r) => r !== actuel && parId[r.recetteId]?.contientPoisson).length;
  const candidates = biblio.recettes.filter((r) => r.creneau === creneau && r.id !== actuel.recetteId
    && (!r.contientPoisson || poissonAilleurs < MAX_POISSON_SEMAINE));
  if (!candidates.length) return semaine;
  const nouvelle = choisir(candidates, rnd);
  const recettes = semaine.jours[jour].repas.map((r, j) => (j === i ? nouvelle : parId[r.recetteId]));
  const figes = Object.fromEntries(semaine.jours[jour].repas.map((r, j) => [j, r.facteurPortion]).filter(([j]) => j !== i));
  const { facteurs } = meilleuresPortions(recettes, semaine.jours[jour].cible, biblio, figes);
  const copie = structuredClone(semaine);
  copie.jours[jour].repas[i] = { creneau, recetteId: nouvelle.id, facteurPortion: facteurs[i] };
  return copie;
}

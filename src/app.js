import { chargerEtat, sauverEtat } from './storage.js';
import { validerProfil } from './besoins.js';
import { genererSemaine } from './planning.js';
import { lundiDe } from './ui/dom.js';
import { ecranAujourdhui } from './ui/aujourdhui.js';
import { ecranSemaine } from './ui/semaine.js';
import { ecranCourses } from './ui/courses.js';
import { ecranProfil } from './ui/profil.js';
import { afficherBandeau } from './ui/bandeau.js';

const ECRANS = { aujourdhui: ecranAujourdhui, semaine: ecranSemaine, courses: ecranCourses, profil: ecranProfil };
let etat = chargerEtat();

const graineDe = (lundi) => Number(lundi.replaceAll('-', ''));

// Nouvelle semaine : on régénère le plan et on remet la liste de courses à zéro.
function semaineAJour(e) {
  if (!e.profil || validerProfil(e.profil).length) return e;
  const lundi = lundiDe();
  if (e.semaine?.debut === lundi) return e;
  const semaine = { ...genererSemaine(e.profil, e.profil.joursDeSeance ?? [], graineDe(lundi)), debut: lundi };
  return { ...e, semaine, coches: {} };
}

export function majEtat(nouveau, { regenerer = false } = {}) {
  etat = regenerer ? { ...nouveau, semaine: null, coches: {} } : nouveau;
  etat = semaineAJour(etat);
  sauverEtat(etat);
  rendre();
}

export function aller(onglet) {
  if (location.hash === `#${onglet}`) rendre(); else location.hash = onglet;
}

function rendre() {
  const profilOk = etat.profil && !validerProfil(etat.profil).length;
  let onglet = location.hash.slice(1);
  if (!profilOk) onglet = 'profil';
  else if (!(onglet in ECRANS)) onglet = 'aujourdhui';
  document.querySelectorAll('[data-onglet]').forEach((a) => { if (a.dataset.onglet === onglet) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const main = document.getElementById('ecran');
  main.replaceChildren(ECRANS[onglet](etat, { majEtat, aller }));
  afficherBandeau(etat, { majEtat });
}

etat = semaineAJour(etat);
sauverEtat(etat);
addEventListener('hashchange', rendre);
rendre();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

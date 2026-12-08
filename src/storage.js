const CLE = 'appli-nutrition-etat';
const VERSION = 1;

export const ETAT_PAR_DEFAUT = Object.freeze({
  version: VERSION,
  profil: null,
  semaine: null,
  coches: Object.freeze({}),
  repasAilleurs: Object.freeze([]),
  dernierExport: null,
});

const copie = (x) => JSON.parse(JSON.stringify(x));

function valider(etat) {
  if (!etat || typeof etat !== 'object') throw new Error('Fichier invalide : ce n’est pas une sauvegarde de l’appli.');
  if (etat.version !== VERSION) throw new Error(`Fichier invalide : version ${etat.version} non prise en charge (attendue : ${VERSION}).`);
  return { ...copie(ETAT_PAR_DEFAUT), ...etat };
}

export function chargerEtat() {
  try {
    const brut = globalThis.localStorage.getItem(CLE);
    if (brut === null) return copie(ETAT_PAR_DEFAUT);
    return valider(JSON.parse(brut));
  } catch {
    return copie(ETAT_PAR_DEFAUT);
  }
}

export function sauverEtat(etat) {
  globalThis.localStorage.setItem(CLE, JSON.stringify(etat));
}

export function exporterEtat(etat) {
  return JSON.stringify(etat, null, 2);
}

export function importerEtat(json) {
  let brut;
  try { brut = JSON.parse(json); } catch { throw new Error('Fichier invalide : JSON illisible.'); }
  return valider(brut);
}

export const FACTEURS_ACTIVITE = { sedentaire: 1.2, leger: 1.375, modere: 1.55, eleve: 1.725 };
export const BONUS_SEANCE_KCAL = 150;

const estNombre = (x) => typeof x === 'number' && Number.isFinite(x);
const entre = (x, min, max) => estNombre(x) && x >= min && x <= max;

export function validerProfil(p) {
  if (!p || typeof p !== 'object') return ['Profil manquant.'];
  const erreurs = [];
  if (p.sexe !== 'homme' && p.sexe !== 'femme') erreurs.push('Indique ton sexe (utilisé par la formule de calcul).');
  if (!entre(p.age, 15, 100)) erreurs.push('L’âge doit être entre 15 et 100 ans.');
  if (!entre(p.tailleCm, 120, 230)) erreurs.push('La taille doit être entre 120 et 230 cm.');
  if (!entre(p.poidsKg, 35, 250)) erreurs.push('Le poids doit être entre 35 et 250 kg.');
  if (!(p.activite in FACTEURS_ACTIVITE)) erreurs.push('Choisis ton niveau d’activité.');
  if (!entre(p.deficitKcal, 0, 1000)) erreurs.push('Le déficit doit être entre 0 et 1000 kcal.');
  if (!entre(p.proteinesGParKg, 1.6, 2.2)) erreurs.push('Les protéines doivent être entre 1,6 et 2,2 g par kg.');
  return erreurs;
}

export function calculerBesoins(p, jourDeSeance) {
  const erreurs = validerProfil(p);
  if (erreurs.length) throw new Error(erreurs.join(' '));
  const base = 10 * p.poidsKg + 6.25 * p.tailleCm - 5 * p.age + (p.sexe === 'homme' ? 5 : -161);
  const depense = base * FACTEURS_ACTIVITE[p.activite];
  const kcal = Math.round(depense - p.deficitKcal + (jourDeSeance ? BONUS_SEANCE_KCAL : 0));
  const proteinesG = Math.round(p.poidsKg * p.proteinesGParKg);
  const methode =
    `Estimation. Dépense de base : équation de Mifflin-St Jeor (1990) = ${Math.round(base)} kcal, ` +
    `× ${FACTEURS_ACTIVITE[p.activite].toString().replace('.', ',')} (activité) = ${Math.round(depense)} kcal, ` +
    `− ${p.deficitKcal} kcal de déficit${jourDeSeance ? ` + ${BONUS_SEANCE_KCAL} kcal (jour de séance)` : ''}. ` +
    `Protéines : ${p.proteinesGParKg.toString().replace('.', ',')} g/kg, dans la fourchette 1,6 à 2,2 g/kg ` +
    `(Morton et al., British Journal of Sports Medicine, 2018).`;
  return { kcal, proteinesG, methode };
}

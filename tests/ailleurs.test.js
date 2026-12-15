import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimerRepasAilleurs, ajouterRepasAilleurs, bilanJour, PORTIONS } from '../src/ailleurs.js';
import { PLATS_AILLEURS } from '../src/data/plats-ailleurs.js';
import { ETAT_PAR_DEFAUT } from '../src/storage.js';
import { BIBLIO_TEST } from './fixtures.js';

const profil = { sexe: 'homme', age: 30, tailleCm: 180, poidsKg: 80, activite: 'modere', deficitKcal: 400, proteinesGParKg: 1.8 };
const semaine = {
  debut: '2026-12-07',
  jours: [{ cible: { kcal: 2400, proteinesG: 200 }, repas: [
    { creneau: 'petit-dej', recetteId: 'pd1', facteurPortion: 1 },
    { creneau: 'collation', recetteId: 'co3', facteurPortion: 1 },
    { creneau: 'dejeuner', recetteId: 'de1', facteurPortion: 1 },
    { creneau: 'diner', recetteId: 'di1', facteurPortion: 1 },
  ] }],
};
const etat = { ...structuredClone(ETAT_PAR_DEFAUT), profil, semaine };
const pizza = (portion = 'normale', creneau = 'diner', date = '2026-12-07') => ({ date, creneau, platId: 'pizza', portion });

test('portions de référence', () => {
  assert.deepEqual(PORTIONS, { petite: 250, normale: 350, grosse: 500 });
});

test('estimation = valeur pour 100 g × grammes de la portion', () => {
  assert.deepEqual(estimerRepasAilleurs('pizza', 'normale', BIBLIO_TEST), { kcal: 875, proteinesG: 35, estimation: true });
  assert.deepEqual(estimerRepasAilleurs('pizza', 'petite', BIBLIO_TEST), { kcal: 625, proteinesG: 25, estimation: true });
});

test('deux ajouts au même créneau : le second remplace le premier', () => {
  const e = ajouterRepasAilleurs(ajouterRepasAilleurs(etat, pizza('petite')), pizza('grosse'));
  assert.equal(e.repasAilleurs.length, 1);
  assert.equal(e.repasAilleurs[0].portion, 'grosse');
  assert.equal(etat.repasAilleurs.length, 0, 'l’état d’origine n’est pas modifié');
});

test('ajout hors de la semaine planifiée : accepté, aucun total négatif', () => {
  const e = ajouterRepasAilleurs(etat, pizza('normale', 'dejeuner', '2027-01-15'));
  const b = bilanJour(e, '2027-01-15', BIBLIO_TEST);
  assert.deepEqual(b.consomme, { kcal: 875, proteinesG: 35 });
  assert.equal(b.cible.kcal, 2359);
  assert.ok(b.consomme.kcal >= 0 && b.consomme.proteinesG >= 0);
});

test('conseil protéines si le total du jour passe sous 90 % de la cible', () => {
  // prévu : pd1 38 + co3 20 + de1 63 + di1 60 = 181 g ≥ 180 → pas de conseil
  assert.equal(bilanJour(etat, '2026-12-07', BIBLIO_TEST).conseil, null);
  // dîner remplacé par une pizza (35 g) : 156 g < 180 → conseil
  const b = bilanJour(ajouterRepasAilleurs(etat, pizza()), '2026-12-07', BIBLIO_TEST);
  assert.equal(b.consomme.proteinesG, 156);
  assert.match(b.conseil, /protéines/);
});

test('la liste des plats couvre les cas courants, avec valeurs Ciqual', () => {
  for (const p of PLATS_AILLEURS) assert.ok(p.ciqualCode && p.kcalPour100g > 0 && p.proteinesPour100g >= 0, p.id);
  const noms = PLATS_AILLEURS.map((p) => p.id);
  for (const id of ['pizza', 'quiche', 'lasagnes-legumes', 'gratin-dauphinois', 'couscous-legumes', 'salade-pates', 'taboule', 'wrap-vege', 'omelette', 'falafel']) assert.ok(noms.includes(id), id);
});

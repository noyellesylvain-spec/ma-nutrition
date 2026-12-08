import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS } from '../src/data/ingredients.js';
import { RECETTES } from '../src/data/recettes.js';
import { nutritionRecette } from '../src/nutrition.js';
import { BIBLIO_TEST } from './fixtures.js';

const VIANDES = ['poulet', 'bœuf', 'boeuf', 'porc', 'jambon', 'dinde', 'lardons', 'veau', 'agneau', 'canard'];

test('chaque recette n’utilise que des ingrédients connus', () => {
  for (const r of RECETTES) for (const i of r.ingredients) assert.ok(i.cle in INGREDIENTS, `${r.id} : ${i.cle} inconnu`);
});

test('aucune cuisson au four', () => {
  for (const r of RECETTES) assert.ok(['plaques', 'micro-ondes', 'aucune'].includes(r.cuisson), r.id);
});

test('aucune viande', () => {
  const textes = [...Object.values(INGREDIENTS).map((i) => i.nom), ...RECETTES.map((r) => r.nom)].join(' ').toLowerCase();
  for (const v of VIANDES) assert.ok(!textes.includes(v), v);
});

test('au moins 20 recettes, au moins 3 par créneau', () => {
  assert.ok(RECETTES.length >= 20);
  for (const c of ['petit-dej', 'dejeuner', 'diner', 'collation']) assert.ok(RECETTES.filter((r) => r.creneau === c).length >= 3, c);
});

test('PST dans au moins un tiers des déjeuners et dîners', () => {
  const plats = RECETTES.filter((r) => r.creneau === 'dejeuner' || r.creneau === 'diner');
  const avecPst = plats.filter((r) => r.ingredients.some((i) => i.cle === 'pst'));
  assert.ok(avecPst.length * 3 >= plats.length);
});

test('ids uniques, 30 min max, étapes présentes', () => {
  assert.equal(new Set(RECETTES.map((r) => r.id)).size, RECETTES.length);
  for (const r of RECETTES) { assert.ok(r.minutes <= 30, r.id); assert.ok(r.etapes.length > 0, r.id); }
});

test('nutritionRecette : 100 g d’un ingrédient à 300 kcal / 50 g', () => {
  const rec = { ingredients: [{ cle: 'a', quantite: 100 }] };
  assert.deepEqual(nutritionRecette(rec, 1, BIBLIO_TEST), { kcal: 300, proteinesG: 50 });
  assert.deepEqual(nutritionRecette(rec, 1.5, BIBLIO_TEST), { kcal: 450, proteinesG: 75 });
});

test('nutritionRecette convertit les pièces en grammes', () => {
  const rec = { ingredients: [{ cle: 'o', quantite: 2 }] };
  assert.deepEqual(nutritionRecette(rec, 1, BIBLIO_TEST), { kcal: 140, proteinesG: 12 });
});

test('nutritionRecette lève si une valeur nutritionnelle manque', () => {
  const biblio = { ingredients: { x: { nom: 'X', unite: 'g', kcalPour100g: null, proteinesPour100g: null } } };
  assert.throws(() => nutritionRecette({ ingredients: [{ cle: 'x', quantite: 10 }] }, 1, biblio), /Ciqual/);
});

// Tâche 3b : activés quand les valeurs Ciqual seront importées.
test('chaque ingrédient a un code Ciqual et des valeurs ≥ 0', { skip: !Object.values(INGREDIENTS).every((i) => i.ciqualCode) && 'valeurs Ciqual pas encore importées (site en maintenance)' }, () => {
  for (const [cle, i] of Object.entries(INGREDIENTS)) {
    assert.ok(i.ciqualCode, cle);
    assert.ok(i.kcalPour100g >= 0 && i.proteinesPour100g >= 0, cle);
    if (i.unite === 'piece') assert.ok(i.grammesParPiece > 0, cle);
  }
});

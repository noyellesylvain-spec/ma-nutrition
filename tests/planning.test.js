import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genererSemaine, echangerRepas, CRENEAUX } from '../src/planning.js';
import { nutritionRecette } from '../src/nutrition.js';
import { BIBLIO_TEST } from './fixtures.js';

const profil = { sexe: 'homme', age: 30, tailleCm: 180, poidsKg: 80, activite: 'modere', deficitKcal: 400, proteinesGParKg: 1.8 };
const seances = [1, 4];
const parId = Object.fromEntries(BIBLIO_TEST.recettes.map((r) => [r.id, r]));

test('7 jours × 4 créneaux, chaque recette du bon créneau', () => {
  const s = genererSemaine(profil, seances, 42, BIBLIO_TEST);
  assert.equal(s.jours.length, 7);
  for (const j of s.jours) {
    assert.deepEqual(j.repas.map((r) => r.creneau), CRENEAUX);
    for (const r of j.repas) assert.equal(parId[r.recetteId].creneau, r.creneau);
  }
});

test('chaque jour : kcal à ±10 % de la cible, protéines ≥ 90 %', () => {
  const s = genererSemaine(profil, seances, 42, BIBLIO_TEST);
  assert.equal(s.jours[1].cible.kcal, 2509);
  assert.equal(s.jours[0].cible.kcal, 2359);
  for (const j of s.jours) {
    let k = 0, p = 0;
    for (const r of j.repas) { const n = nutritionRecette(parId[r.recetteId], r.facteurPortion, BIBLIO_TEST); k += n.kcal; p += n.proteinesG; }
    assert.ok(Math.abs(k - j.cible.kcal) <= j.cible.kcal * 0.1, `kcal ${k} vs ${j.cible.kcal}`);
    assert.ok(p >= j.cible.proteinesG * 0.9, `protéines ${p} vs ${j.cible.proteinesG}`);
  }
});

test('au plus 3 repas avec poisson dans la semaine', () => {
  for (const graine of [1, 2, 3, 42, 99]) {
    const s = genererSemaine(profil, seances, graine, BIBLIO_TEST);
    const poisson = s.jours.flatMap((j) => j.repas).filter((r) => parId[r.recetteId].contientPoisson).length;
    assert.ok(poisson <= 3, `graine ${graine} : ${poisson}`);
  }
});

test('même graine → même semaine', () => {
  assert.deepEqual(genererSemaine(profil, seances, 7, BIBLIO_TEST), genererSemaine(profil, seances, 7, BIBLIO_TEST));
});

test('echangerRepas ne change que le créneau demandé', () => {
  const s = genererSemaine(profil, seances, 42, BIBLIO_TEST);
  const t = echangerRepas(s, 2, 'dejeuner', 5, BIBLIO_TEST);
  assert.notEqual(t.jours[2].repas[2].recetteId, s.jours[2].repas[2].recetteId);
  assert.equal(t.jours[2].repas[2].creneau, 'dejeuner');
  for (let d = 0; d < 7; d++) for (let c = 0; c < 4; c++) {
    if (d === 2 && c === 2) continue;
    assert.deepEqual(t.jours[d].repas[c], s.jours[d].repas[c]);
  }
  assert.notEqual(t, s, 'la semaine d’origine n’est pas modifiée');
});

test('vraies recettes Ciqual : cibles tenues pour des profils variés', async () => {
  const { BIBLIO } = await import('../src/nutrition.js');
  const parIdReel = Object.fromEntries(BIBLIO.recettes.map((r) => [r.id, r]));
  const profils = [
    profil,
    { ...profil, age: 40, tailleCm: 170, poidsKg: 95, activite: 'leger', proteinesGParKg: 1.6 },
    { sexe: 'femme', age: 28, tailleCm: 165, poidsKg: 62, activite: 'leger', deficitKcal: 300, proteinesGParKg: 1.8 },
    { ...profil, age: 25, tailleCm: 185, poidsKg: 70, activite: 'eleve', deficitKcal: 300, proteinesGParKg: 2 },
  ];
  for (const p of profils) {
    const s = genererSemaine(p, seances, 42);
    for (const j of s.jours) {
      let k = 0, q = 0;
      for (const r of j.repas) { const n = nutritionRecette(parIdReel[r.recetteId], r.facteurPortion); k += n.kcal; q += n.proteinesG; }
      assert.ok(Math.abs(k - j.cible.kcal) <= j.cible.kcal * 0.1, `${p.poidsKg} kg : kcal ${k} vs ${j.cible.kcal}`);
      assert.ok(q >= j.cible.proteinesG * 0.9, `${p.poidsKg} kg : protéines ${q} vs ${j.cible.proteinesG}`);
    }
  }
});

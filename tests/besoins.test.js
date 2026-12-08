import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validerProfil, calculerBesoins } from '../src/besoins.js';

const homme = { sexe: 'homme', age: 30, tailleCm: 180, poidsKg: 80, activite: 'modere', deficitKcal: 400, proteinesGParKg: 1.8 };

test('homme hors séance : 2359 kcal, 144 g de protéines', () => {
  const b = calculerBesoins(homme, false);
  assert.equal(b.kcal, 2359);
  assert.equal(b.proteinesG, 144);
  assert.match(b.methode, /Mifflin-St Jeor/);
  assert.match(b.methode, /Morton/);
});

test('homme jour de séance : 2509 kcal, protéines inchangées', () => {
  const b = calculerBesoins(homme, true);
  assert.equal(b.kcal, 2509);
  assert.equal(b.proteinesG, 144);
});

test('femme mêmes mesures : 2102 kcal', () => {
  assert.equal(calculerBesoins({ ...homme, sexe: 'femme' }, false).kcal, 2102);
});

test('validerProfil signale les valeurs absurdes', () => {
  assert.deepEqual(validerProfil(homme), []);
  assert.ok(validerProfil({ ...homme, poidsKg: 0 }).some((e) => e.includes('poids')));
  assert.ok(validerProfil({ ...homme, age: 150 }).some((e) => e.includes('âge')));
  assert.ok(validerProfil({ ...homme, tailleCm: undefined }).some((e) => e.includes('taille')));
  assert.ok(validerProfil({ ...homme, proteinesGParKg: 3 }).some((e) => e.includes('protéines')));
});

test('calculerBesoins lève sur un profil invalide (jamais de NaN)', () => {
  assert.throws(() => calculerBesoins({ ...homme, poidsKg: 0 }, false));
  assert.throws(() => calculerBesoins(null, false));
});

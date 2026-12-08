import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const memoire = new Map();
globalThis.localStorage = {
  getItem: (k) => (memoire.has(k) ? memoire.get(k) : null),
  setItem: (k, v) => memoire.set(k, String(v)),
  removeItem: (k) => memoire.delete(k),
};

const { chargerEtat, sauverEtat, exporterEtat, importerEtat, ETAT_PAR_DEFAUT } = await import('../src/storage.js');

beforeEach(() => memoire.clear());

test('sans rien stocké, retourne l’état par défaut', () => {
  assert.deepEqual(chargerEtat(), ETAT_PAR_DEFAUT);
});

test('JSON corrompu : retourne l’état par défaut sans planter', () => {
  memoire.set('appli-nutrition-etat', '{pas du json');
  assert.deepEqual(chargerEtat(), ETAT_PAR_DEFAUT);
});

test('sauver puis charger redonne le même état', () => {
  const x = { ...ETAT_PAR_DEFAUT, coches: { pst: true } };
  sauverEtat(x);
  assert.deepEqual(chargerEtat(), x);
});

test('export puis import redonne le même état', () => {
  const x = { ...ETAT_PAR_DEFAUT, dernierExport: '2026-12-01' };
  assert.deepEqual(importerEtat(exporterEtat(x)), x);
});

test('import d’une version inconnue lève une erreur parlant de version', () => {
  assert.throws(() => importerEtat('{"version":99}'), /version/);
});

test('l’état par défaut ne peut pas être modifié par accident', () => {
  const e = chargerEtat();
  e.coches.x = true;
  assert.deepEqual(chargerEtat().coches, {});
});

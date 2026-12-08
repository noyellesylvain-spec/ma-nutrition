import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genererListe, ORDRE_RAYONS } from '../src/courses.js';
import { BIBLIO_TEST } from './fixtures.js';

const repas = (recetteId, facteurPortion = 1, creneau = 'dejeuner') => ({ creneau, recetteId, facteurPortion });
const semaine = (jours) => ({ debut: '2026-12-07', jours: jours.map((r) => ({ cible: { kcal: 2000, proteinesG: 140 }, repas: r })) });
const article = (liste, cle) => liste.flatMap((r) => r.articles).find((a) => a.cle === cle);

test('les quantités d’un même ingrédient s’additionnent, multipliées par la portion', () => {
  // de1 : a 100 g, b 250 g ; di1 : a 100 g, b 200 g
  const l = genererListe(semaine([[repas('de1', 1), repas('di1', 1.5, 'diner')]]), [], BIBLIO_TEST);
  assert.equal(article(l, 'a').quantite, 250);
  assert.equal(article(l, 'a').unite, 'g');
});

test('pièces arrondies au supérieur, jamais mélangées aux grammes', () => {
  // pd2 : 3 œufs × 1,25 = 3,75 → 4
  const l = genererListe(semaine([[repas('pd2', 1.25, 'petit-dej')]]), [], BIBLIO_TEST);
  assert.deepEqual([article(l, 'o').quantite, article(l, 'o').unite, article(l, 'o').affichage], [4, 'piece', '4']);
});

test('un repas remplacé par un repas ailleurs n’apporte plus ses ingrédients', () => {
  const s = semaine([[repas('de1'), repas('di1', 1, 'diner')]]);
  const l = genererListe(s, [{ date: '2026-12-07', creneau: 'diner', platId: 'pizza', portion: 'normale' }], BIBLIO_TEST);
  assert.equal(article(l, 'a').quantite, 100);
});

test('rayons dans l’ordre du magasin', () => {
  const l = genererListe(semaine([[repas('de2'), repas('pd2', 1, 'petit-dej'), repas('de1')]]), [], BIBLIO_TEST);
  const rayons = l.map((r) => r.rayon);
  assert.deepEqual(rayons, ORDRE_RAYONS.filter((r) => rayons.includes(r)));
  assert.deepEqual(ORDRE_RAYONS, ['fruits-legumes', 'frais', 'poissonnerie', 'epicerie', 'surgeles']);
});

test('au-delà de 1000 g, affichage en kg avec virgule', () => {
  const jours = Array.from({ length: 5 }, () => [repas('de1')]); // b : 5 × 250 = 1250 g
  assert.equal(article(genererListe(semaine(jours), [], BIBLIO_TEST), 'b').affichage, '1,25 kg');
  assert.equal(article(genererListe(semaine([[repas('de1')]]), [], BIBLIO_TEST), 'b').affichage, '250 g');
});

test('semaine absente : liste vide', () => {
  assert.deepEqual(genererListe(null, [], BIBLIO_TEST), []);
});

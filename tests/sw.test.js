import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';

const lister = (dossier) => readdirSync(dossier).flatMap((f) => {
  const p = `${dossier}/${f}`;
  return statSync(p).isDirectory() ? lister(p) : [p];
});

test('le service worker met en cache tous les fichiers de l’appli', () => {
  const sw = readFileSync('sw.js', 'utf8');
  for (const f of [...lister('src').filter((f) => f.endsWith('.js')), 'index.html', 'styles.css', 'manifest.webmanifest']) {
    assert.ok(sw.includes(`'${f}'`), `${f} absent du cache hors ligne`);
  }
});

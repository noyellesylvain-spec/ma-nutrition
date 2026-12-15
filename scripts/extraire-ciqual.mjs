// Récupère kcal et protéines pour 100 g depuis la base publique de ciqual.anses.fr
// (celle qu'interroge le site officiel) et écrit src/data/ciqual.js.
// Usage : node scripts/extraire-ciqual.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { CODES_CIQUAL } from '../src/data/ciqual-codes.js';

const KCAL = 'Energie, Règlement UE N° 1169/2011 (kcal/100 g)';
const PROT = 'Protéines, N x facteur de Jones (g/100 g)';

function nombre(teneur) {
  if (teneur == null || teneur === '' || teneur === '-') return null;
  const t = String(teneur).trim().toLowerCase();
  if (t === 'traces' || t.startsWith('<')) return 0;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

const resultat = {};
for (const code of [...new Set(CODES_CIQUAL)]) {
  const corps = JSON.stringify({ size: 1, query: { match_phrase: { code } } });
  const brut = execFileSync('curl', ['-sS', '-X', 'POST', '-H', 'Content-Type: application/json',
    'https://ciqual.anses.fr/esearch/aliments/_search', '-d', corps], { encoding: 'utf8' });
  const src = JSON.parse(brut).hits.hits[0]?._source;
  if (!src) throw new Error(`Code Ciqual introuvable : ${code}`);
  const val = (nom) => nombre(src.compos.find((c) => c.constNomFr === nom)?.compoTeneur);
  const kcal = val(KCAL), proteines = val(PROT);
  if (kcal == null || proteines == null) throw new Error(`Valeur manquante pour ${code} ${src.nomFr}`);
  resultat[code] = { nomCiqual: src.nomFr, kcalPour100g: kcal, proteinesPour100g: proteines };
}
const entete = `// Généré par scripts/extraire-ciqual.mjs le ${new Date().toISOString().slice(0, 10)}.\n// Source : table Ciqual, ANSES (https://ciqual.anses.fr). Ne pas modifier à la main.\n`;
writeFileSync(new URL('../src/data/ciqual.js', import.meta.url), `${entete}export const CIQUAL = ${JSON.stringify(resultat, null, 2)};\n`);
console.log(`${Object.keys(resultat).length} aliments écrits.`);

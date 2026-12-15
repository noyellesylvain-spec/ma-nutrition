// Test de fumée sur un iPhone simulé. Usage : node tests/e2e/fumee.mjs
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // Playwright préinstallé, hors package.json
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('../..', import.meta.url));
const PORT = 8765;
const URL_APP = `http://localhost:${PORT}/`;
const serveur = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: racine, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));

const navigateur = await chromium.launch();
const contexte = await navigateur.newContext({ ...devices['iPhone 13'] });
const page = await contexte.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const etape = (nom) => console.log(`• ${nom}`);

try {
  etape('premier lancement → écran Profil');
  await page.goto(URL_APP);
  await page.getByRole('heading', { name: 'Ton profil' }).waitFor();

  etape('profil invalide → message clair, jamais de NaN');
  await page.selectOption('#sexe', 'homme');
  await page.fill('#age', '30'); await page.fill('#taille', '180'); await page.fill('#poids', '0');
  await page.selectOption('#activite', 'modere');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText('Le poids doit être entre 35 et 250 kg.').waitFor();
  assert.ok(!(await page.innerText('body')).includes('NaN'));

  etape('profil valide → Aujourd’hui affiche 2359 kcal et 144 g');
  await page.fill('#poids', '80');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('heading', { name: 'Aujourd’hui' }).waitFor();
  const texte = await page.innerText('main');
  assert.match(texte, /2 359/, 'cible kcal (format français)');
  assert.ok(texte.includes('144 g'), 'cible protéines');
  assert.ok(!texte.includes('NaN'));

  etape('repas pris ailleurs en 3 appuis');
  await page.getByRole('button', { name: 'J’ai mangé ailleurs' }).click();
  await page.getByRole('button', { name: 'Dîner' }).click();
  await page.getByRole('button', { name: 'Pizza (type margherita)' }).click();
  await page.getByRole('button', { name: 'Normale' }).click();
  await page.locator('main').getByText('Pizza (type margherita)').first().waitFor();

  etape('changer un repas dans la semaine');
  await page.getByRole('link', { name: 'Semaine' }).click();
  await page.getByRole('heading', { name: 'Ta semaine' }).waitFor();
  const avant = await page.locator('[data-repas="0-dejeuner"] .nom').innerText();
  await page.locator('[data-repas="0-dejeuner"]').getByRole('button', { name: 'Changer' }).click();
  assert.notEqual(await page.locator('[data-repas="0-dejeuner"] .nom').innerText(), avant);

  etape('courses : une case cochée le reste après rechargement');
  await page.getByRole('link', { name: 'Courses' }).click();
  const premiere = page.locator('input[type=checkbox]').first();
  await premiere.check();
  await page.reload();
  await page.locator('input[type=checkbox]').first().waitFor();
  assert.ok(await page.locator('input[type=checkbox]').first().isChecked());

  etape('rappel de sauvegarde après 15 jours sans export');
  await page.evaluate(() => {
    const e = JSON.parse(localStorage.getItem('appli-nutrition-etat'));
    e.dernierExport = new Date(Date.now() - 15 * 864e5).toISOString();
    localStorage.setItem('appli-nutrition-etat', JSON.stringify(e));
  });
  await page.reload();
  await page.getByText('Pense à sauvegarder tes données').waitFor();

  etape('hors ligne : l’appli se recharge');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.getByRole('link', { name: 'Aujourd’hui' }).click();
  await page.reload();
  await contexte.setOffline(true);
  await page.reload();
  await page.getByRole('heading', { name: 'Aujourd’hui' }).waitFor();
  await contexte.setOffline(false);

  assert.deepEqual(erreurs, [], 'aucune erreur JavaScript');
  console.log('OK : test de fumée réussi');
} catch (e) {
  console.error('ÉCHEC :', e.message, erreurs);
  process.exitCode = 1;
} finally {
  await navigateur.close();
  serveur.kill();
}

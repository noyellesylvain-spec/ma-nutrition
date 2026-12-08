# Plan 1 : Nutrition, repas et courses

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Une appli web installable sur iPhone qui calcule les besoins du jour, propose un plan de repas végé + poisson sans four, génère la liste de courses et permet d'ajouter un repas pris chez des amis.

**Architecture:** HTML + JavaScript en modules ES natifs, sans étape de build. La logique (calculs, planning, courses) vit dans des modules purs testés avec `node --test` ; l'interface est une fine couche par-dessus. Données dans `localStorage`, export/import en fichier JSON. Service worker pour le hors ligne.

**Tech Stack:** HTML, CSS, JavaScript (ES2022, modules natifs), `node:test` (aucune dépendance npm), Playwright préinstallé pour le test de fumée, GitHub Pages.

**Spec:** `docs/2026-12-08-appli-nutrition-sport-design.md`

## Global Constraints

- Langue de l'interface : français. Unités : g, kg, ml, cl, L, kcal. Jamais d'unités impériales.
- Recettes : aucune viande ; poisson autorisé mais au plus 3 repas sur 28 par semaine ; aucune recette au four (plaques ou micro-ondes seulement).
- PST (protéines de soja texturées) présentes dans au moins un tiers des recettes de déjeuner et de dîner.
- Valeurs nutritionnelles : uniquement issues de la table Ciqual de l'ANSES (https://ciqual.anses.fr). Chaque ingrédient porte son code Ciqual. Ne jamais inventer une valeur : si une valeur est introuvable, s'arrêter et le signaler.
- Protéines cibles : 1,6 à 2,2 g/kg/jour (Morton et al., BJSM 2018). Valeur par défaut : 1,8 g/kg.
- Tous les chiffres calculés sont affichés comme « estimation », avec la méthode accessible en un appui.
- Saisie quotidienne < 2 min ; ajout d'un repas pris ailleurs < 30 s (3 appuis max après le bouton).
- Fonctionne hors ligne une fois installé. Aucun serveur, aucun compte.
- Aucune dépendance npm. Pas de framework.

## Décisions du concepteur (valeurs par défaut, modifiables dans le profil)

- Dépense : Mifflin-St Jeor. Homme `10×poids + 6,25×taille − 5×âge + 5`, femme `… − 161`.
- Facteurs d'activité : sédentaire 1,2 ; léger 1,375 ; modéré 1,55 ; élevé 1,725.
- Déficit par défaut : 400 kcal. Jour de séance : +150 kcal (en glucides), protéines inchangées.
- Portions « repas ailleurs » : petite 250 g, normale 350 g, grosse 500 g, multipliées par la valeur Ciqual pour 100 g du plat composé correspondant.

## Review Focus

1. Profil vide ou absurde (poids 0, taille vide, âge 150) : aucun `NaN` à l'écran, message clair, calculs bloqués. Test dans Task 2.
2. `localStorage` vide ou corrompu (JSON invalide) : l'appli démarre avec l'état par défaut sans planter. Test dans Task 1.
3. Repas ailleurs ajouté deux fois au même créneau, ou un jour sans plan : le second remplace le premier, jamais de total négatif. Test dans Task 6.
4. Liste de courses : un même ingrédient dans des unités différentes (g et pièce) n'est jamais additionné à tort. Test dans Task 5.
5. Perte des données sur iPhone : bouton d'export visible, et rappel d'export si le dernier export date de plus de 14 jours. Test dans Task 7.

---

### Task 1 : Socle du projet et stockage

**Files:**
- Create: `package.json`, `.gitignore`, `src/storage.js`
- Test: `tests/storage.test.js`

**Interfaces:**
- Produces: `chargerEtat(): Etat`, `sauverEtat(etat: Etat): void`, `exporterEtat(etat): string` (JSON), `importerEtat(json: string): Etat` (lève une `Error` en français si invalide), `ETAT_PAR_DEFAUT`.
- `Etat = { version: 1, profil: Profil|null, semaine: Semaine|null, coches: {[cleIngredient]: boolean}, repasAilleurs: RepasAilleurs[], dernierExport: string|null }`

- [ ] **Step 1:** `git init` à la racine `/home/user/appli-nutrition`, `package.json` avec `"type": "module"` et `"scripts": {"test": "node --test tests/"}`.
- [ ] **Step 2: Écrire les tests** `tests/storage.test.js` avec un faux `localStorage` (objet en mémoire injecté via `globalThis.localStorage`) :
  - `chargerEtat()` sans rien stocké → `deepEqual(ETAT_PAR_DEFAUT)`.
  - stockage contenant `"{pas du json"` → retourne `ETAT_PAR_DEFAUT` sans lever.
  - `sauverEtat(x)` puis `chargerEtat()` → `deepEqual(x)`.
  - `importerEtat(exporterEtat(x))` → `deepEqual(x)` ; `importerEtat('{"version":99}')` lève avec un message contenant « version ».
- [ ] **Step 3:** `npm test` → FAIL (module absent).
- [ ] **Step 4:** Implémenter `src/storage.js` (clé `localStorage` : `"appli-nutrition-etat"`).
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** Commit `feat: socle du projet et stockage local`.

### Task 2 : Calcul des besoins

**Files:**
- Create: `src/besoins.js`
- Test: `tests/besoins.test.js`

**Interfaces:**
- Consumes: rien.
- Produces: `validerProfil(p: Profil): string[]` (liste d'erreurs en français, vide si ok) ; `calculerBesoins(p: Profil, jourDeSeance: boolean): { kcal: number, proteinesG: number, methode: string }`.
- `Profil = { sexe: "homme"|"femme", age: number, tailleCm: number, poidsKg: number, activite: "sedentaire"|"leger"|"modere"|"eleve", deficitKcal: number, proteinesGParKg: number }`

- [ ] **Step 1: Écrire les tests :**
  - homme 30 ans, 180 cm, 80 kg, modéré, déficit 400, 1,8 g/kg, hors séance : base `10×80 + 6,25×180 − 5×30 + 5 = 1780` ; `×1,55 = 2759` ; `−400` → `kcal === 2359` ; `proteinesG === 144`.
  - même profil, jour de séance → `kcal === 2509`, `proteinesG === 144`.
  - femme même mesures → base 1614, `kcal === Math.round(1614×1,55 − 400) === 2102`.
  - `validerProfil` : poids 0 → erreur contenant « poids » ; âge 150 → erreur contenant « âge » ; taille absente → erreur contenant « taille » ; `proteinesGParKg` 3 → erreur (hors 1,6 à 2,2).
  - `calculerBesoins` sur profil invalide lève (jamais de `NaN` renvoyé).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter. Bornes de validation : âge 15 à 100, taille 120 à 230 cm, poids 35 à 250 kg. `kcal` arrondi à l'unité, `proteinesG` arrondi à l'unité. `methode` : phrase citant Mifflin-St Jeor et Morton et al. 2018.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: calcul des besoins caloriques et protéiques`.

### Task 3 : Ingrédients Ciqual et recettes

**Files:**
- Create: `src/data/ingredients.js`, `src/data/recettes.js`, `src/nutrition.js`, `scripts/extraire-ciqual.mjs`
- Test: `tests/recettes.test.js`

**Interfaces:**
- Produces:
  - `INGREDIENTS: {[cle]: { nom, ciqualCode: string, kcalPour100g, proteinesPour100g, rayon: "frais"|"epicerie"|"fruits-legumes"|"surgeles"|"poissonnerie", unite: "g"|"piece", grammesParPiece?: number }}`
  - `RECETTES: { id, nom, creneau: "petit-dej"|"dejeuner"|"diner"|"collation", cuisson: "plaques"|"micro-ondes"|"aucune", contientPoisson: boolean, minutes: number, ingredients: {cle, quantite}[], etapes: string[] }[]`
  - `nutritionRecette(recette, facteurPortion = 1): { kcal, proteinesG }`

- [ ] **Step 1:** Télécharger la table Ciqual (fichier officiel sur ciqual.anses.fr) dans un dossier dédié hors du projet, puis écrire `scripts/extraire-ciqual.mjs` qui, à partir d'une liste de codes Ciqual, génère `src/data/ingredients.js`. Si le téléchargement est bloqué, s'arrêter et le signaler : ne pas saisir de valeurs de mémoire.
- [ ] **Step 2: Écrire les tests :**
  - chaque ingrédient a un `ciqualCode` non vide et des valeurs numériques ≥ 0.
  - chaque recette n'utilise que des clés présentes dans `INGREDIENTS`.
  - aucune recette n'a `cuisson` hors de `plaques|micro-ondes|aucune`.
  - aucun ingrédient de catégorie viande (liste de mots interdits : poulet, bœuf, porc, jambon, dinde, lardons, veau, agneau, canard) dans les noms.
  - au moins 20 recettes, au moins 3 par créneau ; au moins un tiers des déjeuners + dîners contient une clé d'ingrédient PST.
  - `nutritionRecette` : recette factice 100 g d'un ingrédient à 300 kcal / 50 g → `{kcal: 300, proteinesG: 50}` ; facteur 1,5 → `{450, 75}`.
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Rédiger les recettes (simples, 30 min max, budget raisonnable) et implémenter `nutritionRecette`.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** Commit `feat: ingrédients Ciqual et recettes végé sans four`.

### Task 4 : Plan de la semaine

**Files:**
- Create: `src/planning.js`
- Test: `tests/planning.test.js`

**Interfaces:**
- Consumes: `calculerBesoins`, `RECETTES`, `nutritionRecette`.
- Produces: `genererSemaine(profil, joursDeSeance: number[] /* 0=lundi */, graine: number): Semaine` ; `echangerRepas(semaine, jour, creneau, graine): Semaine`.
- `Semaine = { jours: { repas: {creneau, recetteId, facteurPortion}[], cible: {kcal, proteinesG} }[] }` (7 jours, 4 créneaux).

- [ ] **Step 1: Écrire les tests** (profil homme de Task 2) :
  - 7 jours × 4 créneaux, chaque recette du bon créneau.
  - pour chaque jour, total kcal à ±10 % de la cible et protéines ≥ 90 % de la cible.
  - au plus 3 repas avec poisson dans la semaine.
  - même graine → même semaine (déterministe).
  - `echangerRepas` change la recette de ce créneau uniquement, les 27 autres repas restent identiques.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter. Algorithme : pour chaque jour, choisir une recette par créneau avec un générateur pseudo-aléatoire initialisé par la graine (éviter de répéter la même recette deux jours de suite), puis ajuster les `facteurPortion` (valeurs 0,75 / 1 / 1,25 / 1,5) en priorisant d'abord les protéines puis les kcal ; essayer jusqu'à 50 tirages et garder le meilleur.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: génération du plan de repas de la semaine`.

### Task 5 : Liste de courses

**Files:**
- Create: `src/courses.js`
- Test: `tests/courses.test.js`

**Interfaces:**
- Consumes: `Semaine`, `RECETTES`, `INGREDIENTS`.
- Produces: `genererListe(semaine, repasAilleurs: RepasAilleurs[]): { rayon, articles: { cle, nom, quantite, unite }[] }[]`

- [ ] **Step 1: Écrire les tests :**
  - deux repas utilisant 100 g puis 150 g du même ingrédient → une ligne 250 g.
  - quantités multipliées par `facteurPortion`.
  - ingrédient en `piece` (œufs) : arrondi à l'entier supérieur, jamais additionné avec des grammes.
  - un repas remplacé par un repas ailleurs n'apporte plus ses ingrédients.
  - rayons triés dans l'ordre : fruits-legumes, frais, poissonnerie, epicerie, surgeles.
  - grammes ≥ 1000 affichés en kg (format `1,2 kg`).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: liste de courses par rayon`.

### Task 6 : Repas pris ailleurs

**Files:**
- Create: `src/data/plats-ailleurs.js`, `src/ailleurs.js`
- Test: `tests/ailleurs.test.js`

**Interfaces:**
- Consumes: `Semaine`, `calculerBesoins`, `nutritionRecette`.
- Produces:
  - `PLATS_AILLEURS: { id, nom, ciqualCode, kcalPour100g, proteinesPour100g }[]` (au moins : pâtes en sauce, pizza, plat en sauce avec riz, salade composée, quiche, burger végé, couscous de légumes, raclette). Valeurs extraites par le script de Task 3.
  - `PORTIONS = { petite: 250, normale: 350, grosse: 500 }` (grammes).
  - `estimerRepasAilleurs(platId, portion): { kcal, proteinesG, estimation: true }`
  - `ajouterRepasAilleurs(etat, { date, creneau, platId, portion }): Etat`
  - `bilanJour(etat, date): { consomme: {kcal, proteinesG}, cible, conseil: string|null }`

- [ ] **Step 1: Écrire les tests :**
  - `estimerRepasAilleurs` = valeur pour 100 g × grammes / 100, arrondie.
  - ajouter deux fois au même `date + creneau` → un seul repas ailleurs (le second remplace le premier).
  - ajout sur une date hors de la semaine planifiée → accepté, bilan calculé sans plan, aucune valeur négative.
  - si (protéines déjà consommées + protéines des repas planifiés restants du jour) < 90 % de la cible, `conseil` est non nul et contient « protéines » ; sinon `conseil === null`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: ajout rapide d'un repas pris ailleurs`.

### Task 7 : Interface, hors ligne et test de fumée iPhone

**Files:**
- Create: `index.html`, `styles.css`, `src/app.js`, `src/ui/aujourdhui.js`, `src/ui/semaine.js`, `src/ui/courses.js`, `src/ui/profil.js`, `manifest.webmanifest`, `sw.js`, `icons/icone-192.png`, `icons/icone-512.png`, `icons/apple-touch-icon.png`
- Test: `tests/e2e/fumee.mjs`

**Interfaces:**
- Consumes: tout ce qui précède.
- Produces: écrans « Aujourd'hui » (cible, repas du jour, bouton « J'ai mangé ailleurs »), « Semaine » (échanger un repas), « Courses » (cases à cocher persistées), « Profil » (saisie, export, import, mention des sources).

- [ ] **Step 1: Écrire `tests/e2e/fumee.mjs`** (Playwright, appareil `iPhone 13`, serveur `python3 -m http.server`) :
  - premier lancement → écran Profil ; saisir le profil de Task 2 → l'écran Aujourd'hui affiche « 2359 » ou « 2509 » selon le jour et « 144 g ».
  - bouton « J'ai mangé ailleurs » → choix « Pizza » → « Normale » → le repas apparaît en 3 appuis max.
  - Courses : cocher un article, recharger la page → toujours coché.
  - profil avec poids 0 → message d'erreur, aucun « NaN » dans `document.body.innerText`.
  - `dernierExport` vieux de 15 jours → bandeau de rappel d'export visible.
  - après chargement, passer hors ligne (`context.setOffline(true)`) et recharger → l'appli s'affiche.
- [ ] **Step 2:** `node tests/e2e/fumee.mjs` → FAIL.
- [ ] **Step 3:** Implémenter l'interface (navigation par onglets en bas, cibles tactiles ≥ 44 px), le manifest (`display: standalone`, nom « Ma Nutrition », langue `fr`), le service worker (cache de tous les fichiers, nom de cache versionné), et les balises iOS (`apple-touch-icon`, `apple-mobile-web-app-capable`).
- [ ] **Step 4:** `npm test && node tests/e2e/fumee.mjs` → PASS.
- [ ] **Step 5:** Commit `feat: interface mobile et mode hors ligne`.

### Task 8 : Mise en ligne sur GitHub Pages

**Files:**
- Create: `README.md` (comment installer sur iPhone : Safari → Partager → « Sur l'écran d'accueil »)

- [ ] **Step 1:** Quand l'utilisateur a fourni le dépôt, l'ajouter à la session, pousser la branche, activer GitHub Pages sur la branche principale.
- [ ] **Step 2:** Vérifier que l'URL publique répond en HTTPS et que le test de fumée passe contre cette URL.
- [ ] **Step 3:** Commit `docs: guide d'installation sur iPhone`.

## Plans suivants (hors de ce plan)

- Plan 2 : sport (inventaire de la salle, mode « salle bondée », séances maison poids du corps + élastique, suivi des charges, suivi poids et tour de taille).
- Plan 3 : prix (saisie en magasin, Open Prices en complément).

# Ma Nutrition

Appli perso nutrition + courses, installable sur iPhone, qui marche hors ligne.

## Installer sur iPhone
1. Ouvre l'adresse de l'appli dans **Safari** (pas Chrome).
2. Appuie sur le bouton **Partager** (le carré avec une flèche vers le haut).
3. Choisis **« Sur l'écran d'accueil »**, puis **Ajouter**.

Tes données (profil, repas, courses) restent uniquement sur ton téléphone. Pense à les sauvegarder depuis l'onglet Profil.

## Sources
- Valeurs nutritionnelles : table Ciqual, ANSES (https://ciqual.anses.fr), importées avec `node scripts/extraire-ciqual.mjs`.
- Dépense énergétique : équation de Mifflin-St Jeor (1990).
- Protéines : Morton et al., British Journal of Sports Medicine, 2018.

## Développement
- Tests : `npm test`
- Test de fumée iPhone : `node tests/e2e/fumee.mjs`

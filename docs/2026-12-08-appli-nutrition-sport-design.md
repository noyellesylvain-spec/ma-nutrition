# Appli nutrition + sport : document de conception

Date : 8 décembre 2026
Statut : brouillon, en attente de validation

## 1. Intention et pourquoi

Objectif de l'utilisateur : **perdre du ventre et reprendre des bras**, donc une recomposition corporelle (léger déficit calorique + apport élevé en protéines + musculation).

Problèmes actuels :
- ne sait pas toujours quoi manger pour atteindre ses protéines ;
- les courses ne sont pas organisées autour d'un plan ;
- 2 séances par semaine max à la salle (Fitness Park), jugé insuffisant, et salle souvent bondée.
- mange souvent chez des amis : ces repas doivent pouvoir être ajoutés après coup, sans prise de tête.

Profil alimentaire : **végétarien qui mange un peu de poisson**, fan de **PST** (protéines de soja texturées). Cuisine équipée de **plaques et d'un micro-ondes, pas de four**.

L'appli doit lui dire, chaque jour, **quoi manger, quoi acheter, et quelle séance faire**, simplement depuis son iPhone.

## 2. Objectifs

1. Calculer les besoins du jour : calories et protéines, ajustés selon jour de séance ou de repos.
2. Proposer des repas riches en protéines et simples, organisés en plan de la semaine.
3. Générer automatiquement la liste de courses à partir du plan (quantités cumulées, regroupées par rayon), cochable en magasin.
4. Proposer des programmes de sport : 2 séances salle (haut du corps / bras) avec exercices de remplacement si la machine est prise, et 2 à 3 mini-séances maison de 20 à 30 min.
5. Suivre l'essentiel : poids, séances faites, charges et répétitions.
5 bis. Ajouter en quelques secondes un **repas pris ailleurs** (chez des amis) et rééquilibrer le reste de la journée ou du lendemain.
6. Aider à acheter moins cher (module prix, en dernier).

## 3. Non-objectifs (pour cette version)

- Pas de synchro Apple Santé ni montre (impossible en appli web, voir option B plus tard).
- Pas de scan de code-barres ni de saisie détaillée de tout ce qu'on mange au gramme près.
- Pas de remplissage automatique du panier d'un drive.
- Pas de compte en ligne, pas de serveur : données sur le téléphone uniquement.
- Pas de conseils médicaux.

## 4. Anti-objectifs (échec même si « ça marche »)

- L'appli demande plus de 2 min par jour de saisie : il ne l'utilisera pas.
- Des repas compliqués ou chers : il ne les cuisinera pas.
- Des chiffres présentés comme certains alors qu'ils sont des estimations.
- Des prix affichés sans dire d'où ils viennent ni de quand ils datent.

## 5. Contraintes

- iPhone, utilisation via Safari puis « Ajouter à l'écran d'accueil ».
- Doit fonctionner hors ligne (en magasin, à la salle).
- Langue : français. Unités : g, kg, ml, cl, L, kcal.
- Recettes : sans viande, poisson autorisé mais minoritaire, **aucune recette au four** (plaques ou micro-ondes uniquement).
- Budget courses : raisonnable, ni premier prix systématique ni produits chers.
- Sport maison : **poids du corps + un élastique**, pas d'haltères.
- Valeurs nutritionnelles des ingrédients tirées de la table Ciqual de l'ANSES (https://ciqual.anses.fr), source officielle française.
- Hébergement en HTTPS obligatoire pour l'installation sur l'écran d'accueil.

## 6. Approches envisagées

| Option | Pour | Contre |
|---|---|---|
| **A. Appli web installable (choisie)** | Rapide à construire et à faire évoluer, icône sur l'écran d'accueil, hors ligne, gratuit | Pas d'Apple Santé |
| B. Appli iPhone native (Swift) | Accès Apple Santé | Mac + Xcode requis, appli qui expire au bout de 7 jours sans compte développeur payant, beaucoup plus lourd |
| C. A puis B plus tard | Garde la porte ouverte | Rien à faire maintenant |

**Choix de l'utilisateur : A**, avec C en tête si Apple Santé devient indispensable.

## 7. Décisions déjà prises

- Ordre de construction : (1) nutrition, (2) repas + liste de courses, (3) sport, (4) prix.
- Protéines : cible dans la fourchette **1,6 à 2,2 g par kg de poids et par jour**. Source : Morton et al., British Journal of Sports Medicine, 2018, https://bjsm.bmj.com/content/52/6/376 (plateau des gains vers 1,6 g/kg, borne haute vers 2,2 g/kg).
- Séance salle : chaque exercice a au moins une alternative (autre machine, haltères ou poids du corps).
- Prix : la source automatique envisagée est **Open Prices** (Open Food Facts), base collaborative avec API publique (https://openfoodfacts.github.io/open-prices/guides/API/, https://www.data.gouv.fr/datasets/open-prices). Couverture incertaine selon la zone, donc plan B : l'utilisateur note ses prix en magasin et l'appli retient le magasin le moins cher pour chaque produit.

## 8. Fonctionnement par module

### 8.1 Profil et besoins
- Saisie : sexe, âge, taille (cm), poids (kg), niveau d'activité.
- Dépense estimée : équation de Mifflin-St Jeor (1990) multipliée par un facteur d'activité.
- Cible calories : dépense moins un déficit modéré (valeur par défaut au choix du constructeur, affichée et modifiable).
- Jours de séance : légère hausse des glucides, protéines constantes.
- Tous les chiffres sont présentés comme des **estimations**, avec la méthode visible.

### 8.2 Repas et liste de courses
- Bibliothèque de recettes : ingrédients en grammes, calories et protéines par portion, temps de préparation.
- Plan de la semaine généré pour coller à la cible, modifiable (échanger un repas).
- PST mises en avant comme source de protéines principale, complétées par œufs, produits laitiers, légumineuses, tofu et poisson occasionnel.
- **Repas pris ailleurs** : bouton rapide, choix d'un type de plat (ex. pâtes, pizza, plat en sauce, salade) et d'une taille de portion (petite, normale, grosse). L'appli estime calories et protéines, l'affiche clairement comme estimation, retire le repas prévu de la liste et propose d'ajuster le repas suivant (ex. plus de protéines si le repas était pauvre en protéines). Saisie en moins de 30 secondes.
- Liste de courses : ingrédients cumulés sur la semaine, regroupés par rayon, cases à cocher.
- Courses faites dans les commerces du quartier, sans enseigne fixe : pas de liens vers un drive en version 1.

### 8.3 Sport
- Programme salle sur 2 séances par semaine, focus haut du corps et bras, avec alternatives.
- **Inventaire de la salle** : l'utilisateur coche une fois la liste des machines et du matériel présents dans son Fitness Park (ex. poulie haute, presse pectoraux, banc, haltères jusqu'à X kg, barre de traction). Les séances sont construites uniquement avec ce matériel. L'inventaire est modifiable à tout moment.
- **Mode « salle bondée »** : pendant la séance, un appui sur « machine prise » remplace l'exercice par une alternative qui travaille les mêmes muscles avec du matériel encore libre (choix parmi l'inventaire, poids du corps ou élastique en dernier recours). Possibilité aussi de passer l'exercice et d'y revenir plus tard.
- Tout se fait dans l'appli, hors ligne, sans connexion à une IA : les alternatives viennent d'une table d'équivalences d'exercices rédigée à l'avance.
- Programme maison : 2 à 3 séances de 20 à 30 min au **poids du corps + élastique**, focus bras, épaules, dos et gainage.
- Saisie rapide par série : charge (kg) et répétitions ; suggestion de progression à la séance suivante.
- Calendrier de la semaine : quels jours salle, quels jours maison.

### 8.4 Suivi
- Poids (1 saisie par semaine suffit), tour de taille en cm (optionnel, pertinent pour « le ventre »).
- Graphique d'évolution simple.

### 8.5 Prix (dernier module)
- Interrogation d'Open Prices pour les produits de la liste quand des données existent, avec date et magasin affichés.
- Saisie manuelle du prix en magasin, mémorisée.
- Pour chaque produit : magasin le moins cher connu, avec date du relevé.

## 9. Laissé au constructeur

- Choix techniques précis (framework ou non, structure des fichiers), à condition que l'appli reste légère et marche hors ligne.
- Stockage local (IndexedDB ou localStorage) et bouton d'export / import des données en fichier pour ne rien perdre.
- Design de l'interface, pensé pour une main sur iPhone.
- Contenu initial : environ 20 à 30 recettes et les deux programmes, rédigés à partir de sources fiables, à faire relire par l'utilisateur.

## 10. Hébergement

GitHub Pages, sur le compte GitHub de l'utilisateur (dépôt à créer ou à donner en accès le soir même depuis son ordinateur personnel). Aucune installation n'est nécessaire sur un ordinateur : le code est écrit et poussé depuis la session cloud.

## 11. Décisions prises par le concepteur (à vérifier)

- Repas pris ailleurs estimés par type de plat + taille de portion plutôt que saisie détaillée (respecte l'anti-objectif « moins de 2 min par jour »).
- Module prix : saisie manuelle en priorité (pas d'enseigne fixe), Open Prices en complément si des données existent dans le quartier.
- Pas de liens vers des sites de supermarché en version 1.

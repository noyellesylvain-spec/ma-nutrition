import { INGREDIENTS } from './data/ingredients.js';
import { RECETTES } from './data/recettes.js';

export const BIBLIO = { ingredients: INGREDIENTS, recettes: RECETTES };

export function grammes(cle, quantite, ingredients) {
  const ing = ingredients[cle];
  if (!ing) throw new Error(`Ingrédient inconnu : ${cle}`);
  if (ing.unite !== 'piece') return quantite;
  if (!(ing.grammesParPiece > 0)) throw new Error(`Poids par pièce manquant pour ${ing.nom} (données Ciqual non importées).`);
  return quantite * ing.grammesParPiece;
}

export function nutritionRecette(recette, facteurPortion = 1, biblio = BIBLIO) {
  let kcal = 0, proteinesG = 0;
  for (const { cle, quantite } of recette.ingredients) {
    const ing = biblio.ingredients[cle];
    const g = grammes(cle, quantite, biblio.ingredients) * facteurPortion;
    if (ing.kcalPour100g == null || ing.proteinesPour100g == null) throw new Error(`Valeurs Ciqual manquantes pour ${ing.nom}.`);
    kcal += (ing.kcalPour100g * g) / 100;
    proteinesG += (ing.proteinesPour100g * g) / 100;
  }
  return { kcal: Math.round(kcal), proteinesG: Math.round(proteinesG) };
}

// Valeurs nutritionnelles : table Ciqual de l'ANSES (https://ciqual.anses.fr),
// importées par scripts/extraire-ciqual.mjs dans ./ciqual.js. Codes dans ./ciqual-codes.js.
import { CIQUAL } from './ciqual.js';
import { CODES_INGREDIENTS } from './ciqual-codes.js';

// Œuf : la table Ciqual donne des valeurs pour 100 g. On compte 53 g par œuf, borne basse du
// calibre M (53 à 63 g, règlement CE n° 589/2008). C'est une approximation, affichée comme telle.
export const GRAMMES_PAR_OEUF = 53;

const i = (nom, rayon, unite = 'g') => (cle) => {
  const code = CODES_INGREDIENTS[cle];
  const v = CIQUAL[code];
  return {
    nom, ciqualCode: code, kcalPour100g: v?.kcalPour100g ?? null, proteinesPour100g: v?.proteinesPour100g ?? null,
    rayon, unite, ...(unite === 'piece' ? { grammesParPiece: GRAMMES_PAR_OEUF } : {}),
  };
};

const DEFINITIONS = {
  pst: i('PST (protéines de soja texturées), poids réhydraté', 'epicerie'),
  tofu: i('Tofu nature', 'frais'),
  oeuf: i('Œuf', 'frais', 'piece'),
  fromage_blanc: i('Fromage blanc 0 %', 'frais'),
  lait: i('Lait demi-écrémé', 'frais'),
  feta: i('Feta', 'frais'),
  fromage_rape: i('Emmental râpé', 'frais'),
  flocons_avoine: i('Flocons d’avoine', 'epicerie'),
  pain_complet: i('Pain complet', 'epicerie'),
  tortilla: i('Tortillas de blé', 'epicerie'),
  pates: i('Pâtes sèches', 'epicerie'),
  riz: i('Riz basmati sec', 'epicerie'),
  semoule: i('Semoule de blé sèche', 'epicerie'),
  lentilles_corail: i('Lentilles corail sèches', 'epicerie'),
  pois_chiches: i('Pois chiches cuits (conserve, égouttés)', 'epicerie'),
  haricots_rouges: i('Haricots rouges cuits (conserve, égouttés)', 'epicerie'),
  mais: i('Maïs doux (conserve, égoutté)', 'epicerie'),
  tomates_pelees: i('Tomates pelées au jus (conserve)', 'epicerie'),
  thon: i('Thon au naturel (conserve, égoutté)', 'epicerie'),
  sardines: i('Sardines à l’huile (conserve, égouttées)', 'epicerie'),
  beurre_cacahuete: i('Beurre de cacahuète', 'epicerie'),
  amandes: i('Amandes', 'epicerie'),
  huile_olive: i('Huile d’olive', 'epicerie'),
  sauce_soja: i('Sauce soja', 'epicerie'),
  saumon: i('Saumon (pavé)', 'poissonnerie'),
  banane: i('Bananes', 'fruits-legumes'),
  pomme: i('Pommes', 'fruits-legumes'),
  oignon: i('Oignon', 'fruits-legumes'),
  poivron: i('Poivron', 'fruits-legumes'),
  courgette: i('Courgette', 'fruits-legumes'),
  carottes: i('Carottes', 'fruits-legumes'),
  champignons: i('Champignons de Paris', 'fruits-legumes'),
  epinards: i('Épinards (surgelés)', 'surgeles'),
  fruits_rouges: i('Framboises (surgelées)', 'surgeles'),
};

export const INGREDIENTS = Object.fromEntries(Object.entries(DEFINITIONS).map(([cle, f]) => [cle, f(cle)]));

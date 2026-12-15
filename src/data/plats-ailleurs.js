// Plats composés pour estimer un repas pris ailleurs. Valeurs pour 100 g : table Ciqual (ANSES).
// Libellés choisis parmi les plats présents dans Ciqual ; nomCiqual garde le libellé officiel.
import { CIQUAL } from './ciqual.js';
import { CODES_PLATS } from './ciqual-codes.js';

const p = (id, nom) => {
  const code = CODES_PLATS[id];
  const v = CIQUAL[code];
  return { id, nom, ciqualCode: code, nomCiqual: v?.nomCiqual ?? null, kcalPour100g: v?.kcalPour100g ?? null, proteinesPour100g: v?.proteinesPour100g ?? null };
};

export const PLATS_AILLEURS = [
  p('pizza', 'Pizza (type margherita)'),
  p('quiche', 'Quiche ou tarte salée'),
  p('lasagnes-legumes', 'Lasagnes aux légumes'),
  p('gratin-dauphinois', 'Gratin de pommes de terre'),
  p('couscous-legumes', 'Couscous de légumes'),
  p('salade-pates', 'Salade de pâtes au fromage'),
  p('taboule', 'Taboulé'),
  p('wrap-vege', 'Wrap végétarien'),
  p('omelette', 'Omelette garnie'),
  p('falafel', 'Falafels'),
  p('burger-poisson', 'Burger au poisson (fast-food)'),
];

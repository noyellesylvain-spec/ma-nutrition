// Plats composés pour estimer un repas pris ailleurs. Valeurs pour 100 g : table Ciqual (ANSES),
// remplies par scripts/extraire-ciqual.mjs. null = pas encore importé : ne jamais deviner.
const p = (id, nom) => ({ id, nom, ciqualCode: null, kcalPour100g: null, proteinesPour100g: null });

export const PLATS_AILLEURS = [
  p('pates-sauce', 'Pâtes en sauce'),
  p('pizza', 'Pizza'),
  p('plat-sauce-riz', 'Plat en sauce avec riz'),
  p('salade-composee', 'Salade composée'),
  p('quiche', 'Quiche'),
  p('burger-vege', 'Burger végé'),
  p('couscous-legumes', 'Couscous de légumes'),
  p('raclette', 'Raclette (fromage et pommes de terre)'),
];

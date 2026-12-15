// Codes Ciqual choisis pour chaque ingrédient et chaque plat (vérifiés par recherche sur ciqual.anses.fr).
export const CODES_INGREDIENTS = {
  pst: '20591', tofu: '20904', oeuf: '22000', fromage_blanc: '19644', lait: '19033', feta: '12060',
  fromage_rape: '12118', flocons_avoine: '32140', pain_complet: '7110', tortilla: '7815', pates: '9810',
  riz: '9119', semoule: '9610', lentilles_corail: '20535', pois_chiches: '20532', haricots_rouges: '20524',
  mais: '20066', tomates_pelees: '20137', thon: '26039', sardines: '26034', beurre_cacahuete: '15202',
  amandes: '15041', huile_olive: '17270', sauce_soja: '11104', saumon: '26036', banane: '13005',
  pomme: '13039', oignon: '20034', poivron: '20087', courgette: '20020', carottes: '20009',
  champignons: '20056', epinards: '20083', fruits_rouges: '13015',
};
export const CODES_PLATS = {
  pizza: '25404', quiche: '25573', 'couscous-legumes': '25150', 'lasagnes-legumes': '25131',
  'gratin-dauphinois': '25056', 'salade-pates': '25615', taboule: '25608', 'wrap-vege': '25646',
  omelette: '22511', falafel: '25590', 'burger-poisson': '25416',
};
export const CODES_CIQUAL = [...Object.values(CODES_INGREDIENTS), ...Object.values(CODES_PLATS)];

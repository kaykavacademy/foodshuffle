import type { Allergen } from '../data/types';

/** The canonical allergen tokens used by seed recipes and the hard filter. */
export const CANONICAL_ALLERGENS: readonly Allergen[] = [
  'peanuts', 'tree_nuts', 'shellfish', 'fish', 'gluten', 'dairy', 'eggs', 'soy', 'sesame'
];

// Free-text synonyms → canonical tokens. Keys are in normalized form
// (lowercase, single-spaced). SAFETY-CRITICAL: the recommender's allergen
// filter matches tokens exactly, so anything a user might type for a known
// allergen must land on the canonical token or the filter silently misses it.
const SYNONYMS: Record<string, Allergen> = {
  // peanuts
  peanut: 'peanuts', peanuts: 'peanuts',
  groundnut: 'peanuts', groundnuts: 'peanuts', 'ground nut': 'peanuts', 'ground nuts': 'peanuts',
  // tree nuts
  'tree nut': 'tree_nuts', 'tree nuts': 'tree_nuts', treenut: 'tree_nuts', treenuts: 'tree_nuts',
  nut: 'tree_nuts', nuts: 'tree_nuts',
  almond: 'tree_nuts', almonds: 'tree_nuts', walnut: 'tree_nuts', walnuts: 'tree_nuts',
  cashew: 'tree_nuts', cashews: 'tree_nuts', pecan: 'tree_nuts', pecans: 'tree_nuts',
  pistachio: 'tree_nuts', pistachios: 'tree_nuts', hazelnut: 'tree_nuts', hazelnuts: 'tree_nuts',
  'brazil nut': 'tree_nuts', 'brazil nuts': 'tree_nuts', macadamia: 'tree_nuts', macadamias: 'tree_nuts',
  // shellfish
  shellfish: 'shellfish', shrimp: 'shellfish', shrimps: 'shellfish', prawn: 'shellfish', prawns: 'shellfish',
  crab: 'shellfish', crabs: 'shellfish', lobster: 'shellfish', crayfish: 'shellfish',
  oyster: 'shellfish', oysters: 'shellfish', mussel: 'shellfish', mussels: 'shellfish',
  clam: 'shellfish', clams: 'shellfish', squid: 'shellfish', calamari: 'shellfish',
  // fish
  fish: 'fish', salmon: 'fish', tuna: 'fish', sardine: 'fish', sardines: 'fish',
  mackerel: 'fish', tilapia: 'fish', catfish: 'fish', stockfish: 'fish',
  // gluten
  gluten: 'gluten', wheat: 'gluten', barley: 'gluten', rye: 'gluten',
  // dairy
  dairy: 'dairy', milk: 'dairy', lactose: 'dairy', cheese: 'dairy', butter: 'dairy',
  yoghurt: 'dairy', yogurt: 'dairy', cream: 'dairy',
  // eggs
  egg: 'eggs', eggs: 'eggs',
  // soy
  soy: 'soy', soya: 'soy', soybean: 'soy', soybeans: 'soy', 'soy bean': 'soy', 'soy beans': 'soy',
  // sesame
  sesame: 'sesame', 'sesame seed': 'sesame', 'sesame seeds': 'sesame', benne: 'sesame'
};

/**
 * Maps any user-entered allergen to its canonical token when recognized;
 * unknown entries pass through as lowercase snake_case free text (the
 * Allergen type allows free entries).
 */
export function normalizeAllergen(input: string): Allergen {
  const key = input.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  return SYNONYMS[key] ?? key.replace(/\s+/g, '_');
}

/** Normalizes a list and removes duplicates and empty entries. */
export function normalizeAllergens(inputs: string[]): Allergen[] {
  return [...new Set(inputs.map(normalizeAllergen).filter((a) => a.length > 0))];
}

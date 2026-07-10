import type { Recipe, UserProfile } from '../data/types';
import { filterCandidates } from './ruleBasedRecommender';

export interface FridgeMatchContext {
  profile: UserProfile;
  safeOnly?: boolean; // defaults to true
}

export interface FridgeMatch {
  recipe: Recipe;
  haveCount: number;
  totalCount: number;
  matchPct: number;
  missing: string[];
}

const synonyms: Record<string, string> = {
  'tatashe': 'pepper',
  'bell pepper': 'pepper',
  'red bell pepper': 'pepper',
  'green bell pepper': 'pepper',
  'groundnut': 'peanut',
  'titus fish': 'fish',
  'titus': 'fish',
  'mackerel': 'fish',
  'maggi': 'bouillon',
  'knorr': 'bouillon',
  'stock cube': 'bouillon',
  'seasoning cube': 'bouillon',
  'scent leaf': 'basil',
  'scent leaves': 'basil', // Handles irregular plural directly
  'plantain': 'plantain',
  'ripe plantain': 'plantain'
};

const COMMON_UNITS = new Set([
  'cup', 'cups', 'tbsp', 'tablespoon', 'tablespoons', 'tsp', 'teaspoon', 'teaspoons',
  'g', 'gram', 'grams', 'kg', 'kilo', 'kilos', 'kilogram', 'kilograms',
  'ml', 'milliliter', 'milliliters', 'l', 'liter', 'liters',
  'oz', 'ounce', 'ounces', 'lb', 'lbs', 'pound', 'pounds',
  'pcs', 'piece', 'pieces', 'slice', 'slices', 'of'
]);

export function normalizeIngredient(raw: string): string {
  let normalized = raw.toLowerCase().trim();
  
  // 1. Strip punctuation (except spaces and hyphens)
  normalized = normalized.replace(/[^\w\s-]/g, ' ');

  // 2. Strip numbers (e.g. 2, 1.5, 1/2)
  normalized = normalized.replace(/\d+(?:\.\d+)?(?:\/\d+)?/g, ' ');

  // 3. Strip units
  const words = normalized.split(/\s+/).filter(w => w.length > 0);
  const withoutUnits = words.filter(w => !COMMON_UNITS.has(w));
  normalized = withoutUnits.join(' ');

  // 4. Synonym mapping BEFORE singularization (catches exact irregulars)
  if (synonyms[normalized]) {
    return synonyms[normalized];
  }

  // 5. Basic singularization
  let singular = normalized;
  if (singular.endsWith('ies')) {
    singular = singular.slice(0, -3) + 'y';
  } else if (singular.endsWith('oes') && singular !== 'shoes') {
    singular = singular.slice(0, -2);
  } else if (singular.endsWith('s') && !singular.endsWith('ss') && singular !== 'gas') {
    singular = singular.slice(0, -1);
  }

  // 6. Synonym mapping AFTER singularization (catches regular plurals of synonyms)
  if (synonyms[singular]) {
    return synonyms[singular];
  }
  
  return singular;
}

export function parsePantryInput(text: string): string[] {
  if (!text) return [];
  const parts = text.split(/,|\n/);
  const normalized = parts.map(p => normalizeIngredient(p)).filter(p => p !== '');
  return Array.from(new Set(normalized));
}

/**
 * Matches a list of normalized pantry ingredients against the recipe database.
 * 
 * Optional Ingredient Handling:
 * Optionals are completely EXCLUDED from the `totalCount` and `haveCount` logic. 
 * This ensures that a recipe requiring 5 items, plus 2 optional garnishes,
 * doesn't penalize the user's matchPct if they lack the garnishes. The matchPct
 * reflects only what is strictly required to execute the recipe.
 */
export function matchRecipes(pantry: string[], recipes: Recipe[], ctx: FridgeMatchContext): FridgeMatch[] {
  const safeOnly = ctx.safeOnly ?? true;
  const candidates = safeOnly ? filterCandidates(recipes, ctx.profile) : recipes;
  
  const matches: FridgeMatch[] = [];
  const pantrySet = new Set(pantry.map(p => normalizeIngredient(p)));

  for (const recipe of candidates) {
    let haveCount = 0;
    let totalCount = 0;
    const missing: string[] = [];

    for (const ing of recipe.ingredients) {
      if (ing.optional) {
         continue; // Exclude optionals from math
      }
      
      totalCount++;
      const searchName = ing.normalizedName ? ing.normalizedName : ing.name;
      const normIng = normalizeIngredient(searchName);
      
      if (pantrySet.has(normIng)) {
        haveCount++;
      } else {
        missing.push(ing.name); // Push original display name for the UI
      }
    }
    
    // Fallback if recipe technically requires 0 ingredients
    const matchPct = totalCount > 0 ? (haveCount / totalCount) : 1;
    
    matches.push({
      recipe,
      haveCount,
      totalCount,
      matchPct,
      missing
    });
  }
  
  // Sort descending by matchPct, then ascending by missing count if tied
  return matches.sort((a, b) => {
     if (b.matchPct === a.matchPct) {
        return a.missing.length - b.missing.length;
     }
     return b.matchPct - a.matchPct;
  });
}

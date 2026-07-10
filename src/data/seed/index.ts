import type { Recipe } from '../types';
import { rawSeedRecipes } from './recipes';
import { validateSeedRecipes } from './schema';

/**
 * The validated seed dataset. Validation runs at module load, so any recipe
 * that drifts from the Recipe shape (or the stricter seed rules in schema.ts)
 * throws immediately at import time with a full list of problems — the app
 * never boots with a corrupt seed.
 */
export const seedRecipes: Recipe[] = validateSeedRecipes(rawSeedRecipes);

export { validateSeedRecipes, SeedRecipeSchema, CANONICAL_ALLERGENS, DIET_TAGS, MEAL_TYPES, DIFFICULTIES } from './schema';
export { rawSeedRecipes } from './recipes';

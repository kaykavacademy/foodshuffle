import { z } from 'zod';
import type { Recipe } from '../types';

/**
 * Zod schemas for validating the bundled seed recipe dataset.
 *
 * These are intentionally STRICTER than the `Recipe` TypeScript type:
 * - `normalizedName` is required on every ingredient (fridge matching depends on it).
 * - `imageUrl` is required (every seed recipe must render a card image).
 * - Arrays that drive planning (mealTypes, ingredients, steps) must be non-empty.
 * - Seed allergens must come from the canonical set — free-text allergens are a
 *   runtime user feature, not something the curated dataset should contain.
 */

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

export const DIET_TAGS = [
  'none',
  'vegetarian',
  'vegan',
  'pescatarian',
  'diabetic_friendly',
  'kosher',
  'halal',
  'gluten_free',
  'keto',
  'low_carb',
  'dairy_free'
] as const;

export const CANONICAL_ALLERGENS = [
  'peanuts',
  'tree_nuts',
  'shellfish',
  'fish',
  'gluten',
  'dairy',
  'eggs',
  'soy',
  'sesame'
] as const;

export const NutritionSchema = z.object({
  calories: z.number().positive(),
  protein: z.number().nonnegative(),
  carbs: z.number().nonnegative(),
  fat: z.number().nonnegative(),
  fiber: z.number().nonnegative().optional(),
  sugar: z.number().nonnegative().optional(),
  sodium: z.number().nonnegative().optional()
});

export const SeedIngredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  optional: z.boolean().optional(),
  normalizedName: z
    .string()
    .min(1)
    .refine((v) => v === v.trim().toLowerCase(), {
      message: 'normalizedName must be trimmed and lowercase'
    })
});

export const SeedRecipeSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id must be kebab-case'),
  name: z.string().min(1),
  description: z.string().min(1),
  cuisine: z.string().min(1),
  imageUrl: z.string().url(),
  mealTypes: z.array(z.enum(MEAL_TYPES)).nonempty(),
  ingredients: z.array(SeedIngredientSchema).nonempty(),
  steps: z.array(z.string().min(1)).nonempty(),
  prepTimeMins: z.number().int().nonnegative(),
  cookTimeMins: z.number().int().nonnegative(),
  servings: z.number().int().positive(),
  nutritionPerServing: NutritionSchema,
  dietTags: z.array(z.enum(DIET_TAGS)),
  allergens: z.array(z.enum(CANONICAL_ALLERGENS)),
  estimatedCostPerServing: z.number().positive(),
  costCurrency: z.literal('NGN'),
  difficulty: z.enum(DIFFICULTIES),
  tags: z.array(z.string().min(1))
});

/**
 * Validates the raw seed dataset. Fails loudly: throws a single Error listing
 * every offending recipe (by id/index) and the exact field paths that failed,
 * plus duplicate-id checks that zod cannot express per-object.
 */
export function validateSeedRecipes(raw: readonly Recipe[]): Recipe[] {
  const problems: string[] = [];

  raw.forEach((recipe, index) => {
    const result = SeedRecipeSchema.safeParse(recipe);
    if (!result.success) {
      const label = recipe?.id ?? `index ${index}`;
      for (const issue of result.error.issues) {
        problems.push(`[${label}] ${issue.path.join('.') || '(root)'}: ${issue.message}`);
      }
    }
  });

  const seen = new Set<string>();
  for (const recipe of raw) {
    if (seen.has(recipe.id)) {
      problems.push(`[${recipe.id}] duplicate recipe id`);
    }
    seen.add(recipe.id);
  }

  if (problems.length > 0) {
    throw new Error(
      `Seed recipe validation failed with ${problems.length} problem(s):\n` +
        problems.map((p) => `  - ${p}`).join('\n')
    );
  }

  return [...raw];
}

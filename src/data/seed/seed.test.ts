import { describe, it, expect } from 'vitest';
import type { Recipe, DietTag } from '../types';
import { rawSeedRecipes } from './recipes';
import { seedRecipes, validateSeedRecipes, CANONICAL_ALLERGENS } from './index';

const WEST_AFRICAN_CUISINES = ['nigerian', 'ghanaian', 'senegalese', 'west african'];

const countByDiet = (recipes: Recipe[], tag: DietTag): number =>
  recipes.filter((r) => r.dietTags.includes(tag)).length;

describe('seed recipe dataset', () => {
  describe('validation', () => {
    it('passes zod validation for every recipe', () => {
      expect(() => validateSeedRecipes(rawSeedRecipes)).not.toThrow();
    });

    it('exports the validated dataset', () => {
      expect(seedRecipes).toHaveLength(rawSeedRecipes.length);
    });

    it('fails loudly on a malformed recipe', () => {
      const broken = [
        { ...rawSeedRecipes[0], id: 'broken-recipe', servings: 0, costCurrency: 'USD' }
      ] as unknown as Recipe[];
      expect(() => validateSeedRecipes(broken)).toThrow(/broken-recipe/);
    });

    it('fails loudly on duplicate ids', () => {
      expect(() => validateSeedRecipes([rawSeedRecipes[0], rawSeedRecipes[0]])).toThrow(
        /duplicate recipe id/
      );
    });
  });

  describe('dataset shape', () => {
    it('contains ~40 recipes with unique ids', () => {
      expect(seedRecipes.length).toBeGreaterThanOrEqual(40);
      const ids = new Set(seedRecipes.map((r) => r.id));
      expect(ids.size).toBe(seedRecipes.length);
    });

    it('is roughly half Nigerian/West African', () => {
      const westAfrican = seedRecipes.filter((r) =>
        WEST_AFRICAN_CUISINES.includes(r.cuisine.toLowerCase())
      ).length;
      const ratio = westAfrican / seedRecipes.length;
      expect(ratio).toBeGreaterThanOrEqual(0.4);
      expect(ratio).toBeLessThanOrEqual(0.6);
    });

    it('covers every meal type with enough options to plan with', () => {
      for (const mealType of ['breakfast', 'lunch', 'dinner', 'snack'] as const) {
        const count = seedRecipes.filter((r) => r.mealTypes.includes(mealType)).length;
        expect(count, `mealType "${mealType}"`).toBeGreaterThanOrEqual(4);
      }
    });

    it('spreads across all difficulty levels', () => {
      for (const difficulty of ['easy', 'medium', 'hard'] as const) {
        const count = seedRecipes.filter((r) => r.difficulty === difficulty).length;
        expect(count, `difficulty "${difficulty}"`).toBeGreaterThanOrEqual(3);
      }
    });

    it('prices every recipe in NGN with a plausible cost', () => {
      for (const r of seedRecipes) {
        expect(r.costCurrency).toBe('NGN');
        expect(r.estimatedCostPerServing).toBeGreaterThan(0);
        expect(r.estimatedCostPerServing).toBeLessThan(10000);
      }
    });

    it('gives every ingredient a normalized name for fridge matching', () => {
      for (const r of seedRecipes) {
        for (const ing of r.ingredients) {
          expect(ing.normalizedName, `${r.id} / ${ing.name}`).toBeTruthy();
          expect(ing.normalizedName).toBe(ing.normalizedName!.trim().toLowerCase());
        }
      }
    });

    it('uses only canonical allergens (no free-text typos in the seed)', () => {
      const canonical = new Set<string>(CANONICAL_ALLERGENS);
      for (const r of seedRecipes) {
        for (const allergen of r.allergens) {
          expect(canonical.has(allergen), `${r.id} allergen "${allergen}"`).toBe(true);
        }
      }
    });
  });

  describe('diet & budget coverage (constraint filters must have options)', () => {
    it('has several recipes per required diet', () => {
      expect(countByDiet(seedRecipes, 'vegetarian')).toBeGreaterThanOrEqual(10);
      expect(countByDiet(seedRecipes, 'vegan')).toBeGreaterThanOrEqual(6);
      expect(countByDiet(seedRecipes, 'diabetic_friendly')).toBeGreaterThanOrEqual(5);
      expect(countByDiet(seedRecipes, 'halal')).toBeGreaterThanOrEqual(10);
      expect(countByDiet(seedRecipes, 'gluten_free')).toBeGreaterThanOrEqual(10);
      expect(countByDiet(seedRecipes, 'dairy_free')).toBeGreaterThanOrEqual(10);
    });

    it('has several low-cost recipes (≤ ₦500 per serving)', () => {
      const lowCost = seedRecipes.filter((r) => r.estimatedCostPerServing <= 500).length;
      expect(lowCost).toBeGreaterThanOrEqual(5);
    });

    it('has allergen-free options for every canonical allergen', () => {
      for (const allergen of CANONICAL_ALLERGENS) {
        const safe = seedRecipes.filter((r) => !r.allergens.includes(allergen)).length;
        expect(safe, `recipes safe for "${allergen}" allergy`).toBeGreaterThanOrEqual(20);
      }
    });
  });

  describe('internal consistency (tags vs allergens)', () => {
    it('vegan recipes also carry vegetarian, pescatarian, and dairy_free', () => {
      for (const r of seedRecipes.filter((x) => x.dietTags.includes('vegan'))) {
        expect(r.dietTags, r.id).toContain('vegetarian');
        expect(r.dietTags, r.id).toContain('pescatarian');
        expect(r.dietTags, r.id).toContain('dairy_free');
      }
    });

    it('vegetarian recipes also satisfy pescatarian', () => {
      for (const r of seedRecipes.filter((x) => x.dietTags.includes('vegetarian'))) {
        expect(r.dietTags, r.id).toContain('pescatarian');
      }
    });

    it('never mixes contradictory tags and allergens', () => {
      for (const r of seedRecipes) {
        if (r.allergens.includes('dairy')) {
          expect(r.dietTags, `${r.id}: dairy vs dairy_free`).not.toContain('dairy_free');
          expect(r.dietTags, `${r.id}: dairy vs vegan`).not.toContain('vegan');
        }
        if (r.allergens.includes('gluten')) {
          expect(r.dietTags, `${r.id}: gluten vs gluten_free`).not.toContain('gluten_free');
        }
        if (r.allergens.includes('eggs')) {
          expect(r.dietTags, `${r.id}: eggs vs vegan`).not.toContain('vegan');
        }
        if (r.allergens.includes('fish') || r.allergens.includes('shellfish')) {
          expect(r.dietTags, `${r.id}: seafood vs vegetarian`).not.toContain('vegetarian');
          expect(r.dietTags, `${r.id}: seafood vs vegan`).not.toContain('vegan');
        }
        if (r.allergens.includes('shellfish')) {
          expect(r.dietTags, `${r.id}: shellfish vs halal convention`).not.toContain('halal');
        }
      }
    });

    it('keto recipes are also low_carb', () => {
      for (const r of seedRecipes.filter((x) => x.dietTags.includes('keto'))) {
        expect(r.dietTags, r.id).toContain('low_carb');
      }
    });

    it('keeps nutrition figures plausible per serving', () => {
      for (const r of seedRecipes) {
        const n = r.nutritionPerServing;
        expect(n.calories, r.id).toBeGreaterThanOrEqual(100);
        expect(n.calories, r.id).toBeLessThanOrEqual(1200);
        // 4/4/9 kcal-per-gram sanity check within a generous tolerance
        const derived = n.protein * 4 + n.carbs * 4 + n.fat * 9;
        expect(Math.abs(derived - n.calories) / n.calories, r.id).toBeLessThan(0.25);
      }
    });
  });
});

import { describe, it, expect } from 'vitest';
import { normalizeIngredient, parsePantryInput, matchRecipes, type FridgeMatchContext } from './fridgeMatcher';
import type { Recipe, UserProfile } from '../data/types';
import { rawSeedRecipes } from '../data/seed/recipes';

describe('fridgeMatcher', () => {

  describe('normalizeIngredient', () => {
    it('lowercases and trims', () => {
      expect(normalizeIngredient('  TOMATO  ')).toBe('tomato');
    });

    it('strips quantities, units, and punctuation', () => {
      expect(normalizeIngredient('2 ripe plantains')).toBe('plantain');
      expect(normalizeIngredient('1/2 cup of rice')).toBe('rice');
      expect(normalizeIngredient('400g tomatoes')).toBe('tomato');
      expect(normalizeIngredient('salt (sea)')).toBe('salt sea');
    });

    it('singularizes basic plurals and resolves irregulars', () => {
      expect(normalizeIngredient('carrots')).toBe('carrot');
      expect(normalizeIngredient('tomatoes')).toBe('tomato');
      expect(normalizeIngredient('berries')).toBe('berry');
      expect(normalizeIngredient('glass')).toBe('glass'); // ends with ss
      expect(normalizeIngredient('scent leaves')).toBe('basil'); // explicitly mapped irregular
    });

    it('maps synonyms including West African staples', () => {
      expect(normalizeIngredient('tatashe')).toBe('pepper');
      expect(normalizeIngredient('red bell peppers')).toBe('pepper'); 
      expect(normalizeIngredient('titus fish')).toBe('fish');
    });
  });

  describe('parsePantryInput', () => {
    it('handles commas, newlines, mixed, duplicates, blank lines', () => {
      // Testing with the specific messy string requested
      const input = `
        2 ripe plantains, titus fish, 
        scent leaves
        red bell peppers,
        ,,
        titus
      `;
      const result = parsePantryInput(input);
      // '2 ripe plantains' -> 'plantain'
      // 'titus fish' -> 'fish'
      // 'scent leaves' -> 'basil'
      // 'red bell peppers' -> 'pepper'
      // 'titus' -> 'fish' (dup)
      
      expect(result).toHaveLength(4);
      expect(result).toContain('plantain');
      expect(result).toContain('fish');
      expect(result).toContain('basil');
      expect(result).toContain('pepper');
    });
  });

  describe('matchRecipes', () => {
    const baseProfile: UserProfile = {
      id: 'primary', name: 'Test', allergies: [], dietTags: ['none'],
      goal: 'general_health', currency: 'USD', includeSnacks: false,
      favoriteFoods: [], onboardingComplete: true, createdAt: '', updatedAt: ''
    };

    const fakeRecipe = (id: string, overrides: Partial<Recipe>): Recipe => ({
      id, name: `Recipe ${id}`, description: '', cuisine: '', mealTypes: ['dinner'],
      ingredients: [], steps: [], prepTimeMins: 0, cookTimeMins: 0, servings: 1,
      nutritionPerServing: { calories: 0, protein: 0, carbs: 0, fat: 0 },
      dietTags: ['none'], allergens: [], estimatedCostPerServing: 0, costCurrency: 'USD',
      difficulty: 'easy', tags: [], ...overrides
    });

    const mockRecipe = fakeRecipe('1', {
      ingredients: [
        { name: 'Rice', quantity: 1, unit: 'cup' },
        { name: 'Tomatoes', quantity: 2, unit: 'pcs' }, 
        { name: 'Salt', quantity: 1, unit: 'tsp', optional: true } 
      ]
    });

    it('partial matches rank correctly and list missing items exactly', () => {
      const ctx: FridgeMatchContext = { profile: baseProfile, safeOnly: false };
      
      const r1 = fakeRecipe('1', { ingredients: [{ name: 'A', quantity: 1, unit: 'x' }] });
      const r2 = fakeRecipe('2', { ingredients: [{ name: 'A', quantity: 1, unit: 'x' }, { name: 'B', quantity: 1, unit: 'x' }] });
      const r3 = fakeRecipe('3', { ingredients: [{ name: 'B', quantity: 1, unit: 'x' }, { name: 'C', quantity: 1, unit: 'x' }] });

      const pantry = ['A'];
      const matches = matchRecipes(pantry, [r1, r2, r3], ctx);
      
      expect(matches).toHaveLength(3);
      expect(matches[0].recipe.id).toBe('1');
      expect(matches[0].matchPct).toBe(1); // 1/1
      expect(matches[0].missing).toHaveLength(0);

      expect(matches[1].recipe.id).toBe('2');
      expect(matches[1].matchPct).toBe(0.5); // 1/2
      expect(matches[1].missing).toEqual(['B']);

      expect(matches[2].recipe.id).toBe('3');
      expect(matches[2].matchPct).toBe(0); // 0/2
      expect(matches[2].missing).toEqual(['B', 'C']);
    });

    it('optionals are excluded from the required counts', () => {
      const ctx: FridgeMatchContext = { profile: baseProfile, safeOnly: false };
      const pantry = ['rice']; // only have 1 required
      const matches = matchRecipes(pantry, [mockRecipe], ctx);
      
      const match = matches[0];
      expect(match.totalCount).toBe(2); // Rice, Tomatoes
      expect(match.haveCount).toBe(1); // Rice
      expect(match.matchPct).toBe(0.5);
      expect(match.missing).toEqual(['Tomatoes']); // Salt is ignored
    });

    it('safeOnly=true completely excludes an allergen recipe despite 100% pantry match', () => {
      const allergenRecipe = rawSeedRecipes.find(r => r.allergens.length > 0);
      expect(allergenRecipe).toBeDefined();
      
      const testAllergen = allergenRecipe!.allergens[0];
      const profile = { ...baseProfile, allergies: [testAllergen] };
      const ctx: FridgeMatchContext = { profile, safeOnly: true };

      // Give the user literally every ingredient for this recipe
      const pantry = allergenRecipe!.ingredients.map(i => i.normalizedName || i.name);
      
      const matches = matchRecipes(pantry, [allergenRecipe!], ctx);
      expect(matches).toHaveLength(0); // Hard filter excluded it
    });

    it('safeOnly=false INCLUDES the allergen recipe', () => {
      const allergenRecipe = rawSeedRecipes.find(r => r.allergens.length > 0);
      expect(allergenRecipe).toBeDefined();
      
      const testAllergen = allergenRecipe!.allergens[0];
      const profile = { ...baseProfile, allergies: [testAllergen] };
      const ctx: FridgeMatchContext = { profile, safeOnly: false };

      const pantry = allergenRecipe!.ingredients.map(i => i.normalizedName || i.name);
      
      const matches = matchRecipes(pantry, [allergenRecipe!], ctx);
      expect(matches.some(m => m.recipe.id === allergenRecipe!.id)).toBe(true);
      const match = matches.find(m => m.recipe.id === allergenRecipe!.id);
      expect(match!.matchPct).toBe(1); // 100% match
    });

    it('empty pantry returns sensibly empty without throwing', () => {
      const ctx: FridgeMatchContext = { profile: baseProfile, safeOnly: false };
      const matches = matchRecipes([], [mockRecipe], ctx);
      
      expect(matches).toHaveLength(1);
      expect(matches[0].haveCount).toBe(0);
      expect(matches[0].matchPct).toBe(0);
      expect(matches[0].missing).toHaveLength(2);
    });

    it('ASYMMETRY CHECK: colloquial pantry input matches a recipe ingredient via the shared normalizer', () => {
      // Deterministic fixture: the recipe says "Red bell peppers", the user
      // types "tatashe" — BOTH must resolve to the same base token ('pepper')
      // because recipe ingredients and pantry input share normalizeIngredient.
      const recipe: Recipe = {
        id: 'asym-1',
        name: 'Pepper Test',
        description: '',
        cuisine: 'Nigerian',
        mealTypes: ['dinner'],
        ingredients: [
          { name: 'Red bell peppers', quantity: 2, unit: 'pieces' },
          { name: 'Titus fish', quantity: 1, unit: 'pieces' }
        ],
        steps: [],
        prepTimeMins: 5,
        cookTimeMins: 5,
        servings: 2,
        nutritionPerServing: { calories: 300, protein: 20, carbs: 20, fat: 10 },
        dietTags: [],
        allergens: [],
        estimatedCostPerServing: 100,
        costCurrency: 'NGN',
        difficulty: 'easy',
        tags: []
      };

      const ctx: FridgeMatchContext = { profile: baseProfile, safeOnly: false };
      // raw colloquial strings, NOT pre-normalized tokens
      const matches = matchRecipes(parsePantryInput('tatashe, titus'), [recipe], ctx);

      expect(matches).toHaveLength(1);
      expect(matches[0].haveCount).toBe(2);
      expect(matches[0].matchPct).toBe(1);
      expect(matches[0].missing).toEqual([]);
    });
  });
});

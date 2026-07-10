import { describe, it, expect } from 'vitest';
import { normalizeAllergen, normalizeAllergens } from './allergens';
import { filterCandidates } from './ruleBasedRecommender';
import { computeDailyTarget } from './nutrition';
import type { Recipe, UserProfile } from '../data/types';

describe('normalizeAllergen', () => {
  it('maps synonyms and case/whitespace variants to canonical tokens', () => {
    expect(normalizeAllergen('Peanuts')).toBe('peanuts');
    expect(normalizeAllergen('  groundnuts ')).toBe('peanuts');
    expect(normalizeAllergen('Groundnut')).toBe('peanuts');
    expect(normalizeAllergen('Tree Nuts')).toBe('tree_nuts');
    expect(normalizeAllergen('cashews')).toBe('tree_nuts');
    expect(normalizeAllergen('Shrimp')).toBe('shellfish');
    expect(normalizeAllergen('SOYA')).toBe('soy');
    expect(normalizeAllergen('milk')).toBe('dairy');
    expect(normalizeAllergen('wheat')).toBe('gluten');
    expect(normalizeAllergen('sesame seeds')).toBe('sesame');
    // canonical tokens pass through unchanged (incl. underscore form)
    expect(normalizeAllergen('tree_nuts')).toBe('tree_nuts');
    expect(normalizeAllergen('peanuts')).toBe('peanuts');
  });

  it('passes unknown free text through as lowercase snake_case', () => {
    expect(normalizeAllergen('Pineapple')).toBe('pineapple');
    expect(normalizeAllergen('Red Sorrel Leaves')).toBe('red_sorrel_leaves');
  });

  it('normalizeAllergens dedupes across synonym collisions', () => {
    expect(normalizeAllergens(['Peanuts', 'groundnuts', 'peanut'])).toEqual(['peanuts']);
    expect(normalizeAllergens(['Milk', 'cheese', 'Pineapple'])).toEqual(['dairy', 'pineapple']);
  });
});

describe('allergen filter safety (free-text profile entries)', () => {
  const baseProfile: UserProfile = {
    id: 'primary',
    name: 'Test',
    favoriteFoods: [],
    allergies: [],
    dietTags: [],
    goal: 'maintain',
    currency: 'NGN',
    includeSnacks: false,
    onboardingComplete: true,
    createdAt: '',
    updatedAt: ''
  };

  const peanutRecipe: Recipe = {
    id: 'r1',
    name: 'Peanut Stew',
    description: '',
    cuisine: 'Nigerian',
    mealTypes: ['dinner'],
    ingredients: [],
    steps: [],
    prepTimeMins: 10,
    cookTimeMins: 20,
    servings: 2,
    nutritionPerServing: { calories: 500, protein: 20, carbs: 40, fat: 25 },
    dietTags: [],
    allergens: ['peanuts'],
    estimatedCostPerServing: 100,
    costCurrency: 'NGN',
    difficulty: 'easy',
    tags: []
  };

  it.each([['Peanuts'], ['groundnuts'], ['GROUNDNUT'], ['peanut']])(
    'un-normalized profile allergy %s still excludes a canonical peanuts recipe',
    (typed) => {
      const result = filterCandidates([peanutRecipe], { ...baseProfile, allergies: [typed] });
      expect(result).toEqual([]);
    }
  );

  it('unrelated free-text allergies do not exclude safe recipes', () => {
    const result = filterCandidates([peanutRecipe], { ...baseProfile, allergies: ['pineapple'] });
    expect(result).toEqual([peanutRecipe]);
  });
});

describe('computeDailyTarget metrics guard (null/NaN hardening)', () => {
  const base = { gender: 'male' as const, age: 30, activityLevel: 'sedentary' as const, goal: 'maintain' as const };

  it('routes null height/weight (e.g. legacy DB rows) to the estimate path', () => {
    const target = computeDailyTarget({
      ...base,
      heightCm: null as unknown as number,
      weightKg: null as unknown as number
    });
    expect(target.isEstimate).toBe(true);
  });

  it('routes NaN metrics to the estimate path', () => {
    const target = computeDailyTarget({ ...base, heightCm: NaN, weightKg: NaN });
    expect(target.isEstimate).toBe(true);
  });

  it('one plausible metric is not enough — both are required', () => {
    const target = computeDailyTarget({ ...base, heightCm: 180, weightKg: undefined });
    expect(target.isEstimate).toBe(true);
  });

  it('plausible metrics compute a real (non-estimate) target', () => {
    const target = computeDailyTarget({ ...base, heightCm: 180, weightKg: 80 });
    expect(target.isEstimate).toBe(false);
  });
});

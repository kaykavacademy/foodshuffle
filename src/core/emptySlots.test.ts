import { describe, it, expect } from 'vitest';
import { ruleBasedRecommender } from './ruleBasedRecommender';
import { seedRecipes } from '../data/seed';
import type { Recipe, UserProfile } from '../data/types';

const profileBase: UserProfile = {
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

const recipe = (id: string, over: Partial<Recipe>): Recipe => ({
  id,
  name: id,
  description: '',
  cuisine: 'Test',
  mealTypes: ['dinner'],
  ingredients: [],
  steps: [],
  prepTimeMins: 5,
  cookTimeMins: 5,
  servings: 1,
  nutritionPerServing: { calories: 600, protein: 20, carbs: 60, fat: 20 },
  dietTags: ['vegan'],
  allergens: [],
  estimatedCostPerServing: 500,
  costCurrency: 'NGN',
  difficulty: 'easy',
  tags: [],
  ...over
});

describe('recommender empty-slot reasons', () => {
  it('keto profile: breakfast slots empty WITH a filter reason; lunch/dinner filled', () => {
    const plan = ruleBasedRecommender.generateWeeklyPlan({
      profile: { ...profileBase, dietTags: ['keto'] },
      availableRecipes: seedRecipes,
      startDate: '2026-07-06'
    });
    for (const day of plan.days) {
      expect(day.breakfast).toBeUndefined();
      expect(day.emptyReasons?.breakfast).toMatch(/passes your allergy and diet filters/);
      expect(day.lunch).toBeDefined();
      expect(day.dinner).toBeDefined();
    }
  });

  it('meal type absent from the library entirely gets the "no recipes yet" reason', () => {
    const plan = ruleBasedRecommender.generateWeeklyPlan({
      profile: { ...profileBase, includeSnacks: true },
      availableRecipes: [recipe('d1', { mealTypes: ['breakfast', 'lunch', 'dinner'] })],
      startDate: '2026-07-06'
    });
    expect(plan.days[0].snacks?.length ?? 0).toBe(0);
    expect(plan.days[0].emptyReasons?.snack).toMatch(/no snack recipes in your library yet/i);
  });
});

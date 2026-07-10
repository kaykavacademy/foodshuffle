import { describe, it, expect } from 'vitest';
import { ruleBasedRecommender } from './ruleBasedRecommender';
import { staticNutritionProvider } from './staticNutritionProvider';
import type { UserProfile, Recipe, MealPlan, MealPlanDay, PlannedMeal, MealType } from '../data/types';
import type { RecommendationContext, PlanInput, SwapSlot } from './providers';
import { rawSeedRecipes } from '../data/seed/recipes';
import { sumNutrition } from './nutrition';

describe('ruleBasedRecommender & staticNutritionProvider', () => {
  const baseProfile: UserProfile = {
    id: 'primary',
    name: 'Test',
    allergies: [],
    dietTags: ['none'],
    goal: 'general_health',
    currency: 'USD',
    includeSnacks: false,
    favoriteFoods: [],
    onboardingComplete: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    gender: 'male',
    age: 30,
    heightCm: 180,
    weightKg: 80,
    activityLevel: 'sedentary'
  };

  const fakeRecipe = (id: string, overrides: Partial<Recipe>): Recipe => ({
    id,
    name: `Recipe ${id}`,
    description: 'Test recipe',
    cuisine: 'Global',
    mealTypes: ['breakfast', 'lunch', 'dinner', 'snack'],
    ingredients: [],
    steps: [],
    prepTimeMins: 10,
    cookTimeMins: 20,
    servings: 2,
    nutritionPerServing: { calories: 500, protein: 30, carbs: 40, fat: 15 },
    dietTags: ['none'],
    allergens: [],
    estimatedCostPerServing: 5,
    costCurrency: 'USD',
    difficulty: 'easy',
    tags: [],
    ...overrides
  });

  describe('SAFETY (must be absolute)', () => {
    // Find a real seed recipe with an allergen to anchor these tests
    const allergenRecipe = rawSeedRecipes.find(r => r.allergens.length > 0);
    const testAllergen = allergenRecipe ? allergenRecipe.allergens[0] : 'peanuts';

    it('No allergen recipe appears via generateWeeklyPlan', () => {
      expect(allergenRecipe).toBeDefined();
      const profile = { ...baseProfile, allergies: [testAllergen] };
      const input: PlanInput = {
        profile,
        availableRecipes: rawSeedRecipes,
        startDate: '2023-10-02'
      };

      const plan = ruleBasedRecommender.generateWeeklyPlan(input);
      plan.days.forEach(day => {
        expect(day.breakfast?.recipeId).not.toBe(allergenRecipe!.id);
        expect(day.lunch?.recipeId).not.toBe(allergenRecipe!.id);
        expect(day.dinner?.recipeId).not.toBe(allergenRecipe!.id);
      });
    });

    it('No allergen recipe appears via suggestSwap', () => {
      expect(allergenRecipe).toBeDefined();
      const profile = { ...baseProfile, allergies: [testAllergen] };
      const ctx: RecommendationContext = { profile, recentlyUsedRecipeIds: [] };
      const mealTypeToSwap = allergenRecipe!.mealTypes[0] || 'lunch';
      const slot: SwapSlot = { date: '2023-10-02', mealType: mealTypeToSwap };
      const plan = { days: [] } as any; 
      
      const swapped = ruleBasedRecommender.suggestSwap(slot, plan, ctx, rawSeedRecipes);
      expect(swapped.some(r => r.id === allergenRecipe!.id)).toBe(false);
    });

    it('No allergen recipe appears in snacks when enabled', () => {
      expect(allergenRecipe).toBeDefined();
      const profile = { ...baseProfile, allergies: [testAllergen], includeSnacks: true };
      
      // We explicitly make the allergenRecipe available as a snack
      const hackedAllergenRecipe = { ...allergenRecipe!, mealTypes: ['snack'] as any };
      const safeSnack = fakeRecipe('safe-snack', { mealTypes: ['snack'] });

      const input: PlanInput = {
        profile,
        availableRecipes: [safeSnack, hackedAllergenRecipe],
        startDate: '2023-10-02'
      };

      const plan = ruleBasedRecommender.generateWeeklyPlan(input);
      plan.days.forEach(day => {
        if (day.snacks && day.snacks.length > 0) {
           expect(day.snacks[0].recipeId).not.toBe(hackedAllergenRecipe.id);
           expect(day.snacks[0].recipeId).toBe('safe-snack');
        }
      });
    });

    it('No allergen recipe appears after regenerate (locked + unlocked mix)', () => {
      expect(allergenRecipe).toBeDefined();
      const profile = { ...baseProfile, allergies: [testAllergen] };
      const targetMealType = (allergenRecipe!.mealTypes.find((m) => m !== 'snack') || 'dinner') as Exclude<MealType, 'snack'>;
      
      const existingPlan: MealPlan = {
        id: 'test-plan',
        weekStartDate: '2023-10-02',
        targetCaloriesPerDay: 2000,
        estimatedWeeklyCost: 0,
        createdAt: new Date().toISOString(),
        profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'USD' },
        days: [{
          date: '2023-10-02',
          dayOfWeek: 1,
          [targetMealType]: { recipeId: 'safe-locked', servings: 1, locked: true }
        }] as any
      };

      const safeLocked = fakeRecipe('safe-locked', { mealTypes: [targetMealType] });
      const safeUnlocked = fakeRecipe('safe-unlocked', { mealTypes: [targetMealType] });

      const input: PlanInput = {
        profile,
        availableRecipes: [safeLocked, safeUnlocked, allergenRecipe!],
        startDate: '2023-10-02',
        existingPlan
      };

      const plan = ruleBasedRecommender.generateWeeklyPlan(input);
      expect(plan.days[0][targetMealType]?.recipeId).toBe('safe-locked');
      
      for (let i = 1; i < 7; i++) {
        expect(plan.days[i][targetMealType]?.recipeId).not.toBe(allergenRecipe!.id);
      }
    });
  });

  describe('CORRECTNESS', () => {
    it('Vegan-only profile receives recipes satisfying vegan tag', () => {
      const profile: UserProfile = { ...baseProfile, dietTags: ['vegan'] };
      const ctx: RecommendationContext = { profile, recentlyUsedRecipeIds: [] };
      const recipes = [
        fakeRecipe('1', { dietTags: ['vegan', 'vegetarian', 'pescatarian', 'dairy_free'] }),
        fakeRecipe('2', { dietTags: ['vegetarian', 'pescatarian'] }),
        fakeRecipe('3', { dietTags: ['pescatarian'] })
      ];
      
      const scored = ruleBasedRecommender.scoreRecipes(recipes, ctx);
      expect(scored).toHaveLength(1);
      expect(scored[0].id).toBe('1');
    });

    it('Diabetic-friendly profile only gets diabetic_friendly recipes', () => {
      const profile: UserProfile = { ...baseProfile, dietTags: ['diabetic_friendly'] };
      const ctx: RecommendationContext = { profile, recentlyUsedRecipeIds: [] };
      const recipes = [
        fakeRecipe('1', { dietTags: ['diabetic_friendly'] }),
        fakeRecipe('2', { dietTags: ['vegan'] })
      ];
      
      const scored = ruleBasedRecommender.scoreRecipes(recipes, ctx);
      expect(scored).toHaveLength(1);
      expect(scored[0].id).toBe('1');
    });

    it('Locked meals survive regeneration byte-for-byte (same recipeId, servings)', () => {
      const recipes = [
        fakeRecipe('locked-rec', { mealTypes: ['dinner'] }),
        fakeRecipe('other', { mealTypes: ['dinner'] })
      ];
      const existingPlan: MealPlan = {
        id: 'test-plan',
        weekStartDate: '2023-10-02',
        targetCaloriesPerDay: 2000,
        estimatedWeeklyCost: 0,
        createdAt: new Date().toISOString(),
        profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'USD' },
        days: [{
          date: '2023-10-02',
          dayOfWeek: 1,
          dinner: { recipeId: 'locked-rec', servings: 2.5, locked: true }
        }] as any
      };

      const input: PlanInput = {
        profile: baseProfile,
        availableRecipes: recipes,
        startDate: '2023-10-02',
        existingPlan
      };

      const plan = ruleBasedRecommender.generateWeeklyPlan(input);
      expect(plan.days[0].dinner?.recipeId).toBe('locked-rec');
      expect(plan.days[0].dinner?.servings).toBe(2.5);
      expect(plan.days[0].dinner?.locked).toBe(true);
    });

    it('suggestSwap excludes the current recipe and returns only constraint-valid ones', () => {
      const currentPlan: MealPlan = {
        id: 'test-plan',
        weekStartDate: '2023-10-02',
        targetCaloriesPerDay: 2000,
        estimatedWeeklyCost: 0,
        createdAt: new Date().toISOString(),
        profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'USD' },
        days: [{
          date: '2023-10-02',
          dayOfWeek: 1,
          dinner: { recipeId: 'current-rec', servings: 1, locked: false }
        }] as any
      };

      const slot: SwapSlot = { date: '2023-10-02', mealType: 'dinner' };
      const profile = { ...baseProfile, allergies: ['soy'] };
      const ctx: RecommendationContext = { profile, recentlyUsedRecipeIds: [] };

      const available = [
        fakeRecipe('current-rec', { mealTypes: ['dinner'] }),
        fakeRecipe('unsafe-rec', { mealTypes: ['dinner'], allergens: ['soy'] }),
        fakeRecipe('good-alt', { mealTypes: ['dinner'] })
      ];

      const swapped = ruleBasedRecommender.suggestSwap(slot, currentPlan, ctx, available);
      expect(swapped.some(r => r.id === 'unsafe-rec')).toBe(false);
      expect(swapped[0].id).toBe('good-alt');
    });

    it('Favorite-food bonus actually raises a matching recipe\'s rank', () => {
      const profile = { ...baseProfile, favoriteFoods: ['chicken'] };
      const ctx: RecommendationContext = { profile, recentlyUsedRecipeIds: [] };
      const recipes = [
        fakeRecipe('1', { name: 'Beef Stew' }),
        fakeRecipe('2', { name: 'Roasted Chicken' })
      ];
      
      const scored = ruleBasedRecommender.scoreRecipes(recipes, ctx);
      expect(scored[0].id).toBe('2');
      expect(scored[0].score).toBeGreaterThan(scored[1].score);
    });
  });

  describe('ROBUSTNESS', () => {
    it('Tight budget + small candidate pool: still returns a COMPLETE 7 days, picking closest-fit', () => {
      const profile = { ...baseProfile, monthlyBudget: 90 };
      const recipes = [
        fakeRecipe('expensive1', { estimatedCostPerServing: 10 }),
        fakeRecipe('expensive2', { estimatedCostPerServing: 20 })
      ];
      
      const input: PlanInput = {
        profile,
        availableRecipes: recipes,
        startDate: '2023-10-02'
      };

      const plan = ruleBasedRecommender.generateWeeklyPlan(input);
      expect(plan.days.length).toBe(7);
      plan.days.forEach(day => {
        expect(day.breakfast).toBeDefined();
        expect(day.lunch).toBeDefined();
        expect(day.dinner).toBeDefined();
      });
    });

    it('A slot with ZERO valid candidates leaves the slot explicitly empty (undefined) without crashing', () => {
      const profile = { ...baseProfile, allergies: ['dairy'] };
      const recipes = [
        fakeRecipe('bad-breakfast', { mealTypes: ['breakfast'], allergens: ['dairy'] }),
        fakeRecipe('safe-lunch', { mealTypes: ['lunch'] }),
        fakeRecipe('safe-dinner', { mealTypes: ['dinner'] })
      ];

      const input: PlanInput = {
        profile,
        availableRecipes: recipes,
        startDate: '2023-10-02'
      };

      const plan = ruleBasedRecommender.generateWeeklyPlan(input);
      plan.days.forEach(day => {
        expect(day.breakfast).toBeUndefined(); // explicitly empty
        expect(day.lunch).toBeDefined();
        expect(day.dinner).toBeDefined();
      });
    });

    it('Nutrition roll-up handles an empty slot gracefully returning a valid finite total', () => {
      // Simulate the empty slot scenario
      const day: MealPlanDay = {
        date: '2023-10-02',
        dayOfWeek: 1,
        breakfast: undefined, // Empty!
        lunch: { recipeId: 'safe', servings: 1, locked: false }
      };
      
      const safeRecipe = fakeRecipe('safe', { nutritionPerServing: { calories: 500, protein: 30, carbs: 40, fat: 10 } });
      const dbMap = new Map([['safe', safeRecipe]]);

      // Map day slots to nutrition arrays, safely skipping undefined ones
      const meals = [day.breakfast, day.lunch, day.dinner]
         .filter((m): m is PlannedMeal => m !== undefined)
         .map(m => {
            const recipe = dbMap.get(m.recipeId);
            // In a real app we'd use scaleNutrition(recipe.nutritionPerServing, m.servings)
            return recipe!.nutritionPerServing;
         });

      const rolledUp = sumNutrition(meals);
      expect(rolledUp.calories).toBe(500); // 0 + 500
      expect(rolledUp.protein).toBe(30);
      expect(isNaN(rolledUp.calories)).toBe(false);
    });

    it('Daily calorie tolerance is checked dynamically against the day total', () => {
      const profile = { ...baseProfile }; 
      const dailyTarget = staticNutritionProvider.dailyTarget(profile).calories;
      
      const recipes = [
        fakeRecipe('huge-breakfast', { mealTypes: ['breakfast'], nutritionPerServing: { calories: 1500, protein: 50, carbs: 50, fat: 50 } }),
        fakeRecipe('small-lunch', { mealTypes: ['lunch'], nutritionPerServing: { calories: 200, protein: 10, carbs: 10, fat: 10 } }),
        fakeRecipe('huge-lunch', { mealTypes: ['lunch'], nutritionPerServing: { calories: 1000, protein: 10, carbs: 10, fat: 10 } }),
        fakeRecipe('small-dinner', { mealTypes: ['dinner'], nutritionPerServing: { calories: 300, protein: 10, carbs: 10, fat: 10 } }),
        fakeRecipe('huge-dinner', { mealTypes: ['dinner'], nutritionPerServing: { calories: 1000, protein: 10, carbs: 10, fat: 10 } })
      ];

      const input: PlanInput = {
        profile,
        availableRecipes: recipes,
        startDate: '2023-10-02'
      };

      const plan = ruleBasedRecommender.generateWeeklyPlan(input);
      const day1 = plan.days[0];
      
      expect(day1.breakfast?.recipeId).toBe('huge-breakfast');
      expect(day1.lunch?.recipeId).toBe('small-lunch');
      expect(day1.dinner?.recipeId).toBe('small-dinner');
      
      const dayTotal = 1500 + 200 + 300; 
      expect(Math.abs(dayTotal - dailyTarget)).toBeLessThan(200);
    });
  });

  describe('HARDENING gaps (final MVP pass)', () => {
    it('calorie-fit penalty math is exact: 1 point per 20 kcal off, capped at 30', () => {
      const ctx: RecommendationContext = {
        profile: baseProfile,
        recentlyUsedRecipeIds: [],
        targetMealCalories: 500
      };
      const close = fakeRecipe('cal-close', { nutritionPerServing: { calories: 500, protein: 30, carbs: 40, fat: 15 } });
      const off = fakeRecipe('cal-off', { nutritionPerServing: { calories: 900, protein: 30, carbs: 40, fat: 15 } });
      const far = fakeRecipe('cal-far', { nutritionPerServing: { calories: 1500, protein: 30, carbs: 40, fat: 15 } });

      const scored = ruleBasedRecommender.scoreRecipes([off, close, far], ctx);
      const get = (id: string) => scored.find((r) => r.id === id)!;

      // identical fixtures except calories -> score gap IS the calorie penalty
      expect(get('cal-close').score - get('cal-off').score).toBe(20); // 400/20
      expect(get('cal-close').score - get('cal-far').score).toBe(30); // capped
      expect(get('cal-close').reasons).toContain('Excellent calorie match');
      expect(get('cal-off').reasons).toContain('Calorie deviation (-20)');
      expect(get('cal-far').reasons).toContain('Calorie deviation (-30)');
      expect(scored[0].id).toBe('cal-close');
    });

    it('locked SNACK survives regeneration', () => {
      const profile = { ...baseProfile, includeSnacks: true };
      const pool = [
        fakeRecipe('b1', { mealTypes: ['breakfast'] }),
        fakeRecipe('l1', { mealTypes: ['lunch'] }),
        fakeRecipe('d1', { mealTypes: ['dinner'] }),
        fakeRecipe('snack-keep', { mealTypes: ['snack'] }),
        fakeRecipe('snack-other', { mealTypes: ['snack'] })
      ];
      const existingPlan: MealPlan = {
        id: 'plan-snack',
        weekStartDate: '2023-10-02',
        targetCaloriesPerDay: 2000,
        estimatedWeeklyCost: 0,
        createdAt: new Date().toISOString(),
        profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'USD' },
        days: [{
          date: '2023-10-02',
          dayOfWeek: 1,
          snacks: [{ recipeId: 'snack-keep', servings: 1, locked: true }]
        }]
      };
      const plan = ruleBasedRecommender.generateWeeklyPlan({
        profile, availableRecipes: pool, startDate: '2023-10-02', existingPlan
      });
      expect(plan.days[0].snacks?.[0]?.recipeId).toBe('snack-keep');
      expect(plan.days[0].snacks?.[0]?.locked).toBe(true);
    });

    it('SAFETY: a locked meal whose recipe violates a NEWLY added allergy is dropped and refilled safely', () => {
      const unsafe = fakeRecipe('locked-peanut', { mealTypes: ['dinner'], allergens: ['peanuts'] });
      const safe = fakeRecipe('safe-dinner', { mealTypes: ['dinner'] });
      const pool = [
        unsafe, safe,
        fakeRecipe('b1', { mealTypes: ['breakfast'] }),
        fakeRecipe('l1', { mealTypes: ['lunch'] })
      ];
      const existingPlan: MealPlan = {
        id: 'plan-lock-safety',
        weekStartDate: '2023-10-02',
        targetCaloriesPerDay: 2000,
        estimatedWeeklyCost: 0,
        createdAt: new Date().toISOString(),
        profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'USD' },
        days: [{
          date: '2023-10-02',
          dayOfWeek: 1,
          dinner: { recipeId: 'locked-peanut', servings: 1, locked: true }
        }]
      };
      // the allergy was added AFTER the meal was locked
      const plan = ruleBasedRecommender.generateWeeklyPlan({
        profile: { ...baseProfile, allergies: ['peanuts'] },
        availableRecipes: pool,
        startDate: '2023-10-02',
        existingPlan
      });
      for (const day of plan.days) {
        expect(day.dinner?.recipeId).not.toBe('locked-peanut');
      }
      // the slot is refilled with the safe candidate, not left to the allergen
      expect(plan.days[0].dinner?.recipeId).toBe('safe-dinner');
    });

    it('unlocked slots are regenerated freely and plan.id is preserved from existingPlan', () => {
      const pool = [
        fakeRecipe('b1', { mealTypes: ['breakfast'] }),
        fakeRecipe('l1', { mealTypes: ['lunch'] }),
        fakeRecipe('new-dinner', { mealTypes: ['dinner'] })
      ];
      const existingPlan: MealPlan = {
        id: 'plan-keep-id',
        weekStartDate: '2023-10-02',
        targetCaloriesPerDay: 2000,
        estimatedWeeklyCost: 0,
        createdAt: new Date().toISOString(),
        profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'USD' },
        days: [{
          date: '2023-10-02',
          dayOfWeek: 1,
          // unlocked, and its recipe no longer exists in the library
          dinner: { recipeId: 'retired-dinner', servings: 1, locked: false }
        }]
      };
      const plan = ruleBasedRecommender.generateWeeklyPlan({
        profile: baseProfile, availableRecipes: pool, startDate: '2023-10-02', existingPlan
      });
      expect(plan.id).toBe('plan-keep-id');
      expect(plan.days[0].dinner?.recipeId).toBe('new-dinner');
    });

    it('a profile with MULTIPLE diet tags requires recipes to satisfy ALL of them', () => {
      const profile: UserProfile = { ...baseProfile, dietTags: ['vegan', 'gluten_free'] };
      const ctx: RecommendationContext = { profile, recentlyUsedRecipeIds: [] };
      const both = fakeRecipe('both', { dietTags: ['vegan', 'gluten_free'] });
      const onlyVegan = fakeRecipe('only-vegan', { dietTags: ['vegan'] });
      const onlyGf = fakeRecipe('only-gf', { dietTags: ['gluten_free'] });

      const scored = ruleBasedRecommender.scoreRecipes([both, onlyVegan, onlyGf], ctx);
      expect(scored.map((r) => r.id)).toEqual(['both']);
    });
  });

});

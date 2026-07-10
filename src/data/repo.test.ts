import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from './db';
import {
  getProfile,
  saveProfile,
  getRecipes,
  getRecipeById,
  bulkAddRecipes,
  getPlans,
  savePlan,
  deletePlan,
  getPantry,
  addToPantry,
  removeFromPantry,
  clearPantry,
  getMeta,
  saveMeta,
  initializeDatabase,
  CURRENT_SEED_VERSION
} from './repo';
import type { UserProfile, Recipe, MealPlan } from './types';
import { seedRecipes } from './seed';

describe('Database Repository Helpers', () => {
  beforeEach(async () => {
    // Clear all tables before each test for complete test isolation
    await Promise.all([
      db.profile.clear(),
      db.recipes.clear(),
      db.mealPlans.clear(),
      db.pantry.clear(),
      db.appMeta.clear()
    ]);
  });

  // --- Profile Tests ---
  describe('Profile Operations', () => {
    it('returns undefined if no profile is saved', async () => {
      const profile = await getProfile();
      expect(profile).toBeUndefined();
    });

    it('saves and retrieves the profile correctly', async () => {
      const mockProfile: UserProfile = {
        id: 'primary',
        name: 'Mudia',
        goal: 'weight_loss',
        favoriteFoods: ['rice', 'chicken'],
        allergies: [],
        dietTags: ['vegetarian'],
        currency: 'NGN',
        includeSnacks: false,
        onboardingComplete: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await saveProfile(mockProfile);
      const retrieved = await getProfile();
      expect(retrieved).toBeDefined();
      expect(retrieved?.name).toBe('Mudia');
      expect(retrieved?.goal).toBe('weight_loss');
      expect(retrieved?.dietTags).toContain('vegetarian');
    });
  });

  // --- Recipe Tests ---
  describe('Recipe Operations', () => {
    const mockRecipes: Recipe[] = [
      {
        id: 'r1',
        name: 'Veggie Salad',
        description: 'Fresh vegetables mixed with olive oil.',
        cuisine: 'Mediterranean',
        mealTypes: ['lunch'],
        ingredients: [{ name: 'Lettuce', quantity: 100, unit: 'g' }],
        steps: ['Chop', 'Mix'],
        prepTimeMins: 5,
        cookTimeMins: 0,
        servings: 2,
        nutritionPerServing: { calories: 150, protein: 2, carbs: 10, fat: 12 },
        dietTags: ['vegetarian', 'gluten_free'],
        allergens: [],
        estimatedCostPerServing: 500,
        costCurrency: 'NGN',
        difficulty: 'easy',
        tags: []
      },
      {
        id: 'r2',
        name: 'Beef Stew',
        description: 'Hearty beef stew with carrots and potatoes.',
        cuisine: 'International',
        mealTypes: ['dinner'],
        ingredients: [{ name: 'Beef', quantity: 200, unit: 'g' }],
        steps: ['Sear', 'Simmer'],
        prepTimeMins: 10,
        cookTimeMins: 45,
        servings: 4,
        nutritionPerServing: { calories: 400, protein: 32, carbs: 20, fat: 22 },
        dietTags: ['none'],
        allergens: ['gluten'], // contains wheat flour for thickening
        estimatedCostPerServing: 1500,
        costCurrency: 'NGN',
        difficulty: 'medium',
        tags: []
      }
    ];

    it('saves and retrieves recipes by ID', async () => {
      await bulkAddRecipes(mockRecipes);
      const recipe = await getRecipeById('r1');
      expect(recipe).toBeDefined();
      expect(recipe?.name).toBe('Veggie Salad');
    });

    it('filters recipes by cuisine', async () => {
      await bulkAddRecipes(mockRecipes);
      const mediterranean = await getRecipes({ cuisine: 'Mediterranean' });
      expect(mediterranean.length).toBe(1);
      expect(mediterranean[0].id).toBe('r1');
    });

    it('filters recipes by difficulty', async () => {
      await bulkAddRecipes(mockRecipes);
      const easyRecipes = await getRecipes({ difficulty: 'easy' });
      expect(easyRecipes.length).toBe(1);
      expect(easyRecipes[0].id).toBe('r1');
    });

    it('filters recipes by diet tags (satisfies ALL diet tags)', async () => {
      await bulkAddRecipes(mockRecipes);
      const glutenFreeVeg = await getRecipes({ dietTags: ['vegetarian', 'gluten_free'] });
      expect(glutenFreeVeg.length).toBe(1);
      expect(glutenFreeVeg[0].id).toBe('r1');

      const veganRecipes = await getRecipes({ dietTags: ['vegan'] });
      expect(veganRecipes.length).toBe(0);
    });

    it('filters recipes by allergens (excludes matched allergens)', async () => {
      await bulkAddRecipes(mockRecipes);
      const safeFromGluten = await getRecipes({ allergens: ['gluten'] });
      // Veggie Salad has no allergens, Beef Stew contains gluten -> should exclude Beef Stew
      expect(safeFromGluten.length).toBe(1);
      expect(safeFromGluten[0].id).toBe('r1');
    });
  });

  // --- Meal Plan Tests ---
  describe('Meal Plan Operations', () => {
    it('saves, gets, and deletes plans correctly', async () => {
      const mockPlan: MealPlan = {
        id: 'plan-1',
        weekStartDate: '2026-07-06',
        days: [],
        targetCaloriesPerDay: 2000,
        estimatedWeeklyCost: 5000,
        createdAt: new Date().toISOString(),
        profileSnapshot: {
          dietTags: ['none'],
          allergies: [],
          goal: 'maintain',
          currency: 'NGN'
        }
      };

      await savePlan(mockPlan);
      let plans = await getPlans();
      expect(plans.length).toBe(1);
      expect(plans[0].id).toBe('plan-1');

      await deletePlan('plan-1');
      plans = await getPlans();
      expect(plans.length).toBe(0);
    });
  });

  // --- Pantry Tests ---
  describe('Pantry Operations', () => {
    it('handles adding, removing, and listing pantry items', async () => {
      await addToPantry({ id: 'i1', name: 'Eggs', normalizedName: 'eggs' });
      await addToPantry({ id: 'i2', name: 'Fresh Milk' }); // normalized should auto-generate

      let pantry = await getPantry();
      expect(pantry.length).toBe(2);
      expect(pantry.find(i => i.id === 'i1')?.name).toBe('Eggs');
      expect(pantry.find(i => i.id === 'i2')?.normalizedName).toBe('fresh milk');

      await removeFromPantry('i1');
      pantry = await getPantry();
      expect(pantry.length).toBe(1);

      await clearPantry();
      pantry = await getPantry();
      expect(pantry.length).toBe(0);
    });
  });

  // --- Database Initialization Seeding Tests ---
  describe('Seeding & Initialization', () => {
    it('runs seeding when appMeta is empty', async () => {
      // Prior to seeding
      let recipes = await getRecipes();
      let meta = await getMeta();
      expect(recipes.length).toBe(0);
      expect(meta).toBeUndefined();

      // Trigger initialization
      await initializeDatabase();

      recipes = await getRecipes();
      meta = await getMeta();
      // Should load the full validated seed dataset
      expect(recipes.length).toBe(seedRecipes.length);
      expect(meta).toBeDefined();
      expect(meta?.seedVersion).toBe(CURRENT_SEED_VERSION);
    });

    it('does not re-seed recipes if version is matching (idempotency)', async () => {
      // Seed first time
      await initializeDatabase();
      const firstRunRecipes = await getRecipes();

      // Seed second time
      await initializeDatabase();
      const secondRunRecipes = await getRecipes();

      // Recipe count should remain same (not doubled)
      expect(secondRunRecipes.length).toBe(firstRunRecipes.length);
    });
  });

  // --- Hardening gaps (final MVP pass) ---
  describe('Seed version upgrades & meta invariants', () => {
    it('re-seeds wholesale on a version bump, preserving the theme', async () => {
      // simulate an install on the PREVIOUS seed version with a stale recipe
      await saveMeta({ id: 'meta', schemaVersion: 1, seedVersion: CURRENT_SEED_VERSION - 1, theme: 'dark' });
      await bulkAddRecipes([{
        id: 'stale-recipe', name: 'Stale', description: '', cuisine: 'Old',
        mealTypes: ['dinner'], ingredients: [], steps: [], prepTimeMins: 1, cookTimeMins: 1,
        servings: 1, nutritionPerServing: { calories: 1, protein: 0, carbs: 0, fat: 0 },
        dietTags: [], allergens: [], estimatedCostPerServing: 1, costCurrency: 'NGN',
        difficulty: 'easy', tags: []
      }]);

      await initializeDatabase();

      const recipes = await getRecipes();
      expect(recipes.find((r) => r.id === 'stale-recipe')).toBeUndefined(); // stale seed gone
      expect(recipes.length).toBe(seedRecipes.length);
      const meta = await getMeta();
      expect(meta?.seedVersion).toBe(CURRENT_SEED_VERSION);
      expect(meta?.theme).toBe('dark'); // user preference survives the reseed
    });

    it('saveMeta/getMeta round-trips independent of seeding', async () => {
      await saveMeta({ id: 'meta', schemaVersion: 1, seedVersion: 7, theme: 'light' });
      const meta = await getMeta();
      expect(meta).toEqual({ id: 'meta', schemaVersion: 1, seedVersion: 7, theme: 'light' });
    });

    it('saveProfile forces id "primary" and refreshes updatedAt', async () => {
      const rogue = {
        id: 'someone-else', name: 'Rogue', favoriteFoods: [], allergies: [], dietTags: [],
        goal: 'maintain', currency: 'NGN', includeSnacks: false, onboardingComplete: true,
        createdAt: '2020-01-01T00:00:00.000Z', updatedAt: '2020-01-01T00:00:00.000Z'
      } as unknown as UserProfile;
      await saveProfile(rogue);

      const saved = await getProfile(); // reads 'primary'
      expect(saved).toBeDefined();
      expect(saved?.id).toBe('primary');
      expect(saved?.name).toBe('Rogue');
      expect(new Date(saved!.updatedAt).getTime()).toBeGreaterThan(new Date('2020-01-01').getTime());
    });
  });

});

import { db } from './db';
import type {
  UserProfile,
  Recipe,
  MealPlan,
  PantryItem,
  AppMeta,
  DietTag,
  Allergen,
  Difficulty
} from './types';
import { seedRecipes } from './seed';

export const CURRENT_SEED_VERSION = 3; // v3: Okra Soup allergen fix (fish stock)

// ==========================================
// User Profile Helpers
// ==========================================
export async function getProfile(): Promise<UserProfile | undefined> {
  return db.profile.get('primary');
}

// Baseline profile for first-run creation (empty DB). Onboarding layers
// collected answers on top of this.
export function createDefaultProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    id: 'primary',
    name: '',
    favoriteFoods: [],
    allergies: [],
    dietTags: [],
    goal: 'general_health',
    currency: 'NGN',
    includeSnacks: false,
    onboardingComplete: false,
    createdAt: now,
    updatedAt: now
  };
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const updatedProfile: UserProfile = {
    ...profile,
    id: 'primary',
    updatedAt: new Date().toISOString()
  };
  await db.profile.put(updatedProfile);
}

// ==========================================
// Recipe Helpers
// ==========================================
export async function getRecipeById(id: string): Promise<Recipe | undefined> {
  return db.recipes.get(id);
}

export async function bulkAddRecipes(recipes: Recipe[]): Promise<void> {
  await db.recipes.bulkPut(recipes);
}

export interface RecipeFilters {
  cuisine?: string;
  difficulty?: Difficulty;
  dietTags?: DietTag[];
  allergens?: Allergen[];
}

export async function getRecipes(filters?: RecipeFilters): Promise<Recipe[]> {
  let recipes = await db.recipes.toArray();

  if (filters) {
    const { cuisine, difficulty, dietTags, allergens } = filters;
    
    recipes = recipes.filter(recipe => {
      // 1. Cuisine Filter
      if (cuisine && recipe.cuisine.toLowerCase() !== cuisine.toLowerCase()) {
        return false;
      }
      
      // 2. Difficulty Filter
      if (difficulty && recipe.difficulty !== difficulty) {
        return false;
      }
      
      // 3. Diet Tags Filter: Recipe must satisfy ALL active filters
      if (dietTags && dietTags.length > 0) {
        const satisfiesAllDiets = dietTags.every(tag => recipe.dietTags.includes(tag));
        if (!satisfiesAllDiets) return false;
      }
      
      // 4. Allergens Filter: Recipe must NOT contain any of the excluded allergens
      if (allergens && allergens.length > 0) {
        const containsAllergen = recipe.allergens.some(allergen =>
          allergens.some(excl => excl.toLowerCase() === allergen.toLowerCase())
        );
        if (containsAllergen) return false;
      }
      
      return true;
    });
  }

  return recipes;
}

// ==========================================
// Meal Plan Helpers
// ==========================================
export async function getPlans(): Promise<MealPlan[]> {
  return db.mealPlans.toArray();
}

export async function savePlan(plan: MealPlan): Promise<void> {
  await db.mealPlans.put(plan);
}

export async function deletePlan(id: string): Promise<void> {
  await db.mealPlans.delete(id);
}

// ==========================================
// Pantry Helpers
// ==========================================
export async function getPantry(): Promise<PantryItem[]> {
  return db.pantry.toArray();
}

export async function addToPantry(
  item: Omit<PantryItem, 'addedAt' | 'normalizedName'> & { addedAt?: string; normalizedName?: string }
): Promise<void> {
  const fullItem: PantryItem = {
    id: item.id || Math.random().toString(36).substring(2, 9),
    name: item.name,
    normalizedName: item.normalizedName || item.name.trim().toLowerCase(),
    addedAt: item.addedAt || new Date().toISOString()
  };
  await db.pantry.put(fullItem);
}

export async function removeFromPantry(id: string): Promise<void> {
  await db.pantry.delete(id);
}

export async function clearPantry(): Promise<void> {
  await db.pantry.clear();
}

// ==========================================
// Metadata & Theme Helpers
// ==========================================
export async function getMeta(): Promise<AppMeta | undefined> {
  return db.appMeta.get('meta');
}

export async function saveMeta(meta: AppMeta): Promise<void> {
  await db.appMeta.put(meta);
}

// ==========================================
// Initialization / First-Run Seeding
// ==========================================
export async function initializeDatabase(): Promise<void> {
  // Must REJECT on failure (Safari private mode, quota, blocked upgrade) so
  // AppBootstrap can show the error screen — never swallow into a clean return.

  // A failed open leaves Dexie latched in DatabaseClosedError and it will not
  // re-attempt on its own — without this reset, the error screen's "Try Again"
  // can never succeed even after the underlying condition clears.
  if (!db.isOpen()) {
    db.close();
    await db.open();
  }

  const meta = await getMeta();

  // Check if seeding is necessary (first run or updated seed version)
  if (!meta || meta.seedVersion < CURRENT_SEED_VERSION) {
    console.log(`Initial DB run detected or new seed version. Loading recipes (Version: ${CURRENT_SEED_VERSION})...`);

    // Replace the previous seed wholesale so stale recipes from older seed
    // versions don't linger (users cannot author recipes yet, so the table
    // only ever contains seed data).
    await db.recipes.clear();
    await bulkAddRecipes(seedRecipes);

    // Update app metadata row
    await saveMeta({
      id: 'meta',
      schemaVersion: 1,
      seedVersion: CURRENT_SEED_VERSION,
      theme: meta?.theme || 'system'
    });

    console.log('Database successfully seeded.');
  }
}

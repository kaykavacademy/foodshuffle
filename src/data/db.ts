import Dexie, { type Table } from 'dexie';
import type { UserProfile, Recipe, MealPlan, PantryItem, AppMeta } from './types';

export class FoodShuffleDB extends Dexie {
  profile!: Table<UserProfile>;
  recipes!: Table<Recipe>;
  mealPlans!: Table<MealPlan>;
  pantry!: Table<PantryItem>;
  appMeta!: Table<AppMeta>;

  constructor() {
    super('foodshuffle');
    
    // Schema Version 1 Definition
    this.version(1).stores({
      profile: 'id',
      recipes: 'id, name, cuisine, difficulty, *dietTags, *allergens',
      mealPlans: 'id, weekStartDate',
      pantry: 'id, name, normalizedName',
      appMeta: 'id'
    });

    // Schema Version 2 Upgrade Stub (Upgrade path demonstration)
    /*
    this.version(2).stores({
      // example: adding a new index or altering table definitions
      recipes: 'id, name, cuisine, difficulty, *dietTags, *allergens, prepTimeMins'
    }).upgrade(async (tx) => {
      // Runs during database version upgrade automatically.
      // e.g., mapping existing structures or running calculations.
      console.log('Running database upgrade from Version 1 to 2...');
    });
    */
  }
}

export const db = new FoodShuffleDB();
export default db;

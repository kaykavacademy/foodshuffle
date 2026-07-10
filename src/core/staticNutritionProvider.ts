import type { NutritionProvider } from './providers';
import type { UserProfile, Goal } from '../data/types';
import { computeDailyTarget, macroTargets } from './nutrition';
import type { DailyTarget, MacroTargets } from './nutrition';

export const staticNutritionProvider: NutritionProvider = {
  dailyTarget(profile: UserProfile): DailyTarget {
    return computeDailyTarget(profile);
  },

  macroTargets(calories: number, goal: Goal): MacroTargets {
    return macroTargets(calories, goal);
  }
};

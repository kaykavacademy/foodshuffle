import type { MealPlan, Recipe, UserProfile } from '../data/types';
import type { MacroTargets, DailyTarget } from './nutrition';

export interface RecommendationContext {
  profile: UserProfile;
  /** Recipes that have already been selected in the current plan generation run, used to apply variety penalties */
  recentlyUsedRecipeIds: string[];
  /** Optional calorie target for the specific meal slot being scored to improve accuracy */
  targetMealCalories?: number;
}

export interface PlanInput {
  profile: UserProfile;
  /** The full pool of available recipes to draw from */
  availableRecipes: Recipe[];
  /** ISO date string for the Monday the plan starts on */
  startDate: string; 
  /** An existing plan to use as a baseline, preserving any locked meals */
  existingPlan?: MealPlan;
}

export interface ScoredRecipe extends Recipe {
  /** The computed score out of 100 */
  score: number;
  /** Text explanations for why the recipe received this score (e.g. "Matches favorite food", "Exceeds skill level") */
  reasons: string[];
}

export interface SwapSlot {
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  snackIndex?: number;
}

export interface RecommendationProvider {
  /**
   * Scores a pool of candidate recipes against a specific user context and meal slot.
   */
  scoreRecipes(candidates: Recipe[], ctx: RecommendationContext): ScoredRecipe[];

  /**
   * Generates a full 7-day weekly plan, filling in breakfast, lunch, dinner, and optional snacks.
   */
  generateWeeklyPlan(input: PlanInput): MealPlan;

  /**
   * Suggests top alternatives for a specific slot in a plan.
   */
  suggestSwap(slot: SwapSlot, currentPlan: MealPlan, ctx: RecommendationContext, availableRecipes: Recipe[]): ScoredRecipe[];
}

export interface NutritionProvider {
  /**
   * Computes the daily calorie target (TDEE). 
   * returns isEstimate=true if vital metrics (age/height/weight) were missing.
   */
  dailyTarget(profile: UserProfile): DailyTarget;

  /**
   * Computes the recommended macronutrient split in grams based on the calorie target and goal.
   */
  macroTargets(calories: number, goal: UserProfile['goal']): MacroTargets;
}

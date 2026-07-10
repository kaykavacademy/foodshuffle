import { create } from 'zustand';
import { getPlans, savePlan as repoSavePlan } from '../data/repo';
import { recommendationProvider } from '../app/providers';
import type { MealPlan, MealPlanDay, PlannedMeal, Recipe } from '../data/types';
import type { PlanInput, RecommendationContext, ScoredRecipe, SwapSlot } from '../core/providers';

function getSlotMeal(day: MealPlanDay | undefined, slot: SwapSlot): PlannedMeal | undefined {
  if (!day) return undefined;
  if (slot.mealType === 'snack') {
    return day.snacks?.[slot.snackIndex ?? 0];
  }
  return day[slot.mealType];
}

interface PlanState {
  currentPlan: MealPlan | null;
  isLoaded: boolean;
  loadPlan: () => Promise<void>;
  /** Generates a fresh plan (ignores any existing one). */
  generatePlan: (input: Omit<PlanInput, 'existingPlan'>) => Promise<void>;
  /** Regenerates the current plan, preserving locked meals. */
  regeneratePlan: (input: Omit<PlanInput, 'existingPlan'>) => Promise<void>;
  /** Suggests alternatives for a slot in the current plan. */
  suggestSwap: (slot: SwapSlot, ctx: RecommendationContext, availableRecipes: Recipe[]) => ScoredRecipe[];
  /** Replaces the recipe in a slot and persists. */
  applySwap: (slot: SwapSlot, recipe: Recipe) => Promise<void>;
  /** Locks/unlocks a meal so regeneration preserves it. */
  lockMeal: (slot: SwapSlot, locked: boolean) => Promise<void>;
}

export const usePlanStore = create<PlanState>((set, get) => ({
  currentPlan: null,
  isLoaded: false,

  loadPlan: async () => {
    const plans = await getPlans();
    // For now, we assume there's one active plan or we just pick the latest one
    const activePlan = plans.length > 0 ? plans[plans.length - 1] : null;
    set({ currentPlan: activePlan, isLoaded: true });
  },

  generatePlan: async (input) => {
    const newPlan = recommendationProvider.generateWeeklyPlan(input);
    await repoSavePlan(newPlan);
    set({ currentPlan: newPlan });
  },

  regeneratePlan: async (input) => {
    const { currentPlan } = get();
    if (!currentPlan) throw new Error('No active plan to regenerate.');
    const newPlan = recommendationProvider.generateWeeklyPlan({
      ...input,
      existingPlan: currentPlan
    });
    await repoSavePlan(newPlan);
    set({ currentPlan: newPlan });
  },

  suggestSwap: (slot, ctx, availableRecipes) => {
    const { currentPlan } = get();
    if (!currentPlan) throw new Error('No active plan to swap within.');
    return recommendationProvider.suggestSwap(slot, currentPlan, ctx, availableRecipes);
  },

  applySwap: async (slot, recipe) => {
    const { currentPlan } = get();
    if (!currentPlan) throw new Error('No active plan to swap within.');

    const updatedPlan: MealPlan = structuredClone(currentPlan);
    const day = updatedPlan.days.find((d) => d.date === slot.date);
    if (!day) throw new Error(`No plan day for ${slot.date}.`);

    const meal = getSlotMeal(day, slot);
    if (meal) {
      meal.recipeId = recipe.id;
      meal.locked = false;
    } else {
      // Swapping INTO an empty slot fills it — the slot the user most wants to fix
      const newMeal: PlannedMeal = { recipeId: recipe.id, servings: 1, locked: false };
      if (slot.mealType === 'snack') {
        day.snacks = day.snacks ?? [];
        day.snacks[slot.snackIndex ?? 0] = newMeal;
      } else {
        day[slot.mealType] = newMeal;
      }
      if (day.emptyReasons) delete day.emptyReasons[slot.mealType];
    }

    await repoSavePlan(updatedPlan);
    set({ currentPlan: updatedPlan });
  },

  lockMeal: async (slot, locked) => {
    const { currentPlan } = get();
    if (!currentPlan) return;

    const updatedPlan: MealPlan = structuredClone(currentPlan);
    const day = updatedPlan.days.find((d) => d.date === slot.date);
    const meal = getSlotMeal(day, slot);
    if (!meal) return;

    meal.locked = locked;

    await repoSavePlan(updatedPlan);
    set({ currentPlan: updatedPlan });
  }
}));

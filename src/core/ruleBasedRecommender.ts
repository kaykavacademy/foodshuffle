import type { 
  RecommendationProvider, 
  RecommendationContext, 
  PlanInput, 
  ScoredRecipe, 
  SwapSlot 
} from './providers';
import type { MealPlan, MealPlanDay, PlannedMeal, Recipe, UserProfile, MealType, Difficulty } from '../data/types';
import { staticNutritionProvider } from './staticNutritionProvider';
import { normalizeAllergen } from './allergens';

// --- Hard Constraints ---
export function filterCandidates(recipes: Recipe[], profile: UserProfile): Recipe[] {
  // SAFETY: normalize BOTH sides so free-text profile entries ("Peanuts",
  // "groundnuts") and any un-normalized legacy rows still match the canonical
  // recipe tokens — an exact-match miss here serves an allergen to the user.
  const userAllergens = new Set(profile.allergies.map(normalizeAllergen));

  return recipes.filter(recipe => {
    // 1. Exclude if ANY user allergen is in the recipe allergens
    const hasAllergen = recipe.allergens.some(a => userAllergens.has(normalizeAllergen(a)));
    if (hasAllergen) return false;

    // 2. Must satisfy EVERY active diet tag in the user's profile
    // If the user has 'none', it's always satisfied.
    const satisfiesDiets = profile.dietTags.every(t => t === 'none' || recipe.dietTags.includes(t));
    if (!satisfiesDiets) return false;

    return true;
  });
}

// --- Scoring Logic ---
function scoreRecipesInternal(candidates: Recipe[], ctx: RecommendationContext): ScoredRecipe[] {
  const { profile, recentlyUsedRecipeIds, targetMealCalories } = ctx;

  const difficultyMap: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };
  const skillMap: Record<string, number> = { beginner: 1, intermediate: 2, advanced: 3 };
  const userSkill = profile.skillLevel ? skillMap[profile.skillLevel] : 2; // default intermediate

  return candidates.map(recipe => {
    let score = 100;
    const reasons: string[] = [];

    // 1. Variety Penalty
    if (recentlyUsedRecipeIds.includes(recipe.id)) {
      score -= 50;
      reasons.push("Recently used in plan (-50)");
    }

    // 2. Calorie Fit
    if (targetMealCalories !== undefined && targetMealCalories > 0) {
      const diff = Math.abs(recipe.nutritionPerServing.calories - targetMealCalories);
      // Penalize 1 point per 20 calories off
      const penalty = Math.min(30, Math.floor(diff / 20));
      if (penalty > 0) {
        score -= penalty;
        reasons.push(`Calorie deviation (-${penalty})`);
      } else {
        reasons.push("Excellent calorie match");
      }
    }

    // 3. Skill Fit
    const recipeDiff = difficultyMap[recipe.difficulty];
    if (recipeDiff > userSkill) {
      score -= 20;
      reasons.push("Exceeds preferred cooking skill (-20)");
    }

    // 4. Time Fit / Willingness
    const totalTime = recipe.prepTimeMins + recipe.cookTimeMins;
    if (profile.willingnessToCook === 'prefer_not' && totalTime > 30) {
      score -= 25;
      reasons.push("Takes too long for preference (-25)");
    } else if (profile.willingnessToCook === 'sometimes' && totalTime > 60) {
      score -= 15;
      reasons.push("Time consuming (-15)");
    }

    // 5. Budget Fit
    if (profile.monthlyBudget && profile.monthlyBudget > 0) {
      // rough heuristic: 30 days, ~3 meals a day
      const dailyBudget = profile.monthlyBudget / 30;
      const mealsPerDay = profile.includeSnacks ? 4 : 3;
      const budgetPerMeal = dailyBudget / mealsPerDay;

      if (recipe.estimatedCostPerServing > budgetPerMeal) {
        const overage = recipe.estimatedCostPerServing - budgetPerMeal;
        const pctOver = overage / budgetPerMeal;
        const penalty = Math.min(25, Math.floor(pctOver * 10)); // e.g. 50% over = -5 points
        if (penalty > 0) {
          score -= penalty;
          reasons.push(`Over target meal budget (-${penalty})`);
        }
      }
    }

    // 6. Favorites Bonus
    const isFav = profile.favoriteFoods.some(fav => 
      recipe.name.toLowerCase().includes(fav.toLowerCase()) || 
      recipe.tags.some(t => t.toLowerCase().includes(fav.toLowerCase()))
    );
    if (isFav) {
      score += 10;
      reasons.push("Matches favorite foods (+10)");
    }

    return { ...recipe, score, reasons };
  });
}

// --- Helpers ---
function assignMealToDay(day: MealPlanDay, type: MealType, meal: PlannedMeal) {
  if (type === 'breakfast') day.breakfast = meal;
  else if (type === 'lunch') day.lunch = meal;
  else if (type === 'dinner') day.dinner = meal;
  else if (type === 'snack') {
    if (!day.snacks) day.snacks = [];
    day.snacks.push(meal);
  }
}

// --- Provider Implementation ---
export const ruleBasedRecommender: RecommendationProvider = {
  scoreRecipes(candidates: Recipe[], ctx: RecommendationContext): ScoredRecipe[] {
    const safeCandidates = filterCandidates(candidates, ctx.profile);
    return scoreRecipesInternal(safeCandidates, ctx).sort((a, b) => b.score - a.score);
  },

  generateWeeklyPlan(input: PlanInput): MealPlan {
    const { profile, availableRecipes, startDate, existingPlan } = input;
    const dailyTargetKcal = staticNutritionProvider.dailyTarget(profile).calories;
    
    // Global filter (Allergen safety & Diet correctness)
    const safeCandidates = filterCandidates(availableRecipes, profile);
    
    let totalWeeklyCost = 0;
    const recentlyUsed = new Set<string>();
    const days: MealPlanDay[] = [];
    const start = new Date(startDate);
    
    // Baseline distribution weights for meals
    const mealWeights: Record<MealType, number> = profile.includeSnacks
      ? { breakfast: 0.25, lunch: 0.30, snack: 0.10, dinner: 0.35 }
      : { breakfast: 0.25, lunch: 0.35, snack: 0, dinner: 0.40 };

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(currentDate.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayOfWeek = currentDate.getDay();

      const existingDay = existingPlan?.days.find(d => d.date === dateStr);
      const dayPlan: MealPlanDay = {
        date: dateStr,
        dayOfWeek,
        snacks: profile.includeSnacks ? [] : undefined
      };

      const mealTypesToPlan: MealType[] = profile.includeSnacks 
        ? ['breakfast', 'lunch', 'snack', 'dinner'] 
        : ['breakfast', 'lunch', 'dinner'];

      let caloriesAssignedToday = 0;

      for (let m = 0; m < mealTypesToPlan.length; m++) {
        const mealType = mealTypesToPlan[m];

        // Calculate dynamic target for this slot based on what's left for the day
        let remainingWeights = 0;
        for (let j = m; j < mealTypesToPlan.length; j++) {
           remainingWeights += mealWeights[mealTypesToPlan[j]];
        }
        
        let targetCalories = 0;
        if (remainingWeights > 0) {
           const caloriesRemainingForDay = Math.max(0, dailyTargetKcal - caloriesAssignedToday);
           const currentMealWeightRatio = mealWeights[mealType] / remainingWeights;
           targetCalories = caloriesRemainingForDay * currentMealWeightRatio;
        }

        // 1. Check for locked meal
        let lockedMeal: PlannedMeal | undefined;
        if (existingDay) {
           if (mealType === 'breakfast' && existingDay.breakfast?.locked) lockedMeal = existingDay.breakfast;
           else if (mealType === 'lunch' && existingDay.lunch?.locked) lockedMeal = existingDay.lunch;
           else if (mealType === 'dinner' && existingDay.dinner?.locked) lockedMeal = existingDay.dinner;
           else if (mealType === 'snack' && existingDay.snacks && existingDay.snacks.length > 0) {
              const firstLocked = existingDay.snacks.find(s => s.locked);
              if (firstLocked) lockedMeal = firstLocked;
           }
        }

        if (lockedMeal) {
          // SAFETY: a lock never overrides the hard filter. If the profile
          // changed since locking (new allergy, new diet tag) and the locked
          // recipe no longer passes, drop the lock and refill the slot safely.
          const lockedRecipe = safeCandidates.find(x => x.id === lockedMeal!.recipeId);
          if (lockedRecipe) {
            assignMealToDay(dayPlan, mealType, lockedMeal);
            recentlyUsed.add(lockedMeal.recipeId);
            totalWeeklyCost += lockedRecipe.estimatedCostPerServing * lockedMeal.servings;
            caloriesAssignedToday += lockedRecipe.nutritionPerServing.calories * lockedMeal.servings;
            continue;
          }
          // fall through: locked recipe is now allergen/diet-unsafe (or gone)
        }

        // 2. Score and pick best recipe for the slot
        const ctx: RecommendationContext = {
          profile,
          recentlyUsedRecipeIds: Array.from(recentlyUsed),
          targetMealCalories: targetCalories
        };

        const mealTypeCandidates = safeCandidates.filter(r => r.mealTypes.includes(mealType));

        // Robustness: If zero candidates exist, the slot is intentionally left empty (undefined).
        // It does not crash, nor does it fall back to an unsafe allergen-containing recipe.
        // The engine knows WHY it skipped — record it so the UI can surface it.
        if (mealTypeCandidates.length === 0) {
           const anyOfType = availableRecipes.some(r => r.mealTypes.includes(mealType));
           dayPlan.emptyReasons = {
             ...dayPlan.emptyReasons,
             [mealType]: anyOfType
               ? `No ${mealType} in your library passes your allergy and diet filters — adjust filters or add a recipe.`
               : `No ${mealType} recipes in your library yet — add one to fill this slot.`
           };
           continue;
        }

        const scored = scoreRecipesInternal(mealTypeCandidates, ctx).sort((a, b) => b.score - a.score);
        
        // Pick the top scoring recipe. Even if the budget is super tight and causes negative points, 
        // this guarantees we still return a complete plan by picking the "least bad" fit (closest fit).
        const best = scored[0];
        
        if (best) {
          const pm: PlannedMeal = {
            recipeId: best.id,
            servings: 1,
            locked: false
          };
          assignMealToDay(dayPlan, mealType, pm);
          recentlyUsed.add(best.id);
          totalWeeklyCost += best.estimatedCostPerServing * pm.servings;
          caloriesAssignedToday += best.nutritionPerServing.calories * pm.servings;
        }
      }

      days.push(dayPlan);
    }

    return {
      id: existingPlan ? existingPlan.id : crypto.randomUUID(),
      weekStartDate: startDate,
      days,
      targetCaloriesPerDay: dailyTargetKcal,
      estimatedWeeklyCost: totalWeeklyCost,
      createdAt: new Date().toISOString(),
      profileSnapshot: {
        dietTags: profile.dietTags,
        allergies: profile.allergies,
        goal: profile.goal,
        skillLevel: profile.skillLevel,
        monthlyBudget: profile.monthlyBudget,
        currency: profile.currency
      }
    };
  },

  suggestSwap(slot: SwapSlot, currentPlan: MealPlan, ctx: RecommendationContext, availableRecipes: Recipe[]): ScoredRecipe[] {
    const safeCandidates = filterCandidates(availableRecipes, ctx.profile)
      .filter(r => r.mealTypes.includes(slot.mealType));
      
    const scored = scoreRecipesInternal(safeCandidates, ctx);
    
    // If the slot currently has a recipe, penalize it heavily so we don't suggest the same thing they're swapping out
    const existingDay = currentPlan.days.find(d => d.date === slot.date);
    if (existingDay) {
      let currentRecipeId: string | undefined;
      if (slot.mealType === 'breakfast') currentRecipeId = existingDay.breakfast?.recipeId;
      else if (slot.mealType === 'lunch') currentRecipeId = existingDay.lunch?.recipeId;
      else if (slot.mealType === 'dinner') currentRecipeId = existingDay.dinner?.recipeId;
      else if (slot.mealType === 'snack' && existingDay.snacks && slot.snackIndex !== undefined) {
        currentRecipeId = existingDay.snacks[slot.snackIndex]?.recipeId;
      }
      
      if (currentRecipeId) {
        const item = scored.find(s => s.id === currentRecipeId);
        if (item) {
          item.score -= 200;
          item.reasons.push("Currently selected recipe");
        }
      }
    }

    return scored.sort((a, b) => b.score - a.score).slice(0, 5); // top 5 alternatives
  }
};

import type {
  ActivityLevel,
  Gender,
  Goal,
  Nutrition,
  UserProfile
} from '../data/types';

/**
 * Pure nutrition math — no React, no Dexie, no I/O.
 *
 * Calorie pipeline:
 *   Mifflin-St Jeor BMR → × activity factor → TDEE → goal adjustment → clamp.
 * When height/weight are absent (or implausible), a heuristic band based on
 * age/gender/activity stands in and the result is flagged `isEstimate`.
 */

// ---------------------------------------------------------------------------
// Safety bounds
// ---------------------------------------------------------------------------

/** Never recommend below this, regardless of goal math on small bodies. */
export const MIN_DAILY_CALORIES = 1200;
/** Ceiling above athlete-level needs; guards against absurd inputs. */
export const MAX_DAILY_CALORIES = 5000;

// Mifflin-St Jeor was validated on adults; inputs are clamped to these bounds
// so implausible values (age 5, height 0, weight 500) cannot produce unsafe
// or nonsensical BMRs when the formula is called directly.
const AGE_BOUNDS = { min: 15, max: 100 } as const;
const HEIGHT_BOUNDS_CM = { min: 120, max: 230 } as const;
const WEIGHT_BOUNDS_KG = { min: 30, max: 250 } as const;

/** Assumed when the profile has no age (median adult user). */
const DEFAULT_AGE = 30;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function clampCalorieTarget(calories: number): number {
  return Math.round(clamp(calories, MIN_DAILY_CALORIES, MAX_DAILY_CALORIES));
}

// ---------------------------------------------------------------------------
// BMR / TDEE
// ---------------------------------------------------------------------------

/**
 * Mifflin-St Jeor basal metabolic rate (kcal/day).
 *   male:   10w + 6.25h − 5a + 5
 *   female: 10w + 6.25h − 5a − 161
 * For non-binary / undisclosed / missing gender the midpoint of the two
 * constants (−78) is used. Inputs are clamped to plausible adult ranges.
 */
export function mifflinStJeorBMR(
  gender: Gender | undefined,
  age: number,
  heightCm: number,
  weightKg: number
): number {
  const a = clamp(age, AGE_BOUNDS.min, AGE_BOUNDS.max);
  const h = clamp(heightCm, HEIGHT_BOUNDS_CM.min, HEIGHT_BOUNDS_CM.max);
  const w = clamp(weightKg, WEIGHT_BOUNDS_KG.min, WEIGHT_BOUNDS_KG.max);

  const genderConstant = gender === 'male' ? 5 : gender === 'female' ? -161 : -78;
  return 10 * w + 6.25 * h - 5 * a + genderConstant;
}

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  athlete: 1.9
};

/** Standard TDEE multipliers; missing level assumes lightly active. */
export function activityFactor(level: ActivityLevel | undefined): number {
  return level ? ACTIVITY_FACTORS[level] : ACTIVITY_FACTORS.lightly_active;
}

/** Total daily energy expenditure. */
export function tdee(bmr: number, level: ActivityLevel | undefined): number {
  return bmr * activityFactor(level);
}

// ---------------------------------------------------------------------------
// Goal adjustment
// ---------------------------------------------------------------------------

const GOAL_ADJUSTMENTS: Record<Goal, number> = {
  weight_loss: -500,
  weight_gain: 400,
  fitness: 300, // lean-gain surplus
  general_health: 0,
  maintain: 0
};

/**
 * Shifts TDEE by the goal's kcal delta, then clamps to the safety band so an
 * aggressive deficit on a small body can never dip below MIN_DAILY_CALORIES.
 */
export function goalAdjustedTarget(tdeeKcal: number, goal: Goal): number {
  return clampCalorieTarget(tdeeKcal + GOAL_ADJUSTMENTS[goal]);
}

// ---------------------------------------------------------------------------
// Heuristic fallback (no body metrics)
// ---------------------------------------------------------------------------

/**
 * Calorie band estimate when height/weight are unknown, loosely following
 * dietary-guideline tables: a gender base, adjusted for age bracket and
 * activity, then goal-shifted and clamped. Every parameter is optional —
 * missing values fall back to neutral middle-ground assumptions.
 */
export function estimateCalorieBandWithoutBodyMetrics(
  age: number | undefined,
  gender: Gender | undefined,
  activityLevel: ActivityLevel | undefined,
  goal: Goal
): number {
  const base = gender === 'male' ? 2200 : gender === 'female' ? 1800 : 2000;

  const effectiveAge = clamp(age ?? DEFAULT_AGE, AGE_BOUNDS.min, AGE_BOUNDS.max);
  const ageDelta =
    effectiveAge < 25 ? 100 : effectiveAge <= 50 ? 0 : effectiveAge <= 65 ? -100 : -200;

  const activityDelta: Record<ActivityLevel, number> = {
    sedentary: -200,
    lightly_active: 0,
    moderately_active: 200,
    very_active: 400,
    athlete: 600
  };
  const activity = activityLevel ? activityDelta[activityLevel] : 0;

  return clampCalorieTarget(base + ageDelta + activity + GOAL_ADJUSTMENTS[goal]);
}

// ---------------------------------------------------------------------------
// Daily target
// ---------------------------------------------------------------------------

export interface DailyTarget {
  calories: number;
  /** true when derived from the heuristic band instead of real body metrics */
  isEstimate: boolean;
}

type TargetProfile = Pick<
  UserProfile,
  'gender' | 'age' | 'heightCm' | 'weightKg' | 'activityLevel' | 'goal'
>;

function isPlausible(value: number | undefined, min: number, max: number): boolean {
  return value !== undefined && Number.isFinite(value) && value >= min && value <= max;
}

/**
 * The single entry point the app should use. Runs the full Mifflin-St Jeor
 * pipeline when plausible height AND weight are present; otherwise falls back
 * to the heuristic band and flags the result as an estimate. Zero or absurd
 * body metrics (height 0, weight 500 kg) are treated as absent rather than
 * fed into the formula.
 */
export function computeDailyTarget(profile: TargetProfile): DailyTarget {
  const { gender, age, heightCm, weightKg, activityLevel, goal } = profile;

  const hasBodyMetrics =
    isPlausible(heightCm, HEIGHT_BOUNDS_CM.min, HEIGHT_BOUNDS_CM.max) &&
    isPlausible(weightKg, WEIGHT_BOUNDS_KG.min, WEIGHT_BOUNDS_KG.max);

  if (hasBodyMetrics) {
    const bmr = mifflinStJeorBMR(gender, age ?? DEFAULT_AGE, heightCm!, weightKg!);
    return {
      calories: goalAdjustedTarget(tdee(bmr, activityLevel), goal),
      isEstimate: false
    };
  }

  return {
    calories: estimateCalorieBandWithoutBodyMetrics(age, gender, activityLevel, goal),
    isEstimate: true
  };
}

// ---------------------------------------------------------------------------
// Macro targets
// ---------------------------------------------------------------------------

export interface MacroTargets {
  proteinG: number;
  carbsG: number;
  fatG: number;
}

// Percent of calories from protein / carbs / fat, per goal. Each row sums to 1.
const MACRO_SPLITS: Record<Goal, { protein: number; carbs: number; fat: number }> = {
  general_health: { protein: 0.25, carbs: 0.45, fat: 0.3 },
  maintain: { protein: 0.25, carbs: 0.45, fat: 0.3 },
  weight_loss: { protein: 0.35, carbs: 0.35, fat: 0.3 }, // protein-forward to preserve lean mass
  weight_gain: { protein: 0.25, carbs: 0.5, fat: 0.25 },
  fitness: { protein: 0.3, carbs: 0.45, fat: 0.25 }
};

/**
 * Splits a calorie target into gram targets using the 4/4/9 kcal-per-gram rule.
 * Non-finite or negative calorie inputs yield zeroed targets.
 */
export function macroTargets(calories: number, goal: Goal): MacroTargets {
  const kcal = Number.isFinite(calories) && calories > 0 ? calories : 0;
  const split = MACRO_SPLITS[goal];
  return {
    proteinG: Math.round((kcal * split.protein) / 4),
    carbsG: Math.round((kcal * split.carbs) / 4),
    fatG: Math.round((kcal * split.fat) / 9)
  };
}

// ---------------------------------------------------------------------------
// Nutrition arithmetic (roll-ups and serving scaling)
// ---------------------------------------------------------------------------

const round1 = (n: number): number => Math.round(n * 10) / 10;

/**
 * Sums a list of per-meal nutrition into a day/week roll-up. Optional fields
 * (fiber/sugar/sodium) are treated as 0 when absent so totals stay numeric.
 * An empty list yields an all-zero Nutrition.
 */
export function sumNutrition(meals: readonly Nutrition[]): Nutrition {
  const total: Required<Nutrition> = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0
  };

  for (const meal of meals) {
    total.calories += meal.calories;
    total.protein += meal.protein;
    total.carbs += meal.carbs;
    total.fat += meal.fat;
    total.fiber += meal.fiber ?? 0;
    total.sugar += meal.sugar ?? 0;
    total.sodium += meal.sodium ?? 0;
  }

  return {
    calories: round1(total.calories),
    protein: round1(total.protein),
    carbs: round1(total.carbs),
    fat: round1(total.fat),
    fiber: round1(total.fiber),
    sugar: round1(total.sugar),
    sodium: round1(total.sodium)
  };
}

/**
 * Scales per-serving nutrition to a serving count (fractional allowed).
 * Negative or non-finite serving counts are treated as 0. Optional fields
 * that are absent stay absent — scaling doesn't invent data.
 */
export function scaleNutrition(nutritionPerServing: Nutrition, servings: number): Nutrition {
  const factor = Number.isFinite(servings) && servings > 0 ? servings : 0;

  const scaled: Nutrition = {
    calories: round1(nutritionPerServing.calories * factor),
    protein: round1(nutritionPerServing.protein * factor),
    carbs: round1(nutritionPerServing.carbs * factor),
    fat: round1(nutritionPerServing.fat * factor)
  };
  if (nutritionPerServing.fiber !== undefined) scaled.fiber = round1(nutritionPerServing.fiber * factor);
  if (nutritionPerServing.sugar !== undefined) scaled.sugar = round1(nutritionPerServing.sugar * factor);
  if (nutritionPerServing.sodium !== undefined) scaled.sodium = round1(nutritionPerServing.sodium * factor);

  return scaled;
}

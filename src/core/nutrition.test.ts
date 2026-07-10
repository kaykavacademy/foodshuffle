import { describe, it, expect } from 'vitest';
import type { Goal, Nutrition } from '../data/types';
import {
  MIN_DAILY_CALORIES,
  MAX_DAILY_CALORIES,
  clampCalorieTarget,
  mifflinStJeorBMR,
  activityFactor,
  tdee,
  goalAdjustedTarget,
  estimateCalorieBandWithoutBodyMetrics,
  computeDailyTarget,
  macroTargets,
  sumNutrition,
  scaleNutrition
} from './nutrition';

const ALL_GOALS: Goal[] = ['general_health', 'weight_loss', 'weight_gain', 'fitness', 'maintain'];

describe('mifflinStJeorBMR', () => {
  it('clamps implausible height and weight to the bounds instead of extrapolating', () => {
    // beyond-max inputs compute identically to the max bound
    expect(mifflinStJeorBMR('male', 30, 500, 70)).toBe(mifflinStJeorBMR('male', 30, 250, 70));
    expect(mifflinStJeorBMR('male', 30, 175, 900)).toBe(mifflinStJeorBMR('male', 30, 175, 400));
    // below-min inputs clamp up to the min bound
    expect(mifflinStJeorBMR('female', 30, 10, 60)).toBe(mifflinStJeorBMR('female', 30, 90, 60));
    expect(mifflinStJeorBMR('female', 30, 165, 1)).toBe(mifflinStJeorBMR('female', 30, 165, 25));
  });

  it('matches the textbook formula for males and females', () => {
    // male: 10*70 + 6.25*175 - 5*30 + 5
    expect(mifflinStJeorBMR('male', 30, 175, 70)).toBeCloseTo(1648.75);
    // female: 10*60 + 6.25*165 - 5*30 - 161
    expect(mifflinStJeorBMR('female', 30, 165, 60)).toBeCloseTo(1320.25);
  });

  it('uses the midpoint constant for non-binary, undisclosed, or missing gender', () => {
    const male = mifflinStJeorBMR('male', 30, 170, 70);
    const female = mifflinStJeorBMR('female', 30, 170, 70);
    const midpoint = (male + female) / 2;

    expect(mifflinStJeorBMR('non_binary', 30, 170, 70)).toBeCloseTo(midpoint);
    expect(mifflinStJeorBMR('prefer_not_to_say', 30, 170, 70)).toBeCloseTo(midpoint);
    expect(mifflinStJeorBMR(undefined, 30, 170, 70)).toBeCloseTo(midpoint);
  });

  it('clamps implausible ages instead of extrapolating', () => {
    // age 5 is treated as the adult minimum (15); age 200 as the maximum (100)
    expect(mifflinStJeorBMR('male', 5, 175, 70)).toBeCloseTo(mifflinStJeorBMR('male', 15, 175, 70));
    expect(mifflinStJeorBMR('male', 200, 175, 70)).toBeCloseTo(mifflinStJeorBMR('male', 100, 175, 70));
    // age 100 is within bounds and used as-is
    expect(mifflinStJeorBMR('male', 100, 175, 70)).toBeCloseTo(10 * 70 + 6.25 * 175 - 5 * 100 + 5);
  });

  it('never returns NaN or negative values for degenerate inputs', () => {
    const degenerate = [
      mifflinStJeorBMR('female', 0, 0, 0),
      mifflinStJeorBMR('male', NaN, NaN, NaN),
      mifflinStJeorBMR(undefined, -50, -170, -70),
      mifflinStJeorBMR('male', 30, Infinity, Infinity)
    ];
    for (const bmr of degenerate) {
      expect(Number.isFinite(bmr)).toBe(true);
      expect(bmr).toBeGreaterThan(0);
    }
  });
});

describe('activityFactor / tdee', () => {
  it('maps every activity level to its standard multiplier', () => {
    expect(activityFactor('sedentary')).toBe(1.2);
    expect(activityFactor('lightly_active')).toBe(1.375);
    expect(activityFactor('moderately_active')).toBe(1.55);
    expect(activityFactor('very_active')).toBe(1.725);
    expect(activityFactor('athlete')).toBe(1.9);
  });

  it('defaults a missing level to lightly active', () => {
    expect(activityFactor(undefined)).toBe(1.375);
  });

  it('tdee multiplies BMR by the activity factor', () => {
    expect(tdee(1600, 'sedentary')).toBeCloseTo(1920);
    expect(tdee(1600, 'athlete')).toBeCloseTo(3040);
    expect(tdee(1600, undefined)).toBeCloseTo(2200);
  });
});

describe('goalAdjustedTarget', () => {
  it('shifts the target in the expected direction per goal', () => {
    const base = 2400;
    expect(goalAdjustedTarget(base, 'weight_loss')).toBe(1900);
    expect(goalAdjustedTarget(base, 'weight_gain')).toBe(2800);
    expect(goalAdjustedTarget(base, 'fitness')).toBe(2700);
    expect(goalAdjustedTarget(base, 'maintain')).toBe(base);
    expect(goalAdjustedTarget(base, 'general_health')).toBe(base);
  });

  it('gain adjustments stay within the +300..500 band', () => {
    const base = 2400;
    for (const goal of ['weight_gain', 'fitness'] as Goal[]) {
      const delta = goalAdjustedTarget(base, goal) - base;
      expect(delta).toBeGreaterThanOrEqual(300);
      expect(delta).toBeLessThanOrEqual(500);
    }
  });

  it('clamps aggressive deficits on small bodies to the safety floor', () => {
    // TDEE 1500 - 500 = 1000, below the 1200 floor
    expect(goalAdjustedTarget(1500, 'weight_loss')).toBe(MIN_DAILY_CALORIES);
    // even absurdly low TDEEs never go sub-floor
    expect(goalAdjustedTarget(300, 'weight_loss')).toBe(MIN_DAILY_CALORIES);
  });

  it('clamps to the ceiling for absurdly high inputs', () => {
    expect(goalAdjustedTarget(9000, 'weight_gain')).toBe(MAX_DAILY_CALORIES);
  });

  it('clampCalorieTarget handles non-finite input by returning the floor', () => {
    expect(clampCalorieTarget(NaN)).toBe(MIN_DAILY_CALORIES);
  });
});

describe('estimateCalorieBandWithoutBodyMetrics (fallback path)', () => {
  it('returns plausible values across all input combinations', () => {
    const genders = ['male', 'female', 'non_binary', undefined] as const;
    const levels = ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'athlete', undefined] as const;
    const ages = [5, 18, 30, 55, 70, 100, undefined];

    for (const gender of genders) {
      for (const level of levels) {
        for (const age of ages) {
          for (const goal of ALL_GOALS) {
            const kcal = estimateCalorieBandWithoutBodyMetrics(age, gender, level, goal);
            expect(Number.isFinite(kcal)).toBe(true);
            expect(kcal).toBeGreaterThanOrEqual(MIN_DAILY_CALORIES);
            expect(kcal).toBeLessThanOrEqual(MAX_DAILY_CALORIES);
          }
        }
      }
    }
  });

  it('gives males a higher band than females, all else equal', () => {
    const male = estimateCalorieBandWithoutBodyMetrics(30, 'male', 'moderately_active', 'maintain');
    const female = estimateCalorieBandWithoutBodyMetrics(30, 'female', 'moderately_active', 'maintain');
    expect(male).toBeGreaterThan(female);
  });

  it('uses a midpoint band when gender is missing or non-binary', () => {
    const male = estimateCalorieBandWithoutBodyMetrics(30, 'male', 'sedentary', 'maintain');
    const female = estimateCalorieBandWithoutBodyMetrics(30, 'female', 'sedentary', 'maintain');
    const unknown = estimateCalorieBandWithoutBodyMetrics(30, undefined, 'sedentary', 'maintain');
    expect(unknown).toBeGreaterThan(female);
    expect(unknown).toBeLessThan(male);
  });

  it('scales with activity and declines with age', () => {
    const sedentary = estimateCalorieBandWithoutBodyMetrics(30, 'female', 'sedentary', 'maintain');
    const athlete = estimateCalorieBandWithoutBodyMetrics(30, 'female', 'athlete', 'maintain');
    expect(athlete).toBeGreaterThan(sedentary);

    const young = estimateCalorieBandWithoutBodyMetrics(20, 'male', 'lightly_active', 'maintain');
    const senior = estimateCalorieBandWithoutBodyMetrics(75, 'male', 'lightly_active', 'maintain');
    expect(young).toBeGreaterThan(senior);
  });

  it('shifts by goal in the expected direction', () => {
    const maintain = estimateCalorieBandWithoutBodyMetrics(30, 'male', 'moderately_active', 'maintain');
    const loss = estimateCalorieBandWithoutBodyMetrics(30, 'male', 'moderately_active', 'weight_loss');
    const gain = estimateCalorieBandWithoutBodyMetrics(30, 'male', 'moderately_active', 'weight_gain');
    expect(loss).toBeLessThan(maintain);
    expect(gain).toBeGreaterThan(maintain);
  });

  it('respects the safety floor for the smallest bands', () => {
    // female + sedentary + senior + weight loss is the lowest possible band
    const lowest = estimateCalorieBandWithoutBodyMetrics(80, 'female', 'sedentary', 'weight_loss');
    expect(lowest).toBe(MIN_DAILY_CALORIES);
  });
});

describe('computeDailyTarget', () => {
  const fullProfile = {
    gender: 'male' as const,
    age: 30,
    heightCm: 175,
    weightKg: 70,
    activityLevel: 'moderately_active' as const,
    goal: 'maintain' as const
  };

  it('uses Mifflin-St Jeor with full metrics (isEstimate: false) and a plausible number', () => {
    const target = computeDailyTarget(fullProfile);
    expect(target.isEstimate).toBe(false);
    // BMR 1648.75 × 1.55 ≈ 2556
    expect(target.calories).toBe(Math.round(1648.75 * 1.55));
    expect(target.calories).toBeGreaterThan(1800);
    expect(target.calories).toBeLessThan(3500);
  });

  it('falls back to the heuristic when height or weight is missing (isEstimate: true)', () => {
    const noHeight = computeDailyTarget({ ...fullProfile, heightCm: undefined });
    const noWeight = computeDailyTarget({ ...fullProfile, weightKg: undefined });
    const neither = computeDailyTarget({ ...fullProfile, heightCm: undefined, weightKg: undefined });

    for (const t of [noHeight, noWeight, neither]) {
      expect(t.isEstimate).toBe(true);
      expect(t.calories).toBeGreaterThanOrEqual(MIN_DAILY_CALORIES);
      expect(t.calories).toBeLessThanOrEqual(MAX_DAILY_CALORIES);
    }
  });

  it('treats zero or absurd body metrics as absent, not as formula inputs', () => {
    expect(computeDailyTarget({ ...fullProfile, heightCm: 0 }).isEstimate).toBe(true);
    expect(computeDailyTarget({ ...fullProfile, weightKg: 0 }).isEstimate).toBe(true);
    expect(computeDailyTarget({ ...fullProfile, weightKg: 500 }).isEstimate).toBe(true);
    expect(computeDailyTarget({ ...fullProfile, heightCm: NaN }).isEstimate).toBe(true);
  });

  it('handles missing gender, age, and activity level without NaN', () => {
    const target = computeDailyTarget({
      gender: undefined,
      age: undefined,
      heightCm: 170,
      weightKg: 65,
      activityLevel: undefined,
      goal: 'general_health'
    });
    expect(target.isEstimate).toBe(false);
    expect(Number.isFinite(target.calories)).toBe(true);
    expect(target.calories).toBeGreaterThanOrEqual(MIN_DAILY_CALORIES);
  });

  it('shifts the metric-based target per goal; maintain equals tdee', () => {
    const byGoal = Object.fromEntries(
      ALL_GOALS.map((goal) => [goal, computeDailyTarget({ ...fullProfile, goal }).calories])
    ) as Record<Goal, number>;

    expect(byGoal.maintain).toBe(Math.round(tdee(1648.75, 'moderately_active')));
    expect(byGoal.general_health).toBe(byGoal.maintain);
    expect(byGoal.weight_loss).toBe(byGoal.maintain - 500);
    expect(byGoal.weight_gain).toBe(byGoal.maintain + 400);
    expect(byGoal.fitness).toBe(byGoal.maintain + 300);
  });

  it('clamps small-body weight-loss targets to the safety floor', () => {
    const target = computeDailyTarget({
      gender: 'female',
      age: 25,
      heightCm: 150,
      weightKg: 42,
      activityLevel: 'sedentary',
      goal: 'weight_loss'
    });
    // BMR ≈ 1071.5, TDEE ≈ 1285.8, −500 ⇒ ~786 → clamped
    expect(target.isEstimate).toBe(false);
    expect(target.calories).toBe(MIN_DAILY_CALORIES);
  });

  it('never returns NaN, negative, or sub-floor values for extreme profiles', () => {
    const extremes = [
      { gender: undefined, age: 5, heightCm: 120, weightKg: 30, activityLevel: undefined, goal: 'weight_loss' as Goal },
      { gender: 'female' as const, age: 100, heightCm: 230, weightKg: 250, activityLevel: 'athlete' as const, goal: 'weight_gain' as Goal },
      { gender: 'male' as const, age: -10, heightCm: -175, weightKg: -70, activityLevel: 'sedentary' as const, goal: 'weight_loss' as Goal }
    ];
    for (const profile of extremes) {
      const target = computeDailyTarget(profile);
      expect(Number.isFinite(target.calories)).toBe(true);
      expect(target.calories).toBeGreaterThanOrEqual(MIN_DAILY_CALORIES);
      expect(target.calories).toBeLessThanOrEqual(MAX_DAILY_CALORIES);
    }
  });
});

describe('macroTargets', () => {
  it('sums back to ~calories via the 4/4/9 rule for every goal', () => {
    for (const goal of ALL_GOALS) {
      const kcal = 2200;
      const { proteinG, carbsG, fatG } = macroTargets(kcal, goal);
      const derived = proteinG * 4 + carbsG * 4 + fatG * 9;
      // rounding to whole grams costs at most a few kcal
      expect(Math.abs(derived - kcal)).toBeLessThanOrEqual(kcal * 0.02);
    }
  });

  it('changes the split by goal (weight loss is protein-forward)', () => {
    const loss = macroTargets(2000, 'weight_loss');
    const health = macroTargets(2000, 'general_health');
    const gain = macroTargets(2000, 'weight_gain');

    expect(loss.proteinG).toBeGreaterThan(health.proteinG);
    expect(loss.carbsG).toBeLessThan(health.carbsG);
    expect(gain.carbsG).toBeGreaterThan(health.carbsG);
  });

  it('zeroes out for non-finite or negative calories', () => {
    for (const bad of [NaN, -100, -Infinity]) {
      expect(macroTargets(bad, 'maintain')).toEqual({ proteinG: 0, carbsG: 0, fatG: 0 });
    }
  });
});

describe('sumNutrition', () => {
  const meal = (calories: number, extras: Partial<Nutrition> = {}): Nutrition => ({
    calories,
    protein: 10,
    carbs: 20,
    fat: 5,
    ...extras
  });

  it('returns all-zero nutrition for an empty list', () => {
    expect(sumNutrition([])).toEqual({
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0
    });
  });

  it('sums required and optional fields, treating absent optionals as 0', () => {
    const total = sumNutrition([
      meal(400, { fiber: 5, sugar: 8, sodium: 300 }),
      meal(600), // no optional fields
      meal(300, { fiber: 2 })
    ]);
    expect(total.calories).toBe(1300);
    expect(total.protein).toBe(30);
    expect(total.carbs).toBe(60);
    expect(total.fat).toBe(15);
    expect(total.fiber).toBe(7);
    expect(total.sugar).toBe(8);
    expect(total.sodium).toBe(300);
  });

  it('avoids floating point noise in the totals', () => {
    const total = sumNutrition([meal(100.15), meal(200.17)]);
    expect(total.calories).toBe(300.3);
  });
});

describe('scaleNutrition', () => {
  const perServing: Nutrition = {
    calories: 450,
    protein: 20,
    carbs: 60,
    fat: 15,
    fiber: 6,
    sodium: 500
    // sugar deliberately absent
  };

  it('scales linearly, including fractional servings', () => {
    const scaled = scaleNutrition(perServing, 1.5);
    expect(scaled.calories).toBe(675);
    expect(scaled.protein).toBe(30);
    expect(scaled.carbs).toBe(90);
    expect(scaled.fat).toBe(22.5);
    expect(scaled.fiber).toBe(9);
    expect(scaled.sodium).toBe(750);
  });

  it('preserves absent optional fields instead of inventing zeros', () => {
    const scaled = scaleNutrition(perServing, 2);
    expect(scaled.sugar).toBeUndefined();
    expect(scaled.fiber).toBe(12);
  });

  it('treats zero, negative, and non-finite servings as zero', () => {
    for (const servings of [0, -2, NaN, Infinity]) {
      const scaled = scaleNutrition(perServing, servings);
      expect(scaled.calories).toBe(0);
      expect(scaled.protein).toBe(0);
    }
  });

  it('round-trips with sumNutrition for a day roll-up', () => {
    const day = sumNutrition([
      scaleNutrition(perServing, 1),
      scaleNutrition(perServing, 0.5)
    ]);
    expect(day.calories).toBe(675);
    expect(day.protein).toBe(30);
  });
});

import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  LockIcon,
  SquareUnlock02Icon,
  RepeatIcon,
  ArrowRight01Icon
} from '@hugeicons/core-free-icons';
import { usePlanStore } from '../../store/usePlanStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useUiStore } from '../../store/useUiStore';
import { getRecipes } from '../../data/repo';
import { Button, Card, ErrorCard, Modal, Tag, ProgressBar } from '../../components';
import type { MealPlanDay, MealType, PlannedMeal, Recipe } from '../../data/types';
import type { ScoredRecipe, SwapSlot } from '../../core/providers';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack'
};

function mondayOfCurrentWeek(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Sunday -> previous Monday
  now.setDate(now.getDate() + diff);
  return now.toISOString().split('T')[0];
}

const fmt = (n: number) => Math.round(n).toLocaleString();

// A day slightly over its slice of the monthly budget is normal variance —
// the WEEKLY total is the real budget signal (that's what the monthly budget
// constrains, and it stays strict). Only flag days MEANINGFULLY over.
const DAY_OVER_BUDGET_TOLERANCE = 1.15;

interface SlotView {
  mealType: MealType;
  snackIndex?: number;
  meal?: PlannedMeal;
  emptyReason?: string;
}

function daySlots(day: MealPlanDay, includeSnacks: boolean): SlotView[] {
  const slots: SlotView[] = [
    { mealType: 'breakfast', meal: day.breakfast, emptyReason: day.emptyReasons?.breakfast },
    { mealType: 'lunch', meal: day.lunch, emptyReason: day.emptyReasons?.lunch },
    { mealType: 'dinner', meal: day.dinner, emptyReason: day.emptyReasons?.dinner }
  ];
  if (includeSnacks) {
    const snacks = day.snacks ?? [];
    if (snacks.length === 0) {
      slots.push({ mealType: 'snack', snackIndex: 0, emptyReason: day.emptyReasons?.snack });
    } else {
      snacks.forEach((meal, i) => slots.push({ mealType: 'snack', snackIndex: i, meal }));
    }
  }
  return slots;
}

export const ThisWeek: React.FC = () => {
  const currentPlan = usePlanStore((s) => s.currentPlan);
  const isLoaded = usePlanStore((s) => s.isLoaded);
  const profile = useProfileStore((s) => s.profile);
  const getDailyTarget = useProfileStore((s) => s.getDailyTarget);
  const getMacroTargets = useProfileStore((s) => s.getMacroTargets);

  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [busy, setBusy] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const [swapState, setSwapState] = useState<{
    slot: SwapSlot;
    dayLabel: string;
    suggestions: ScoredRecipe[];
  } | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);
  const load = () => {
    setLoadError(null);
    Promise.all([usePlanStore.getState().loadPlan(), getRecipes().then(setAllRecipes)]).catch((err) => {
      setLoadError(err instanceof Error ? err.message : String(err));
    });
  };
  useEffect(load, []);

  const recipeById = useMemo(() => new Map(allRecipes.map((r) => [r.id, r])), [allRecipes]);
  const target = getDailyTarget();
  const macros = getMacroTargets();
  const includeSnacks = Boolean(profile?.includeSnacks);
  const dailyBudget = profile?.monthlyBudget ? profile.monthlyBudget / 30 : undefined;
  const weeklyBudget = profile?.monthlyBudget ? (profile.monthlyBudget * 7) / 30 : undefined;
  const currency = profile?.currency ?? 'NGN';

  const mealCalories = (m: PlannedMeal) =>
    (recipeById.get(m.recipeId)?.nutritionPerServing.calories ?? 0) * m.servings;
  const mealCost = (m: PlannedMeal) =>
    (recipeById.get(m.recipeId)?.estimatedCostPerServing ?? 0) * m.servings;

  const dayMeals = (day: MealPlanDay): PlannedMeal[] =>
    [day.breakfast, day.lunch, day.dinner, ...(day.snacks ?? [])].filter(
      (m): m is PlannedMeal => m !== undefined
    );

  const dayCalories = (day: MealPlanDay) => dayMeals(day).reduce((sum, m) => sum + mealCalories(m), 0);
  const dayCost = (day: MealPlanDay) => dayMeals(day).reduce((sum, m) => sum + mealCost(m), 0);

  const weeklyCost = currentPlan ? currentPlan.days.reduce((sum, d) => sum + dayCost(d), 0) : 0;
  const avgCalories = currentPlan
    ? currentPlan.days.reduce((sum, d) => sum + dayCalories(d), 0) / currentPlan.days.length
    : 0;

  const generate = async (regenerate: boolean) => {
    if (!profile) return;
    setBusy(true);
    try {
      const input = { profile, availableRecipes: allRecipes, startDate: mondayOfCurrentWeek() };
      if (regenerate) {
        await usePlanStore.getState().regeneratePlan(input);
      } else {
        await usePlanStore.getState().generatePlan(input);
      }
      setRevealKey((k) => k + 1); // retrigger the orchestrated reveal
    } catch (err) {
      useUiStore.getState().addToast(
        `Couldn’t ${regenerate ? 'regenerate' : 'generate'} your plan — saving to this device failed. Try again.`,
        'error'
      );
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  const openSwap = (slot: SwapSlot, dayLabel: string) => {
    if (!profile || !currentPlan) return;
    const used = currentPlan.days.flatMap((d) => dayMeals(d).map((m) => m.recipeId));
    const suggestions = usePlanStore
      .getState()
      .suggestSwap(slot, { profile, recentlyUsedRecipeIds: used }, allRecipes);
    setSwapState({ slot, dayLabel, suggestions });
  };

  const applySwap = async (recipe: Recipe) => {
    if (!swapState) return;
    try {
      await usePlanStore.getState().applySwap(swapState.slot, recipe);
      setSwapState(null);
    } catch (err) {
      useUiStore.getState().addToast('Couldn’t apply the swap — saving failed. Try again.', 'error');
      console.error(err);
    }
  };

  const toggleLock = (slot: SwapSlot, meal: PlannedMeal) => {
    usePlanStore.getState().lockMeal(slot, !meal.locked).catch((err) => {
      useUiStore.getState().addToast('Couldn’t save the lock — try again.', 'error');
      console.error(err);
    });
  };

  // error FIRST: a failed loadPlan never flips isLoaded, so the loading
  // branch would otherwise shadow this forever (the infinite-spinner trap)
  if (loadError) {
    return (
      <div className="p-4 max-w-6xl mx-auto flex flex-col gap-6">
        <h1 className="font-display text-3xl font-bold text-primary">This Week</h1>
        <ErrorCard
          title="Couldn’t load your plan"
          message={`Reading from this device’s storage failed (${loadError}). Retry, or reload the app if it keeps happening.`}
          onRetry={load}
        />
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="p-4 max-w-6xl mx-auto">
        <h1 className="font-display text-3xl font-bold mb-4 text-primary">This Week</h1>
        <p className="text-text-muted">Loading your plan…</p>
      </div>
    );
  }

  // ---- Empty state: no plan yet ----
  if (!currentPlan) {
    return (
      <div className="p-4 max-w-6xl mx-auto">
        <h1 className="font-display text-3xl font-bold mb-6 text-primary">This Week</h1>
        <Card className="p-8 md:p-12 flex flex-col items-center text-center gap-4">
          <span className="text-4xl" aria-hidden="true">🍲</span>
          <h2 className="font-display text-2xl font-bold text-primary">No plan yet</h2>
          <p className="text-text-muted max-w-md">
            Generate your first week and we’ll fill seven days of meals that fit your diet, allergies
            {profile?.monthlyBudget ? ', and budget' : ''}.
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={() => void generate(false)}
            isLoading={busy}
            disabled={allRecipes.length === 0}
          >
            Generate my week
          </Button>
          {allRecipes.length === 0 && (
            <p className="text-xs text-text-muted">
              Waiting for your recipe library… if this persists, regenerate seed recipes from Profile → Data.
            </p>
          )}
        </Card>
      </div>
    );
  }

  const macroData = macros
    ? [
        { name: 'Protein', value: macros.proteinG, color: 'var(--primary)' },
        { name: 'Carbs', value: macros.carbsG, color: 'var(--accent)' },
        { name: 'Fat', value: macros.fatG, color: 'var(--highlight)' }
      ]
    : [];

  return (
    <div className="p-4 max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold text-primary">This Week</h1>
        <div className="ml-auto">
          <Button
            variant="accent"
            onClick={() => void generate(true)}
            isLoading={busy}
            leftIcon={<HugeiconsIcon icon={RepeatIcon} size={18} />}
          >
            Regenerate week
          </Button>
        </div>
      </div>

      {/* ---- Weekly summary ---- */}
      <Card className="p-5 md:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Avg daily calories
            </span>
            <span className="font-display text-3xl font-bold text-primary">{fmt(avgCalories)}</span>
            {target && (
              <span className="text-sm text-text-muted">
                target {fmt(target.calories)} kcal
                {target.isEstimate && (
                  <Tag variant="highlight" styleType="dashed" className="ml-2">
                    estimate
                  </Tag>
                )}
              </span>
            )}
            {target?.isEstimate && (
              <span className="text-xs text-text-muted">
                Add height &amp; weight in Profile for an accurate target.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="w-24 h-24" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart accessibilityLayer={false}>
                  <Pie
                    rootTabIndex={-1}
                    data={macroData}
                    dataKey="value"
                    innerRadius={26}
                    outerRadius={44}
                    strokeWidth={0}
                    isAnimationActive={false}
                  >
                    {macroData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="text-sm flex flex-col gap-1" aria-label="Daily macro targets">
              {macroData.map((m) => (
                <li key={m.name} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: m.color }} aria-hidden="true" />
                  <span className="text-text-muted">{m.name}</span>
                  <span className="font-semibold text-text">{m.value}g</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Est. weekly spend
            </span>
            <span className="font-display text-3xl font-bold text-primary">
              {fmt(weeklyCost)} <span className="text-base font-sans font-normal text-text-muted">{currency}</span>
            </span>
            {weeklyBudget ? (
              <>
                <ProgressBar
                  value={Math.min(weeklyCost, weeklyBudget)}
                  max={weeklyBudget}
                  variant={weeklyCost > weeklyBudget ? 'danger' : 'primary'}
                  label={`of ${fmt(weeklyBudget)} ${currency} weekly budget`}
                />
                {weeklyCost > weeklyBudget && (
                  <Tag variant="danger" styleType="solid">
                    {fmt(weeklyCost - weeklyBudget)} {currency} over budget
                  </Tag>
                )}
              </>
            ) : (
              <span className="text-xs text-text-muted">No budget set.</span>
            )}
          </div>
        </div>
      </Card>

      {/* ---- Day cards ---- */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {currentPlan.days.map((day, i) => {
          const kcal = dayCalories(day);
          const cost = dayCost(day);
          const overCal = target ? kcal > target.calories : false;
          const overBudget = dailyBudget !== undefined && cost > dailyBudget * DAY_OVER_BUDGET_TOLERANCE;
          const dayLabel = DAY_NAMES[day.dayOfWeek];

          return (
            <Card
              key={`${revealKey}-${day.date}`}
              className="p-4 flex flex-col gap-3 plan-reveal"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-primary">{dayLabel}</h2>
                <span className="text-xs text-text-muted">{day.date}</span>
              </div>

              {/* Day metrics */}
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className={overCal ? 'text-danger font-semibold' : 'text-text'}>
                  {fmt(kcal)}
                  {target && <span className="text-text-muted"> / {fmt(target.calories)} kcal</span>}
                </span>
                {target && (
                  <Tag variant={overCal ? 'danger' : 'success'} styleType="ruled">
                    {overCal ? `${fmt(kcal - target.calories)} over` : `${fmt(target.calories - kcal)} under`}
                  </Tag>
                )}
                <span className="ml-auto text-text-muted">
                  {fmt(cost)} {currency}
                </span>
                {overBudget && (
                  <Tag variant="danger" styleType="solid">
                    over budget
                  </Tag>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {daySlots(day, includeSnacks).map((slot) => {
                  const slotDef: SwapSlot = {
                    date: day.date,
                    mealType: slot.mealType,
                    snackIndex: slot.snackIndex
                  };
                  const key = `${slot.mealType}-${slot.snackIndex ?? 0}`;

                  if (!slot.meal) {
                    // ---- Explicit empty-slot state with the engine's reason ----
                    return (
                      <div
                        key={key}
                        className="rounded-xl border-2 border-dashed border-text/20 p-3 flex flex-col gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <Tag variant="default" styleType="dashed">{MEAL_LABELS[slot.mealType]}</Tag>
                          <span className="text-xs font-semibold text-text-muted">Empty slot</span>
                        </div>
                        <p className="text-sm text-text-muted">
                          {slot.emptyReason ??
                            `No safe ${slot.mealType} in your library — adjust filters or add a recipe.`}
                        </p>
                        <div>
                          <Button variant="ghost" size="sm" onClick={() => openSwap(slotDef, dayLabel)}>
                            Find a recipe
                          </Button>
                        </div>
                      </div>
                    );
                  }

                  const recipe = recipeById.get(slot.meal.recipeId);
                  return (
                    <div
                      key={key}
                      className={`rounded-xl border p-3 flex flex-col gap-2 ${
                        slot.meal.locked ? 'border-primary bg-primary/5' : 'border-text/10'
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <Tag variant="primary" styleType="ruled">{MEAL_LABELS[slot.mealType]}</Tag>
                        {slot.meal.locked && (
                          <Tag variant="highlight" styleType="solid">
                            <span className="inline-flex items-center gap-1">
                              <HugeiconsIcon icon={LockIcon} size={12} /> locked
                            </span>
                          </Tag>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="font-semibold text-text truncate">
                            {recipe?.name ?? 'Unknown recipe'}
                          </span>
                          <span className="text-xs text-text-muted">
                            {recipe ? `${fmt(mealCalories(slot.meal))} kcal · ${fmt(mealCost(slot.meal))} ${currency}` : ''}
                          </span>
                          {recipe && recipe.dietTags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {recipe.dietTags.slice(0, 3).map((t) => (
                                <Tag key={t} variant="success" styleType="dashed">
                                  {t.replace(/_/g, ' ')}
                                </Tag>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleLock(slotDef, slot.meal!)}
                          aria-pressed={slot.meal.locked}
                          aria-label={`${slot.meal.locked ? 'Unlock' : 'Lock'} ${MEAL_LABELS[slot.mealType]} on ${dayLabel}`}
                          className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-text-muted hover:text-primary hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <HugeiconsIcon icon={slot.meal.locked ? LockIcon : SquareUnlock02Icon} size={18} />
                        </button>
                        <Button variant="ghost" size="sm" onClick={() => openSwap(slotDef, dayLabel)}>
                          Swap
                        </Button>
                        {recipe && (
                          <Link
                            to={`/recipes/${recipe.id}`}
                            className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            View <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {/* ---- Swap modal ---- */}
      <Modal
        isOpen={swapState !== null}
        onClose={() => setSwapState(null)}
        title={swapState ? `Swap ${MEAL_LABELS[swapState.slot.mealType]} — ${swapState.dayLabel}` : undefined}
      >
        {swapState && (
          <div className="flex flex-col gap-3">
            {swapState.suggestions.length === 0 ? (
              <p className="text-sm text-text-muted">
                No safe alternatives in your library for this slot — adjust your filters or add a recipe.
              </p>
            ) : (
              swapState.suggestions.map((s) => (
                <div key={s.id} className="border border-text/10 rounded-xl p-3 flex items-center gap-3">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-semibold text-text truncate">{s.name}</span>
                    <span className="text-xs text-text-muted">
                      {fmt(s.nutritionPerServing.calories)} kcal · {fmt(s.estimatedCostPerServing)} {currency}
                    </span>
                    {s.reasons[0] && <span className="text-xs text-text-muted italic">{s.reasons[0]}</span>}
                  </div>
                  <Button className="ml-auto shrink-0" variant="primary" size="sm" onClick={() => void applySwap(s)}>
                    Choose
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getRecipeById } from '../../data/repo';
import { usePlanStore } from '../../store/usePlanStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useUiStore } from '../../store/useUiStore';
import { scaleNutrition } from '../../core/nutrition';
import { Button, Card, ErrorCard, Stepper, Tag } from '../../components';
import { RecipeImage } from './Recipes';
import { AddToWeekModal } from '../shared/AddToWeekModal';
import type { Recipe } from '../../data/types';

const fmt = (n: number) => Math.round(n).toLocaleString();
const fmtQty = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export const RecipeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const profile = useProfileStore((s) => s.profile);

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [servings, setServings] = useState(1);
  const [addOpen, setAddOpen] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);
  const load = React.useCallback(() => {
    if (!id) return;
    setLoadError(null);
    getRecipeById(id)
      .then((r) => {
        setRecipe(r ?? null);
        if (r) setServings(r.servings);
        setLoaded(true);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : String(err)));
    usePlanStore.getState().loadPlan().catch(() => {
      useUiStore.getState().addToast(
        'Couldn’t load your plan — “Add to this week” may not work until you retry from This Week.',
        'warning'
      );
    });
  }, [id]);
  useEffect(load, [load]);

  const currency = profile?.currency ?? 'NGN';
  const factor = recipe ? servings / recipe.servings : 1;
  const total = useMemo(
    () => (recipe ? scaleNutrition(recipe.nutritionPerServing, servings) : null),
    [recipe, servings]
  );

  if (loadError) {
    return (
      <div className="p-4 max-w-4xl mx-auto flex flex-col gap-4">
        <ErrorCard
          title="Couldn’t load this recipe"
          message={`Reading from this device’s storage failed (${loadError}). Retry, or head back to the library.`}
          onRetry={load}
        />
        <div>
          <Link to="/recipes" className="text-primary font-semibold hover:underline">
            ← Back to recipes
          </Link>
        </div>
      </div>
    );
  }

  if (!loaded) {
    return <div className="p-4 max-w-4xl mx-auto text-text-muted">Loading recipe…</div>;
  }

  if (!recipe) {
    return (
      <div className="p-4 max-w-4xl mx-auto flex flex-col gap-4">
        <h1 className="font-display text-3xl font-bold text-primary">Recipe not found</h1>
        <p className="text-text-muted">This recipe doesn’t exist (or was removed).</p>
        <div>
          <Link to="/recipes" className="text-primary font-semibold hover:underline">
            ← Back to recipes
          </Link>
        </div>
      </div>
    );
  }

  const per = recipe.nutritionPerServing;
  const macroData = [
    { name: 'Protein', value: per.protein, color: 'var(--primary)' },
    { name: 'Carbs', value: per.carbs, color: 'var(--accent)' },
    { name: 'Fat', value: per.fat, color: 'var(--highlight)' }
  ];

  return (
    <div className="p-4 max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <Link to="/recipes" className="text-sm text-primary font-semibold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          ← Back to recipes
        </Link>
      </div>

      <RecipeImage recipe={recipe} className="w-full aspect-[2/1] rounded-2xl border border-text/10" />

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start gap-3">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-primary">{recipe.name}</h1>
          <div className="ml-auto">
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              Add to this week
            </Button>
          </div>
        </div>
        <p className="text-text-muted max-w-2xl">{recipe.description}</p>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div className="flex gap-1.5"><dt className="text-text-muted">Cuisine:</dt><dd className="font-semibold text-text">{recipe.cuisine}</dd></div>
          <div className="flex gap-1.5"><dt className="text-text-muted">Difficulty:</dt><dd className="font-semibold text-text capitalize">{recipe.difficulty}</dd></div>
          <div className="flex gap-1.5"><dt className="text-text-muted">Prep:</dt><dd className="font-semibold text-text">{recipe.prepTimeMins} min</dd></div>
          <div className="flex gap-1.5"><dt className="text-text-muted">Cook:</dt><dd className="font-semibold text-text">{recipe.cookTimeMins} min</dd></div>
          <div className="flex gap-1.5"><dt className="text-text-muted">Yields:</dt><dd className="font-semibold text-text">{recipe.servings} serving{recipe.servings > 1 ? 's' : ''}</dd></div>
        </dl>
        <div className="flex flex-wrap gap-1.5">
          {recipe.dietTags.map((t) => (
            <Tag key={t} variant="success" styleType="dashed">{t.replace(/_/g, ' ')}</Tag>
          ))}
          {recipe.allergens.map((a) => (
            <Tag key={a} variant="danger" styleType="solid">contains {a.replace(/_/g, ' ')}</Tag>
          ))}
          {recipe.allergens.length === 0 && (
            // Deliberately NOT an affirmative "allergen-free" claim: tags only
            // reflect what the recipe data records, and an untagged omission is
            // invisible to us. Overclaiming here is a safety failure.
            <Tag variant="default" styleType="ruled">no common allergens tagged</Tag>
          )}
        </div>
        <p className="text-xs text-text-muted">
          Allergen tags reflect the recipe’s data and may be incomplete — if you have a severe
          allergy, always check the ingredient list yourself.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* ---- Ingredients (live scaling) ---- */}
        <Card className="p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-xl font-bold text-primary">Ingredients</h2>
            <div className="ml-auto">
              <Stepper label="Servings" value={servings} onChange={setServings} min={1} max={12} />
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {recipe.ingredients.map((ing) => (
              <li key={ing.name} className="flex items-baseline gap-2 text-sm border-b border-text/5 pb-2">
                <span className="font-semibold text-text tabular-nums whitespace-nowrap">
                  {fmtQty(ing.quantity * factor)} {ing.unit}
                </span>
                <span className="text-text">{ing.name}</span>
                {ing.optional && <span className="text-xs text-text-muted">(optional)</span>}
              </li>
            ))}
          </ul>
        </Card>

        {/* ---- Nutrition + cost ---- */}
        <Card className="p-5 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">Nutrition</h2>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart accessibilityLayer={false}>
                  <Pie rootTabIndex={-1} data={macroData} dataKey="value" innerRadius={26} outerRadius={44} strokeWidth={0} isAnimationActive={false}>
                    {macroData.map((m) => (
                      <Cell key={m.name} fill={m.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <dl className="text-sm flex flex-col gap-1" aria-label="Per-serving macros">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
                <dt className="text-text-muted">Protein</dt>
                <dd className="font-semibold text-text">{per.protein}g</dd>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-accent" aria-hidden="true" />
                <dt className="text-text-muted">Carbs</dt>
                <dd className="font-semibold text-text">{per.carbs}g</dd>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-highlight" aria-hidden="true" />
                <dt className="text-text-muted">Fat</dt>
                <dd className="font-semibold text-text">{per.fat}g</dd>
              </div>
            </dl>
          </div>
          <p className="text-sm text-text">
            <span className="font-semibold">{fmt(per.calories)} kcal</span>
            <span className="text-text-muted"> per serving</span>
          </p>
          {total && (
            <p className="text-sm text-text-muted" data-testid="scaled-total">
              Total for {servings} serving{servings > 1 ? 's' : ''}: <span className="font-semibold text-text">{fmt(total.calories)} kcal</span>
              {' · '}{fmt(recipe.estimatedCostPerServing * servings)} {currency}
            </p>
          )}
          <p className="text-sm text-text-muted">
            Estimated cost: <span className="font-semibold text-text">{fmt(recipe.estimatedCostPerServing)} {currency}</span> per serving
          </p>
        </Card>
      </div>

      {/* ---- Steps ---- */}
      <Card className="p-5 flex flex-col gap-3">
        <h2 className="font-display text-xl font-bold text-primary">Steps</h2>
        <ol className="flex flex-col gap-3 list-none p-0 m-0">
          {recipe.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span
                className="flex-none w-7 h-7 rounded-full bg-primary text-primary-fg font-bold flex items-center justify-center"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="text-text pt-1">{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      {/* ---- Add to this week (shared modal, same applySwap write path) ---- */}
      <AddToWeekModal recipe={addOpen ? recipe : null} onClose={() => setAddOpen(false)} />
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRecipes } from '../../data/repo';
import { useProfileStore } from '../../store/useProfileStore';
import { normalizeAllergen } from '../../core/allergens';
import { Input, Select, MultiSelect, Toggle, Tag, Card, Button, ErrorCard } from '../../components';
import type { DietTag, MealType, Recipe } from '../../data/types';

const DIET_OPTIONS: Array<{ value: DietTag; label: string }> = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'diabetic_friendly', label: 'Diabetic-friendly' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'halal', label: 'Halal' },
  { value: 'gluten_free', label: 'Gluten-free' },
  { value: 'keto', label: 'Keto' },
  { value: 'low_carb', label: 'Low-carb' },
  { value: 'dairy_free', label: 'Dairy-free' }
];

const fmt = (n: number) => Math.round(n).toLocaleString();

export const RecipeImage: React.FC<{ recipe: Recipe; className?: string }> = ({ recipe, className }) => {
  const [failed, setFailed] = useState(false);
  if (!recipe.imageUrl || failed) {
    return (
      <div
        className={`bg-primary/10 flex items-center justify-center ${className ?? ''}`}
        role="img"
        aria-label={recipe.name}
      >
        <span className="font-display text-3xl font-bold text-primary/50" aria-hidden="true">
          {recipe.name.charAt(0)}
        </span>
      </div>
    );
  }
  return (
    <img
      src={recipe.imageUrl}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className ?? ''}`}
    />
  );
};

export const Recipes: React.FC = () => {
  const profile = useProfileStore((s) => s.profile);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [mealType, setMealType] = useState('');
  const [dietTags, setDietTags] = useState<string[]>([]);
  const [maxPrep, setMaxPrep] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [maxCost, setMaxCost] = useState('');
  const [safeOnly, setSafeOnly] = useState(true);

  const [loadError, setLoadError] = useState<string | null>(null);
  const load = () => {
    setLoadError(null);
    getRecipes()
      .then((rs) => {
        setRecipes(rs);
        setLoaded(true);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : String(err)));
  };
  useEffect(load, []);

  const cuisines = useMemo(
    () => [...new Set(recipes.map((r) => r.cuisine))].sort(),
    [recipes]
  );
  const userAllergens = useMemo(
    () => new Set((profile?.allergies ?? []).map(normalizeAllergen)),
    [profile]
  );
  const currency = profile?.currency ?? 'NGN';

  const visible = recipes.filter((r) => {
    if (search && !r.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
    if (cuisine && r.cuisine !== cuisine) return false;
    if (mealType && !r.mealTypes.includes(mealType as MealType)) return false;
    if (dietTags.length > 0 && !dietTags.every((t) => r.dietTags.includes(t as DietTag))) return false;
    if (maxPrep && r.prepTimeMins > Number(maxPrep)) return false;
    if (difficulty && r.difficulty !== difficulty) return false;
    if (maxCost && r.estimatedCostPerServing > Number(maxCost)) return false;
    if (safeOnly && userAllergens.size > 0 && r.allergens.some((a) => userAllergens.has(normalizeAllergen(a)))) {
      return false;
    }
    return true;
  });

  const clearFilters = () => {
    setSearch('');
    setCuisine('');
    setMealType('');
    setDietTags([]);
    setMaxPrep('');
    setDifficulty('');
    setMaxCost('');
  };

  return (
    <div className="p-4 max-w-6xl mx-auto flex flex-col gap-6">
      <h1 className="font-display text-3xl font-bold text-primary">Recipes</h1>

      {/* ---- Search + filters ---- */}
      <Card className="p-4 flex flex-col gap-4">
        <Input
          label="Search recipes"
          type="search"
          placeholder="e.g. jollof, salad…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          <Select
            label="Cuisine"
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
            options={[{ value: '', label: 'Any' }, ...cuisines.map((c) => ({ value: c, label: c }))]}
          />
          <Select
            label="Meal type"
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            options={[
              { value: '', label: 'Any' },
              { value: 'breakfast', label: 'Breakfast' },
              { value: 'lunch', label: 'Lunch' },
              { value: 'dinner', label: 'Dinner' },
              { value: 'snack', label: 'Snack' }
            ]}
          />
          <Select
            label="Max prep time"
            value={maxPrep}
            onChange={(e) => setMaxPrep(e.target.value)}
            options={[
              { value: '', label: 'Any' },
              { value: '15', label: '≤ 15 min' },
              { value: '30', label: '≤ 30 min' },
              { value: '60', label: '≤ 60 min' }
            ]}
          />
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            options={[
              { value: '', label: 'Any' },
              { value: 'easy', label: 'Easy' },
              { value: 'medium', label: 'Medium' },
              { value: 'hard', label: 'Hard' }
            ]}
          />
          <Input
            label={`Max cost/serving (${currency})`}
            type="number"
            inputMode="numeric"
            placeholder="Any"
            value={maxCost}
            onChange={(e) => setMaxCost(e.target.value)}
          />
          <div className="col-span-2 md:col-span-1">
            <MultiSelect
              label="Diet tags"
              options={DIET_OPTIONS}
              selectedValues={dietTags}
              onChange={setDietTags}
              placeholder="Any"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Toggle
            label="Safe for my allergies"
            checked={safeOnly}
            onChange={setSafeOnly}
          />
          {userAllergens.size === 0 && (
            <span className="text-xs text-text-muted">No allergies on your profile.</span>
          )}
          <span className="ml-auto text-sm text-text-muted" role="status">
            {loaded ? `${visible.length} of ${recipes.length} recipes` : 'Loading…'}
          </span>
        </div>
      </Card>

      {/* ---- Grid ---- */}
      {loadError ? (
        <ErrorCard
          title="Couldn’t load your recipe library"
          message={`Reading from this device’s storage failed (${loadError}). Retry, or reload the app if it keeps happening.`}
          onRetry={load}
        />
      ) : !loaded ? (
        <p className="text-text-muted">Loading recipes…</p>
      ) : recipes.length === 0 ? (
        <Card className="p-8 flex flex-col items-center gap-3 text-center">
          <p className="text-text-muted">
            Your recipe library is empty — clearing filters won’t help.
          </p>
          <Link to="/profile" className="text-primary font-semibold hover:underline">
            Regenerate seed recipes from Profile → Data
          </Link>
        </Card>
      ) : visible.length === 0 ? (
        <Card className="p-8 flex flex-col items-center gap-3 text-center">
          <p className="text-text-muted">No recipes match these filters.</p>
          <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
          {visible.map((r) => (
            <li key={r.id}>
              <Link
                to={`/recipes/${r.id}`}
                className="group block bg-surface border border-text/10 rounded-2xl overflow-hidden transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RecipeImage recipe={r} className="w-full aspect-video" />
                <div className="p-4 flex flex-col gap-2">
                  <h2 className="font-display text-lg font-bold text-primary group-hover:underline">
                    {r.name}
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    <Tag variant="primary" styleType="ruled">{r.cuisine}</Tag>
                    <Tag variant="default" styleType="ruled">{r.difficulty}</Tag>
                    {r.dietTags.slice(0, 2).map((t) => (
                      <Tag key={t} variant="success" styleType="dashed">{t.replace(/_/g, ' ')}</Tag>
                    ))}
                  </div>
                  <p className="text-sm text-text-muted">
                    {fmt(r.nutritionPerServing.calories)} kcal · {fmt(r.estimatedCostPerServing)} {currency}/serving
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { parsePantryInput, matchRecipes, normalizeIngredient } from '../../core/fridgeMatcher';
import { getRecipes } from '../../data/repo';
import { useProfileStore } from '../../store/useProfileStore';
import { usePantryStore } from '../../store/usePantryStore';
import { usePlanStore } from '../../store/usePlanStore';
import { useUiStore } from '../../store/useUiStore';
import { Button, Card, ErrorCard, ProgressBar, Tag, Toggle } from '../../components';
import { AddToWeekModal } from '../shared/AddToWeekModal';
import type { Recipe } from '../../data/types';

const fmt = (n: number) => Math.round(n).toLocaleString();

export const Fridge: React.FC = () => {
  const profile = useProfileStore((s) => s.profile);
  const pantryItems = usePantryStore((s) => s.items);

  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [text, setText] = useState('');
  const [safeOnly, setSafeOnly] = useState(true);
  const [searched, setSearched] = useState<string | null>(null);
  const [adding, setAdding] = useState<Recipe | null>(null);

  const [libraryLoaded, setLibraryLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const load = () => {
    setLoadError(null);
    getRecipes()
      .then((rs) => {
        setAllRecipes(rs);
        setLibraryLoaded(true);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : String(err)));
    usePantryStore.getState().loadPantry().catch(() => {
      useUiStore.getState().addToast('Couldn’t load your saved pantry — retry from this screen.', 'warning');
    });
    // plan must be loaded for the AddToWeekModal day picker
    usePlanStore.getState().loadPlan().catch(() => {
      useUiStore.getState().addToast(
        'Couldn’t load your plan — “Add to this week” may not work until you retry from This Week.',
        'warning'
      );
    });
  };
  useEffect(load, []);

  const currency = profile?.currency ?? 'NGN';
  const pantry = useMemo(() => (searched === null ? [] : parsePantryInput(searched)), [searched]);

  // Derived so the safeOnly toggle re-ranks live after a search
  const results = useMemo(() => {
    if (!profile || pantry.length === 0) return null;
    const all = matchRecipes(pantry, allRecipes, { profile, safeOnly });
    return all.filter((m) => m.haveCount > 0);
  }, [pantry, allRecipes, profile, safeOnly]);

  // How many matches the safety filters are hiding (for an honest zero/low-match hint)
  const hiddenBySafety = useMemo(() => {
    if (!profile || pantry.length === 0 || !safeOnly) return 0;
    const unsafe = matchRecipes(pantry, allRecipes, { profile, safeOnly: false }).filter(
      (m) => m.haveCount > 0
    );
    return unsafe.length - (results?.length ?? 0);
  }, [pantry, allRecipes, profile, safeOnly, results]);

  const find = () => setSearched(text);

  const saveToPantry = async () => {
    const items = parsePantryInput(text);
    try {
      for (const name of items) {
        await usePantryStore.getState().addItem({
          id: `pantry-${name.replace(/\s+/g, '-')}`,
          name,
          normalizedName: normalizeIngredient(name)
        });
      }
      useUiStore.getState().addToast(`Saved ${items.length} item${items.length > 1 ? 's' : ''} to your pantry`, 'success');
    } catch (err) {
      useUiStore.getState().addToast('Couldn’t save to your pantry — try again.', 'error');
      console.error(err);
    }
  };

  const loadSavedPantry = () => {
    const joined = pantryItems.map((i) => i.name).join(', ');
    setText(joined);
    setSearched(joined);
  };

  return (
    <div className="p-4 max-w-6xl mx-auto flex flex-col gap-6">
      <h1 className="font-display text-3xl font-bold text-primary">Fridge Matcher</h1>

      {/* ---- Input ---- */}
      <Card className="p-4 md:p-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fridge-input" className="text-sm font-semibold text-text">
            What’s in your fridge?
          </label>
          <textarea
            id="fridge-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={'One per line or comma-separated — quantities are fine:\n2 ripe plantains, titus fish\nscent leaves\n400g tomatoes'}
            className="w-full rounded-lg bg-surface border border-text/25 p-3 text-sm text-text placeholder-text-muted/50 transition-all focus:border-accent focus:ring-2 focus:ring-accent/25 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            onClick={find}
            disabled={!libraryLoaded || parsePantryInput(text).length === 0}
          >
            Find recipes
          </Button>
          {!libraryLoaded && !loadError && (
            <span className="text-xs text-text-muted">Loading your recipe library…</span>
          )}
          <Toggle label="Safe for my allergies" checked={safeOnly} onChange={setSafeOnly} />
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={() => void saveToPantry()} disabled={parsePantryInput(text).length === 0}>
              Save to pantry
            </Button>
            {pantryItems.length > 0 && (
              <Button variant="ghost" size="sm" onClick={loadSavedPantry}>
                Load saved pantry ({pantryItems.length})
              </Button>
            )}
          </div>
        </div>

        {/* ---- Saved pantry chips ---- */}
        {pantryItems.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1 border-t border-text/10" role="group" aria-label="Saved pantry">
            {pantryItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-semibold px-2.5 py-1 rounded-md"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => void usePantryStore.getState().removeItem(item.id)}
                  aria-label={`Remove ${item.name} from pantry`}
                  className="hover:text-danger focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent rounded-sm p-0.5"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* ---- Results ---- */}
      {loadError ? (
        <ErrorCard
          title="Couldn’t load your recipe library"
          message={`Reading from this device’s storage failed (${loadError}). Retry, or reload the app if it keeps happening.`}
          onRetry={load}
        />
      ) : searched === null ? (
        <Card className="p-8 flex flex-col items-center text-center gap-2">
          <span className="text-4xl" aria-hidden="true">🧊</span>
          <h2 className="font-display text-xl font-bold text-primary">Cook from what you have</h2>
          <p className="text-text-muted max-w-md">
            List your ingredients above — messy is fine (“2 ripe plantains”, “titus fish”) — and
            we’ll rank recipes by how much of them you already have.
          </p>
        </Card>
      ) : results === null || results.length === 0 ? (
        <Card className="p-8 flex flex-col items-center text-center gap-2">
          <span className="text-4xl" aria-hidden="true">🍳</span>
          <h2 className="font-display text-xl font-bold text-primary">No matches yet</h2>
          <p className="text-text-muted max-w-md">
            Nothing in your library uses these ingredients. Try adding a protein (chicken, fish,
            beans) or a base (rice, yam, pasta) — most recipes build on one of each.
          </p>
          {hiddenBySafety > 0 && (
            <p className="text-sm text-text-muted">
              {hiddenBySafety} matching recipe{hiddenBySafety > 1 ? 's are' : ' is'} hidden by your
              allergy and diet filters.
            </p>
          )}
        </Card>
      ) : (
        <section aria-label="Matching recipes" className="flex flex-col gap-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-xl font-bold text-primary">
              {results.length} match{results.length > 1 ? 'es' : ''}
            </h2>
            <span className="text-sm text-text-muted">
              from {pantry.length} ingredient{pantry.length > 1 ? 's' : ''}
            </span>
            {hiddenBySafety > 0 && (
              <span className="text-xs text-text-muted ml-auto">
                {hiddenBySafety} hidden by allergy/diet filters
              </span>
            )}
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0 m-0">
            {results.map(({ recipe, haveCount, totalCount, matchPct, missing }) => (
              <li key={recipe.id}>
                <Card className="p-4 flex flex-col gap-3 h-full">
                  <div className="flex items-start gap-2">
                    <Link
                      to={`/recipes/${recipe.id}`}
                      className="font-display text-lg font-bold text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {recipe.name}
                    </Link>
                    <span className="ml-auto font-display text-xl font-bold text-primary whitespace-nowrap">
                      {Math.round(matchPct * 100)}%
                    </span>
                  </div>

                  <ProgressBar
                    value={haveCount}
                    max={totalCount}
                    variant={matchPct === 1 ? 'success' : 'primary'}
                    label={`You have ${haveCount} of ${totalCount} ingredients`}
                  />

                  {missing.length > 0 ? (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                        Missing
                      </span>
                      <ul className="flex flex-wrap gap-1.5 list-none p-0 m-0">
                        {missing.map((name) => (
                          <li key={name}>
                            <Tag variant="highlight" styleType="dashed">{name}</Tag>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <Tag variant="success" styleType="solid">You have everything</Tag>
                  )}

                  <div className="flex items-center gap-2 mt-auto pt-1">
                    <span className="text-xs text-text-muted">
                      {fmt(recipe.nutritionPerServing.calories)} kcal · {fmt(recipe.estimatedCostPerServing)} {currency}/serving
                    </span>
                    <div className="ml-auto">
                      <Button variant="primary" size="sm" onClick={() => setAdding(recipe)}>
                        Add to this week
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AddToWeekModal recipe={adding} onClose={() => setAdding(null)} />
    </div>
  );
};

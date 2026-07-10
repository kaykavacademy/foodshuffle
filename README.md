# FoodShuffle

A local-first weekly meal planner. Onboard once, generate a 7-day plan that
respects your allergies, diet, budget, and skill level, swap or lock individual
meals, browse the recipe library, and cook from whatever is in your fridge.
All data lives in your browser (IndexedDB) — no account, no server, works
offline after the first load.

## Run it

```bash
npm install
npm run dev        # dev server (http://localhost:5173)

npm run build      # typecheck (tsc -b) + production bundle -> dist/
npm run preview    # serve the production build (http://localhost:4173)

npm test           # vitest suite (add -- --run for a single pass)
npm run typecheck  # tsc -b --force, no emit
npm run a11y       # axe-core WCAG 2.1 AA audit against a running preview
```

First run seeds ~40 recipes into IndexedDB and routes you through onboarding
(only your name and goal are required — everything else is skippable).
`?error=1` on any URL forces the bootstrap failure screen for testing.

## Architecture

```
src/
├── core/        Pure domain logic. Framework-free: no React, no Dexie.
│   ├── providers.ts             RecommendationProvider + NutritionProvider INTERFACES
│   ├── ruleBasedRecommender.ts  concrete recommender (scoring, weekly plan, swaps)
│   ├── staticNutritionProvider.ts concrete nutrition impl
│   ├── nutrition.ts             Mifflin-St Jeor, estimate band, macros, scaling
│   ├── fridgeMatcher.ts         pantry normalization + recipe matching
│   └── allergens.ts             canonical allergen tokens + synonym normalization
├── data/        Persistence. Dexie (IndexedDB) schema, repo helpers, seed recipes.
├── store/       Zustand stores (profile, plan, pantry, ui). Depend on provider
│                INTERFACES only — enforced by store/architecture.test.ts.
├── app/         Shell: router, layout, navigation, bootstrap, composition root.
│   └── providers.ts             ★ THE COMPOSITION ROOT (see below)
├── features/    Screens: onboarding wizard, This Week, Recipes, Fridge, Profile.
├── components/  Design-system primitives (Button, Modal, Tag, ChipInput, …).
└── styles/      Theme tokens (light/dark CSS variables) + Tailwind.
```

Boot order (`src/app/AppBootstrap.tsx`): open DB → seed recipes / migrate meta
→ load theme + profile → only then render routes. Bootstrap has three states —
loading, error (with retry), ready — and a DB-open failure shows a real error
screen, never an infinite spinner.

Safety invariant: allergen matching normalizes BOTH sides (free-text profile
entries and recipe tags) through `core/allergens.ts` on every surface — plan
generation, swap suggestions, recipe browse, and fridge matching. See
`prd_docs/allergen-safety-review.md` for the pre-launch checklist.

## Plugging in an AI recommendation provider

The only file that names concrete provider implementations is the composition
root: **`src/app/providers.ts`**. Stores and screens import from it and depend
on the interfaces in `src/core/providers.ts`; an architecture test
(`src/store/architecture.test.ts`) fails the build if anything else imports a
concrete implementation.

To swap in an AI provider without touching any UI or store code:

```ts
// src/core/aiRecommender.ts
import type { RecommendationProvider } from './providers';

export const aiRecommender: RecommendationProvider = {
  scoreRecipes(candidates, ctx) { /* call your model */ },
  generateWeeklyPlan(input)     { /* call your model */ },
  suggestSwap(slot, plan, ctx, availableRecipes) { /* call your model */ }
};
```

```ts
// src/app/providers.ts  (the ONLY edit needed)
import { aiRecommender } from '../core/aiRecommender';
export const recommendationProvider: RecommendationProvider = aiRecommender;
```

Contract notes for any implementation:
- `generateWeeklyPlan` must preserve meals marked `locked` when `existingPlan`
  is passed, and must leave a slot empty (recording `day.emptyReasons[mealType]`)
  rather than ever placing an allergen-unsafe or diet-invalid recipe.
- `suggestSwap` must only return candidates that pass the same constraints.
- Keep using `filterCandidates` / `normalizeAllergen` from core for the hard
  safety filter unless you replace them with something strictly stronger.

The nutrition provider swaps the same way via `nutritionProvider` in the same
file (`NutritionProvider` interface: `dailyTarget`, `macroTargets`).

## Testing

- Unit: nutrition math, recommender constraints (allergens, diets, locks,
  calorie fit), fridge matcher normalization, repo helpers, allergen
  canonicalization + seed-data audit, contrast tokens (WCAG AA, both themes).
- Component/integration: onboarding journeys, plan generation respecting
  constraints, swap/lock flows, fridge safeOnly, profile save→recompute,
  modal keyboard behavior (trap/Esc/focus-return).
- `npm run a11y` runs an axe WCAG 2.1 A/AA scan over every main screen in both
  themes against the built preview, plus a 320px overflow check.

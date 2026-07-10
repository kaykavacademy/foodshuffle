# FoodShuffle Project Handover & Progress Log

This log documents the state of the "FoodShuffle" meal and recipe planner project. It lists completed work, configuration details, and architecture notes for other agents.

---

## 1. Project Overview & Architecture

FoodShuffle is a local-first, accessibility-first weekly meal planner. 

- **Local-first:** No backend, no accounts. All persistence is in IndexedDB using Dexie.js.
- **Strict Stack:** React 18 + Vite + TS (strict) + Tailwind CSS (v3, class-based dark mode) + Zustand + Dexie.js + React Router + React Hook Form + Zod + Recharts + Hugeicons + Fontsource (Fraunces & Inter).
- **Core Logic:** Kept separate from UI components in `src/core/` (pure, framework-agnostic functions).
- **AI-Ready:** Recommendation and nutrition calculations must reside behind provider interfaces (`RecommendationProvider`, `NutritionProvider`). Currently scaffolded, ready for rule-based implementations.
- **Accessibility:** WCAG 2.1 AA contrast in both themes, visible keyboard focus, 44px min touch targets, screen-reader labels.

---

## 2. Directory Structure

```
src/
├── app/            # Theme, providers, router config
│   ├── theme.ts            # Helper function for HTML class toggling
│   ├── ThemeProvider.tsx   # React lifecycle initialization wrapper
│   └── themeStore.ts       # Zustand store syncing theme selection to Dexie DB
├── components/     # Accessible UI Primitives
│   ├── Button.tsx          # Variants (primary, accent, ghost, danger), sizes, loading
│   ├── Card.tsx            # Simple visual boundary containers
│   ├── Input.tsx           # Accessible text inputs (label, helper, error states)
│   ├── Modal.tsx           # Keyboard trapped, focus restoring dialog
│   ├── MultiSelect.tsx     # Chip-based dropdown options picker with Backspace removal
│   ├── ProgressBar.tsx     # Semantic progress tracking (role="progressbar")
│   ├── Select.tsx          # Custom HTML select dropdown
│   ├── Stepper.tsx         # Serving size selector with 44px buttons and validation
│   ├── Tag.tsx             # Thin border grocery label motif tag badges
│   ├── Toast.tsx           # Global notification toast container & useToastStore emitter
│   ├── Toggle.tsx          # Switch component (role="switch")
│   └── index.ts            # Export all components
├── core/           # Pure logic (scoring, planner, nutrition math) — framework-free
│   ├── index.ts            # Re-exports core modules
│   ├── nutrition.ts        # BMR/TDEE/goal targets, heuristic fallback, macro splits, roll-ups
│   └── nutrition.test.ts   # 35 tests: formulas, fallback path, clamps, edge cases
├── data/           # Dexie DB models and Typescript types
│   ├── db.ts               # Dexie DB setup and table indexes
│   ├── repo.ts             # Typed repository helpers + first-run seeding (CURRENT_SEED_VERSION = 2)
│   ├── seed/               # Curated seed recipe dataset (v2)
│   │   ├── recipes.ts          # 40 raw Recipe objects (20 Nigerian/West African, 20 international)
│   │   ├── schema.ts           # Zod schemas (stricter than the Recipe type) + validateSeedRecipes()
│   │   ├── index.ts            # Validates at module load (fails loudly) and exports seedRecipes
│   │   └── seed.test.ts        # Validation, coverage, and consistency tests
│   └── types.ts            # TypeScript interfaces (from PRD)
├── features/       # Onboarding, recipes, plan, fridge, profile modules [Placeholder]
│   └── index.ts
├── lib/            # Small utility helpers
│   └── utils.ts            # cn() helper for combining Tailwind classes
├── styles/         # CSS variables & Fontsource local font imports
│   └── globals.css         # Light/Dark tokens & base focus-visible states
└── test/           # Unit test configuration mocks
    └── setup.ts            # Mocks for localStorage & matchMedia in jsdom
```

---

## 3. Database Schema (`src/data/db.ts`)

Dexie database is named `FoodShuffleDB`. It sets up version 1 stores:
- `profile`: `'id'` (Primary user key is `'primary'`)
- `recipes`: `'id, name, cuisine, difficulty, *dietTags, *allergens'` (Multi-entry indexes for fast filtering)
- `mealPlans`: `'id, weekStartDate'`
- `pantry`: `'id, name, normalizedName'`
- `appMeta`: `'id'` (Row `'meta'` stores theme preferences: `'light' | 'dark' | 'system'`)

---

## 4. Theme Configuration & Mappings

Colors are mapped to CSS variables under Tailwind class-based dark mode (`darkMode: 'class'`).

- **Contrast Rules:** Sunshine (`#ffc926`) and Kiwi (`#9abc05`) use custom foreground variables (`--highlight-fg` and `--success-fg`) to force dark text and guarantee WCAG AA compliance.
- **Font mappings:** `display` uses Fraunces (serif), and `sans` uses Inter (UI/Numbers).
- **Focus Indicators:** Explicitly set to a 2px offset border in `--accent` for `:focus-visible`.

---

## 5. Completed Tasks & Handshake Status

- [x] **Project Scaffolding:** Clean React 18, TypeScript strict configurations, Tailwind config setup.
- [x] **Theme System:** Zustand theme store persisting choice to Dexie and listening to OS system preferences.
- [x] **Accessible Primitives:** 11 primitives constructed and verified under keyboard navigation and touch sizes.
- [x] **Data Layer & Repository Helpers:** Fully typed Dexie IndexedDB repository helpers and idempotent first-run seeding logic triggered on app mount.
- [x] **Contrast Fix & WCAG AA Guardrails:** Restructured Tailwind config colors to support nested foreground (`fg`) tokens, resolving a JIT compilation bug. Verified all UI primitives (buttons, chips, tags, states, and toasts) use semantic contrast tokens. Added a custom WCAG contrast guardrail test verifying all pairings are >=4.5:1 (>=3.0:1 for large text/UI).
- [x] **Sanity Checks & Tests:** Added global `fake-indexeddb` mocks, contrast validation suites, and expanded coverage.
- [x] **Seed Recipe Dataset (v2):** 40 curated recipes in `src/data/seed/` — 20 Nigerian/West African (jollof, egusi, moi moi, efo riro, akara, pepper soup, suya, ofada/ayamase, ewa agoyin, waakye, kelewele, etc.) and 20 international (Italian, Indian, Mediterranean, American, Chinese/Japanese/Thai/Vietnamese). Every recipe has quantified ingredients with lowercase `normalizedName` (fridge matching), ordered steps, prep/cook times, per-serving nutrition (calories/macros/fiber/sugar/sodium, 4-4-9 sanity-checked), diet tags, allergens, cost per serving in NGN, difficulty, and tags. Images are deterministic royalty-free placeholders (picsum.photos seeded by recipe id).
  - **Load-time validation:** `src/data/seed/index.ts` runs a zod schema (`schema.ts`) at module import and throws with a full problem list on any mismatch — the app never boots with a corrupt seed. Seed schema is stricter than the `Recipe` type (required `normalizedName`/`imageUrl`, canonical allergens only, kebab-case ids, NGN literal).
  - **Diet-tag conventions:** recipes carry EVERY diet they satisfy (vegan ⇒ vegetarian + pescatarian + dairy_free; vegetarian ⇒ pescatarian) because the repo filter requires ALL selected tags to match. `halal` = no pork/alcohol/shellfish; `kosher` only on unambiguous (pareve/fin-fish) dishes.
  - **Coverage tests** (`seed.test.ts`, 19 tests): validation passes, ≥40 unique recipes, ~50% West African, ≥4 recipes per meal type, all difficulties, ≥10 vegetarian / ≥6 vegan / ≥5 diabetic-friendly / ≥10 halal / ≥10 gluten-free / ≥10 dairy-free, ≥5 recipes ≤ ₦500/serving, allergen-safe options per allergen, and tag/allergen contradiction checks.
  - **Re-seeding:** bumping `CURRENT_SEED_VERSION` clears the recipes table and reloads the seed on next app mount (safe today because users cannot author recipes yet). `repo.test.ts` asserts seeding loads the full dataset.
- [x] **Accent Contrast Fix (light mode):** Light-mode `--accent` darkened `#f96015` → `#c2410c`. White on brand carrot was only 3.13:1 — passable for WCAG "large" text only — but accent fills (Button 12-16px semibold, Tag 12px) never render large text. New value: 5.18:1 with white (normal-text AA), ≈4.5:1 even under `hover:opacity-90` blending, and 4.25:1 as the `:focus-visible` ring against cream (the old value failed the 3:1 non-text minimum there at 2.57:1). Dark-mode accent (`#ff8a4d`, ~7.7:1) unchanged. `contrast.test.ts` now holds accent fills to ≥4.5:1 (removed the 3.0 large-text carve-out) and adds focus-ring ≥3:1 checks. Verified live via headless browser: accent buttons compute to 14px/600 white on rgb(194,65,12).
- [x] **Button Loading-State A11y:** `isLoading` no longer sets the native `disabled` attribute. Instead: `aria-busy="true"` + `aria-disabled="true"`, `pointer-events-none` for mouse, and an `onClick` guard for keyboard (Enter/Space still fires click on non-disabled buttons). The control stays in the tab order and screen readers announce "busy" instead of skipping it. Visuals unchanged. Explicit `disabled` prop behaves as before. Button tests updated (busy semantics + no stray ARIA when idle).
- [x] **Core Nutrition Math (`src/core/nutrition.ts`):** Pure, framework-free functions (types only from `data/types`). Pipeline: `mifflinStJeorBMR` (midpoint constant −78 for non-binary/undisclosed gender; inputs clamped to adult ranges: age 15-100, height 120-230 cm, weight 30-250 kg) → `tdee` (standard 1.2-1.9 multipliers, missing level = lightly active 1.375) → `goalAdjustedTarget` (loss −500, gain +400, fitness +300, maintain/general_health ±0). Final targets always clamped to **1200-5000 kcal** (`MIN_DAILY_CALORIES`/`MAX_DAILY_CALORIES`) so aggressive deficits on small bodies can't go unsafe. `computeDailyTarget(profile)` is the app's entry point: uses the formula when height+weight are present AND plausible (`isEstimate: false`); zero/absurd/missing metrics fall back to `estimateCalorieBandWithoutBodyMetrics` (gender base 1800/2000/2200, age and activity deltas, goal shift) with `isEstimate: true`. `macroTargets` splits calories per goal via 4/4/9 (weight loss is protein-forward 35/35/30). `sumNutrition` rolls up meals (empty → zeros, absent optionals count as 0); `scaleNutrition` handles fractional servings and preserves absent optional fields rather than inventing zeros. 35 tests cover textbook formula values, every goal direction, the full fallback input matrix, floor/ceiling clamps, NaN/negative/extreme inputs, and roll-up/scaling arithmetic.
- [x] **AI-Ready Recommendation Layer:** Defined `RecommendationProvider` and `NutritionProvider` interfaces. Created a static nutrition wrapper and a pure rule-based recommendation engine (`src/core/ruleBasedRecommender.ts`). The recommender strictly enforces hard constraints (dietary tags, allergens) and employs a robust weighted scoring algorithm (calorie fit, skill constraints, budget, flavor profile matching, and penalty for repeating meals) while securely tracking user-locked meals. Unit tests guarantee algorithmic adherence without requiring a DB layout.
- [x] **Production Compilation:** Build (`npm run build`), lint (`npm run lint`), and tests (**all 84 tests pass**) are clean with zero warnings/errors.
- [x] **Kitchen Sink Demo:** Rendered in `App.tsx` showing all inputs, buttons, toggles, progress bars, and modal controls in action.

---

## 6. Development Scripts

- `npm run dev`: Launch the Vite dev server (runs on `http://localhost:5173/`).
- `npm run build`: Compile and build production assets in `/dist`.
- `npm run test`: Run the Vitest unit tests.
- `npm run lint`: Run ESLint checks.

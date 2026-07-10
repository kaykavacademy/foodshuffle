import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { Fridge } from './fridge/Fridge';
import { usePlanStore } from '../store/usePlanStore';
import { usePantryStore } from '../store/usePantryStore';
import { useProfileStore } from '../store/useProfileStore';
import { db } from '../data/db';
import { bulkAddRecipes, savePlan } from '../data/repo';
import type { MealPlan, Recipe, UserProfile } from '../data/types';

const profileBase: UserProfile = {
  id: 'primary',
  name: 'Test',
  favoriteFoods: [],
  allergies: [],
  dietTags: [],
  goal: 'maintain',
  currency: 'NGN',
  includeSnacks: false,
  onboardingComplete: true,
  createdAt: '',
  updatedAt: ''
};

const recipe = (id: string, over: Partial<Recipe>): Recipe => ({
  id,
  name: id,
  description: '',
  cuisine: 'Nigerian',
  mealTypes: ['dinner'],
  ingredients: [],
  steps: ['Cook.'],
  prepTimeMins: 10,
  cookTimeMins: 20,
  servings: 2,
  nutritionPerServing: { calories: 500, protein: 25, carbs: 50, fat: 15 },
  dietTags: [],
  allergens: [],
  estimatedCostPerServing: 800,
  costCurrency: 'NGN',
  difficulty: 'easy',
  tags: [],
  ...over
});

// The exact messy input from the spec: quantities, local names, blank lines,
// trailing commas. Must resolve to plantain/fish/basil/pepper/tomato.
const MESSY_INPUT = '2 ripe plantains\ntitus fish\nscent leaves,\nred bell peppers\n\n400g tomatoes,,\n';

const FIXTURES: Recipe[] = [
  recipe('r-bole', {
    name: 'Bole & Fish',
    ingredients: [
      { name: 'Ripe plantains', quantity: 2, unit: 'pieces', normalizedName: 'plantain' },
      { name: 'Titus fish', quantity: 1, unit: 'pieces', normalizedName: 'fish' },
      { name: 'Red bell peppers', quantity: 2, unit: 'pieces', normalizedName: 'pepper' },
      { name: 'Tomatoes', quantity: 3, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Scent leaves', quantity: 1, unit: 'cup', normalizedName: 'basil' }
    ]
  }),
  recipe('r-suya', {
    name: 'Suya Fish',
    allergens: ['peanuts'],
    ingredients: [
      { name: 'Titus fish', quantity: 1, unit: 'pieces', normalizedName: 'fish' },
      { name: 'Ripe plantains', quantity: 2, unit: 'pieces', normalizedName: 'plantain' }
    ]
  }),
  recipe('r-stew', {
    name: 'Chicken Stew',
    ingredients: [
      { name: 'Tomatoes', quantity: 4, unit: 'pieces', normalizedName: 'tomato' },
      { name: 'Rice', quantity: 400, unit: 'g', normalizedName: 'rice' },
      { name: 'Chicken', quantity: 500, unit: 'g', normalizedName: 'chicken' },
      { name: 'Parsley garnish', quantity: 1, unit: 'tbsp', normalizedName: 'parsley', optional: true }
    ]
  })
];

const renderFridge = () =>
  render(
    <MemoryRouter>
      <Fridge />
    </MemoryRouter>
  );

const searchWith = async (u: ReturnType<typeof userEvent.setup>, text: string) => {
  const input = await screen.findByLabelText(/what’s in your fridge/i);
  await u.clear(input);
  await u.type(input, text.replace(/\n/g, '{enter}'));
  await u.click(screen.getByRole('button', { name: /find recipes/i }));
};

describe('/fridge', () => {
  beforeEach(async () => {
    await db.recipes.clear();
    await db.pantry.clear();
    await db.mealPlans.clear();
    usePlanStore.setState({ currentPlan: null, isLoaded: false });
    usePantryStore.setState({ items: [], isLoaded: false });
    useProfileStore.setState({ profile: { ...profileBase }, isLoaded: true });
    await bulkAddRecipes(FIXTURES);
  });

  it('renders the empty state with direction before any search', async () => {
    renderFridge();
    expect(await screen.findByText(/cook from what you have/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /find recipes/i })).toBeDisabled();
  });

  it('MESSY REAL INPUT normalizes and fully matches (quantities, local names, blanks, trailing commas)', async () => {
    const u = userEvent.setup();
    renderFridge();
    await searchWith(u, MESSY_INPUT);

    // Bole & Fish requires exactly the five normalized ingredients -> 100%
    const bole = (await screen.findByText('Bole & Fish')).closest('li')!;
    expect(within(bole).getByText('100%')).toBeInTheDocument();
    expect(within(bole).getByText(/you have 5 of 5 ingredients/i)).toBeInTheDocument();
    expect(within(bole).getByText(/you have everything/i)).toBeInTheDocument();

    // count reflects 5 parsed ingredients despite the messy separators
    expect(screen.getByText(/from 5 ingredients/i)).toBeInTheDocument();
  });

  it('missing-ingredient list is exact for a partial match (optionals excluded)', async () => {
    const u = userEvent.setup();
    renderFridge();
    await searchWith(u, '400g tomatoes');

    const stew = (await screen.findByText('Chicken Stew')).closest('li')!;
    expect(within(stew).getByText(/you have 1 of 3 ingredients/i)).toBeInTheDocument();
    expect(within(stew).getByText('Rice')).toBeInTheDocument();
    expect(within(stew).getByText('Chicken')).toBeInTheDocument();
    // optional garnish must NOT appear as missing, nor count in the total
    expect(within(stew).queryByText(/parsley/i)).not.toBeInTheDocument();
  });

  it('safeOnly hides a fully-matched allergen recipe (free-text allergy) and reveals it when off', async () => {
    useProfileStore.setState({ profile: { ...profileBase, allergies: ['Groundnuts'] }, isLoaded: true });
    const u = userEvent.setup();
    renderFridge();
    await searchWith(u, MESSY_INPUT);

    // Suya Fish is a 100% pantry match but contains peanuts -> hidden by default
    expect(await screen.findByText('Bole & Fish')).toBeInTheDocument();
    expect(screen.queryByText('Suya Fish')).not.toBeInTheDocument();
    expect(screen.getByText(/1 hidden by allergy\/diet filters/i)).toBeInTheDocument();

    await u.click(screen.getByRole('switch', { name: /safe for my allergies/i }));
    expect(await screen.findByText('Suya Fish')).toBeInTheDocument();
  });

  it('zero-match input renders direction, not a blank or crash', async () => {
    const u = userEvent.setup();
    renderFridge();
    await searchWith(u, 'granite, sand');

    expect(await screen.findByText(/no matches yet/i)).toBeInTheDocument();
    expect(screen.getByText(/try adding a protein/i)).toBeInTheDocument();
  });

  it('saves the current input to the pantry, loads it back, and removes items', async () => {
    const u = userEvent.setup();
    renderFridge();
    const input = await screen.findByLabelText(/what’s in your fridge/i);
    await u.type(input, 'rice, beans');
    await u.click(screen.getByRole('button', { name: /save to pantry/i }));

    // chips render from the persisted pantry — the group appears when the
    // FIRST item lands, so poll until BOTH chips exist (items save sequentially)
    const pantryGroup = await screen.findByRole('group', { name: /saved pantry/i });
    await waitFor(() => {
      expect(within(pantryGroup).getByText('rice')).toBeInTheDocument();
      // parsePantryInput singularizes on the way in: 'beans' -> 'bean'
      expect(within(pantryGroup).getByText('bean')).toBeInTheDocument();
    });

    await u.click(within(pantryGroup).getByRole('button', { name: /remove rice/i }));
    // removeItem awaits IndexedDB before updating state — poll, don't assert synchronously
    await waitFor(() => {
      expect(within(pantryGroup).queryByText('rice')).not.toBeInTheDocument();
    });
    expect(usePantryStore.getState().items.map((i) => i.name)).toEqual(['bean']);
  });

  it('adds a match to the week via the shared applySwap path', async () => {
    const plan: MealPlan = {
      id: 'p1',
      weekStartDate: '2026-07-06',
      targetCaloriesPerDay: 2000,
      estimatedWeeklyCost: 0,
      createdAt: '2026-07-06T00:00:00.000Z',
      profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'NGN' },
      days: [{ date: '2026-07-06', dayOfWeek: 1 }]
    };
    await savePlan(plan);

    const u = userEvent.setup();
    renderFridge();
    await searchWith(u, MESSY_INPUT);

    const bole = (await screen.findByText('Bole & Fish')).closest('li')!;
    await u.click(within(bole).getByRole('button', { name: /add to this week/i }));

    const dialog = await screen.findByRole('dialog');
    await u.selectOptions(within(dialog).getByLabelText(/day/i), '2026-07-06');
    await u.selectOptions(within(dialog).getByLabelText(/meal slot/i), 'dinner');
    await u.click(within(dialog).getByRole('button', { name: /add recipe/i }));

    expect(usePlanStore.getState().currentPlan?.days[0].dinner?.recipeId).toBe('r-bole');
  });
});

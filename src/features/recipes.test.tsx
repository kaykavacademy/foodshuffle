import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Recipes } from './recipes/Recipes';
import { RecipeDetail } from './recipes/RecipeDetail';
import { usePlanStore } from '../store/usePlanStore';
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
  description: 'A test recipe.',
  cuisine: 'Nigerian',
  mealTypes: ['dinner'],
  ingredients: [{ name: 'Rice', quantity: 200, unit: 'g' }],
  steps: ['Cook it.'],
  prepTimeMins: 10,
  cookTimeMins: 20,
  servings: 2,
  nutritionPerServing: { calories: 500, protein: 25, carbs: 50, fat: 15 },
  dietTags: ['halal'],
  allergens: [],
  estimatedCostPerServing: 800,
  costCurrency: 'NGN',
  difficulty: 'easy',
  tags: [],
  ...over
});

describe('/recipes browse', () => {
  beforeEach(async () => {
    await db.recipes.clear();
    useProfileStore.setState({ profile: { ...profileBase }, isLoaded: true });
    await bulkAddRecipes([
      recipe('r-jollof', { name: 'Jollof Rice' }),
      recipe('r-peanut', { name: 'Peanut Stew', allergens: ['peanuts'] }),
      recipe('r-salad', { name: 'Greek Salad', cuisine: 'Greek', prepTimeMins: 45 })
    ]);
  });

  const renderBrowse = () =>
    render(
      <MemoryRouter>
        <Recipes />
      </MemoryRouter>
    );

  it('search narrows the grid by name', async () => {
    const u = userEvent.setup();
    renderBrowse();
    expect(await screen.findByText('Jollof Rice')).toBeInTheDocument();
    await u.type(screen.getByLabelText(/search recipes/i), 'jollof');
    expect(screen.getByText('Jollof Rice')).toBeInTheDocument();
    expect(screen.queryByText('Greek Salad')).not.toBeInTheDocument();
    expect(screen.getByText(/1 of 3 recipes/i)).toBeInTheDocument();
  });

  it('allergy-safe toggle is ON by default and hides conflicting recipes (free-text allergy)', async () => {
    // un-normalized profile entry must still hide the canonical-peanuts recipe
    useProfileStore.setState({ profile: { ...profileBase, allergies: ['Groundnuts'] }, isLoaded: true });
    const u = userEvent.setup();
    renderBrowse();

    expect(await screen.findByText('Jollof Rice')).toBeInTheDocument();
    expect(screen.queryByText('Peanut Stew')).not.toBeInTheDocument();

    // switching it off reveals the recipe again
    await u.click(screen.getByRole('switch', { name: /safe for my allergies/i }));
    expect(await screen.findByText('Peanut Stew')).toBeInTheDocument();
  });

  it('filters combine, and the empty state offers clearing', async () => {
    const u = userEvent.setup();
    renderBrowse();
    await screen.findByText('Jollof Rice');
    await u.selectOptions(screen.getByLabelText(/max prep time/i), '15');
    expect(screen.queryByText('Greek Salad')).not.toBeInTheDocument();
    await u.selectOptions(screen.getByLabelText(/cuisine/i), 'Greek');
    expect(await screen.findByText(/no recipes match/i)).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(await screen.findByText('Greek Salad')).toBeInTheDocument();
  });
});

describe('/recipes/:id detail', () => {
  beforeEach(async () => {
    await db.recipes.clear();
    await db.mealPlans.clear();
    usePlanStore.setState({ currentPlan: null, isLoaded: false });
    useProfileStore.setState({ profile: { ...profileBase }, isLoaded: true });
    await bulkAddRecipes([
      recipe('r-jollof', { name: 'Jollof Rice', allergens: ['gluten'] })
    ]);
  });

  const renderDetail = (id: string) =>
    render(
      <MemoryRouter initialEntries={[`/recipes/${id}`]}>
        <Routes>
          <Route path="/recipes/:id" element={<RecipeDetail />} />
        </Routes>
      </MemoryRouter>
    );

  it('serving stepper scales ingredient quantities and total nutrition live', async () => {
    const u = userEvent.setup();
    renderDetail('r-jollof');

    // recipe yields 2 servings; stepper starts there
    expect(await screen.findByText('200 g')).toBeInTheDocument();
    expect(screen.getByTestId('scaled-total')).toHaveTextContent('Total for 2 servings: 1,000 kcal');

    // step up to 4 servings -> ingredients double, totals double
    const inc = screen.getByRole('button', { name: /increase value/i });
    await u.click(inc);
    await u.click(inc);
    expect(screen.getByText('400 g')).toBeInTheDocument();
    expect(screen.getByTestId('scaled-total')).toHaveTextContent('Total for 4 servings: 2,000 kcal');
    // per-serving stays per-serving
    expect(screen.getByText(/500 kcal/)).toBeInTheDocument();
  });

  it('shows allergen and diet tags', async () => {
    renderDetail('r-jollof');
    expect(await screen.findByText(/contains gluten/i)).toBeInTheDocument();
    expect(screen.getByText('halal')).toBeInTheDocument();
  });

  it('renders a not-found state for unknown ids', async () => {
    renderDetail('nope');
    expect(await screen.findByRole('heading', { name: /recipe not found/i })).toBeInTheDocument();
  });

  it('"Add to this week" places the recipe into the chosen day + slot', async () => {
    const plan: MealPlan = {
      id: 'p1',
      weekStartDate: '2026-07-06',
      targetCaloriesPerDay: 2000,
      estimatedWeeklyCost: 0,
      createdAt: '2026-07-06T00:00:00.000Z',
      profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'NGN' },
      days: [{ date: '2026-07-06', dayOfWeek: 1 }, { date: '2026-07-07', dayOfWeek: 2 }]
    };
    await savePlan(plan);

    const u = userEvent.setup();
    renderDetail('r-jollof');

    await u.click(await screen.findByRole('button', { name: /add to this week/i }));
    const dialog = await screen.findByRole('dialog');
    await u.selectOptions(within(dialog).getByLabelText(/day/i), '2026-07-07');
    await u.selectOptions(within(dialog).getByLabelText(/meal slot/i), 'lunch');
    await u.click(within(dialog).getByRole('button', { name: /add recipe/i }));

    const updated = usePlanStore.getState().currentPlan;
    expect(updated?.days[1].lunch?.recipeId).toBe('r-jollof');
    // toast queued (ToastContainer lives at the App root, not in this tree)
    const { useUiStore } = await import('../store/useUiStore');
    expect(useUiStore.getState().toasts.some((t) => /Added Jollof Rice to Tuesday lunch/.test(t.message))).toBe(true);
  });
});

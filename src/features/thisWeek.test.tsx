import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ThisWeek } from './thisWeek/ThisWeek';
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
  description: '',
  cuisine: 'Test',
  mealTypes: ['dinner'],
  ingredients: [],
  steps: [],
  prepTimeMins: 5,
  cookTimeMins: 5,
  servings: 1,
  nutritionPerServing: { calories: 600, protein: 20, carbs: 60, fat: 20 },
  dietTags: ['vegan'],
  allergens: [],
  estimatedCostPerServing: 500,
  costCurrency: 'NGN',
  difficulty: 'easy',
  tags: [],
  ...over
});

const renderScreen = () =>
  render(
    <MemoryRouter>
      <ThisWeek />
    </MemoryRouter>
  );

describe('ThisWeek screen', () => {
  beforeEach(async () => {
    await db.mealPlans.clear();
    await db.recipes.clear();
    usePlanStore.setState({ currentPlan: null, isLoaded: false });
    useProfileStore.setState({ profile: { ...profileBase }, isLoaded: true });
  });

  it('renders the empty state with a generate invitation when no plan exists', async () => {
    await bulkAddRecipes([recipe('r1', {})]);
    renderScreen();
    expect(await screen.findByRole('heading', { name: /no plan yet/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /generate my week/i })).toBeInTheDocument();
  });

  it('renders degraded states: empty-slot reason, locked tag, over-budget flags, estimate label', async () => {
    const r1 = recipe('lunch-1', { name: 'Test Lunch', mealTypes: ['lunch'] });
    const r2 = recipe('dinner-1', { name: 'Test Dinner', mealTypes: ['dinner'] });
    await bulkAddRecipes([r1, r2]);

    const plan: MealPlan = {
      id: 'p1',
      weekStartDate: '2026-07-06',
      targetCaloriesPerDay: 2000,
      estimatedWeeklyCost: 1000,
      createdAt: '2026-07-06T00:00:00.000Z',
      profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'NGN' },
      days: [
        {
          date: '2026-07-06',
          dayOfWeek: 1,
          lunch: { recipeId: 'lunch-1', servings: 1, locked: true },
          dinner: { recipeId: 'dinner-1', servings: 1, locked: false },
          emptyReasons: {
            breakfast: 'No breakfast in your library passes your allergy and diet filters — adjust filters or add a recipe.'
          }
        }
      ]
    };
    await savePlan(plan);
    // minimal-profile user (no metrics -> estimate) with a tiny budget (over-budget flags)
    useProfileStore.setState({ profile: { ...profileBase, monthlyBudget: 900 }, isLoaded: true });

    renderScreen();

    // empty slot renders the ENGINE's reason, not a blank card
    expect(await screen.findByText(/passes your allergy and diet filters/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /find a recipe/i })).toBeInTheDocument();

    // locked meal indicator
    expect(screen.getByText(/^locked$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /unlock lunch/i })).toHaveAttribute('aria-pressed', 'true');

    // over-budget: day cost 1000 vs daily slice 30 — flags at day and week level
    // (async: costs compute once the recipe library load resolves)
    expect((await screen.findAllByText(/over budget/i)).length).toBeGreaterThanOrEqual(2);

    // isEstimate target labelled as an estimate
    expect(screen.getByText(/^estimate$/i)).toBeInTheDocument();

    // safety: allergens NEVER render in the plan
    expect(screen.queryByText(/peanut|gluten|dairy|allergen/i)).not.toBeInTheDocument();
  });

  it('day over-budget flag has a deliberate tolerance: slight overage is quiet, meaningful overage flags', async () => {
    // monthly 30,000 -> daily slice 1,000, weekly 7,000
    const slightlyOver = recipe('d-slight', { name: 'Slight', mealTypes: ['dinner'], estimatedCostPerServing: 1100 }); // +10% -> quiet
    const meaningfullyOver = recipe('d-big', { name: 'Big', mealTypes: ['dinner'], estimatedCostPerServing: 1300 }); // +30% -> flag
    await bulkAddRecipes([slightlyOver, meaningfullyOver]);

    const plan: MealPlan = {
      id: 'p3',
      weekStartDate: '2026-07-06',
      targetCaloriesPerDay: 2000,
      estimatedWeeklyCost: 2400,
      createdAt: '2026-07-06T00:00:00.000Z',
      profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'NGN' },
      days: [
        { date: '2026-07-06', dayOfWeek: 1, dinner: { recipeId: 'd-slight', servings: 1, locked: false } },
        { date: '2026-07-07', dayOfWeek: 2, dinner: { recipeId: 'd-big', servings: 1, locked: false } }
      ]
    };
    await savePlan(plan);
    useProfileStore.setState({ profile: { ...profileBase, monthlyBudget: 30000 }, isLoaded: true });

    renderScreen();

    // weekly total 2,400 < 7,000 -> weekly quiet; only the +30% day flags
    await screen.findByText('Big'); // recipes loaded, costs computed
    expect(screen.getAllByText(/over budget/i)).toHaveLength(1);
  });

  it('swap is reachable FROM an empty slot and fills it', async () => {
    const bfast = recipe('bf-1', { name: 'Safe Breakfast', mealTypes: ['breakfast'] });
    const r2 = recipe('dinner-1', { name: 'Test Dinner', mealTypes: ['dinner'] });
    await bulkAddRecipes([bfast, r2]);

    const plan: MealPlan = {
      id: 'p2',
      weekStartDate: '2026-07-06',
      targetCaloriesPerDay: 2000,
      estimatedWeeklyCost: 500,
      createdAt: '2026-07-06T00:00:00.000Z',
      profileSnapshot: { dietTags: [], allergies: [], goal: 'maintain', currency: 'NGN' },
      days: [
        {
          date: '2026-07-06',
          dayOfWeek: 1,
          dinner: { recipeId: 'dinner-1', servings: 1, locked: false },
          emptyReasons: { breakfast: 'No breakfast passes your filters.' }
        }
      ]
    };
    await savePlan(plan);

    const u = userEvent.setup();
    renderScreen();

    // day renders TWO empty slots (breakfast with reason, lunch without) — take breakfast's
    await u.click((await screen.findAllByRole('button', { name: /find a recipe/i }))[0]);
    // the modal offers the constraint-valid breakfast
    await u.click(await screen.findByRole('button', { name: /choose/i }));

    // the empty slot is now filled and its reason is gone
    expect(await screen.findByText('Safe Breakfast')).toBeInTheDocument();
    expect(screen.queryByText(/no breakfast passes your filters/i)).not.toBeInTheDocument();
    expect(usePlanStore.getState().currentPlan?.days[0].breakfast?.recipeId).toBe('bf-1');
  });
});

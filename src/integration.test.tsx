import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter, useRoutes, type RouteObject } from 'react-router-dom';
import { routes } from './app/router';
import { usePlanStore } from './store/usePlanStore';
import { useProfileStore } from './store/useProfileStore';
import { initializeDatabase } from './data/repo';
import { seedRecipes } from './data/seed';
import { db } from './data/db';
import type { MealPlan, PlannedMeal, Recipe } from './data/types';

// Full-journey integration tests over the REAL seed library and route tree.

const AppRoutes: React.FC = () => useRoutes(routes as RouteObject[]);
const renderApp = (initialPath: string) =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
    </MemoryRouter>
  );

const recipeById = new Map(seedRecipes.map((r) => [r.id, r]));
const plannedMeals = (plan: MealPlan): PlannedMeal[] =>
  plan.days.flatMap((d) => [d.breakfast, d.lunch, d.dinner, ...(d.snacks ?? [])])
    .filter((m): m is PlannedMeal => m !== undefined);
const plannedRecipes = (plan: MealPlan): Recipe[] =>
  plannedMeals(plan).map((m) => recipeById.get(m.recipeId)!).filter(Boolean);

describe('integration: full journeys over real seed data', () => {
  beforeEach(async () => {
    await Promise.all([db.profile.clear(), db.mealPlans.clear(), db.pantry.clear(), db.appMeta.clear()]);
    await initializeDatabase(); // real seed
    usePlanStore.setState({ currentPlan: null, isLoaded: false });
    useProfileStore.setState({ profile: null, isLoaded: false });
  });

  it('onboarding (free-text allergy + vegan diet) -> generate -> EVERY planned meal respects both constraints', async () => {
    const u = userEvent.setup();
    renderApp('/onboarding');

    // wizard: name -> skip -> skip -> skip -> allergy "Groundnuts" -> diet Vegan -> skip -> goal -> skip -> finish
    await u.type(await screen.findByLabelText(/your name/i), 'Integration Ada');
    const next = () => u.click(screen.getByRole('button', { name: /^next$/i }));
    const skip = () => u.click(screen.getByRole('button', { name: /^skip$/i }));
    await next();
    await skip(); // about you
    await skip(); // height/weight -> estimate path
    await skip(); // favorite foods
    await u.type(screen.getByLabelText('Allergies'), 'Groundnuts{Enter}'); // free text, must normalize
    await next();
    await u.click(screen.getByPlaceholderText(/search diets/i));
    await u.click(await screen.findByRole('option', { name: /^vegan$/i }));
    await next();
    await skip(); // activity
    await u.click(screen.getByRole('radio', { name: /maintain/i }));
    await next();
    await skip(); // budget
    await u.click(screen.getByRole('button', { name: /generate my first week/i }));

    // redirect released onto This Week; generate the plan through the real button
    await u.click(await screen.findByRole('button', { name: /generate my week/i }));
    await waitFor(() => {
      expect(usePlanStore.getState().currentPlan).not.toBeNull();
    });

    const plan = usePlanStore.getState().currentPlan!;
    const recipes = plannedRecipes(plan);
    expect(recipes.length).toBeGreaterThan(0);
    for (const r of recipes) {
      expect(r.allergens, `${r.name} contains peanuts`).not.toContain('peanuts');
      expect(r.dietTags, `${r.name} is not vegan`).toContain('vegan');
    }
    // profile persisted the canonical token, not the free text
    expect(useProfileStore.getState().profile?.allergies).toEqual(['peanuts']);
  });

  it('swap suggestions from the real UI keep allergen + diet constraints', async () => {
    // seeded profile (store-level; the wizard journey is covered above)
    await useProfileStore.getState().completeOnboarding({
      name: 'Swapper', allergies: ['peanuts'], dietTags: ['vegan'], goal: 'maintain'
    });
    const u = userEvent.setup();
    renderApp('/');

    await u.click(await screen.findByRole('button', { name: /generate my week/i }));
    await screen.findByText(/avg daily calories/i);

    // open the first swap modal (filled or empty slot both go through suggestSwap)
    const swapButtons = await screen.findAllByRole('button', { name: /^swap$|find a recipe/i });
    await u.click(swapButtons[0]);
    const dialog = await screen.findByRole('dialog');

    // every offered alternative must satisfy the constraints
    const offered = seedRecipes.filter((r) => within(dialog).queryByText(r.name) !== null);
    expect(offered.length).toBeGreaterThan(0);
    for (const r of offered) {
      expect(r.allergens, `${r.name} contains peanuts`).not.toContain('peanuts');
      expect(r.dietTags, `${r.name} is not vegan`).toContain('vegan');
    }
  });

  it('fridge match over the real library respects a free-text allergy', async () => {
    await useProfileStore.getState().completeOnboarding({
      name: 'Fridger', allergies: ['Groundnuts'], goal: 'maintain'
    });
    const u = userEvent.setup();
    renderApp('/fridge');

    // pantry that FULLY matches the peanut recipe (Chicken Suya Skewers)
    const input = await screen.findByLabelText(/what’s in your fridge/i);
    await u.type(input, 'chicken, suya spice, groundnut oil, onions, tomatoes, cucumber');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /find recipes/i })).toBeEnabled();
    });
    await u.click(screen.getByRole('button', { name: /find recipes/i }));

    await screen.findByText(/match/);
    expect(screen.queryByText('Chicken Suya Skewers')).not.toBeInTheDocument();
    expect(screen.getByText(/hidden by allergy\/diet filters/i)).toBeInTheDocument();

    // and it reappears only when the user explicitly opts out of safety
    await u.click(screen.getByRole('switch', { name: /safe for my allergies/i }));
    expect(await screen.findByText('Chicken Suya Skewers')).toBeInTheDocument();
  });
});

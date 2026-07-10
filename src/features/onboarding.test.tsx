import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter, useRoutes, useLocation, type RouteObject } from 'react-router-dom';
import { routes } from '../app/router';
import { useProfileStore } from '../store/useProfileStore';
import { getProfile } from '../data/repo';
import { db } from '../data/db';

// Mounts the real route config (jsdom can't run the data router's fetch Requests)
const AppRoutes: React.FC = () => useRoutes(routes as RouteObject[]);

const LocationProbe: React.FC = () => {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
};

const renderApp = (initialPath: string) =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
      <LocationProbe />
    </MemoryRouter>
  );

const user = () => userEvent.setup();

const clickNext = async (u: ReturnType<typeof userEvent.setup>) =>
  u.click(screen.getByRole('button', { name: /^next$/i }));
const clickSkip = async (u: ReturnType<typeof userEvent.setup>) =>
  u.click(screen.getByRole('button', { name: /^skip$/i }));

describe('first-run onboarding (empty DB)', () => {
  beforeEach(async () => {
    await db.profile.clear();
    useProfileStore.setState({ profile: null, isLoaded: false });
  });

  // --- store-level (the screen must never own create-vs-update) ---

  it('completeOnboarding creates and persists a profile from null', async () => {
    expect(await getProfile()).toBeUndefined();

    await useProfileStore.getState().completeOnboarding();

    const saved = await getProfile();
    expect(saved).toBeDefined();
    expect(saved?.id).toBe('primary');
    expect(saved?.onboardingComplete).toBe(true);
    expect(useProfileStore.getState().profile?.onboardingComplete).toBe(true);
  });

  it('completeOnboarding merges collected answers over defaults', async () => {
    await useProfileStore.getState().completeOnboarding({ name: 'Ada', goal: 'fitness' });

    const saved = await getProfile();
    expect(saved?.name).toBe('Ada');
    expect(saved?.goal).toBe('fitness');
    expect(saved?.onboardingComplete).toBe(true);
  });

  // --- wizard: FULL input ---

  it('FULL input: every answer persists, onboardingComplete:true, redirect releases', async () => {
    const u = user();
    renderApp('/onboarding');

    // 1. Name (required)
    await u.type(await screen.findByLabelText(/your name/i), 'Ada Test');
    await clickNext(u);

    // 2. Gender + age
    await u.selectOptions(screen.getByLabelText(/gender/i), 'female');
    await u.type(screen.getByLabelText(/age/i), '29');
    await clickNext(u);

    // 3. Height & weight
    await u.type(screen.getByLabelText(/height/i), '170');
    await u.type(screen.getByLabelText(/weight/i), '68');
    await clickNext(u);

    // 4. Favorite foods (chip entry)
    await u.type(screen.getByLabelText(/favorite foods/i), 'Jollof rice{Enter}');
    await clickNext(u);

    // 5. Allergies (common suggestion + free entry; "Groundnuts" must normalize
    // to canonical 'peanuts' and dedupe against the suggestion chip)
    await u.click(screen.getByRole('button', { name: /\+ peanuts/i }));
    await u.type(screen.getByLabelText('Allergies'), 'Groundnuts{Enter}');
    await u.type(screen.getByLabelText('Allergies'), 'pineapple{Enter}');
    await clickNext(u);

    // 6. Diet tags (MultiSelect)
    await u.click(screen.getByPlaceholderText(/search diets/i));
    await u.click(await screen.findByRole('option', { name: /^vegan$/i }));
    await clickNext(u);

    // 7. Activity level
    await u.selectOptions(screen.getByLabelText(/activity level/i), 'moderately_active');
    await clickNext(u);

    // 8. Goal (required)
    await u.click(screen.getByRole('radio', { name: /fitness/i }));
    await clickNext(u);

    // 9. Budget + currency
    await u.type(screen.getByLabelText(/monthly food budget/i), '80000');
    await u.selectOptions(screen.getByLabelText(/currency/i), 'USD');
    await clickNext(u);

    // 10. Kitchen prefs + snacks
    await u.selectOptions(screen.getByLabelText(/cooking skill/i), 'intermediate');
    await u.selectOptions(screen.getByLabelText(/how much do you like cooking/i), 'love');
    await u.selectOptions(screen.getByLabelText(/how often do you cook/i), 'daily');
    await u.click(screen.getByRole('switch', { name: /include snacks/i }));
    await u.click(screen.getByRole('button', { name: /generate my first week/i }));

    // Redirect releases without reload
    await waitFor(() => {
      expect(screen.getByTestId('location').textContent).toBe('/');
    });

    const saved = await getProfile();
    expect(saved?.onboardingComplete).toBe(true);
    expect(saved?.name).toBe('Ada Test');
    expect(saved?.gender).toBe('female');
    expect(saved?.age).toBe(29);
    expect(saved?.heightCm).toBe(170);
    expect(saved?.weightKg).toBe(68);
    expect(saved?.favoriteFoods).toEqual(['Jollof rice']);
    expect(saved?.allergies).toEqual(['peanuts', 'pineapple']);
    expect(saved?.dietTags).toEqual(['vegan']);
    expect(saved?.activityLevel).toBe('moderately_active');
    expect(saved?.goal).toBe('fitness');
    expect(saved?.monthlyBudget).toBe(80000);
    expect(saved?.currency).toBe('USD');
    expect(saved?.skillLevel).toBe('intermediate');
    expect(saved?.willingnessToCook).toBe('love');
    expect(saved?.cookFrequency).toBe('daily');
    expect(saved?.includeSnacks).toBe(true);

    // With full metrics the daily target must be a real computation
    expect(useProfileStore.getState().getDailyTarget()?.isEstimate).toBe(false);
  });

  // --- wizard: MINIMAL input (name + goal only) ---

  it('MINIMAL input: name + goal only, height/weight skipped -> completes, isEstimate:true', async () => {
    const u = user();
    renderApp('/onboarding');

    await u.type(await screen.findByLabelText(/your name/i), 'Minimal Mia');
    await clickNext(u); // -> 2
    await clickNext(u); // 2 -> 3 (empty optional fields must not block Next)
    expect(screen.getByRole('heading', { name: /height & weight/i })).toBeInTheDocument();
    await clickSkip(u); // 3 -> 4 via the explicit Skip
    await clickNext(u); // 4 -> 5
    await clickNext(u); // 5 -> 6
    await clickNext(u); // 6 -> 7
    await clickNext(u); // 7 -> 8
    await u.click(screen.getByRole('radio', { name: /maintain/i }));
    await clickNext(u); // 8 -> 9
    await clickNext(u); // 9 -> 10
    await u.click(screen.getByRole('button', { name: /generate my first week/i }));

    await waitFor(() => {
      expect(screen.getByTestId('location').textContent).toBe('/');
    });

    const saved = await getProfile();
    expect(saved?.onboardingComplete).toBe(true);
    expect(saved?.name).toBe('Minimal Mia');
    expect(saved?.goal).toBe('maintain');
    expect(saved?.heightCm).toBeUndefined();
    expect(saved?.weightKg).toBeUndefined();

    // Skipped metrics must route the target through the estimate path downstream
    const target = useProfileStore.getState().getDailyTarget();
    expect(target).not.toBeNull();
    expect(target?.isEstimate).toBe(true);
  });

  // --- wizard: skipping is never blocking ---

  it('every optional step can be skipped outright; required steps gate correctly', async () => {
    const u = user();
    renderApp('/onboarding');

    // Name is required: Next without input must NOT advance
    await screen.findByLabelText(/your name/i);
    await clickNext(u);
    expect(await screen.findByText(/please enter your name/i)).toBeInTheDocument();

    await u.type(screen.getByLabelText(/your name/i), 'Skippy');
    await clickNext(u);

    // Steps 2-7: Skip through every optional step
    for (let i = 0; i < 6; i++) {
      await clickSkip(u);
    }

    // Step 8 (goal, required): no Skip button may exist, and Next must gate
    expect(screen.getByRole('heading', { name: /goal/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^skip$/i })).not.toBeInTheDocument();
    await clickNext(u);
    expect(await screen.findByText(/pick the goal/i)).toBeInTheDocument();

    await u.click(screen.getByRole('radio', { name: /general health/i }));
    await clickNext(u);

    // Step 9: skip; Step 10: skipping the last step still completes onboarding
    await clickSkip(u);
    expect(screen.getByRole('heading', { name: /in the kitchen/i })).toBeInTheDocument();
    await clickSkip(u);

    await waitFor(() => {
      expect(screen.getByTestId('location').textContent).toBe('/');
    });
    expect((await getProfile())?.onboardingComplete).toBe(true);
  });

  it('redirects incomplete profiles into /onboarding (guard still holds)', async () => {
    renderApp('/');

    await waitFor(() => {
      expect(screen.getByTestId('location').textContent).toBe('/onboarding');
    });
    expect(screen.getByRole('heading', { name: /what should we call you/i })).toBeInTheDocument();
  });
});

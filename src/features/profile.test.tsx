import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { Profile } from './profile/Profile';
import { useProfileStore } from '../store/useProfileStore';
import { useUiStore } from '../store/useUiStore';
import { db } from '../data/db';
import { getProfile, saveProfile } from '../data/repo';
import { seedRecipes } from '../data/seed';
import { reloadApp } from '../lib/utils';
import type { UserProfile } from '../data/types';

vi.mock('../lib/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/utils')>();
  return { ...actual, reloadApp: vi.fn() };
});

const profileBase: UserProfile = {
  id: 'primary',
  name: 'Ada',
  favoriteFoods: [],
  allergies: [],
  dietTags: [],
  goal: 'maintain',
  currency: 'NGN',
  includeSnacks: false,
  onboardingComplete: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z'
};

const renderProfile = () =>
  render(
    <MemoryRouter>
      <Profile />
    </MemoryRouter>
  );

describe('/profile', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    if (!db.isOpen()) await db.open(); // reset test may have deleted the DB
    await db.profile.clear();
    await db.recipes.clear();
    useUiStore.setState({ toasts: [] });
    useProfileStore.setState({ profile: { ...profileBase }, isLoaded: true });
    await saveProfile({ ...profileBase });
  });

  it('prefills every field from the profile and labels the target as an ESTIMATE without metrics', async () => {
    renderProfile();
    expect(await screen.findByLabelText(/your name/i)).toHaveValue('Ada');
    expect(screen.getByLabelText(/goal/i, { selector: 'select' })).toHaveValue('maintain');
    expect(screen.getByLabelText(/currency/i)).toHaveValue('NGN');
    // no height/weight -> estimate label + guidance
    expect(screen.getByText(/^estimate$/i)).toBeInTheDocument();
    expect(screen.getByText(/add your height and weight below/i)).toBeInTheDocument();
  });

  it('editing metrics + save persists, recomputes the target, and drops the estimate label', async () => {
    const u = userEvent.setup();
    renderProfile();

    await u.type(screen.getByLabelText(/height/i), '180');
    await u.type(screen.getByLabelText(/weight/i), '80');
    await u.selectOptions(screen.getByLabelText(/gender/i), 'male');
    await u.type(screen.getByLabelText(/age/i), '30');
    await u.click(screen.getAllByRole('button', { name: /save changes/i })[0]);

    // persisted
    expect(await screen.findByText(/profile saved/i, {}, { timeout: 100 }).catch(() => null)).toBeFalsy();
    const saved = await getProfile();
    expect(saved?.heightCm).toBe(180);
    expect(saved?.weightKg).toBe(80);

    // toast queued + target recomputed to a real (non-estimate) value
    expect(useUiStore.getState().toasts.some((t) => /profile saved/i.test(t.message))).toBe(true);
    expect(useProfileStore.getState().getDailyTarget()?.isEstimate).toBe(false);
    expect(screen.queryByText(/^estimate$/i)).not.toBeInTheDocument();
  });

  it('saved allergies are canonicalized like onboarding (free text -> tokens)', async () => {
    const u = userEvent.setup();
    renderProfile();

    await u.type(screen.getByLabelText('Allergies'), 'Groundnuts{Enter}');
    await u.click(screen.getAllByRole('button', { name: /save changes/i })[0]);

    await vi.waitFor(async () => {
      expect((await getProfile())?.allergies).toEqual(['peanuts']);
    });
  });

  it('theme control applies and persists the selection', async () => {
    const u = userEvent.setup();
    renderProfile();

    await u.selectOptions(screen.getByLabelText(/theme/i), 'dark');
    expect(useUiStore.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('"Regenerate seed recipes" refills the library and toasts', async () => {
    const u = userEvent.setup();
    renderProfile();

    expect(await db.recipes.count()).toBe(0);
    await u.click(screen.getByRole('button', { name: /regenerate seed recipes/i }));

    await vi.waitFor(async () => {
      expect(await db.recipes.count()).toBe(seedRecipes.length);
    });
    expect(useUiStore.getState().toasts.some((t) => /regenerated/i.test(t.message))).toBe(true);
  });

  it('"Reset all data" requires confirm, deletes the DB, and reloads', async () => {
    const u = userEvent.setup();
    renderProfile();

    await u.click(screen.getByRole('button', { name: /reset all data/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/cannot be undone/i)).toBeInTheDocument();

    // cancel first: nothing happens
    await u.click(within(dialog).getByRole('button', { name: /cancel/i }));
    expect(reloadApp).not.toHaveBeenCalled();
    expect(await getProfile()).toBeDefined();

    // confirm: DB deleted + reload triggered
    await u.click(screen.getByRole('button', { name: /reset all data/i }));
    await u.click(within(await screen.findByRole('dialog')).getByRole('button', { name: /delete everything/i }));

    await vi.waitFor(() => {
      expect(reloadApp).toHaveBeenCalledTimes(1);
    });
    // deleting closed the DB; reopening finds it empty
    await db.open();
    expect(await getProfile()).toBeUndefined();
  });
});

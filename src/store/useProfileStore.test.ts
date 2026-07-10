import { describe, it, expect, beforeEach } from 'vitest';
import { useProfileStore } from './useProfileStore';
import type { UserProfile } from '../data/types';

// Note: we're not running React here, just testing the Zustand store functions natively.

const freshProfile: UserProfile = {
  id: 'primary',
  name: 'Test',
  gender: 'prefer_not_to_say',
  activityLevel: 'sedentary',
  goal: 'maintain',
  favoriteFoods: [],
  allergies: [],
  dietTags: [],
  skillLevel: 'beginner',
  willingnessToCook: 'sometimes',
  cookFrequency: 'few_per_week',
  includeSnacks: false,
  onboardingComplete: false,
  monthlyBudget: 5000,
  currency: 'NGN',
  createdAt: '',
  updatedAt: ''
};

describe('useProfileStore', () => {
  beforeEach(() => {
    // Reset store
    useProfileStore.setState({ profile: null, isLoaded: false });
  });

  it('getDailyTarget propagates isEstimate: true for a fresh profile without body metrics', () => {
    useProfileStore.setState({ profile: freshProfile, isLoaded: true });

    const target = useProfileStore.getState().getDailyTarget();

    // The provider's estimate band must reach the UI unchanged, flagged as an estimate
    expect(target).not.toBeNull();
    expect(target?.calories).toBe(1800);
    expect(target?.isEstimate).toBe(true);
  });

  it('getDailyTarget propagates isEstimate: false once body metrics exist (not hardcoded)', () => {
    useProfileStore.setState({
      profile: {
        ...freshProfile,
        gender: 'male',
        age: 30,
        heightCm: 180,
        weightKg: 80
      },
      isLoaded: true
    });

    const target = useProfileStore.getState().getDailyTarget();

    expect(target?.isEstimate).toBe(false);
    // A real Mifflin-St Jeor computation, not the no-metrics fallback band
    expect(target?.calories).not.toBe(1800);
    expect(target?.calories).toBeGreaterThan(1200);
  });

  it('getDailyTarget returns null when no profile is loaded', () => {
    expect(useProfileStore.getState().getDailyTarget()).toBeNull();
  });
});

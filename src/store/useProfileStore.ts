import { create } from 'zustand';
import { getProfile, saveProfile as repoSaveProfile, createDefaultProfile } from '../data/repo';
import { nutritionProvider } from '../app/providers';
import type { UserProfile } from '../data/types';
import type { MacroTargets } from '../core/nutrition';

interface ProfileState {
  profile: UserProfile | null;
  isLoaded: boolean;
  loadProfile: () => Promise<void>;
  saveProfile: (profile: UserProfile) => Promise<void>;
  completeOnboarding: (data?: Partial<UserProfile>) => Promise<void>;
  
  // Derived state getters
  getDailyTarget: () => { calories: number; isEstimate: boolean } | null;
  getMacroTargets: () => MacroTargets | null;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  isLoaded: false,
  
  loadProfile: async () => {
    const profile = await getProfile();
    set({ profile: profile || null, isLoaded: true });
  },
  
  saveProfile: async (profile: UserProfile) => {
    await repoSaveProfile(profile);
    set({ profile });
  },

  // First-run safe: builds the profile from defaults when none exists yet,
  // so onboarding can complete on an empty DB.
  completeOnboarding: async (data: Partial<UserProfile> = {}) => {
    const base = get().profile ?? createDefaultProfile();
    const profile: UserProfile = {
      ...base,
      ...data,
      id: 'primary',
      onboardingComplete: true
    };
    await repoSaveProfile(profile);
    set({ profile, isLoaded: true });
  },

  getDailyTarget: () => {
    const { profile } = get();
    if (!profile) return null;
    return nutritionProvider.dailyTarget(profile);
  },

  getMacroTargets: () => {
    const { profile } = get();
    if (!profile) return null;
    const target = nutritionProvider.dailyTarget(profile);
    if (!target) return null;
    return nutritionProvider.macroTargets(target.calories, profile.goal);
  }
}));

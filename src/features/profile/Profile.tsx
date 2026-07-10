import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useProfileStore } from '../../store/useProfileStore';
import { useUiStore } from '../../store/useUiStore';
import { normalizeAllergens } from '../../core/allergens';
import { db } from '../../data/db';
import { bulkAddRecipes } from '../../data/repo';
import { seedRecipes } from '../../data/seed';
import { Button, Card, Input, Select, MultiSelect, Toggle, ChipInput, Modal, Tag } from '../../components';
import {
  onboardingSchema,
  type OnboardingAnswers,
  asOptionalNumber,
  asOptionalString,
  GOAL_OPTIONS,
  DIET_OPTIONS,
  COMMON_ALLERGENS
} from '../onboarding/Onboarding';
import type { Theme } from '../../app/theme';
import type { DietTag, UserProfile } from '../../data/types';

import { reloadApp } from '../../lib/utils';

const fmt = (n: number) => Math.round(n).toLocaleString();

function profileToForm(profile: UserProfile): OnboardingAnswers {
  return {
    name: profile.name,
    gender: profile.gender,
    age: profile.age,
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    favoriteFoods: profile.favoriteFoods,
    allergies: profile.allergies,
    dietTags: profile.dietTags as OnboardingAnswers['dietTags'],
    activityLevel: profile.activityLevel,
    goal: profile.goal,
    monthlyBudget: profile.monthlyBudget,
    currency: profile.currency,
    skillLevel: profile.skillLevel,
    willingnessToCook: profile.willingnessToCook,
    cookFrequency: profile.cookFrequency,
    includeSnacks: profile.includeSnacks
  };
}

export const Profile: React.FC = () => {
  const profile = useProfileStore((s) => s.profile);
  const getDailyTarget = useProfileStore((s) => s.getDailyTarget);
  const getMacroTargets = useProfileStore((s) => s.getMacroTargets);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const addToast = useUiStore((s) => s.addToast);

  const [isSaving, setIsSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset
  } = useForm<OnboardingAnswers>({
    resolver: zodResolver(onboardingSchema),
    mode: 'onTouched',
    values: profile ? profileToForm(profile) : undefined
  });

  const target = getDailyTarget();
  const macros = getMacroTargets();

  if (!profile) {
    // bootstrap loads the profile before routes render, so reaching here means
    // none EXISTS yet — invite the user to create one, don't dead-end them
    return (
      <div className="p-4 max-w-4xl mx-auto flex flex-col gap-4">
        <h1 className="font-display text-3xl font-bold text-primary">Profile</h1>
        <Card className="p-8 flex flex-col items-center text-center gap-3">
          <p className="text-text-muted">You haven’t set up your profile yet.</p>
          <Link to="/onboarding" className="text-primary font-semibold hover:underline">
            Start onboarding →
          </Link>
        </Card>
      </div>
    );
  }

  const save = handleSubmit(async (answers) => {
    setIsSaving(true);
    try {
      await useProfileStore.getState().saveProfile({
        ...profile,
        ...answers,
        name: answers.name.trim(),
        // same canonicalization guarantee as onboarding
        allergies: normalizeAllergens(answers.allergies),
        dietTags: answers.dietTags as DietTag[]
      });
      reset(undefined, { keepValues: true }); // clear dirty state
      addToast('Profile saved — targets updated', 'success');
    } catch (err) {
      addToast('Couldn’t save your profile — storage on this device failed. Try again.', 'error');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  });

  const regenerateSeeds = async () => {
    try {
      await db.recipes.clear();
      await bulkAddRecipes(seedRecipes);
      addToast(`Recipe library regenerated (${seedRecipes.length} recipes)`, 'success');
    } catch (err) {
      addToast('Couldn’t regenerate the recipe library — try again.', 'error');
      console.error(err);
    }
  };

  const resetAllData = async () => {
    setIsResetting(true);
    try {
      await db.delete();
      // full reload re-bootstraps: fresh seed, back to onboarding
      reloadApp();
    } catch (err) {
      addToast('Couldn’t reset — the database refused to delete. Close other tabs of this app and try again.', 'error');
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold text-primary">Profile</h1>
        <div className="ml-auto">
          <Button variant="primary" onClick={() => void save()} isLoading={isSaving} disabled={!isDirty}>
            Save changes
          </Button>
        </div>
      </div>

      {/* ---- Computed targets ---- */}
      <Card className="p-5 flex flex-col gap-3">
        <h2 className="font-display text-xl font-bold text-primary">Your daily targets</h2>
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="font-display text-3xl font-bold text-primary">
            {target ? fmt(target.calories) : '—'} kcal
          </span>
          {target?.isEstimate && (
            <Tag variant="highlight" styleType="dashed">estimate</Tag>
          )}
          {macros && (
            <span className="text-sm text-text-muted">
              {macros.proteinG}g protein · {macros.carbsG}g carbs · {macros.fatG}g fat
            </span>
          )}
        </div>
        {target?.isEstimate && (
          <p className="text-xs text-text-muted">
            This is an estimate — add your height and weight below and save for an accurate target.
          </p>
        )}
      </Card>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="flex flex-col gap-6"
      >
        {/* ---- About you ---- */}
        <Card className="p-5 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">About you</h2>
          <Input label="Your name" required error={errors.name?.message} {...register('name')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Gender"
              options={[
                { value: '', label: 'Prefer not to say' },
                { value: 'female', label: 'Female' },
                { value: 'male', label: 'Male' },
                { value: 'non_binary', label: 'Non-binary' }
              ]}
              error={errors.gender?.message}
              {...register('gender', { setValueAs: asOptionalString })}
            />
            <Input
              label="Age"
              type="number"
              inputMode="numeric"
              error={errors.age?.message}
              {...register('age', { setValueAs: asOptionalNumber })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Height (cm)"
              type="number"
              inputMode="decimal"
              helperText="Improves calorie accuracy"
              error={errors.heightCm?.message}
              {...register('heightCm', { setValueAs: asOptionalNumber })}
            />
            <Input
              label="Weight (kg)"
              type="number"
              inputMode="decimal"
              helperText="Improves calorie accuracy"
              error={errors.weightKg?.message}
              {...register('weightKg', { setValueAs: asOptionalNumber })}
            />
          </div>
        </Card>

        {/* ---- Food preferences ---- */}
        <Card className="p-5 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">Food preferences</h2>
          <Controller
            control={control}
            name="favoriteFoods"
            render={({ field }) => (
              <ChipInput label="Favorite foods" values={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            control={control}
            name="allergies"
            render={({ field }) => (
              <ChipInput
                label="Allergies"
                values={field.value}
                onChange={field.onChange}
                suggestions={COMMON_ALLERGENS}
                helperText="Tap a common allergen or type your own and press Enter."
              />
            )}
          />
          <Controller
            control={control}
            name="dietTags"
            render={({ field }) => (
              <MultiSelect
                label="Diet type(s)"
                options={DIET_OPTIONS}
                selectedValues={field.value}
                onChange={field.onChange}
                placeholder="Any"
              />
            )}
          />
        </Card>

        {/* ---- Lifestyle & goal ---- */}
        <Card className="p-5 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">Lifestyle &amp; goal</h2>
          <Select
            label="Activity level"
            options={[
              { value: '', label: 'Not sure' },
              { value: 'sedentary', label: 'Sedentary — mostly sitting' },
              { value: 'lightly_active', label: 'Lightly active — some walking' },
              { value: 'moderately_active', label: 'Moderately active — regular exercise' },
              { value: 'very_active', label: 'Very active — intense exercise' },
              { value: 'athlete', label: 'Athlete — training daily' }
            ]}
            {...register('activityLevel', { setValueAs: asOptionalString })}
          />
          <Select
            label="Goal"
            required
            options={GOAL_OPTIONS.map((g) => ({ value: g.value, label: `${g.label} — ${g.hint}` }))}
            error={errors.goal?.message}
            {...register('goal')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Cooking skill"
              options={[
                { value: '', label: 'No preference' },
                { value: 'beginner', label: 'Beginner' },
                { value: 'intermediate', label: 'Intermediate' },
                { value: 'advanced', label: 'Advanced' }
              ]}
              {...register('skillLevel', { setValueAs: asOptionalString })}
            />
            <Select
              label="Willingness to cook"
              options={[
                { value: '', label: 'No preference' },
                { value: 'prefer_not', label: 'Prefer not to cook' },
                { value: 'sometimes', label: 'Sometimes' },
                { value: 'love', label: 'Love it' }
              ]}
              {...register('willingnessToCook', { setValueAs: asOptionalString })}
            />
            <Select
              label="Cooking frequency"
              options={[
                { value: '', label: 'No preference' },
                { value: 'rarely', label: 'Rarely' },
                { value: 'few_per_week', label: 'A few times a week' },
                { value: 'daily', label: 'Daily' }
              ]}
              {...register('cookFrequency', { setValueAs: asOptionalString })}
            />
          </div>
          <Controller
            control={control}
            name="includeSnacks"
            render={({ field }) => (
              <Toggle label="Include snacks in my plans" checked={field.value} onChange={field.onChange} />
            )}
          />
        </Card>

        {/* ---- Budget ---- */}
        <Card className="p-5 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">Budget</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Monthly food budget"
              type="number"
              inputMode="decimal"
              error={errors.monthlyBudget?.message}
              {...register('monthlyBudget', { setValueAs: asOptionalNumber })}
            />
            <Select
              label="Currency"
              options={[
                { value: 'NGN', label: 'NGN — Nigerian Naira' },
                { value: 'USD', label: 'USD — US Dollar' },
                { value: 'EUR', label: 'EUR — Euro' },
                { value: 'GBP', label: 'GBP — British Pound' }
              ]}
              {...register('currency')}
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" isLoading={isSaving} disabled={!isDirty}>
            Save changes
          </Button>
        </div>
      </form>

      {/* ---- Appearance ---- */}
      <Card className="p-5 flex flex-col gap-4">
        <h2 className="font-display text-xl font-bold text-primary">Appearance</h2>
        <Select
          label="Theme"
          value={theme}
          onChange={(e) => void setTheme(e.target.value as Theme)}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'system', label: 'System' }
          ]}
        />
      </Card>

      {/* ---- Data ---- */}
      <Card className="p-5 flex flex-col gap-4">
        <h2 className="font-display text-xl font-bold text-primary">Data</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={() => void regenerateSeeds()}>
            Regenerate seed recipes
          </Button>
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            Reset all data
          </Button>
        </div>
        <p className="text-xs text-text-muted">
          Reset deletes your profile, plans, and pantry from this device and starts over.
        </p>
      </Card>

      {/* ---- Reset confirm ---- */}
      <Modal isOpen={resetOpen} onClose={() => setResetOpen(false)} title="Reset all data?">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-text">
            This permanently deletes your profile, meal plans, and saved pantry from this device.
            The app will restart at onboarding. This cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setResetOpen(false)} disabled={isResetting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => void resetAllData()} isLoading={isResetting}>
              Delete everything
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

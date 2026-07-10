import React, { useEffect, useRef, useState } from 'react';
import { useForm, Controller, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProfileStore } from '../../store/useProfileStore';
import { Button, Input, Select, MultiSelect, ProgressBar, Toggle, ChipInput } from '../../components';
import { normalizeAllergens } from '../../core/allergens';
import type { UserProfile, DietTag } from '../../data/types';

// Only name and goal are required. Every other field is optional and every
// other step is skippable — skipping must NEVER block completion (see the
// first-run trap: the store, not this screen, owns profile creation).
export const onboardingSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name'),
  gender: z.enum(['female', 'male', 'non_binary', 'prefer_not_to_say']).optional(),
  age: z
    .number({ invalid_type_error: 'Enter a valid age' })
    .int('Whole years only')
    .min(13, 'Must be 13 or older')
    .max(120, 'Enter a realistic age')
    .optional(),
  heightCm: z
    .number({ invalid_type_error: 'Enter a valid height' })
    .min(90, 'Height should be 90–250 cm')
    .max(250, 'Height should be 90–250 cm')
    .optional(),
  weightKg: z
    .number({ invalid_type_error: 'Enter a valid weight' })
    .min(25, 'Weight should be 25–400 kg')
    .max(400, 'Weight should be 25–400 kg')
    .optional(),
  favoriteFoods: z.array(z.string()),
  allergies: z.array(z.string()),
  dietTags: z.array(
    z.enum([
      'none', 'vegetarian', 'vegan', 'pescatarian', 'diabetic_friendly',
      'kosher', 'halal', 'gluten_free', 'keto', 'low_carb', 'dairy_free'
    ])
  ),
  activityLevel: z
    .enum(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'athlete'])
    .optional(),
  goal: z.enum(['general_health', 'weight_loss', 'weight_gain', 'fitness', 'maintain'], {
    required_error: 'Pick the goal that fits best',
    invalid_type_error: 'Pick the goal that fits best'
  }),
  monthlyBudget: z
    .number({ invalid_type_error: 'Enter a valid amount' })
    .positive('Budget must be positive')
    .optional(),
  currency: z.string().min(1),
  skillLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  willingnessToCook: z.enum(['prefer_not', 'sometimes', 'love']).optional(),
  cookFrequency: z.enum(['rarely', 'few_per_week', 'daily']).optional(),
  includeSnacks: z.boolean()
});

export type OnboardingAnswers = z.infer<typeof onboardingSchema>;

// react-hook-form gives '' for untouched inputs; map to undefined so optional
// zod fields pass and skipped steps never block completion
export const asOptionalNumber = (v: unknown) => (v === '' || v == null || Number.isNaN(v) ? undefined : Number(v));
export const asOptionalString = (v: unknown) => (v === '' || v == null ? undefined : v);

export const GOAL_OPTIONS: Array<{ value: OnboardingAnswers['goal']; label: string; hint: string }> = [
  { value: 'general_health', label: 'General health', hint: 'Balanced, sustainable eating' },
  { value: 'weight_loss', label: 'Weight loss', hint: 'A gentle calorie deficit' },
  { value: 'weight_gain', label: 'Weight gain', hint: 'A steady calorie surplus' },
  { value: 'fitness', label: 'Fitness', hint: 'Fuel training and recovery' },
  { value: 'maintain', label: 'Maintain', hint: 'Keep things where they are' }
];

export const DIET_OPTIONS: Array<{ value: DietTag; label: string }> = [
  { value: 'none', label: 'No restrictions' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'diabetic_friendly', label: 'Diabetic-friendly' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'halal', label: 'Halal' },
  { value: 'gluten_free', label: 'Gluten-free' },
  { value: 'keto', label: 'Keto' },
  { value: 'low_carb', label: 'Low-carb' },
  { value: 'dairy_free', label: 'Dairy-free' }
];

export const COMMON_ALLERGENS = [
  { value: 'peanuts', label: 'Peanuts' },
  { value: 'tree_nuts', label: 'Tree nuts' },
  { value: 'shellfish', label: 'Shellfish' },
  { value: 'fish', label: 'Fish' },
  { value: 'gluten', label: 'Gluten' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'eggs', label: 'Eggs' },
  { value: 'soy', label: 'Soy' },
  { value: 'sesame', label: 'Sesame' }
];

interface StepDef {
  title: string;
  description?: string;
  fields: Array<FieldPath<OnboardingAnswers>>;
  /** Steps with only optional fields can be skipped outright */
  skippable: boolean;
}

const STEPS: StepDef[] = [
  { title: 'What should we call you?', fields: ['name'], skippable: false },
  { title: 'A little about you', description: 'Helps us estimate your daily calories.', fields: ['gender', 'age'], skippable: true },
  {
    title: 'Height & weight',
    description: 'Optional — adding these makes your calorie target accurate instead of an estimate.',
    fields: ['heightCm', 'weightKg'],
    skippable: true
  },
  { title: 'Foods you love', description: 'We’ll favour these when planning.', fields: ['favoriteFoods'], skippable: true },
  { title: 'Any allergies?', description: 'We’ll keep these out of every plan.', fields: ['allergies'], skippable: true },
  { title: 'Diet type', description: 'Pick any that apply.', fields: ['dietTags'], skippable: true },
  { title: 'How active are you?', fields: ['activityLevel'], skippable: true },
  { title: 'What’s your goal?', fields: ['goal'], skippable: false },
  { title: 'Food budget', description: 'We’ll keep weekly plans inside it.', fields: ['monthlyBudget', 'currency'], skippable: true },
  { title: 'In the kitchen', description: 'Last one — how do you like to cook?', fields: ['skillLevel', 'willingnessToCook', 'cookFrequency', 'includeSnacks'], skippable: true }
];

export const Onboarding: React.FC = () => {
  const completeOnboarding = useProfileStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    control,
    trigger,
    handleSubmit,
    formState: { errors }
  } = useForm<OnboardingAnswers>({
    resolver: zodResolver(onboardingSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      favoriteFoods: [],
      allergies: [],
      dietTags: [],
      currency: 'NGN',
      includeSnacks: false
    }
  });

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  // Move focus to the step heading on step change so keyboard/screen-reader
  // users land at the top of the new step
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const finish = handleSubmit(async (answers) => {
    setIsSaving(true);
    try {
      const data: Partial<UserProfile> = {
        ...answers,
        name: answers.name.trim(),
        // SAFETY: free-text allergies must land on the canonical tokens the
        // recommender's hard filter matches ("Groundnuts" -> 'peanuts')
        allergies: normalizeAllergens(answers.allergies),
        dietTags: answers.dietTags as DietTag[]
      };
      // The store owns create-vs-update; redirect releases via ProtectedOnboarding
      await completeOnboarding(data);
    } finally {
      setIsSaving(false);
    }
  });

  const goNext = async () => {
    const valid = await trigger(current.fields);
    if (!valid) return;
    if (isLast) {
      await finish();
    } else {
      setStep((s) => s + 1);
    }
  };

  const skip = () => {
    if (isLast) {
      void finish();
    } else {
      setStep((s) => s + 1);
    }
  };

  const goBack = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 md:py-16">
      <div className="w-full max-w-lg flex flex-col gap-8">
        <header className="flex flex-col gap-4">
          <span className="font-display text-2xl font-bold tracking-tight text-primary">FoodShuffle</span>
          <ProgressBar value={step + 1} max={STEPS.length} label={`Step ${step + 1} of ${STEPS.length}`} />
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void goNext();
          }}
          className="bg-surface border border-text/10 rounded-2xl p-6 md:p-8 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-2xl font-bold text-primary focus:outline-none"
            >
              {current.title}
            </h1>
            {current.description && <p className="text-sm text-text-muted">{current.description}</p>}
          </div>

          {step === 0 && (
            <Input
              label="Your name"
              required
              autoFocus
              placeholder="e.g. Ada"
              error={errors.name?.message}
              {...register('name')}
            />
          )}

          {step === 1 && (
            <div className="flex flex-col gap-4">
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
                placeholder="e.g. 29"
                error={errors.age?.message}
                {...register('age', { setValueAs: asOptionalNumber })}
              />
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <Input
                label="Height (cm)"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 170"
                helperText="Optional"
                error={errors.heightCm?.message}
                {...register('heightCm', { setValueAs: asOptionalNumber })}
              />
              <Input
                label="Weight (kg)"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 68"
                helperText="Optional"
                error={errors.weightKg?.message}
                {...register('weightKg', { setValueAs: asOptionalNumber })}
              />
              <p className="text-xs text-text-muted">
                Without these we’ll use a rough estimate for your daily calories — you can add them any time in
                Profile.
              </p>
            </div>
          )}

          {step === 3 && (
            <Controller
              control={control}
              name="favoriteFoods"
              render={({ field }) => (
                <ChipInput
                  label="Favorite foods"
                  values={field.value}
                  onChange={field.onChange}
                  placeholder="e.g. jollof rice, plantain…"
                  helperText="Press Enter after each one."
                />
              )}
            />
          )}

          {step === 4 && (
            <Controller
              control={control}
              name="allergies"
              render={({ field }) => (
                <ChipInput
                  label="Allergies"
                  values={field.value}
                  onChange={field.onChange}
                  placeholder="Type anything else…"
                  helperText="Tap a common allergen or type your own and press Enter."
                  suggestions={COMMON_ALLERGENS}
                />
              )}
            />
          )}

          {step === 5 && (
            <Controller
              control={control}
              name="dietTags"
              render={({ field }) => (
                <MultiSelect
                  label="Diet type(s)"
                  options={DIET_OPTIONS}
                  selectedValues={field.value}
                  onChange={field.onChange}
                  placeholder="Search diets…"
                />
              )}
            />
          )}

          {step === 6 && (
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
              error={errors.activityLevel?.message}
              {...register('activityLevel', { setValueAs: asOptionalString })}
            />
          )}

          {step === 7 && (
            <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
              <legend className="sr-only">Goal</legend>
              {GOAL_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-start gap-3 rounded-xl border border-text/15 px-4 py-3 cursor-pointer transition-colors hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary/5 focus-within:ring-2 focus-within:ring-accent"
                >
                  <input
                    type="radio"
                    value={opt.value}
                    className="mt-1 accent-[var(--primary)]"
                    {...register('goal')}
                  />
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold text-text">{opt.label}</span>
                    <span className="text-xs text-text-muted">{opt.hint}</span>
                  </span>
                </label>
              ))}
              {errors.goal && (
                <p role="alert" className="text-xs font-semibold text-danger">
                  {errors.goal.message}
                </p>
              )}
            </fieldset>
          )}

          {step === 8 && (
            <div className="flex flex-col gap-4">
              <Input
                label="Monthly food budget"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 80000"
                helperText="Optional"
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
                error={errors.currency?.message}
                {...register('currency')}
              />
            </div>
          )}

          {step === 9 && (
            <div className="flex flex-col gap-4">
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
                label="How much do you like cooking?"
                options={[
                  { value: '', label: 'No preference' },
                  { value: 'prefer_not', label: 'Prefer not to cook' },
                  { value: 'sometimes', label: 'Sometimes' },
                  { value: 'love', label: 'Love it' }
                ]}
                {...register('willingnessToCook', { setValueAs: asOptionalString })}
              />
              <Select
                label="How often do you cook?"
                options={[
                  { value: '', label: 'No preference' },
                  { value: 'rarely', label: 'Rarely' },
                  { value: 'few_per_week', label: 'A few times a week' },
                  { value: 'daily', label: 'Daily' }
                ]}
                {...register('cookFrequency', { setValueAs: asOptionalString })}
              />
              <Controller
                control={control}
                name="includeSnacks"
                render={({ field }) => (
                  <Toggle label="Include snacks in my plans" checked={field.value} onChange={field.onChange} />
                )}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div>
              {step > 0 && (
                <Button type="button" variant="ghost" onClick={goBack} disabled={isSaving}>
                  Back
                </Button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 ml-auto">
              {current.skippable && (
                <Button type="button" variant="ghost" onClick={skip} disabled={isSaving}>
                  Skip
                </Button>
              )}
              <Button type="submit" variant="primary" isLoading={isSaving}>
                {isLast ? 'Generate my first week' : 'Next'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

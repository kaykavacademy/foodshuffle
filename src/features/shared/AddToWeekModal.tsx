import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlanStore } from '../../store/usePlanStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useUiStore } from '../../store/useUiStore';
import { Button, Modal, Select } from '../../components';
import type { MealType, Recipe } from '../../data/types';
import type { SwapSlot } from '../../core/providers';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface AddToWeekModalProps {
  /** The recipe being added; null keeps the modal closed */
  recipe: Recipe | null;
  onClose: () => void;
}

/**
 * The single UI for placing a recipe into the current plan. All writes go
 * through usePlanStore.applySwap — the same path swap/fill uses everywhere.
 */
export const AddToWeekModal: React.FC<AddToWeekModalProps> = ({ recipe, onClose }) => {
  const currentPlan = usePlanStore((s) => s.currentPlan);
  const profile = useProfileStore((s) => s.profile);
  const addToast = useUiStore((s) => s.addToast);

  const [dayDate, setDayDate] = useState('');
  const [slotType, setSlotType] = useState<MealType>('dinner');

  useEffect(() => {
    // reset choices per recipe
    setDayDate('');
    setSlotType('dinner');
  }, [recipe?.id]);

  const slotTypes: MealType[] = profile?.includeSnacks
    ? ['breakfast', 'lunch', 'dinner', 'snack']
    : ['breakfast', 'lunch', 'dinner'];

  const planDay = currentPlan?.days.find((d) => d.date === dayDate);
  const occupant = planDay
    ? slotType === 'snack'
      ? planDay.snacks?.[0]
      : planDay[slotType]
    : undefined;

  const add = async () => {
    if (!recipe || !currentPlan || !dayDate) return;
    const slot: SwapSlot = {
      date: dayDate,
      mealType: slotType,
      snackIndex: slotType === 'snack' ? 0 : undefined
    };
    await usePlanStore.getState().applySwap(slot, recipe);
    const dayName = DAY_NAMES[new Date(dayDate + 'T00:00:00').getDay()];
    addToast(`Added ${recipe.name} to ${dayName} ${slotType}`, 'success');
    onClose();
  };

  return (
    <Modal isOpen={recipe !== null} onClose={onClose} title="Add to this week">
      {!currentPlan ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-text-muted">
            You don’t have a plan yet — generate one first, then add recipes to it.
          </p>
          <Link to="/" className="text-primary font-semibold hover:underline">
            Go to This Week →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Select
            label="Day"
            value={dayDate}
            onChange={(e) => setDayDate(e.target.value)}
            options={[
              { value: '', label: 'Choose a day…' },
              ...currentPlan.days.map((d) => ({
                value: d.date,
                label: `${DAY_NAMES[d.dayOfWeek]} (${d.date})`
              }))
            ]}
          />
          <Select
            label="Meal slot"
            value={slotType}
            onChange={(e) => setSlotType(e.target.value as MealType)}
            options={slotTypes.map((t) => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))}
          />
          {occupant && (
            <p className="text-xs text-text-muted" role="note">
              This replaces the current {slotType} in that slot.
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button variant="primary" disabled={!dayDate} onClick={() => void add()}>
              Add recipe
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

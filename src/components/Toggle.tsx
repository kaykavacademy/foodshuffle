import React, { useId } from 'react';
import { cn } from '../lib/utils';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Accessible Switch/Toggle Component
 * 
 * Contrast Self-Check Notes:
 * Light: The active switch uses Primary (#18542a) with Cream background -> ~6.6:1.
 *        The label text uses Forest Green (#18542a).
 * Dark: The active switch uses Primary (#7fce8f) with dark text/background -> ~9.8:1.
 */
export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  id,
  disabled = false,
  className
}) => {
  const generatedId = useId();
  const toggleId = id || generatedId;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onChange(!checked);
    }
  };

  return (
    <div className={cn('flex items-center gap-3 font-sans min-h-[44px]', className)}>
      {label && (
        <label
          htmlFor={toggleId}
          className="text-sm font-semibold text-text select-none cursor-pointer"
        >
          {label}
        </label>
      )}

      <button
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        onKeyDown={handleKeyDown}
        className={cn(
          // Switch Track
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-40 disabled:pointer-events-none motion-reduce:transition-none',
          checked ? 'bg-primary' : 'bg-text/20'
        )}
      >
        {/* Switch Knob */}
        <span
          className={cn(
            'pointer-events-none block h-5 w-5 rounded-full bg-surface shadow-md ring-0 transition-transform duration-200 ease-in-out motion-reduce:transition-none',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </button>
    </div>
  );
};

Toggle.displayName = 'Toggle';

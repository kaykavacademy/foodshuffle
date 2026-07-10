import React, { useId } from 'react';
import { cn } from '../lib/utils';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
}

/**
 * Accessible Select Dropdown Component
 * 
 * Contrast Self-Check Notes:
 * Light: Text (#18542a) on background (#fbf6ea) -> ~6.6:1 (Passes WCAG AA).
 * Dark: Cream text (#f3e8cc) on background (#1b2416) -> ~8.2:1 (Passes WCAG AA).
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, options, helperText, error, id, disabled, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const errorId = `${selectId}-error`;
    const helperId = `${selectId}-helper`;

    return (
      <div className="w-full flex flex-col gap-1.5 font-sans">
        {label && (
          <label
            htmlFor={selectId}
            className="text-sm font-semibold text-text select-none cursor-pointer"
          >
            {label}
            {props.required && <span className="text-danger ml-1" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              cn(
                error ? errorId : undefined,
                helperText ? helperId : undefined
              ) || undefined
            }
            className={cn(
              // base styling
              'w-full rounded-lg bg-surface border border-text/25 px-4 pr-10 text-text appearance-none transition-all focus:outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/25 disabled:opacity-40 disabled:pointer-events-none cursor-pointer',
              // 44px touch target height
              'min-h-[44px]',
              // error state
              error ? 'border-danger focus:border-danger focus:ring-danger/25' : '',
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-surface text-text">
                {opt.label}
              </option>
            ))}
          </select>
          {/* Custom Chevron Indicator */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text/60">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {error && (
          <p id={errorId} role="alert" className="text-xs font-semibold text-danger flex items-center gap-1">
            <span>⚠️</span> {error}
          </p>
        )}

        {!error && helperText && (
          <p id={helperId} className="text-xs text-text-muted">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

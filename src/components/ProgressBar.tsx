import React from 'react';
import { cn } from '../lib/utils';

export interface ProgressBarProps {
  value: number; // percentage (0 - 100) or current value
  max?: number;  // max value (default 100)
  label?: string;
  showText?: boolean;
  variant?: 'primary' | 'accent' | 'success' | 'danger';
  className?: string;
}

/**
 * Accessible Progress Bar Component
 * 
 * Contrast Self-Check Notes:
 * Light: The track uses border/text with opacity (e.g., text/10, background cream-ish).
 *        The filled bar uses primary Forest Green (#18542a) or accent Carrot (#f96015) which stand out sharply.
 * Dark: The track uses background (#1b2416) and border.
 *       The filled bar uses primary Light Green (#7fce8f) or accent (#ff8a4d).
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showText = false,
  variant = 'primary',
  className
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const variants = {
    primary: 'bg-primary',
    accent: 'bg-accent',
    success: 'bg-success',
    danger: 'bg-danger'
  };

  return (
    <div className={cn('w-full flex flex-col gap-1.5 font-sans', className)}>
      {(label || showText) && (
        <div className="flex justify-between items-center text-xs font-semibold text-text-muted">
          {label && <span>{label}</span>}
          {showText && <span className="font-mono">{Math.round(percentage)}%</span>}
        </div>
      )}

      {/* Progress Track */}
      <div
        className="w-full h-3 bg-text/10 rounded-full overflow-hidden border border-text/5"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || 'Progress'}
      >
        {/* Progress Fill */}
        <div
          className={cn('h-full transition-all duration-300 ease-out motion-reduce:transition-none', variants[variant])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

ProgressBar.displayName = 'ProgressBar';

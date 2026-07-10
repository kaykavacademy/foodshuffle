import React from 'react';
import { cn } from '../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'ghost' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/**
 * Accessible Button Component
 *
 * Contrast Self-Check Notes (all button text is 12-16px, i.e. WCAG "normal"
 * size — never large — so every fill must clear 4.5:1):
 * 1. Primary Light: White (#ffffff) on Forest Green (#18542a) -> ~9.0:1 (AAA)
 *    Primary Dark: Dark Green (#0e1409) on Light Green (#7fce8f) -> ~9.9:1 (AAA)
 * 2. Accent Light: White (#ffffff) on Darkened Carrot (#c2410c) -> ~5.2:1 (AA)
 *    (brand #f96015 was only ~3.1:1 with white — large-text only — so the
 *    light-mode token was darkened; see globals.css)
 *    Accent Dark: Dark Green (#12180f) on Light Carrot (#ff8a4d) -> ~7.7:1 (AAA)
 * 3. Danger Light: White (#ffffff) on Tomato Burst (#d52518) -> ~5.1:1 (AA)
 *    Danger Dark: Dark Green (#12180f) on Bright Tomato (#ff6a5c) -> ~6.4:1 (AA)
 * 4. Ghost Light: Forest Green (#18542a) on Cream (#f3e8cc) -> ~7.4:1 (AAA)
 *    Ghost Dark: Cream (#f3e8cc) on Dark Green (#12180f) -> ~14.8:1 (AAA)
 * 5. Info Light: White (#ffffff) on Blue (#1d4ed8) -> ~6.7:1 (AA)
 *    Info Dark: Dark Green (#12180f) on Light Blue (#93c5fd) -> ~10.0:1 (AAA)
 *
 * Loading state: exposed via aria-busy + aria-disabled (NOT the native
 * `disabled` attribute) so the control stays in the tab order and screen
 * readers announce "busy" instead of skipping it. Activation is blocked by
 * pointer-events-none (mouse) and an onClick guard (keyboard).
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles = 'inline-flex items-center justify-center font-sans font-semibold rounded-lg transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100';
    
    const variants = {
      primary: 'bg-primary text-primary-fg shadow-xs hover:opacity-90 active:bg-primary/95',
      accent: 'bg-accent text-accent-fg shadow-xs hover:opacity-90 active:bg-accent/95',
      danger: 'bg-danger text-danger-fg shadow-xs hover:opacity-90 active:bg-danger/95',
      info: 'bg-info text-info-fg shadow-xs hover:opacity-90 active:bg-info/95',
      ghost: 'bg-transparent text-text hover:bg-text/5 active:bg-text/10 border border-text/15'
    };

    const sizes = {
      // sm is optimized for compact spaces but remains easy to tap
      sm: 'px-3 py-1.5 text-xs min-h-[44px] min-w-[70px]',
      // md satisfies the 44px min touch target rule
      md: 'px-5 py-2.5 text-sm min-h-[44px] min-w-[100px]',
      lg: 'px-6 py-3 text-base min-h-[48px] min-w-[120px]'
    };

    const stateStyles = disabled
      ? 'bg-disabled-bg text-disabled-fg pointer-events-none'
      : cn(variants[variant], isLoading && 'pointer-events-none cursor-default opacity-90');

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      // pointer-events-none blocks the mouse while loading, but Enter/Space on
      // a focused, non-disabled button still fires click — guard it here.
      if (isLoading) {
        event.preventDefault();
        return;
      }
      props.onClick?.(event);
    };

    return (
      <button
        ref={ref}
        type={type}
        {...props}
        onClick={handleClick}
        disabled={disabled}
        aria-disabled={disabled || isLoading || undefined}
        aria-busy={isLoading || undefined}
        className={cn(
          baseStyles,
          sizes[size],
          stateStyles,
          className
        )}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-4 w-4 text-current"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="truncate">{children}</span>
          </span>
        ) : (
          <>
            {leftIcon && <span className="mr-2 inline-flex">{leftIcon}</span>}
            <span className="truncate">{children}</span>
            {rightIcon && <span className="ml-2 inline-flex">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

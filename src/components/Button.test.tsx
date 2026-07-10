import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from './Button';

describe('Button Component', () => {
  it('renders children text correctly', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByRole('button', { name: 'Click Me' })).toBeInTheDocument();
  });

  it('applies primary classes by default', () => {
    render(<Button>Primary Button</Button>);
    const button = screen.getByRole('button', { name: 'Primary Button' });
    expect(button).toHaveClass('bg-primary');
    expect(button).toHaveClass('text-primary-fg');
  });

  it('applies accent variant classes', () => {
    render(<Button variant="accent">Accent Button</Button>);
    const button = screen.getByRole('button', { name: 'Accent Button' });
    expect(button).toHaveClass('bg-accent');
  });

  it('fires onClick callback when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Clickable</Button>);
    
    fireEvent.click(screen.getByRole('button', { name: 'Clickable' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire onClick when disabled', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} disabled>Disabled</Button>);
    
    fireEvent.click(screen.getByRole('button', { name: 'Disabled' }));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('exposes the loading state as busy instead of disabled, and blocks activation', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} isLoading>Loading</Button>);

    const button = screen.getByRole('button');
    // NOT natively disabled: the control stays in the tab order and screen
    // readers announce it as busy rather than skipping it entirely.
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    // Mouse interaction is blocked visually/behaviourally via CSS
    expect(button).toHaveClass('pointer-events-none');
    expect(screen.getByText('Loading')).toBeInTheDocument();
    expect(button.querySelector('svg')).toHaveClass('animate-spin');

    // Keyboard-driven click events must still be guarded while loading
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('does not expose aria-busy or aria-disabled when idle', () => {
    render(<Button>Idle</Button>);
    const button = screen.getByRole('button', { name: 'Idle' });
    expect(button).not.toHaveAttribute('aria-busy');
    expect(button).not.toHaveAttribute('aria-disabled');
  });
});

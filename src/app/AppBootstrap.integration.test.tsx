import { render, screen, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, afterEach } from 'vitest';
import { AppBootstrap } from './AppBootstrap';

// NO vi.mock here — this exercises the REAL initializeDatabase → Dexie → indexedDB
// chain. The failure is injected at the platform boundary (indexedDB.open), the
// same place Safari private mode / quota exhaustion breaks it in production.

describe('AppBootstrap (real bootstrap chain, unmocked repo)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the error screen when the underlying DB open fails, then recovers on retry', async () => {
    const openSpy = vi.spyOn(indexedDB, 'open').mockImplementation(() => {
      throw new DOMException('Simulated quota exhaustion', 'QuotaExceededError');
    });

    render(
      <AppBootstrap>
        <div data-testid="child">Ready</div>
      </AppBootstrap>
    );

    // The real initializeDatabase must REJECT (not swallow) so this renders
    await waitFor(() => {
      expect(screen.getByText(/Startup Failed/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Simulated quota exhaustion/i)).toBeInTheDocument();
    expect(screen.queryByTestId('child')).not.toBeInTheDocument();
    expect(openSpy).toHaveBeenCalled();

    // Clear the failure and retry through the real path (fake-indexeddb now works)
    openSpy.mockRestore();
    screen.getByRole('button', { name: /Try Again/i }).click();

    await waitFor(() => {
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });
    expect(screen.queryByText(/Startup Failed/i)).not.toBeInTheDocument();
  });
});

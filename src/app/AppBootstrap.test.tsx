import { render, screen, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AppBootstrap } from './AppBootstrap';
import * as repo from '../data/repo';

// Mock the repo layer so we can force a failure
vi.mock('../data/repo', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../data/repo')>();
  return {
    ...actual,
    initializeDatabase: vi.fn(),
  };
});

describe('AppBootstrap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially and then children on success', async () => {
    vi.mocked(repo.initializeDatabase).mockResolvedValueOnce();
    
    render(
      <AppBootstrap>
        <div data-testid="child">Ready</div>
      </AppBootstrap>
    );
    
    // Should show loading text first
    expect(screen.getByText(/Loading FoodShuffle/i)).toBeInTheDocument();

    // Bootstrap order: children (the routes) must NOT render before init/seed completes
    expect(screen.queryByTestId('child')).not.toBeInTheDocument();

    // After bootstrap, child should appear
    await waitFor(() => {
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });
    expect(repo.initializeDatabase).toHaveBeenCalledTimes(1);
  });

  it('renders error state if initializeDatabase rejects', async () => {
    vi.mocked(repo.initializeDatabase).mockRejectedValueOnce(new Error('Quota exceeded'));
    
    render(
      <AppBootstrap>
        <div data-testid="child">Ready</div>
      </AppBootstrap>
    );
    
    // Wait for the error UI
    await waitFor(() => {
      expect(screen.getByText(/Startup Failed/i)).toBeInTheDocument();
    });
    
    // Child should not be rendered
    expect(screen.queryByTestId('child')).not.toBeInTheDocument();
    
    // Error message should be visible
    expect(screen.getByText(/Quota exceeded/i)).toBeInTheDocument();
    
    // Retry button should be present
    expect(screen.getByRole('button', { name: /Try Again/i })).toBeInTheDocument();
  });

  it('recovers via the retry action once the failure clears', async () => {
    vi.mocked(repo.initializeDatabase)
      .mockRejectedValueOnce(new Error('Quota exceeded'))
      .mockResolvedValueOnce();

    render(
      <AppBootstrap>
        <div data-testid="child">Ready</div>
      </AppBootstrap>
    );

    const retry = await screen.findByRole('button', { name: /Try Again/i });
    retry.click();

    await waitFor(() => {
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });
    expect(screen.queryByText(/Startup Failed/i)).not.toBeInTheDocument();
    expect(repo.initializeDatabase).toHaveBeenCalledTimes(2);
  });
});

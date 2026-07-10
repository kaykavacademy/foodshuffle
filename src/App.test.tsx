import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from './App';
import { db } from './data/db';
import { useProfileStore } from './store/useProfileStore';

// The Prompt-02 kitchen sink was stripped when the router landed (see app/router.tsx);
// App now boots the DB and mounts the routed shell. Route-level behavior is covered
// in features/onboarding.test.tsx with a memory router.

describe('App Sanity Test', () => {
  beforeEach(async () => {
    await db.profile.clear();
    useProfileStore.setState({ profile: null, isLoaded: false });
  });

  it('shows the bootstrap loading screen on first paint', () => {
    render(<App />);
    expect(screen.getByText(/Loading FoodShuffle/i)).toBeInTheDocument();
  });

  it('boots into the app shell once initialization completes', async () => {
    render(<App />);
    // Fresh DB → unonboarded → the shell lands on the onboarding wizard (step 1)
    expect(
      await screen.findByRole('heading', { name: /what should we call you/i })
    ).toBeInTheDocument();
  });
});

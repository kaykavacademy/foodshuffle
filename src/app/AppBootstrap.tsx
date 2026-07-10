import React, { useEffect, useState, useCallback } from 'react';
import { initializeDatabase } from '../data/repo';
import { useProfileStore } from '../store/useProfileStore';
import { useUiStore } from '../store/useUiStore';

export const AppBootstrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const bootstrap = useCallback(async () => {
    try {
      setIsBootstrapping(true);
      setError(null);

      // 1. Initialize DB (seed recipes, handle meta) — must finish before routes render
      // test hook: exact ?error=1 param only (not a substring match, so a
      // mangled shared link can't accidentally force the failure screen)
      if (new URLSearchParams(window.location.search).get('error') === '1') {
        throw new Error('Forced initialization rejection for testing UI');
      }
      await initializeDatabase();

      // 2. Load Stores (theme from meta, then profile)
      await useUiStore.getState().loadUiState();
      await useProfileStore.getState().loadProfile();

      setIsBootstrapping(false);
    } catch (err) {
      console.error('Bootstrap failed:', err);
      setError(err instanceof Error ? err : new Error('Unknown error during bootstrap'));
      setIsBootstrapping(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg p-4 text-center font-sans">
        <div className="bg-surface p-8 rounded-2xl max-w-sm w-full border border-danger/20 shadow-xl flex flex-col items-center">
          <div className="w-16 h-16 bg-danger/10 text-danger rounded-full flex items-center justify-center mb-4">
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          </div>
          <h1 className="text-xl font-bold text-danger mb-2 font-display">Startup Failed</h1>
          <p className="text-text-muted text-sm mb-6">
            We couldn't initialize the local database. You may need to disable Private Browsing or clear storage space.
          </p>
          <button 
            onClick={bootstrap}
            className="w-full bg-primary text-primary-fg font-semibold py-3 rounded-xl hover:opacity-90 flex items-center justify-center gap-2 transition-opacity"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Try Again
          </button>
          <pre className="mt-6 text-xs text-danger bg-danger/5 p-3 rounded text-left w-full overflow-x-auto">
            {error.message}
          </pre>
        </div>
      </div>
    );
  }

  if (isBootstrapping) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-bg gap-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        <p className="text-primary font-semibold font-display tracking-wide animate-pulse">Loading FoodShuffle...</p>
      </div>
    );
  }

  return <>{children}</>;
};

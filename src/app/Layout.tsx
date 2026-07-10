import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useProfileStore } from '../store/useProfileStore';
import { Navigation } from './Navigation';

export const Layout: React.FC = () => {
  const { profile } = useProfileStore();
  const location = useLocation();

  // If we are not on onboarding, but onboarding is incomplete, redirect to onboarding
  if (!profile?.onboardingComplete && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="flex min-h-screen bg-bg text-text transition-colors duration-200">
      {/* Navigation - hidden on onboarding */}
      {location.pathname !== '/onboarding' && <Navigation />}
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative">
        <Outlet />
      </main>
    </div>
  );
};

import { createBrowserRouter, Navigate, useRouteError } from 'react-router-dom';

// Styled catch-all for render-time errors below the router (bootstrap has its
// own error screen). Voice: what happened + how to recover.
const RouteError = () => {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-4 text-center font-sans">
      <div className="bg-surface p-8 rounded-2xl max-w-sm w-full border border-danger/20 shadow-xl flex flex-col items-center gap-4">
        <h1 className="text-xl font-bold text-danger font-display">Something broke</h1>
        <p className="text-text-muted text-sm">
          The screen hit an unexpected error. Reloading usually fixes it — your data is safe on this device.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="w-full bg-primary text-primary-fg font-semibold py-3 rounded-xl hover:opacity-90 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Reload app
        </button>
        <pre className="text-xs text-danger bg-danger/5 p-3 rounded text-left w-full overflow-x-auto">{message}</pre>
      </div>
    </div>
  );
};
import { Layout } from './Layout';
import { 
  Onboarding, 
  ThisWeek, 
  Recipes, 
  RecipeDetail, 
  Fridge, 
  Profile 
} from '../features';
import { useProfileStore } from '../store/useProfileStore';
// KitchenSink is currently in App.tsx. I will move it here or import it if I put it somewhere else. 
// For now let's just make a dummy or import it from App if it's there. Actually, I will strip KitchenSink to its own component `src/features/dev/KitchenSink.tsx` or just import App and make App the root.
// Wait, the user said "Move the Prompt-02 kitchen sink to /dev (or strip it)".
// I'll strip it or put a placeholder for `/dev`.

const ProtectedOnboarding = () => {
  const { profile } = useProfileStore();
  if (profile?.onboardingComplete) {
    return <Navigate to="/" replace />;
  }
  return <Onboarding />;
};

// Exported so tests can mount the same tree in a memory router
export const routes = [
  {
    path: "/",
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      {
        path: "/",
        element: <ThisWeek />
      },
      {
        path: "/recipes",
        element: <Recipes />
      },
      {
        path: "/recipes/:id",
        element: <RecipeDetail />
      },
      {
        path: "/fridge",
        element: <Fridge />
      },
      {
        path: "/profile",
        element: <Profile />
      },
      {
        path: "/onboarding",
        element: <ProtectedOnboarding />
      },
      {
        path: "/dev",
        element: <div className="p-4">Kitchen Sink goes here</div>
      }
    ]
  }
];

export const router = createBrowserRouter(routes);

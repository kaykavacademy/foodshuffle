import React from 'react';
import { NavLink } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Home02Icon,
  BookOpen02Icon,
  RefrigeratorIcon,
  UserCircle02Icon,
  Sun03Icon,
  Moon02Icon,
  ComputerIcon
} from '@hugeicons/core-free-icons';
import { useUiStore } from '../store/useUiStore';
import type { Theme } from './theme';

const NAV_ITEMS = [
  { path: '/', label: 'This Week', icon: Home02Icon },
  { path: '/recipes', label: 'Recipes', icon: BookOpen02Icon },
  { path: '/fridge', label: 'Fridge', icon: RefrigeratorIcon },
  { path: '/profile', label: 'Profile', icon: UserCircle02Icon }
];

const THEME_CYCLE: Record<Theme, Theme> = { light: 'dark', dark: 'system', system: 'light' };
const THEME_ICONS: Record<Theme, typeof Sun03Icon> = {
  light: Sun03Icon,
  dark: Moon02Icon,
  system: ComputerIcon
};
const THEME_LABELS: Record<Theme, string> = { light: 'Light', dark: 'Dark', system: 'System' };

const ThemeToggle: React.FC<{ variant: 'sidebar' | 'tabbar' }> = ({ variant }) => {
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const next = THEME_CYCLE[theme];
  const ariaLabel = `Theme: ${THEME_LABELS[theme]}. Switch to ${THEME_LABELS[next]}`;

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={() => setTheme(next)}
        aria-label={ariaLabel}
        title={ariaLabel}
        className="flex items-center gap-3 px-4 py-3 rounded-xl min-h-[44px] transition-colors text-text-muted hover:bg-black/5 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <HugeiconsIcon icon={THEME_ICONS[theme]} size={24} />
        <span>Theme: {THEME_LABELS[theme]}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={ariaLabel}
      title={ariaLabel}
      className="flex flex-col items-center justify-center w-full h-full min-h-[44px] gap-1 transition-colors text-text-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <HugeiconsIcon icon={THEME_ICONS[theme]} size={24} />
      <span className="text-[10px]">{THEME_LABELS[theme]}</span>
    </button>
  );
};

export const Navigation: React.FC = () => {
  return (
    <>
      {/* Desktop Side Nav */}
      <nav aria-label="Primary" className="hidden md:flex flex-col w-64 border-r border-text/10 bg-surface/50 h-screen sticky top-0 px-4 py-8 overflow-y-auto">
        <div className="flex items-center gap-2 mb-12 px-2">
          <span className="font-display text-2xl font-bold tracking-tight text-primary">
            FoodShuffle
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-primary text-primary-fg font-semibold shadow-sm'
                    : 'text-text-muted hover:bg-black/5 hover:text-text'
                }`
              }
            >
              <HugeiconsIcon icon={item.icon} size={24} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-2 pt-8">
          <ThemeToggle variant="sidebar" />
        </div>
      </nav>

      {/* Mobile Bottom Tab Bar */}
      <nav aria-label="Primary" className="md:hidden fixed bottom-0 left-0 right-0 border-t border-text/10 bg-surface/95 backdrop-blur-md z-50 pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center w-full h-full min-h-[44px] gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-text-muted hover:text-text'
                }`
              }
            >
              <HugeiconsIcon icon={item.icon} size={24} />
              <span className="text-[10px]">{item.label}</span>
            </NavLink>
          ))}
          <ThemeToggle variant="tabbar" />
        </div>
      </nav>
    </>
  );
};

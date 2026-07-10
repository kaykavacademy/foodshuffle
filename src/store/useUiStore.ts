import { create } from 'zustand';
import { applyTheme, type Theme } from '../app/theme';
import { db } from '../data/db';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface UiState {
  // Theme
  theme: Theme;
  setTheme: (theme: Theme) => Promise<void>;
  
  // Toasts
  toasts: ToastMessage[];
  addToast: (message: string, type?: ToastType, duration?: number) => void;
  removeToast: (id: string) => void;

  // Modals (generic modal tracking if needed)
  activeModal: string | null;
  openModal: (modalId: string) => void;
  closeModal: () => void;

  // Initialization
  loadUiState: () => Promise<void>;
}

export const useUiStore = create<UiState>((set) => ({
  // Theme
  theme: 'system',
  loadUiState: async () => {
    try {
      const meta = await db.appMeta.get('meta');
      if (meta && meta.theme) {
        set({ theme: meta.theme });
        applyTheme(meta.theme);
      } else {
        await db.appMeta.put({ id: 'meta', schemaVersion: 1, seedVersion: 0, theme: 'system' });
        applyTheme('system');
      }
    } catch (err) {
      console.error('Failed to init theme from Dexie database:', err);
      applyTheme('system');
    }
  },
  setTheme: async (theme: Theme) => {
    set({ theme });
    applyTheme(theme);
    try {
      // Dexie's update resolves 0 (doesn't reject) when the row is missing
      const updated = await db.appMeta.update('meta', { theme });
      if (updated === 0) {
        await db.appMeta.put({
          id: 'meta',
          schemaVersion: 1,
          seedVersion: 0,
          theme
        });
      }
    } catch (err) {
      console.error('Failed to save theme setting to Dexie database:', err);
    }
  },

  // Toasts
  toasts: [],
  addToast: (message, type = 'info', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }]
    }));
    
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id)
        }));
      }, duration);
    }
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }));
  },

  // Modals
  activeModal: null,
  openModal: (modalId) => set({ activeModal: modalId }),
  closeModal: () => set({ activeModal: null })
}));

import { create } from 'zustand';
import { getPantry, addToPantry as repoAddToPantry, removeFromPantry as repoRemoveFromPantry, clearPantry as repoClearPantry } from '../data/repo';
import type { PantryItem } from '../data/types';

interface PantryState {
  items: PantryItem[];
  isLoaded: boolean;
  loadPantry: () => Promise<void>;
  addItem: (item: Omit<PantryItem, 'addedAt'>) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearItems: () => Promise<void>;
}

export const usePantryStore = create<PantryState>((set) => ({
  items: [],
  isLoaded: false,

  loadPantry: async () => {
    const items = await getPantry();
    set({ items, isLoaded: true });
  },

  addItem: async (item) => {
    await repoAddToPantry(item);
    // Reload to ensure consistency with DB (or we could optimistically update)
    const items = await getPantry();
    set({ items });
  },

  removeItem: async (id) => {
    await repoRemoveFromPantry(id);
    set((state) => ({ items: state.items.filter(i => i.id !== id) }));
  },

  clearItems: async () => {
    await repoClearPantry();
    set({ items: [] });
  }
}));

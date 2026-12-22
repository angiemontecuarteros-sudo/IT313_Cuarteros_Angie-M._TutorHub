import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Category } from '@/types/tutoring';

type FilterState = {
  query: string;
  category: Category | 'All';

  setQuery: (query: string) => void;
  setCategory: (category: Category | 'All') => void;
  clearFilters: () => void;
};

const STORAGE_KEY = 'tutorhub:filter:v1';
const OLD_STORAGE_KEY = 'tutorhub-filter-storage';

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      query: '',
      category: 'All',

      setQuery: (query) => set({ query }),

      setCategory: (category) => set({ category }),

      clearFilters: () =>
        set({
          query: '',
          category: 'All',
        }),
    }),
    {
      name: STORAGE_KEY,

      storage: createJSONStorage(() => ({
        getItem: async (name) => {
          const savedData = await AsyncStorage.getItem(name);

          if (savedData !== null) {
            return savedData;
          }

          const oldData = await AsyncStorage.getItem(
            OLD_STORAGE_KEY
          );

          if (oldData !== null) {
            await AsyncStorage.setItem(name, oldData);
            await AsyncStorage.removeItem(OLD_STORAGE_KEY);
          }

          return oldData;
        },

        setItem: (name, value) =>
          AsyncStorage.setItem(name, value),

        removeItem: (name) =>
          AsyncStorage.removeItem(name),
      })),

      partialize: (state) => ({
        query: state.query,
        category: state.category,
      }),
    }
  )
);
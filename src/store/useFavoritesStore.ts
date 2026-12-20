import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type FavoritesState = {
  favorites: Record<string, number[]>;

  toggleFavorite: (
    userId: string,
    sessionId: number
  ) => void;

  clearFavorites: (userId: string) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      favorites: {},

      toggleFavorite: (userId, sessionId) =>
        set((state) => {
          const currentFavorites =
            state.favorites[userId] ?? [];

          const updatedFavorites =
            currentFavorites.includes(sessionId)
              ? currentFavorites.filter(
                  (id) => id !== sessionId
                )
              : [...currentFavorites, sessionId];

          return {
            favorites: {
              ...state.favorites,
              [userId]: updatedFavorites,
            },
          };
        }),

      clearFavorites: (userId) =>
        set((state) => ({
          favorites: {
            ...state.favorites,
            [userId]: [],
          },
        })),
    }),
    {
     name: 'tutorhub:favorites:v1',

      storage: createJSONStorage(() => AsyncStorage),

      partialize: (state) => ({
        favorites: state.favorites,
      }),
    }
  )
);
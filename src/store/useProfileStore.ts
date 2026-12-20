import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ProfileState = {
  photos: Record<string, string>;

  setPhoto: (userId: string, uri: string) => void;

  removePhoto: (userId: string) => void;
};

const STORAGE_KEY = 'tutorhub:profile:v1';
const OLD_STORAGE_KEY = 'tutorhub-profile-storage';

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photos: {},

      setPhoto: (userId, uri) =>
        set((state) => ({
          photos: {
            ...state.photos,
            [userId]: uri,
          },
        })),

      removePhoto: (userId) =>
        set((state) => {
          const photos = { ...state.photos };

          delete photos[userId];

          return { photos };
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
        photos: state.photos,
      }),
    }
  )
);
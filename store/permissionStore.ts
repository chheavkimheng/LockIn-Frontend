import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PermissionState {
  hasPromptedOnLaunch: boolean;
  setHasPromptedOnLaunch: (value: boolean) => void;
}

export const usePermissionStore = create<PermissionState>()(
  persist(
    (set) => ({
      // Tracks if we have shown the permission prompt — never show twice
      hasPromptedOnLaunch: false,
      setHasPromptedOnLaunch: (value) => set({ hasPromptedOnLaunch: value }),
    }),
    {
      name: 'gymapp-permission-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
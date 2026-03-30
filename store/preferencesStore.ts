import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_PREFERENCES } from "../constants/theme";
import {
  getPreferences,
  savePreferences,
} from "../services/preferencesService";
import { UpdatePreferencesPayload, UserPreferences } from "../types/profile";

interface PreferencesState {
  preferences: UserPreferences;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  fetchPreferences: () => Promise<void>;
  savePreferences: (payload: UpdatePreferencesPayload) => Promise<void>;
  clearError: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      preferences: DEFAULT_PREFERENCES,
      isLoading: false,
      isSaving: false,
      error: null,

      fetchPreferences: async () => {
        set({ isLoading: true, error: null });
        try {
          const preferences = await getPreferences();
          set({ preferences, isLoading: false });
        } catch {
          set({
            error: "Could not load preferences.",
            isLoading: false,
          });
        }
      },

      savePreferences: async (payload) => {
        // Optimistic update — apply immediately so UI feels instant
        const current = get().preferences;
        const optimistic: UserPreferences = {
          ...current,
          ...payload,
          restTimes: {
            ...current.restTimes,
            ...(payload.restTimes ?? {}),
          },
        };
        set({ preferences: optimistic, isSaving: true, error: null });

        try {
          const saved = await savePreferences(payload);
          set({ preferences: saved, isSaving: false });
        } catch {
          // Roll back on failure
          set({
            preferences: current,
            error: "Could not save preferences. Please try again.",
            isSaving: false,
          });
          throw new Error("Save failed");
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "gymapp-preferences-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ preferences: state.preferences }),
    },
  ),
);

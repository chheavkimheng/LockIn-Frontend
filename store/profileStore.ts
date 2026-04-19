import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getProfile, updateProfile } from "../services/profileService";
import { UpdateProfilePayload, UserProfile } from "../types/profile";

// ─── Mock data ────────────────────────────────────────────────────────────────
// TODO: Remove once real auth + API are wired up.
const MOCK_PROFILE: UserProfile = {
  id: "usr_001",
  name: "Athlete",
  email: "athlete@lockin.app",
  profilePicture: null,
  bodyweight: null,
  weightUnit: "kg",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ─── Store ────────────────────────────────────────────────────────────────────
interface ProfileState {
  profile: UserProfile | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  clearError: () => void;
  clearProfile: () => void;
}

const FETCH_TIMEOUT_MS = 8_000;

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      profile: null,
      isLoading: false,
      isSaving: false,
      error: null,

      fetchProfile: async () => {
        const cached = get().profile;
        // Show cached data immediately — no spinner if we already have something
        if (cached) {
          set({ isLoading: false, error: null });
        } else {
          set({ isLoading: true, error: null });
        }

        try {
          const timeout = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("timeout")), FETCH_TIMEOUT_MS),
          );
          const profile = await Promise.race([getProfile(), timeout]);
          set({ profile, isLoading: false, error: null });
        } catch {
          // API unavailable (no auth yet) — fall back to cache or mock.
          // Never leave the user on a blank error screen.
          set({
            profile: get().profile ?? MOCK_PROFILE,
            isLoading: false,
            error: null,
          });
        }
      },

      updateProfile: async (payload: UpdateProfilePayload) => {
        set({ isSaving: true, error: null });
        try {
          const updated = await updateProfile(payload);
          set({ profile: updated, isSaving: false });
        } catch {
          // API unavailable — apply changes optimistically in local state
          const current = get().profile ?? MOCK_PROFILE;
          set({
            profile: {
              ...current,
              ...payload,
              updatedAt: new Date().toISOString(),
            },
            isSaving: false,
          });
        }
      },

      clearError: () => set({ error: null }),
      clearProfile: () => set({ profile: null, error: null }),
    }),
    {
      name: "lockin-profile-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ profile: state.profile }),
    },
  ),
);

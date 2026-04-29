/**
 * store/profileStore.ts
 *
 * Zustand store for the current user's profile.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  getProfile,
  updateProfile,
  uploadProfileImage,
} from "../services/profileService";
import { UpdateProfilePayload, UserProfile } from "../types/profile";

interface ProfileState {
  profile: UserProfile | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  uploadProfilePicture: (imageUri: string) => Promise<void>;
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

      // ── PROFILE-00: GET /users/me ──────────────────────────────────────────
      fetchProfile: async () => {
        if (get().profile) {
          set({ error: null });
        } else {
          set({ isLoading: true, error: null });
        }

        try {
          const timeout = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("timeout")), FETCH_TIMEOUT_MS),
          );

          const serverProfile = await Promise.race([getProfile(), timeout]);

          const localWeightUnit = get().profile?.weightUnit;

          set({
            profile: {
              ...serverProfile,
              ...(localWeightUnit && { weightUnit: localWeightUnit }),
            },
            isLoading: false,
            error: null,
          });
        } catch (err: any) {
          set({
            isLoading: false,
            error:
              err?.message === "timeout"
                ? "Request timed out. Check your connection."
                : (err?.message ?? "Could not load profile."),
          });
        }
      },

      // ── PROFILE-01..04: PUT /users/me ──────────────────────────────────────
      updateProfile: async (payload: UpdateProfilePayload) => {
        set({ isSaving: true, error: null });

        const previous = get().profile;
        if (previous) {
          set({
            profile: {
              ...previous,
              ...(payload.name !== undefined && { name: payload.name }),
              ...(payload.bodyweight !== undefined && {
                bodyweight: payload.bodyweight,
              }),
              ...(payload.weightUnit !== undefined && {
                weightUnit: payload.weightUnit,
              }),
              updatedAt: new Date().toISOString(),
            },
          });
        }

        try {
          const updated = await updateProfile(payload);
          set({
            profile: {
              ...updated,
              ...(payload.weightUnit !== undefined && {
                weightUnit: payload.weightUnit,
              }),
            },
            isSaving: false,
          });
        } catch (err: any) {
          set({
            profile: previous,
            isSaving: false,
            error: err?.message ?? "Could not save profile. Please try again.",
          });
          throw err;
        }
      },

      // ── Profile image upload: PUT /users/me (multipart/form-data) ──────────
      uploadProfilePicture: async (imageUri: string) => {
        set({ isSaving: true, error: null });

        const previous = get().profile;
        if (previous) {
          set({ profile: { ...previous, imageUrl: imageUri } });
        }

        try {
          // 1. Perform the upload
          await uploadProfileImage(imageUri);
          set({ isSaving: false });

          // 2. Re-fetch to get the official server-side state (S3 URL)
          await get().fetchProfile();
        } catch (err: any) {
          set({
            profile: previous,
            isSaving: false,
            error: err?.message ?? "Could not upload photo. Please try again.",
          });
          throw err;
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

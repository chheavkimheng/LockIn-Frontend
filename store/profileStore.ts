import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, UpdateProfilePayload } from '../types/profile';
import { getProfile, updateProfile } from '../services/profileService';

interface ProfileState {
  profile: UserProfile | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  clearError: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      isLoading: false,
      isSaving: false,
      error: null,

      fetchProfile: async () => {
        set({ isLoading: true, error: null });
        try {
          const profile = await getProfile();
          set({ profile, isLoading: false });
        } catch {
          set({
            error: 'Could not load profile. Pull down to try again.',
            isLoading: false,
          });
        }
      },

      updateProfile: async (payload) => {
        set({ isSaving: true, error: null });
        try {
          const updated = await updateProfile(payload);
          set({ profile: updated, isSaving: false });
        } catch {
          set({
            error: 'Could not save changes. Please try again.',
            isSaving: false,
          });
          throw new Error('Update failed');
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'gymapp-profile-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ profile: state.profile }),
    }
  )
);
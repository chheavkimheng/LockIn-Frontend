import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_NOTIFICATION_PREFERENCES } from "../constants/theme";
import {
  getNotificationPreferences,
  saveNotificationPreferences,
} from "../services/notificationService";
import {
  DayOfWeek,
  NotificationPreferences,
  ReminderTime,
} from "../types/notification";

// ─── Local notification scheduler ─────────────────────────────────────────────
const scheduleLocalReminders = async (
  prefs: NotificationPreferences,
): Promise<void> => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!prefs.enabled || prefs.activeDays.length === 0) return;

    const DAY_MAP: Record<DayOfWeek, number> = {
      sunday: 1,
      monday: 2,
      tuesday: 3,
      wednesday: 4,
      thursday: 5,
      friday: 6,
      saturday: 7,
    };

    for (const day of prefs.activeDays) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Time to train 💪",
          body: "Your daily workout reminder. Let's go!",
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: DAY_MAP[day],
          hour: prefs.reminderTime.hour,
          minute: prefs.reminderTime.minute,
        },
      });
    }
  } catch (err) {
    console.log("Could not schedule local notifications:", err);
  }
};
// ─────────────────────────────────────────────────────────────────────────────

interface NotificationState {
  preferences: NotificationPreferences;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  fetchPreferences: () => Promise<void>;
  toggleEnabled: () => Promise<void>;
  setReminderTime: (time: ReminderTime) => Promise<void>;
  toggleDay: (day: DayOfWeek) => Promise<void>;
  clearError: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  // @ts-ignore
  persist(
    (set, get) => ({
      preferences: DEFAULT_NOTIFICATION_PREFERENCES,
      isLoading: false,
      isSaving: false,
      error: null,

      fetchPreferences: async () => {
        set({ isLoading: true, error: null });
        try {
          const preferences = await getNotificationPreferences();
          set({ preferences, isLoading: false });
        } catch {
          set({
            error: "Could not load notification settings.",
            isLoading: false,
          });
        }
      },

      toggleEnabled: async () => {
        const current = get().preferences;
        const updated = { ...current, enabled: !current.enabled };
        set({ preferences: updated, isSaving: true, error: null });
        try {
          const saved = await saveNotificationPreferences({
            enabled: updated.enabled,
          });
          set({ preferences: saved, isSaving: false });
          await scheduleLocalReminders(saved);
        } catch {
          set({
            preferences: current,
            error: "Could not save. Please try again.",
            isSaving: false,
          });
        }
      },

      setReminderTime: async (time: ReminderTime) => {
        const current = get().preferences;
        const updated = { ...current, reminderTime: time };
        set({ preferences: updated, isSaving: true, error: null });
        try {
          const saved = await saveNotificationPreferences({
            reminderTime: time,
          });
          set({ preferences: saved, isSaving: false });
          await scheduleLocalReminders(saved);
        } catch {
          set({
            preferences: current,
            error: "Could not save. Please try again.",
            isSaving: false,
          });
        }
      },

      toggleDay: async (day: DayOfWeek) => {
        const current = get().preferences;
        const alreadyOn = current.activeDays.includes(day);
        const activeDays = alreadyOn
          ? current.activeDays.filter((d: DayOfWeek) => d !== day)
          : [...current.activeDays, day];
        const updated = { ...current, activeDays };
        set({ preferences: updated, isSaving: true, error: null });
        try {
          const saved = await saveNotificationPreferences({ activeDays });
          set({ preferences: saved, isSaving: false });
          await scheduleLocalReminders(saved);
        } catch {
          set({
            preferences: current,
            error: "Could not save. Please try again.",
            isSaving: false,
          });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "gymapp-notifications-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state: NotificationState) => ({
        preferences: state.preferences,
      }),
    },
  ),
);

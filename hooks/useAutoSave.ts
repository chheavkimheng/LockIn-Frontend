/**
 * useAutoSave.ts
 *
 * Persists the active workout session to AsyncStorage every 30 seconds.
 * On app launch, checks for a recovered session and surfaces a prompt
 * so the user can continue or discard it.
 *
 * This protects against:
 *  - App crashes / force-close during a workout
 *  - OS killing the app in the background
 *  - Accidental navigation away
 *
 * Usage in active-session.tsx:
 *   useAutoSave();  // call with no args — reads from workoutStore directly
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect } from "react";
import { useWorkoutStore } from "../store/workoutStore";
import { ActiveSession } from "../types/workout";

const AUTO_SAVE_KEY = "lockin_auto_save_session";
const AUTO_SAVE_INTERVAL_MS = 30_000; // 30 seconds

// ─── Save / Load / Clear helpers (exported for recovery modal) ────────────────

export const saveSessionSnapshot = async (
  session: ActiveSession,
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      AUTO_SAVE_KEY,
      JSON.stringify({ session, savedAt: Date.now() }),
    );
  } catch (err) {
    console.warn("[AutoSave] Could not save snapshot:", err);
  }
};

export const loadSessionSnapshot = async (): Promise<{
  session: ActiveSession;
  savedAt: number;
} | null> => {
  try {
    const raw = await AsyncStorage.getItem(AUTO_SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const clearSessionSnapshot = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(AUTO_SAVE_KEY);
  } catch {
    // ignore
  }
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAutoSave() {
  const activeSession = useWorkoutStore((s) => s.activeSession);

  const save = useCallback(async () => {
    if (activeSession) {
      await saveSessionSnapshot(activeSession);
    }
  }, [activeSession]);

  // Save every 30 seconds while a session is active
  useEffect(() => {
    if (!activeSession) return;

    // Save immediately on mount (session just started or screen revisited)
    save();

    const interval = setInterval(save, AUTO_SAVE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [activeSession, save]);

  // Clear the snapshot when the session is finished/discarded
  useEffect(() => {
    if (!activeSession) {
      clearSessionSnapshot();
    }
  }, [activeSession]);
}

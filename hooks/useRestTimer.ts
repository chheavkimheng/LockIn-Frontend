/**
 * useRestTimer.ts
 *
 * The JS interval is only used for the visual countdown.
 * Real elapsed time is always calculated from a wall-clock timestamp,
 * so the display is correct even if the app was backgrounded for a while.
 *
 * AppState listener:
 *   - background → record the exact time the app left
 *   - foreground → diff (now - leftAt) and jump the display forward
 *     If the timer already expired while backgrounded, snap straight to 0
 *     and fire the in-app alert (the OS notification already fired separately).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import {
  cancelRestCompleteNotification,
  scheduleRestCompleteNotification,
  triggerInAppRestAlert,
} from "../services/restTimerAlert";

export interface RestTimerState {
  timeRemaining: number;
  totalTime: number;
  isRunning: boolean;
  start: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
  addTime: (delta: number) => void;
  dismiss: () => void;
}

export function useRestTimer(defaultSeconds: number): RestTimerState {
  const [timeRemaining, setTimeRemaining] = useState(defaultSeconds);
  const [totalTime, setTotalTime] = useState(defaultSeconds);
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notificationIdRef = useRef<string | null>(null);
  const alertFiredRef = useRef(false);

  // Wall-clock timestamp of when the timer was last started / resumed.
  // Used to resync the display after the app returns from background.
  const startedAtRef = useRef<number | null>(null);
  // timeRemaining at the moment the timer was last started / resumed.
  const remainingAtStartRef = useRef<number>(defaultSeconds);
  // timeRemaining at the moment the app went to background (for paused case).
  const backgroundedRemainingRef = useRef<number | null>(null);

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const clearInterval_ = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const cancelNotification = useCallback(async () => {
    if (notificationIdRef.current) {
      await cancelRestCompleteNotification(notificationIdRef.current);
      notificationIdRef.current = null;
    }
  }, []);

  // Fires when the countdown visually reaches 0 in the foreground
  const handleTimerComplete = useCallback(() => {
    if (alertFiredRef.current) return;
    alertFiredRef.current = true;
    clearInterval_();
    setIsRunning(false);
    setTimeRemaining(0);
    cancelNotification(); // OS notification no longer needed — we're in-app
    triggerInAppRestAlert(); // sound + haptics
  }, [clearInterval_, cancelNotification]);

  // ─── start ────────────────────────────────────────────────────────────────
  const start = useCallback(
    async (seconds: number) => {
      await cancelNotification();
      clearInterval_();
      alertFiredRef.current = false;

      setTotalTime(seconds);
      setTimeRemaining(seconds);
      setIsRunning(true);

      // Anchor wall clock
      startedAtRef.current = Date.now();
      remainingAtStartRef.current = seconds;

      // Schedule background notification
      const id = await scheduleRestCompleteNotification(seconds);
      notificationIdRef.current = id;

      // Visual tick every second
      intervalRef.current = setInterval(() => {
        if (startedAtRef.current === null) return;
        const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
        const next = remainingAtStartRef.current - elapsed;

        if (next <= 0) {
          handleTimerComplete();
        } else {
          setTimeRemaining(next);
        }
      }, 1000);
    },
    [cancelNotification, clearInterval_, handleTimerComplete],
  );

  // ─── pause ────────────────────────────────────────────────────────────────
  const pause = useCallback(() => {
    clearInterval_();
    setIsRunning(false);
    startedAtRef.current = null;
    cancelNotification();
  }, [clearInterval_, cancelNotification]);

  // ─── resume ───────────────────────────────────────────────────────────────
  const resume = useCallback(() => {
    setTimeRemaining((current) => {
      if (current <= 0) return current;

      setIsRunning(true);
      alertFiredRef.current = false;

      // Re-anchor wall clock from right now
      startedAtRef.current = Date.now();
      remainingAtStartRef.current = current;

      // Reschedule background notification for the remaining time
      scheduleRestCompleteNotification(current).then((id) => {
        notificationIdRef.current = id;
      });

      // Restart visual interval
      clearInterval_();
      intervalRef.current = setInterval(() => {
        if (startedAtRef.current === null) return;
        const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
        const next = remainingAtStartRef.current - elapsed;

        if (next <= 0) {
          handleTimerComplete();
        } else {
          setTimeRemaining(next);
        }
      }, 1000);

      return current;
    });
  }, [clearInterval_, handleTimerComplete]);

  // ─── addTime ──────────────────────────────────────────────────────────────
  const addTime = useCallback(
    (delta: number) => {
      setTimeRemaining((prev) => {
        // No upper cap — user can add as much time as they want.
        const next = Math.max(0, prev + delta);

        // If the new remaining time exceeds the original total, expand totalTime
        // so the progress ring doesn't show > 100%.
        if (next > totalTime) {
          setTotalTime(next);
        }

        if (isRunning && next > 0 && startedAtRef.current !== null) {
          // Re-anchor so the interval keeps ticking correctly from the new value
          startedAtRef.current = Date.now();
          remainingAtStartRef.current = next;

          // Reschedule notification with new remaining time
          cancelNotification().then(() => {
            scheduleRestCompleteNotification(next).then((id) => {
              notificationIdRef.current = id;
            });
          });
        }

        return next;
      });
    },
    [totalTime, isRunning, cancelNotification],
  );

  // ─── dismiss ──────────────────────────────────────────────────────────────
  const dismiss = useCallback(() => {
    clearInterval_();
    cancelNotification();
    setIsRunning(false);
    startedAtRef.current = null;
    alertFiredRef.current = false;
  }, [clearInterval_, cancelNotification]);

  // ─── AppState — background / foreground sync ──────────────────────────────
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "background" || nextState === "inactive") {
        // App going to background: snapshot current remaining so we can diff on return
        setTimeRemaining((current) => {
          backgroundedRemainingRef.current = current;
          return current;
        });
        // Stop the JS interval — it's unreliable in the background anyway.
        // The OS notification handles alerting the user.
        clearInterval_();
      } else if (nextState === "active") {
        // App returned to foreground
        const snapshottedRemaining = backgroundedRemainingRef.current;
        backgroundedRemainingRef.current = null;

        setIsRunning((wasRunning) => {
          if (!wasRunning || snapshottedRemaining === null) return wasRunning;

          // How long were we gone?
          const elapsed =
            startedAtRef.current !== null
              ? Math.floor((Date.now() - startedAtRef.current) / 1000)
              : 0;

          const newRemaining = remainingAtStartRef.current - elapsed;

          if (newRemaining <= 0) {
            // Timer expired while backgrounded.
            // The OS notification already fired. Update UI to "done" state
            // and trigger in-app alert so the user gets feedback on return.
            alertFiredRef.current = true;
            setTimeRemaining(0);
            cancelNotification();
            triggerInAppRestAlert();
            return false; // isRunning = false
          }

          // Timer still has time left — resync the display and restart interval
          setTimeRemaining(newRemaining);

          // Re-anchor from right now with the corrected remaining value
          startedAtRef.current = Date.now();
          remainingAtStartRef.current = newRemaining;

          intervalRef.current = setInterval(() => {
            if (startedAtRef.current === null) return;
            const e = Math.floor((Date.now() - startedAtRef.current) / 1000);
            const n = remainingAtStartRef.current - e;
            if (n <= 0) {
              handleTimerComplete();
            } else {
              setTimeRemaining(n);
            }
          }, 1000);

          return true; // isRunning = true
        });
      }
    };

    const sub = AppState.addEventListener("change", handleAppStateChange);
    return () => sub.remove();
  }, [clearInterval_, cancelNotification, handleTimerComplete]);

  // ─── Cleanup on unmount ───────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      clearInterval_();
      // Do NOT cancel the notification — if the modal unmounts while running,
      // the background notification should still fire.
    };
  }, [clearInterval_]);

  return {
    timeRemaining,
    totalTime,
    isRunning,
    start,
    pause,
    resume,
    addTime,
    dismiss,
  };
}

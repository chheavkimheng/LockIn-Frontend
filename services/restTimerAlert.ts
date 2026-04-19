/**
 * restTimerAlert.ts
 *
 * Handles all three rest-timer alert scenarios:
 *
 *   1. App OPEN (foreground)   → Audio chime (rest-complete.wav) + strong haptic burst
 *   2. App BACKGROUNDED        → Scheduled local notification fires automatically
 *   3. App CLOSED (killed)     → Same scheduled notification fires automatically
 */

import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// ─── Notification channel (Android) ──────────────────────────────────────────
export const setupRestTimerNotificationChannel = async (): Promise<void> => {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync("rest-timer", {
    name: "Rest Timer",
    importance: Notifications.AndroidImportance.HIGH,
    sound: "rest-complete", // matches assets/sounds/rest-complete.wav
    vibrationPattern: [0, 300, 150, 300, 150, 300, 150, 300],
    lightColor: "#4ADE80",
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: false,
  });
};

// ─── Schedule the notification the moment the timer starts ───────────────────
export const scheduleRestCompleteNotification = async (
  seconds: number,
): Promise<string | null> => {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      const { status: newStatus } =
        await Notifications.requestPermissionsAsync();
      if (newStatus !== "granted") return null;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Rest over — time to lift! 💪",
        body: "Your rest period has ended. Head back to your next set.",
        sound: Platform.OS === "android" ? "rest-complete" : "default",
        ...(Platform.OS === "android" && {
          channelId: "rest-timer",
          priority: "high",
          vibrate: [0, 300, 150, 300, 150, 300, 150, 300],
          color: "#4ADE80",
        }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        repeats: false,
      },
    });

    return id;
  } catch (err) {
    console.log("[RestTimer] Could not schedule notification:", err);
    return null;
  }
};

// ─── Cancel early (skip / dismiss) ───────────────────────────────────────────
export const cancelRestCompleteNotification = async (
  notificationId: string | null,
): Promise<void> => {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (err) {
    console.log("[RestTimer] Could not cancel notification:", err);
  }
};

// ─── In-app alert (foreground) ────────────────────────────────────────────────
// Runs audio and haptics in parallel so neither blocks the other
export const triggerInAppRestAlert = async (): Promise<void> => {
  await Promise.all([playAlertSound(), triggerStrongHaptics()]);
};

// ─── Audio ────────────────────────────────────────────────────────────────────
const playAlertSound = async (): Promise<void> => {
  try {
    // playsInSilentModeIOS: true — plays even when the iOS ring switch is off
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: false,
    });

    const { sound } = await Audio.Sound.createAsync(
      require("../assets/sounds/rest-complete.wav"),
      { shouldPlay: true, volume: 1.0 },
    );

    // Unload from memory once playback finishes
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
      }
    });
  } catch (err) {
    console.log("[RestTimer] Audio playback failed:", err);
  }
};

// ─── Haptics ─────────────────────────────────────────────────────────────────
// Three rapid Heavy impacts then a Success pulse — much more noticeable than
// the old single NotificationFeedback tap
const triggerStrongHaptics = async (): Promise<void> => {
  try {
    const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await pause(100);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await pause(100);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await pause(200);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (err) {
    console.log("[RestTimer] Haptics failed:", err);
  }
};

import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { setupRestTimerNotificationChannel } from "../services/restTimerAlert";

// ✅ Global notification behavior (runs once)
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const isRestTimer =
      notification.request.content.title?.includes("Rest over");

    return {
      // ❌ Hide rest timer notification (you already show modal)
      // ✅ Show other notifications (e.g. daily reminder)
      shouldShowAlert: !isRestTimer,
      shouldPlaySound: !isRestTimer,
      shouldSetBadge: false,

      // ✅ Required in newer Expo versions
      shouldShowBanner: !isRestTimer,
      shouldShowList: !isRestTimer,
    };
  },
});

// ✅ Run once when app starts
function useAppNotificationSetup() {
  useEffect(() => {
    setupRestTimerNotificationChannel();
  }, []);
}

export default function RootLayout() {
  // ✅ Initialize notification system
  useAppNotificationSetup();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="active-session"
        options={{ headerShown: false, gestureEnabled: false }}
      />
    </Stack>
  );
}

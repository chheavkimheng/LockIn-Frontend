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
      shouldShowAlert: !isRestTimer,
      shouldPlaySound: !isRestTimer,
      shouldSetBadge: false,
      shouldShowBanner: !isRestTimer,
      shouldShowList: !isRestTimer,
    };
  },
});

function useAppNotificationSetup() {
  useEffect(() => {
    setupRestTimerNotificationChannel();
  }, []);
}

export default function RootLayout() {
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

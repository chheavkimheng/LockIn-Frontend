import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { NotificationPermissionPrompt } from "../../components/notifications/NotificationPermissionPrompt";

export default function OnboardingNotificationsScreen() {
  const router = useRouter();

  const handleAllow = async () => {
    if (Platform.OS !== "web") {
      await Notifications.requestPermissionsAsync();
    }
    router.replace("/(tabs)/home");
  };

  const handleSkip = () => {
    router.replace("/(tabs)/home");
  };

  return (
    <NotificationPermissionPrompt onAllow={handleAllow} onSkip={handleSkip} />
  );
}

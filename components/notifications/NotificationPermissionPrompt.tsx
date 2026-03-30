import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors as COLORS } from "../../constants/theme";

interface NotificationPermissionPromptProps {
  onAllow: () => void;
  onSkip: () => void;
}

const BENEFITS = [
  {
    icon: "barbell-outline",
    title: "Never miss a workout",
    description: "Get reminded at your preferred time every day",
  },
  {
    icon: "trending-up-outline",
    title: "Stay consistent",
    description: "Consistency is the key to reaching your fitness goals",
  },
  {
    icon: "time-outline",
    title: "Your schedule, your rules",
    description: "Set reminders on specific days and times that work for you",
  },
];

export const NotificationPermissionPrompt: React.FC<
  NotificationPermissionPromptProps
> = ({ onAllow, onSkip }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Icon */}
        <View style={styles.iconWrap}>
          <Ionicons name="notifications" size={48} color={COLORS.primary} />
        </View>

        {/* Title */}
        <Text style={styles.title}>Stay on Track</Text>
        <Text style={styles.subtitle}>
          Enable notifications to get daily workout reminders and never miss a
          training session.
        </Text>

        {/* Benefits */}
        <View style={styles.benefits}>
          {BENEFITS.map((benefit, idx) => (
            <View key={idx} style={styles.benefitRow}>
              <View style={styles.benefitIcon}>
                <Ionicons
                  name={benefit.icon as any}
                  size={20}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.benefitText}>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDesc}>{benefit.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.allowBtn}
            onPress={onAllow}
            activeOpacity={0.85}
          >
            <Ionicons
              name="notifications-outline"
              size={18}
              color={COLORS.background}
            />
            <Text style={styles.allowText}>Allow Notifications</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipBtn}
            onPress={onSkip}
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>Not Now</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.note}>
          You can change this anytime in Settings → Notifications
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 48,
    paddingBottom: 32,
    alignItems: "center",
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 36,
  },
  benefits: {
    width: "100%",
    gap: 20,
    marginBottom: 40,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: {
    flex: 1,
    gap: 3,
  },
  benefitTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
  },
  benefitDesc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    width: "100%",
    gap: 12,
  },
  allowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 16,
  },
  allowText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: "700",
  },
  skipBtn: {
    alignItems: "center",
    paddingVertical: 14,
  },
  skipText: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  note: {
    color: COLORS.textTertiary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 20,
  },
});

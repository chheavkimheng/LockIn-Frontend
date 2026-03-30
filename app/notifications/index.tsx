import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DayPicker } from "../../components/notifications/DayPicker";
import { SavingIndicator } from "../../components/notifications/SavingIndicator";
import { TimePicker } from "../../components/notifications/TimePicker";
import { Colors } from "../../constants/theme";
import { formatTime } from "../../lib/utils";
import { useNotificationStore } from "../../store/notificationStore";
import { DayOfWeek, ReminderTime } from "../../types/notification";

export default function NotificationPreferencesScreen() {
  const router = useRouter();
  const {
    preferences,
    isLoading,
    isSaving,
    error,
    fetchPreferences,
    toggleEnabled,
    setReminderTime,
    toggleDay,
    clearError,
  } = useNotificationStore();

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  const { enabled, reminderTime, activeDays } = preferences;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading notification settings…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Nav bar */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Notifications</Text>
        <View style={styles.navRight}>
          <SavingIndicator isSaving={isSaving} error={error} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Master toggle */}
        <View style={styles.masterCard}>
          <View style={styles.masterLeft}>
            <View
              style={[styles.masterIcon, enabled && styles.masterIconActive]}
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color={enabled ? Colors.primary : Colors.textSecondary}
              />
            </View>
            <View style={styles.masterText}>
              <Text style={styles.masterLabel}>Daily Reminders</Text>
              <Text style={styles.masterSub}>
                {enabled
                  ? `Reminder set for ${formatTime(reminderTime)}`
                  : "No notifications will be sent"}
              </Text>
            </View>
          </View>
          <Switch
            value={enabled}
            onValueChange={() => toggleEnabled()}
            trackColor={{ false: Colors.border, true: Colors.primary }}
            thumbColor={Colors.background}
          />
        </View>

        {/* Settings — dimmed when disabled */}
        <View
          style={[
            styles.settingsBlock,
            !enabled && styles.settingsBlockDisabled,
          ]}
        >
          {/* Time picker */}
          <View style={styles.card}>
            <TimePicker
              value={reminderTime}
              onChange={(time: ReminderTime) => setReminderTime(time)}
              disabled={!enabled}
            />
          </View>

          {/* Day picker */}
          <View style={styles.card}>
            <DayPicker
              activeDays={activeDays}
              onToggle={(day: DayOfWeek) => toggleDay(day)}
              disabled={!enabled}
            />
          </View>

          {!enabled && (
            <View style={styles.disabledHint}>
              <Ionicons
                name="notifications-off-outline"
                size={15}
                color={Colors.textTertiary}
              />
              <Text style={styles.disabledHintText}>
                Enable daily reminders to configure time and days
              </Text>
            </View>
          )}
        </View>

        {/* Error banner */}
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={clearError}>
              <Ionicons name="close" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Info note */}
        <View style={styles.infoNote}>
          <Ionicons
            name="information-circle-outline"
            size={15}
            color={Colors.info}
          />
          <Text style={styles.infoText}>
            Changes are saved automatically. Notifications are handled by your
            device and will not appear if your phone is on Do Not Disturb.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: { color: Colors.textSecondary, fontSize: 14 },
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { width: 40 },
  navTitle: { color: Colors.text, fontSize: 16, fontWeight: "700" },
  navRight: { width: 70, alignItems: "flex-end" },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
    gap: 16,
  },
  masterCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 12,
  },
  masterLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  masterIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  masterIconActive: {
    backgroundColor: Colors.primaryMuted,
    borderColor: Colors.primary,
  },
  masterText: { flex: 1, gap: 3 },
  masterLabel: { color: Colors.text, fontSize: 16, fontWeight: "600" },
  masterSub: { color: Colors.textSecondary, fontSize: 12 },
  settingsBlock: { gap: 16 },
  settingsBlockDisabled: { opacity: 0.5 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  disabledHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
  },
  disabledHintText: {
    color: Colors.textTertiary,
    fontSize: 12,
    textAlign: "center",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.error,
    padding: 14,
  },
  errorText: { flex: 1, color: Colors.error, fontSize: 13 },
  infoNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
  },
  infoText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
});

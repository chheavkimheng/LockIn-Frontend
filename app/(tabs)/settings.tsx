import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ProfileAvatar } from "../../components/profile/ProfileAvatar";
import { Colors as COLORS } from "../../constants/theme";
import { formatTime } from "../../lib/utils";
import { useNotificationStore } from "../../store/notificationStore";
import { usePreferencesStore } from "../../store/preferencesStore";
import { useProfileStore } from "../../store/profileStore";

interface SettingsItemProps {
  icon: string;
  label: string;
  value?: string;
  onPress: () => void;
  danger?: boolean;
  showBadge?: boolean;
  isLast?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
  icon,
  label,
  value,
  onPress,
  danger = false,
  showBadge = false,
  isLast = false,
  disabled = false,
  loading = false,
}) => (
  <TouchableOpacity
    style={[
      styles.item,
      isLast && styles.itemLast,
      disabled && styles.itemDisabled,
    ]}
    onPress={onPress}
    activeOpacity={0.7}
    disabled={disabled}
  >
    <View style={styles.itemIcon}>
      <Ionicons
        name={icon as any}
        size={18}
        color={danger ? COLORS.error : COLORS.textSecondary}
      />
    </View>

    <Text style={[styles.itemLabel, danger && styles.itemLabelDanger]}>
      {label}
    </Text>

    <View style={styles.itemRight}>
      {loading ? (
        <ActivityIndicator size="small" color={COLORS.primary} />
      ) : (
        <>
          {value && <Text style={styles.itemValue}>{value}</Text>}
          {showBadge && (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>ON</Text>
            </View>
          )}
          <Ionicons
            name="chevron-forward"
            size={16}
            color={COLORS.textTertiary}
          />
        </>
      )}
    </View>
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const router = useRouter();
  const { profile } = useProfileStore();
  const { preferences } = usePreferencesStore();
  const { preferences: notifPrefs } = useNotificationStore();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            setSigningOut(true);

            // Remove common token keys from storage.
            // Keep the ones your app actually uses.
            await AsyncStorage.multiRemove([
              "token",
              "accessToken",
              "refreshToken",
              "authToken",
              "userToken",
            ]);

            // Clear any local user/profile state if your stores support it.
            // These are safe optional calls only if your stores expose them.
            // @ts-ignore
            useProfileStore.getState?.().clearProfile?.();
            // @ts-ignore
            usePreferencesStore.getState?.().resetPreferences?.();
            // @ts-ignore
            useNotificationStore.getState?.().resetNotifications?.();

            router.replace("/");
          } catch (error) {
            console.log("Sign out error:", error);
            Alert.alert("Error", "Failed to sign out. Please try again.");
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.screenTitle}>Settings</Text>

          {/* Profile card */}
          <TouchableOpacity
            style={styles.profileCard}
            onPress={() => router.push("/profile")}
            activeOpacity={0.85}
          >
            <ProfileAvatar
              name={profile?.name ?? "User"}
              imageUri={profile?.profilePicture ?? null}
              size={58}
            />
            <View style={styles.profileCardInfo}>
              <Text style={styles.profileCardName}>
                {profile?.name ?? "Your Profile"}
              </Text>
              <Text style={styles.profileCardSub}>
                {profile?.bodyweight
                  ? `${profile.bodyweight} ${profile.weightUnit} · View Profile`
                  : "Tap to view profile"}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textTertiary}
            />
          </TouchableOpacity>

          {/* Profile & Account */}
          <Text style={styles.sectionHeader}>Profile & Account</Text>
          <View style={styles.section}>
            <SettingsItem
              icon="person-outline"
              label="View Profile"
              onPress={() => router.push("/profile")}
            />
            <SettingsItem
              icon="pencil-outline"
              label="Edit Profile"
              // @ts-ignore
              onPress={() => router.push("/profile/edit")}
            />
            <SettingsItem
              icon="options-outline"
              label="Preferences"
              value={preferences.weightUnit === "kg" ? "Metric" : "Imperial"}
              // @ts-ignore
              onPress={() => router.push("/profile/preferences")}
              isLast
            />
          </View>

          {/* Notifications */}
          <Text style={styles.sectionHeader}>Notifications</Text>
          <View style={styles.section}>
            <SettingsItem
              icon="notifications-outline"
              label="Daily Reminders"
              value={
                notifPrefs.enabled ? formatTime(notifPrefs.reminderTime) : "Off"
              }
              showBadge={notifPrefs.enabled}
              // @ts-ignore
              onPress={() => router.push("/notifications")}
              isLast
            />
          </View>

          {/* App */}
          <Text style={styles.sectionHeader}>App</Text>
          <View style={styles.section}>
            <SettingsItem
              icon={
                preferences.themeMode === "dark"
                  ? "moon-outline"
                  : "sunny-outline"
              }
              label="Appearance"
              value={preferences.themeMode === "dark" ? "Dark" : "Light"}
              // @ts-ignore
              onPress={() => router.push("/profile/preferences")}
              isLast
            />
          </View>

          {/* Account */}
          <Text style={styles.sectionHeader}>Account</Text>
          <View style={styles.section}>
            <SettingsItem
              icon="log-out-outline"
              label="Sign Out"
              onPress={handleSignOut}
              danger
              isLast
              disabled={signingOut}
              loading={signingOut}
            />
          </View>

          <Text style={styles.version}>GymApp v1.0.0</Text>
        </ScrollView>
      </SafeAreaView>

      {/* Manual TabBar added at the bottom */}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  safeArea: {
    flex: 1,
  },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  screenTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    paddingTop: 16,
    marginBottom: 24,
  },

  // Profile card
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 28,
  },
  profileCardInfo: { flex: 1 },
  profileCardName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
  },
  profileCardSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },

  // Section
  sectionHeader: {
    color: COLORS.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
    overflow: "hidden",
  },

  // Settings item
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  itemDisabled: {
    opacity: 0.7,
  },
  itemLast: {
    borderBottomWidth: 0,
  },
  itemIcon: {
    width: 30,
    alignItems: "center",
  },
  itemLabel: {
    color: COLORS.text,
    fontSize: 15,
    flex: 1,
  },
  itemLabelDanger: {
    color: COLORS.error,
  },
  itemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  itemValue: {
    color: COLORS.textTertiary,
    fontSize: 13,
  },
  activeBadge: {
    backgroundColor: COLORS.primaryMuted,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  activeBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "700",
  },
  version: {
    color: COLORS.textTertiary,
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },

  // Tab Bar Styles
  tabBar: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: Platform.OS === "ios" ? 24 : 14,
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tabItem: { flex: 1, alignItems: "center", gap: 3 },
  tabIconWrap: {
    width: 44,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconActive: { backgroundColor: COLORS.primary + "28" },
  tabIcon: { fontSize: 18 },
  tabIconBig: { fontSize: 20 },
  tabActiveDot: {
    position: "absolute",
    bottom: 1,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
  },
  tabLabel: {
    color: COLORS.textTertiary,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  tabLabelActive: { color: COLORS.primary, fontWeight: "800" },
});

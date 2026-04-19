import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ProfileAvatar } from "../../../components/profile/ProfileAvatar";
import { Colors as COLORS } from "../../../constants/theme";
import { formatTime } from "../../../lib/utils";
import { useNotificationStore } from "../../../store/notificationStore";
import { usePreferencesStore } from "../../../store/preferencesStore";
import { useProfileStore } from "../../../store/profileStore";

// ─── Reusable row ─────────────────────────────────────────────────────────────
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
    <View style={[styles.itemIconWrap, danger && styles.itemIconWrapDanger]}>
      <Ionicons
        name={icon as any}
        size={17}
        color={danger ? COLORS.error : COLORS.primary}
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
            size={15}
            color={COLORS.textTertiary}
          />
        </>
      )}
    </View>
  </TouchableOpacity>
);

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function ProfileTabScreen() {
  const router = useRouter();
  const { profile, fetchProfile } = useProfileStore();
  const { preferences } = usePreferencesStore();
  const { preferences: notifPrefs } = useNotificationStore();
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            setSigningOut(true);
            await AsyncStorage.multiRemove([
              "token",
              "accessToken",
              "refreshToken",
              "authToken",
              "userToken",
            ]);
            // @ts-ignore
            useProfileStore.getState?.().clearProfile?.();
            // @ts-ignore
            usePreferencesStore.getState?.().resetPreferences?.();
            router.replace("/");
          } catch {
            Alert.alert("Error", "Failed to sign out. Please try again.");
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Title ── */}
        <Text style={styles.screenTitle}>Profile</Text>

        {/* ── Hero profile card ── */}
        <TouchableOpacity
          style={styles.heroCard}
          onPress={() => router.push("/profile/view")}
          activeOpacity={0.85}
        >
          <View style={styles.heroAvatarWrap}>
            <ProfileAvatar
              name={profile?.name ?? "User"}
              imageUri={profile?.profilePicture ?? null}
              size={60}
            />
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.heroName}>
              {profile?.name ?? "Your Profile"}
            </Text>
            <Text style={styles.heroSub}>
              {profile?.bodyweight
                ? `${profile.bodyweight} ${profile.weightUnit} · Tap to view`
                : "Tap to view your profile"}
            </Text>
          </View>
          <View style={styles.heroChevron}>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textTertiary}
            />
          </View>
        </TouchableOpacity>

        {/* ── Settings section — Edit, Preferences, Daily Reminders all here ── */}
        <Text style={styles.sectionHeader}>Settings</Text>
        <View style={styles.section}>
          <SettingsItem
            icon="pencil-outline"
            label="Edit Profile"
            onPress={() => router.push("/profile/edit")}
          />
          <SettingsItem
            icon="options-outline"
            label="Preferences"
            value={preferences.weightUnit === "kg" ? "Metric" : "Imperial"}
            onPress={() => router.push("/profile/preferences")}
          />
          <SettingsItem
            icon="notifications-outline"
            label="Daily Reminders"
            value={
              notifPrefs.enabled ? formatTime(notifPrefs.reminderTime) : "Off"
            }
            showBadge={notifPrefs.enabled}
            onPress={() => router.push("/notifications")}
            isLast
          />
        </View>

        {/* ── Account section ── */}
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

        <Text style={styles.version}>LockIn v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 48,
  },

  screenTitle: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.6,
    paddingTop: 18,
    marginBottom: 24,
  },

  // ── Hero card ──
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 32,
    gap: 14,
  },
  heroAvatarWrap: {
    borderRadius: 36,
    padding: 2,
    borderWidth: 2,
    borderColor: COLORS.primary + "55",
  },
  heroInfo: { flex: 1 },
  heroName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  heroSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 3,
  },
  heroChevron: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Section label ──
  sectionHeader: {
    color: COLORS.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 8,
    paddingHorizontal: 4,
  },

  // ── Section card ──
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 28,
    overflow: "hidden",
  },

  // ── Item row ──
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 13,
  },
  itemLast: { borderBottomWidth: 0 },
  itemDisabled: { opacity: 0.6 },

  itemIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primary + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  itemIconWrapDanger: {
    backgroundColor: COLORS.error + "18",
  },

  itemLabel: {
    color: COLORS.text,
    fontSize: 15,
    flex: 1,
    fontWeight: "500",
  },
  itemLabelDanger: { color: COLORS.error },

  itemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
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
    marginTop: 4,
  },
});

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { ProfileAvatar } from "../../../components/profile/ProfileAvatar";
import { Colors as COLORS } from "../../../constants/theme";
import { formatDate, formatRestTime } from "../../../lib/utils";
import { usePreferencesStore } from "../../../store/preferencesStore";
import { useProfileStore } from "../../../store/profileStore";

const InfoRow = ({
  icon,
  label,
  value,
  accent = false,
}: {
  icon: string;
  label: string;
  value: string;
  accent?: boolean;
}) => (
  <View style={row.container}>
    <View style={row.left}>
      <Ionicons name={icon as any} size={16} color={COLORS.textSecondary} />
      <Text style={row.label}>{label}</Text>
    </View>
    <Text style={[row.value, accent && row.accent]}>{value}</Text>
  </View>
);

const row = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  left: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: { color: COLORS.textSecondary, fontSize: 14 },
  value: { color: COLORS.text, fontSize: 14, fontWeight: "500" },
  accent: { color: COLORS.accentGlow, fontWeight: "700", fontSize: 15 },
});

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, isLoading, error, fetchProfile } = useProfileStore();
  const { preferences } = usePreferencesStore();

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (!profile && isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading profile…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profile && error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Ionicons
            name="alert-circle-outline"
            size={40}
            color={COLORS.error}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => fetchProfile()}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header with back button + edit button */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={22} color={COLORS.text} />
            <Text style={styles.backText}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => router.push("/profile/edit")}
            activeOpacity={0.8}
          >
            <Ionicons name="pencil-outline" size={15} color={COLORS.primary} />
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.screenTitle}>Profile</Text>

        {/* Hero */}
        <View style={styles.heroCard}>
          <ProfileAvatar
            name={profile?.name ?? ""}
            imageUri={profile?.profilePicture ?? null}
            size={88}
          />
          <View style={styles.heroText}>
            <Text style={styles.heroName}>{profile?.name ?? "—"}</Text>
            <Text style={styles.heroEmail}>{profile?.email ?? "—"}</Text>
          </View>
        </View>

        {/* Profile details */}
        <View style={styles.card}>
          <InfoRow
            icon="person-outline"
            label="Full Name"
            value={profile?.name ?? "—"}
          />
          <InfoRow
            icon="mail-outline"
            label="Email"
            value={profile?.email ?? "—"}
          />
          <InfoRow
            icon="barbell-outline"
            label="Bodyweight"
            value={
              profile?.bodyweight
                ? `${profile.bodyweight} ${profile.weightUnit}`
                : "Not set"
            }
            accent
          />
          <InfoRow
            icon="calendar-outline"
            label="Member Since"
            value={profile ? formatDate(profile.createdAt) : "—"}
          />
          <View style={[row.container, { borderBottomWidth: 0 }]}>
            <View style={row.left}>
              <Ionicons
                name="time-outline"
                size={16}
                color={COLORS.textSecondary}
              />
              <Text style={row.label}>Last Updated</Text>
            </View>
            <Text style={row.value}>
              {profile ? formatDate(profile.updatedAt) : "—"}
            </Text>
          </View>
        </View>

        {/* Preferences summary + link */}
        <TouchableOpacity
          style={styles.prefsCard}
          onPress={() => router.push("/profile/preferences")}
          activeOpacity={0.8}
        >
          <View style={styles.prefsHeader}>
            <Text style={styles.prefsTitle}>Preferences</Text>
            <View style={styles.prefsEditChip}>
              <Text style={styles.prefsEditText}>Manage</Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={COLORS.primary}
              />
            </View>
          </View>

          <View style={styles.prefsSummary}>
            <View style={styles.prefsBadge}>
              <Ionicons
                name="scale-outline"
                size={13}
                color={COLORS.textSecondary}
              />
              <Text style={styles.prefsBadgeText}>
                {preferences.weightUnit === "kg" ? "Metric" : "Imperial"}
              </Text>
            </View>
            <View style={styles.prefsBadge}>
              <Ionicons
                name={
                  preferences.themeMode === "dark"
                    ? "moon-outline"
                    : "sunny-outline"
                }
                size={13}
                color={COLORS.textSecondary}
              />
              <Text style={styles.prefsBadgeText}>
                {preferences.themeMode === "dark" ? "Dark" : "Light"}
              </Text>
            </View>
            <View style={styles.prefsBadge}>
              <Ionicons
                name="timer-outline"
                size={13}
                color={COLORS.textSecondary}
              />
              <Text style={styles.prefsBadgeText}>
                {formatRestTime(preferences.restTimes.compound)} compound rest
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 24,
  },
  loadingText: { color: COLORS.textSecondary, fontSize: 14 },
  errorText: { color: COLORS.error, fontSize: 14, textAlign: "center" },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    marginBottom: 8,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  backText: {
    color: COLORS.text,
    fontSize: 16,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  editBtnText: { color: COLORS.primary, fontSize: 14, fontWeight: "600" },

  screenTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 24,
  },

  // Hero
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 16,
  },
  heroText: { flex: 1, gap: 4 },
  heroName: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  heroEmail: { color: COLORS.textSecondary, fontSize: 13 },

  // Details card
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    marginBottom: 16,
  },

  // Preferences card
  prefsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 14,
  },
  prefsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  prefsTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
  },
  prefsEditChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  prefsEditText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  prefsSummary: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  prefsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  prefsBadgeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});

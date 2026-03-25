import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";

// ─── Types ────────────────────────────────────────────────────────────────────
interface ProfileInfo {
  name: string;
  handle: string;
  joined: string;
  avatar: string;
}

interface AllTimeStat {
  label: string;
  value: string;
  icon: string;
}

interface TopLift {
  exercise: string;
  weight: string;
  reps: string;
  icon: string;
  color: string;
}

type SettingItemType = "toggle" | "value" | "action";

interface SettingItem {
  id: string;
  label: string;
  value?: string;
  type: SettingItemType;
  icon: string;
  defaultOn?: boolean;
}

interface SettingsSection {
  title: string;
  items: SettingItem[];
}

interface TabItem {
  id: string;
  label: string;
  icon: string;
}

interface TabBarProps {
  activeTab: string;
  onTabPress: (tabId: string) => void;
}

interface SettingRowProps {
  item: SettingItem;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const PROFILE: ProfileInfo = {
  name: "Kim Heng",
  handle: "@kimheng",
  joined: "Jan 2024",
  avatar: "K",
};

const ALL_TIME_STATS: AllTimeStat[] = [
  { label: "WORKOUTS", value: "142", icon: "🏅" },
  { label: "VOLUME", value: "186k kg", icon: "📦" },
  { label: "HOURS", value: "114 hr", icon: "⏱" },
  { label: "BEST STREAK", value: "21 days", icon: "🔥" },
];

const TOP_LIFTS: TopLift[] = [
  {
    exercise: "Bench Press",
    weight: "100 kg",
    reps: "5",
    icon: "💪",
    color: "#FF4D4D",
  },
  {
    exercise: "Deadlift",
    weight: "160 kg",
    reps: "3",
    icon: "⚡",
    color: "#4D9FFF",
  },
  {
    exercise: "Barbell Squat",
    weight: "140 kg",
    reps: "5",
    icon: "🏋️",
    color: "#FF9F4D",
  },
  {
    exercise: "Overhead Press",
    weight: "70 kg",
    reps: "5",
    icon: "🔝",
    color: "#FF4D9F",
  },
];

const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    title: "PREFERENCES",
    items: [
      {
        id: "units",
        label: "Weight Units",
        value: "kg",
        type: "value",
        icon: "⚖️",
      },
      {
        id: "rest",
        label: "Rest Timer",
        value: "90 sec",
        type: "value",
        icon: "⏱",
      },
      {
        id: "sound",
        label: "Sound Effects",
        type: "toggle",
        icon: "🔊",
        defaultOn: true,
      },
      {
        id: "haptics",
        label: "Haptic Feedback",
        type: "toggle",
        icon: "📳",
        defaultOn: true,
      },
    ],
  },
  {
    title: "DATA",
    items: [
      { id: "export", label: "Export Data", type: "action", icon: "📤" },
      {
        id: "backup",
        label: "iCloud Backup",
        type: "toggle",
        icon: "☁️",
        defaultOn: false,
      },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      {
        id: "notifications",
        label: "Notifications",
        type: "action",
        icon: "🔔",
      },
      { id: "privacy", label: "Privacy", type: "action", icon: "🔒" },
      { id: "help", label: "Help & Support", type: "action", icon: "💬" },
      { id: "about", label: "About Lock In", type: "action", icon: "ℹ️" },
    ],
  },
];

// ─── Tab Bar ──────────────────────────────────────────────────────────────────
function TabBar({ activeTab, onTabPress }: TabBarProps) {
  const tabs: TabItem[] = [
    { id: "home", label: "Home", icon: "⚡" },
    { id: "workout", label: "Workout", icon: "💪" },
    { id: "history", label: "History", icon: "📋" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];
  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            style={styles.tabItem}
            onPress={() => onTabPress(tab.id)}
          >
            <View
              style={[styles.tabIconWrap, isActive && styles.tabIconActive]}
            >
              <Text style={[styles.tabIcon, isActive && styles.tabIconBig]}>
                {tab.icon}
              </Text>
              {isActive && <View style={styles.tabActiveDot} />}
            </View>
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Setting Row ──────────────────────────────────────────────────────────────
function SettingRow({ item }: SettingRowProps) {
  const [enabled, setEnabled] = useState<boolean>(item.defaultOn ?? false);
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIconWrap}>
          <Text style={styles.settingIcon}>{item.icon}</Text>
        </View>
        <Text style={styles.settingLabel}>{item.label}</Text>
      </View>
      {item.type === "toggle" && (
        <Switch
          value={enabled}
          onValueChange={setEnabled}
          trackColor={{ false: Colors.border, true: Colors.primary }}
          thumbColor={enabled ? "#fff" : Colors.textTertiary}
          ios_backgroundColor={Colors.border}
        />
      )}
      {item.type === "value" && (
        <View style={styles.settingValueWrap}>
          <Text style={styles.settingValue}>{item.value}</Text>
          <Text style={styles.settingChevron}>›</Text>
        </View>
      )}
      {item.type === "action" && <Text style={styles.settingChevron}>›</Text>}
    </View>
  );
}

// ─── Profile Screen ───────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("profile");

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(-20)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(headerY, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
    setTimeout(() => {
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 150);
  }, [headerOpacity, headerY, contentOpacity]);

  const handleTabPress = (tabId: string): void => {
    if (tabId === "profile") return;
    setActiveTab(tabId);
    if (tabId === "home") router.navigate("/(tabs)/home");
    if (tabId === "workout") router.navigate("/(tabs)/workout");
    if (tabId === "history") router.navigate("/(tabs)/history");
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />

      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            { opacity: headerOpacity, transform: [{ translateY: headerY }] },
          ]}
        >
          <View style={styles.headerLeft}>
            <View style={styles.badge}>
              <View style={styles.badgePill}>
                <Text style={styles.badgePillText}>FOR</Text>
              </View>
              <Text style={styles.badgeLabel}>YOUR FITNESS</Text>
            </View>
            <Text style={styles.pageTitle}>Profile</Text>
            <Text style={styles.pageSubtitle}>Stats & settings</Text>
          </View>
          <Pressable
            style={styles.editBtn}
            onPress={() => console.log("Edit profile")}
          >
            <Text style={styles.editBtnText}>✏️</Text>
          </Pressable>
        </Animated.View>

        <Animated.View style={{ opacity: contentOpacity }}>
          {/* Profile card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarLarge}>
              <Text style={styles.avatarInitial}>{PROFILE.avatar}</Text>
              <View style={styles.avatarOnline} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{PROFILE.name}</Text>
              <Text style={styles.profileHandle}>{PROFILE.handle}</Text>
              <View style={styles.profileMeta}>
                <Text style={styles.profileMetaText}>
                  📅 Member since {PROFILE.joined}
                </Text>
              </View>
            </View>
            <Pressable
              style={styles.shareBtn}
              onPress={() => console.log("Share profile")}
            >
              <Text style={styles.shareBtnText}>SHARE</Text>
            </Pressable>
          </View>

          {/* All-time stats */}
          <Text style={styles.sectionTitle}>ALL-TIME STATS</Text>
          <View style={styles.statsGrid}>
            {ALL_TIME_STATS.map((s, i) => (
              <View
                key={s.label}
                style={[styles.statCard, i === 3 && styles.statCardAccent]}
              >
                <Text style={styles.statIcon}>{s.icon}</Text>
                <Text
                  style={[styles.statValue, i === 3 && styles.statValueAccent]}
                >
                  {s.value}
                </Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* Top lifts */}
          <Text style={[styles.sectionTitle, { marginTop: 28 }]}>
            🏆 TOP LIFTS
          </Text>
          <View style={styles.liftsList}>
            {TOP_LIFTS.map((lift, idx) => (
              <React.Fragment key={lift.exercise}>
                <View style={styles.liftRow}>
                  <View
                    style={[
                      styles.liftIconWrap,
                      {
                        backgroundColor: lift.color + "20",
                        borderColor: lift.color + "40",
                      },
                    ]}
                  >
                    <Text style={styles.liftEmoji}>{lift.icon}</Text>
                  </View>
                  <View style={styles.liftInfo}>
                    <Text style={styles.liftName}>{lift.exercise}</Text>
                    <Text style={styles.liftReps}>{lift.reps} reps</Text>
                  </View>
                  <View
                    style={[
                      styles.liftWeightBadge,
                      { backgroundColor: lift.color + "18" },
                    ]}
                  >
                    <Text style={[styles.liftWeight, { color: lift.color }]}>
                      {lift.weight}
                    </Text>
                  </View>
                </View>
                {idx < TOP_LIFTS.length - 1 && <View style={styles.divider} />}
              </React.Fragment>
            ))}
          </View>

          {/* Settings */}
          {SETTINGS_SECTIONS.map((section) => (
            <View key={section.title} style={styles.settingsSection}>
              <Text style={styles.settingsSectionTitle}>{section.title}</Text>
              <View style={styles.settingsCard}>
                {section.items.map((item, idx) => (
                  <React.Fragment key={item.id}>
                    <SettingRow item={item} />
                    {idx < section.items.length - 1 && (
                      <View style={styles.divider} />
                    )}
                  </React.Fragment>
                ))}
              </View>
            </View>
          ))}

          {/* Sign out */}
          <Pressable
            style={styles.signOutBtn}
            onPress={() => console.log("Sign out")}
          >
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>

          <Text style={styles.versionText}>Lock In v1.0.0</Text>
        </Animated.View>
      </ScrollView>

      <TabBar activeTab={activeTab} onTabPress={handleTabPress} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  blobTop: {
    position: "absolute",
    top: -100,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: Colors.primaryMuted + "35",
  },
  blobBottom: {
    position: "absolute",
    bottom: 60,
    left: -80,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: Colors.primaryMuted + "18",
  },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingTop: 56,
    paddingBottom: 20,
  },
  headerLeft: { flex: 1 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 8,
  },
  badgePill: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgePillText: {
    color: Colors.textPrimary,
    fontWeight: "800",
    fontSize: 11,
    letterSpacing: 1,
  },
  badgeLabel: {
    color: Colors.textPrimary,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 3,
  },
  pageTitle: {
    fontSize: 36,
    fontWeight: "900",
    color: Colors.textPrimary,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  pageSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "400",
  },
  editBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 32,
  },
  editBtnText: { fontSize: 20 },

  // Profile card
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 28,
  },
  avatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  avatarInitial: { color: "#fff", fontSize: 26, fontWeight: "900" },
  avatarOnline: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4DFFB4",
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  profileInfo: { flex: 1 },
  profileName: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 2,
  },
  profileHandle: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 6,
  },
  profileMeta: { flexDirection: "row" },
  profileMetaText: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "500",
  },
  shareBtn: {
    backgroundColor: Colors.primary + "20",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary + "40",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  shareBtnText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  // Stats
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: {
    width: "47.5%",
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statCardAccent: {
    backgroundColor: Colors.primary + "18",
    borderColor: Colors.primary + "40",
  },
  statIcon: { fontSize: 20, marginBottom: 8 },
  statValue: {
    fontSize: 24,
    fontWeight: "900",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  statValueAccent: { color: Colors.primary },
  statLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  // Top lifts
  liftsList: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 8,
  },
  liftRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  liftIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  liftEmoji: { fontSize: 20 },
  liftInfo: { flex: 1 },
  liftName: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  liftReps: { color: Colors.textTertiary, fontSize: 11, fontWeight: "500" },
  liftWeightBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  liftWeight: { fontSize: 14, fontWeight: "900" },

  // Settings
  settingsSection: { marginTop: 24 },
  settingsSectionTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  settingIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.elevatedSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  settingIcon: { fontSize: 16 },
  settingLabel: { color: Colors.textPrimary, fontSize: 14, fontWeight: "600" },
  settingValueWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  settingValue: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  settingChevron: { color: Colors.textTertiary, fontSize: 20 },

  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16 },

  // Sign out
  signOutBtn: {
    marginTop: 32,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: "#FF4D4D40",
  },
  signOutText: { color: "#FF4D4D", fontSize: 14, fontWeight: "700" },
  versionText: {
    color: Colors.textTertiary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 16,
  },

  // Tab Bar
  tabBar: {
    flexDirection: "row",
    backgroundColor: Colors.elevatedSurface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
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
  tabIconActive: { backgroundColor: Colors.primary + "28" },
  tabIcon: { fontSize: 18 },
  tabIconBig: { fontSize: 20 },
  tabActiveDot: {
    position: "absolute",
    bottom: 1,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  tabLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  tabLabelActive: { color: Colors.primary, fontWeight: "800" },
});

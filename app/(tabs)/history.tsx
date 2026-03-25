import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";

// ─── Types ────────────────────────────────────────────────────────────────────
interface HistoryEntry {
  id: string;
  name: string;
  icon: string;
  color: string;
  date: string;
  dateRaw: string;
  duration: string;
  volume: string;
  sets: number;
  prs: number;
  exercises: string[];
}

interface WeeklyStat {
  day: string;
  done: boolean;
  label: string;
}

interface MonthStat {
  label: string;
  value: string;
  icon: string;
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

interface HistoryItemProps {
  item: HistoryEntry;
  onPress?: (item: HistoryEntry) => void;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const HISTORY: HistoryEntry[] = [
  {
    id: "h1",
    name: "Push Day A",
    icon: "💪",
    color: "#FF4D4D",
    date: "Today",
    dateRaw: "Wed, 25 Jun",
    duration: "47 min",
    volume: "3,240 kg",
    sets: 18,
    prs: 1,
    exercises: [
      "Bench Press",
      "Overhead Press",
      "DB Bench Press",
      "Lateral Raise",
      "Tricep Extension",
    ],
  },
  {
    id: "h2",
    name: "Leg Day A",
    icon: "🦵",
    color: "#FF9F4D",
    date: "Yesterday",
    dateRaw: "Tue, 24 Jun",
    duration: "58 min",
    volume: "4,100 kg",
    sets: 22,
    prs: 2,
    exercises: [
      "Barbell Squat",
      "Leg Press",
      "Romanian Deadlift",
      "Dumbbell Lunges",
    ],
  },
  {
    id: "h3",
    name: "Pull Day A",
    icon: "🏋️",
    color: "#4D9FFF",
    date: "Mon",
    dateRaw: "Mon, 23 Jun",
    duration: "42 min",
    volume: "2,870 kg",
    sets: 16,
    prs: 0,
    exercises: ["Deadlift", "Barbell Row", "Pull-ups", "DB Row", "Bicep Curl"],
  },
  {
    id: "h4",
    name: "Core Blast",
    icon: "🔥",
    color: "#FF4D9F",
    date: "Sat",
    dateRaw: "Sat, 21 Jun",
    duration: "28 min",
    volume: "420 kg",
    sets: 12,
    prs: 0,
    exercises: ["Plank", "Ab Wheel Rollout", "Hanging Leg Raise", "Push-ups"],
  },
  {
    id: "h5",
    name: "Push Day A",
    icon: "💪",
    color: "#FF4D4D",
    date: "Fri",
    dateRaw: "Fri, 20 Jun",
    duration: "51 min",
    volume: "3,510 kg",
    sets: 20,
    prs: 1,
    exercises: [
      "Bench Press",
      "Overhead Press",
      "DB Bench Press",
      "Cable Fly",
      "Tricep Extension",
    ],
  },
  {
    id: "h6",
    name: "Full Body",
    icon: "⚡",
    color: "#4DFFB4",
    date: "Wed",
    dateRaw: "Wed, 18 Jun",
    duration: "63 min",
    volume: "5,200 kg",
    sets: 26,
    prs: 3,
    exercises: [
      "Barbell Squat",
      "Bench Press",
      "Deadlift",
      "Overhead Press",
      "Pull-ups",
    ],
  },
];

const WEEKLY_STATS: WeeklyStat[] = [
  { day: "M", done: true, label: "Pull" },
  { day: "T", done: true, label: "Legs" },
  { day: "W", done: true, label: "Push" },
  { day: "T", done: false, label: "" },
  { day: "F", done: false, label: "" },
  { day: "S", done: false, label: "" },
  { day: "S", done: false, label: "" },
];

const MONTH_STATS: MonthStat[] = [
  { label: "WORKOUTS", value: "18", icon: "🏅" },
  { label: "VOLUME", value: "24.6k kg", icon: "📦" },
  { label: "AVG TIME", value: "48 min", icon: "⏱" },
  { label: "BEST STREAK", value: "7 days", icon: "🔥" },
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

// ─── History Item ─────────────────────────────────────────────────────────────
function HistoryItem({ item, onPress }: HistoryItemProps) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={styles.historyCard}
        onPressIn={() =>
          Animated.spring(scale, {
            toValue: 0.97,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, {
            toValue: 1,
            friction: 5,
            useNativeDriver: true,
          }).start()
        }
        onPress={() => onPress && onPress(item)}
      >
        <View style={[styles.historyAccent, { backgroundColor: item.color }]} />
        <View style={styles.historyCardInner}>
          <View style={styles.historyLeft}>
            <View
              style={[
                styles.historyIconWrap,
                {
                  backgroundColor: item.color + "20",
                  borderColor: item.color + "40",
                },
              ]}
            >
              <Text style={styles.historyEmoji}>{item.icon}</Text>
            </View>
            <View style={styles.historyInfo}>
              <View style={styles.historyNameRow}>
                <Text style={styles.historyName}>{item.name}</Text>
                {item.prs > 0 && (
                  <View style={styles.prBadge}>
                    <Text style={styles.prBadgeText}>🏆 {item.prs} PR</Text>
                  </View>
                )}
              </View>
              <Text style={styles.historyDate}>{item.dateRaw}</Text>
              <View style={styles.historyMetaRow}>
                <Text style={styles.historyMeta}>⏱ {item.duration}</Text>
                <Text style={styles.historyMetaDot}>·</Text>
                <Text style={styles.historyMeta}>{item.sets} sets</Text>
                <Text style={styles.historyMetaDot}>·</Text>
                <Text style={[styles.historyMeta, { color: item.color }]}>
                  {item.volume}
                </Text>
              </View>
            </View>
          </View>
          <Text style={styles.historyChevron}>›</Text>
        </View>
        <Text style={styles.historyExerciseList} numberOfLines={1}>
          {item.exercises.slice(0, 4).join(" · ")}
          {item.exercises.length > 4 ? ` +${item.exercises.length - 4}` : ""}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ─── History Screen ───────────────────────────────────────────────────────────
export default function HistoryScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("history");
  const [activeFilter, setActiveFilter] = useState<string>("All");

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
    if (tabId === "history") return;
    setActiveTab(tabId);
    if (tabId === "home") router.navigate("/(tabs)/home");
    if (tabId === "workout") router.navigate("/(tabs)/workout");
    if (tabId === "profile") router.navigate("/(tabs)/profile");
  };

  const filters: string[] = ["All", "This Week", "This Month"];
  const totalWorkouts = 18;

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
            <Text style={styles.pageTitle}>History</Text>
            <Text style={styles.pageSubtitle}>Your workout journal</Text>
          </View>
          <View style={styles.totalBubble}>
            <Text style={styles.totalNum}>{totalWorkouts}</Text>
            <Text style={styles.totalLabel}>sessions</Text>
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: contentOpacity }}>
          {/* Weekly heat strip */}
          <View style={styles.weekStrip}>
            <Text style={styles.weekStripLabel}>THIS WEEK</Text>
            <View style={styles.weekDays}>
              {WEEKLY_STATS.map((d, i) => (
                <View key={i} style={styles.weekDayItem}>
                  <View
                    style={[styles.weekDayDot, d.done && styles.weekDayDotDone]}
                  >
                    {d.done && <Text style={styles.weekDayCheck}>✓</Text>}
                  </View>
                  <Text
                    style={[
                      styles.weekDayLabel,
                      d.done && styles.weekDayLabelDone,
                    ]}
                  >
                    {d.day}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Monthly stats row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.statsScroll}
            contentContainerStyle={styles.statsScrollContent}
          >
            {MONTH_STATS.map((s) => (
              <View key={s.label} style={styles.miniStatCard}>
                <Text style={styles.miniStatIcon}>{s.icon}</Text>
                <Text style={styles.miniStatValue}>{s.value}</Text>
                <Text style={styles.miniStatLabel}>{s.label}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Filter pills */}
          <View style={styles.filterRow}>
            {filters.map((f) => (
              <Pressable
                key={f}
                style={[
                  styles.filterPill,
                  activeFilter === f && styles.filterPillActive,
                ]}
                onPress={() => setActiveFilter(f)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    activeFilter === f && styles.filterPillTextActive,
                  ]}
                >
                  {f}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Section label */}
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>WORKOUT LOG</Text>
            <Text style={styles.sectionCount}>{HISTORY.length} sessions</Text>
          </View>

          {/* History list */}
          {HISTORY.map((item) => (
            <HistoryItem
              key={item.id}
              item={item}
              onPress={(i) => console.log("View workout:", i.name)}
            />
          ))}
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
  scrollContent: { paddingHorizontal: 24, paddingBottom: 24 },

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
  totalBubble: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary + "20",
    borderWidth: 1.5,
    borderColor: Colors.primary + "40",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 32,
  },
  totalNum: { color: Colors.primary, fontSize: 22, fontWeight: "900" },
  totalLabel: {
    color: Colors.primary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },

  // Week strip
  weekStrip: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 16,
  },
  weekStripLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  weekDays: { flexDirection: "row", justifyContent: "space-between" },
  weekDayItem: { alignItems: "center", gap: 6 },
  weekDayDot: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  weekDayDotDone: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  weekDayCheck: { fontSize: 14, color: "#fff" },
  weekDayLabel: { color: Colors.textTertiary, fontSize: 10, fontWeight: "600" },
  weekDayLabelDone: { color: Colors.primary, fontWeight: "800" },

  // Mini stats
  statsScroll: { marginHorizontal: -24, marginBottom: 20 },
  statsScrollContent: { paddingHorizontal: 24, gap: 10 },
  miniStatCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minWidth: 110,
    alignItems: "center",
  },
  miniStatIcon: { fontSize: 18, marginBottom: 6 },
  miniStatValue: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 2,
  },
  miniStatLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  // Filters
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 20 },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterPillText: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "700",
  },
  filterPillTextActive: { color: Colors.textPrimary },

  // Section
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  sectionCount: { color: Colors.textTertiary, fontSize: 11, fontWeight: "600" },

  // History card
  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 10,
  },
  historyAccent: { height: 3, width: "100%" },
  historyCardInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  historyLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  historyIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  historyEmoji: { fontSize: 22 },
  historyInfo: { flex: 1 },
  historyNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  historyName: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  prBadge: {
    backgroundColor: "#FFD70020",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  prBadgeText: { color: "#FFD700", fontSize: 9, fontWeight: "800" },
  historyDate: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "500",
    marginBottom: 5,
  },
  historyMetaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  historyMeta: { color: Colors.textSecondary, fontSize: 11, fontWeight: "500" },
  historyMetaDot: { color: Colors.textTertiary, fontSize: 11 },
  historyChevron: {
    color: Colors.textTertiary,
    fontSize: 22,
    fontWeight: "300",
  },
  historyExerciseList: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "400",
    paddingHorizontal: 14,
    paddingBottom: 12,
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
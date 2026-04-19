import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  LayoutChangeEvent,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import GymCalendar from "../../../components/progress/GymCalendar";
import SessionDetailSheet from "../../../components/progress/SessionDetailSheet";
import { layout, sessionRowSt } from "../../../constants/sharedStyles";
import { Colors } from "../../../constants/theme";
import {
  SAMPLE_DASHBOARD,
  SAMPLE_DETAIL,
  SAMPLE_PRS,
  SAMPLE_SESSIONS,
  accentFor,
  fmtDuration,
  fmtRelativeDate,
  fmtVolume,
  iconFor,
} from "../../../services/sampleData";
import type { WorkoutDetail, WorkoutSession } from "../../../types/progress";

// Import the other two screens as plain React components
import ChartsScreen from "./charts";
import HistoryScreen from "./history";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Tab bar config ───────────────────────────────────────────────────────────

const SEGMENTS = ["overview", "history", "charts"] as const;
type Segment = (typeof SEGMENTS)[number];

const LABELS: Record<Segment, string> = {
  overview: "Overview",
  history: "History",
  charts: "Charts",
};

const TAB_SLOT = SCREEN_WIDTH / SEGMENTS.length;
const INDICATOR_WIDTH = TAB_SLOT * 0.38;

// ─── Overview sub-components ──────────────────────────────────────────────────

function SessionRow({
  session,
  isLast,
  onPress,
}: {
  session: WorkoutSession;
  isLast: boolean;
  onPress: () => void;
}) {
  const color = accentFor(session.name);
  const icon = iconFor(session.name);
  return (
    <>
      <Pressable style={sessionRowSt.row} onPress={onPress}>
        <View style={[sessionRowSt.accentBar, { backgroundColor: color }]} />
        <View style={[sessionRowSt.iconBox, { backgroundColor: color + "20" }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={sessionRowSt.name} numberOfLines={1}>
            {session.name}
          </Text>
          <Text style={sessionRowSt.meta}>
            {fmtRelativeDate(session.date)} · {session.durationMinutes} min ·{" "}
            {session.totalSets} sets
          </Text>
          <Text style={sessionRowSt.exercises} numberOfLines={1}>
            {session.exercises.join("  ·  ")}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end", gap: 3 }}>
          <Text style={[sessionRowSt.vol, { color }]}>
            {fmtVolume(session.totalVolumeKg)} kg
          </Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={Colors.textTertiary}
          />
        </View>
      </Pressable>
      {!isLast && <View style={sessionRowSt.divider} />}
    </>
  );
}

// ─── Overview tab content ─────────────────────────────────────────────────────

function OverviewContent({
  onNavigate,
}: {
  onNavigate: (tab: Segment) => void;
}) {
  const [selectedDetail, setSelectedDetail] = useState<WorkoutDetail | null>(
    null,
  );

  // TODO: replace with getDashboardStats() API call when backend is ready
  const stats = SAMPLE_DASHBOARD;

  const dashItems = [
    {
      icon: "barbell-outline" as const,
      label: "Workouts",
      value: `${stats.monthlyWorkoutCount}`,
      sub: "this month",
      color: "#4D9FFF",
    },
    {
      icon: "flame-outline" as const,
      label: "Streak",
      value: `${stats.currentStreak}d`,
      sub: "current",
      color: "#FF6B35",
    },
    {
      icon: "trending-up-outline" as const,
      label: "Volume",
      value: fmtVolume(stats.monthlyVolumeKg),
      sub: "kg total",
      color: Colors.primary,
    },
    {
      icon: "time-outline" as const,
      label: "Avg Time",
      value: fmtDuration(stats.avgDurationSeconds),
      sub: "per session",
      color: "#4DFFB4",
    },
  ];

  const CARD_HALF = (SCREEN_WIDTH - 50) / 2;

  return (
    <>
      <ScrollView
        contentContainerStyle={layout.tabContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Dashboard — GET /api/progress/dashboard (TODO) */}
        <Text style={layout.sectionLabel}>THIS MONTH</Text>
        <View style={ovStyles.grid}>
          {dashItems.map((item) => (
            <View
              key={item.label}
              style={[ovStyles.dashCard, { width: CARD_HALF }]}
            >
              <View
                style={[
                  ovStyles.dashIcon,
                  { backgroundColor: item.color + "20" },
                ]}
              >
                <Ionicons name={item.icon} size={16} color={item.color} />
              </View>
              <Text style={ovStyles.dashValue}>{item.value}</Text>
              <Text style={ovStyles.dashLabel}>{item.label}</Text>
              <Text style={ovStyles.dashSub}>{item.sub}</Text>
            </View>
          ))}
        </View>

        {/* Gym Calendar — AsyncStorage only, no backend */}
        <Text style={[layout.sectionLabel, { marginTop: 20 }]}>
          GYM ATTENDANCE
        </Text>
        <GymCalendar />

        {/* Personal Records */}
        <View style={layout.sectionRow}>
          <Text style={layout.sectionLabel}>PERSONAL RECORDS</Text>
          <Pressable onPress={() => onNavigate("charts")}>
            <Text style={layout.sectionLink}>View charts ›</Text>
          </Pressable>
        </View>
        {SAMPLE_PRS.map((pr) => {
          const color = accentFor(pr.exerciseName);
          return (
            <View
              key={pr.exerciseName}
              style={[ovStyles.prCard, { borderLeftColor: color }]}
            >
              <View
                style={[ovStyles.prIcon, { backgroundColor: color + "20" }]}
              >
                <Ionicons name="trophy-outline" size={16} color={color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ovStyles.prName}>{pr.exerciseName}</Text>
                <Text style={ovStyles.prDetail}>
                  {pr.weightKg} kg × {pr.reps} reps · {fmtRelativeDate(pr.date)}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={[ovStyles.prOrm, { color }]}>
                  {pr.estimatedOneRepMax.toFixed(1)} kg
                </Text>
                <Text style={ovStyles.prOrmLabel}>est. 1RM</Text>
              </View>
            </View>
          );
        })}

        {/* Recent sessions — GET /api/progress/history (TODO) */}
        <View style={layout.sectionRow}>
          <Text style={layout.sectionLabel}>RECENT SESSIONS</Text>
          <Pressable onPress={() => onNavigate("history")}>
            <Text style={layout.sectionLink}>See all ›</Text>
          </Pressable>
        </View>
        <View style={sessionRowSt.card}>
          {SAMPLE_SESSIONS.slice(0, 3).map((s, i) => (
            <SessionRow
              key={s.id}
              session={s}
              isLast={i === 2}
              onPress={() => {
                // TODO: replace with getWorkoutDetail(s.id) when backend is ready
                setSelectedDetail({ ...SAMPLE_DETAIL, id: s.id, name: s.name });
              }}
            />
          ))}
        </View>
      </ScrollView>

      {selectedDetail && (
        <SessionDetailSheet
          detail={selectedDetail}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function ProgressScreen() {
  // Tab positions measured after layout (same pattern as workout tab)
  const [tabCenters, setTabCenters] = useState<number[]>(
    SEGMENTS.map((_, i) => i * TAB_SLOT + TAB_SLOT / 2 - INDICATOR_WIDTH / 2),
  );
  const measured = useRef<(number | undefined)[]>(
    SEGMENTS.map(() => undefined),
  );

  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const goToTab = useCallback((index: number) => {
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
  }, []);

  const onTabLayout = useCallback(
    (index: number) => (event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;
      const center = x + width / 2 - INDICATOR_WIDTH / 2;
      measured.current[index] = center;
      if (measured.current.every((p) => p !== undefined)) {
        setTabCenters([...measured.current] as number[]);
      }
    },
    [],
  );

  // Indicator position slides with the swipe
  const indicatorTranslateX = scrollX.interpolate({
    inputRange: SEGMENTS.map((_, i) => i * SCREEN_WIDTH),
    outputRange: tabCenters,
    extrapolate: "clamp",
  });

  // Per-tab label scale & opacity
  const labelAnims = SEGMENTS.map((_, i) => ({
    scale: scrollX.interpolate({
      inputRange: SEGMENTS.map((_, j) => j * SCREEN_WIDTH),
      outputRange: SEGMENTS.map((_, j) => (j === i ? 1 : 0.8)),
      extrapolate: "clamp",
    }),
    opacity: scrollX.interpolate({
      inputRange: SEGMENTS.map((_, j) => j * SCREEN_WIDTH),
      outputRange: SEGMENTS.map((_, j) => (j === i ? 1 : 0.4)),
      extrapolate: "clamp",
    }),
  }));

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <SafeAreaView style={styles.safe}>
        {/* ── Tab bar — identical spec to workout tab ── */}
        <View
          style={[styles.tabBar, { paddingTop: Platform.OS === "ios" ? 0 : 8 }]}
        >
          <View style={styles.tabsRow}>
            {SEGMENTS.map((seg, i) => (
              <Pressable
                key={seg}
                style={styles.tabBtn}
                onPress={() => goToTab(i)}
                onLayout={onTabLayout(i)}
              >
                <Animated.Text
                  style={[
                    styles.tabText,
                    {
                      transform: [{ scale: labelAnims[i].scale }],
                      opacity: labelAnims[i].opacity,
                    },
                  ]}
                >
                  {LABELS[seg]}
                </Animated.Text>
              </Pressable>
            ))}
          </View>

          <Animated.View
            style={[
              styles.indicator,
              {
                width: INDICATOR_WIDTH,
                transform: [{ translateX: indicatorTranslateX }],
              },
            ]}
          />
        </View>

        {/* ── Paged content ── */}
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={styles.pager}
        >
          {/* Page 0 — Overview */}
          <View style={styles.page}>
            <OverviewContent
              onNavigate={(tab) => goToTab(SEGMENTS.indexOf(tab))}
            />
          </View>

          {/* Page 1 — History */}
          <View style={styles.page}>
            <HistoryScreen />
          </View>

          {/* Page 2 — Charts */}
          <View style={styles.page}>
            <ChartsScreen />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Tab bar + pager styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  safe: { flex: 1 },
  tabBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    position: "relative",
    marginBottom: 4,
  },
  tabsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 40,
    paddingHorizontal: 16,
  },
  tabBtn: { paddingVertical: 8, paddingHorizontal: 4 },
  tabText: { fontSize: 20, fontWeight: "800", color: Colors.text },
  indicator: {
    position: "absolute",
    bottom: 0,
    height: 3,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  pager: { flex: 1 },
  page: { width: SCREEN_WIDTH, flex: 1 },
});

// ─── Overview-specific styles ─────────────────────────────────────────────────

const ovStyles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 4 },
  dashCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
  },
  dashIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  dashValue: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  dashLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 4,
  },
  dashSub: { color: Colors.textSecondary, fontSize: 11, marginTop: 2 },
  prCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    padding: 14,
    marginBottom: 8,
  },
  prIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  prName: { color: Colors.text, fontSize: 14, fontWeight: "700" },
  prDetail: { color: Colors.textTertiary, fontSize: 11, marginTop: 2 },
  prOrm: { fontSize: 13, fontWeight: "800" },
  prOrmLabel: { color: Colors.textTertiary, fontSize: 10, fontWeight: "600" },
});

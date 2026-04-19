import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Easing,
    Pressable,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";
import FavoriteTemplates from "../../../components/home/Favoritetemplates";
import QuickStartSheet from "../../../components/home/Quickstartsheet";
import { ProfileAvatar } from "../../../components/profile/ProfileAvatar";
import TemplateConfirmSheet from "../../../components/workout/TemplateConfirmSheet";
import { Colors } from "../../../constants/theme";
import { useWorkoutStore } from "../../../store/workoutStore";
import { WorkoutTemplate } from "../../../types/workout";

const { width } = Dimensions.get("window");

// ─── Ring dimensions ──────────────────────────────────────────────────────────
const RING_SIZE = Math.min(width * 0.68, 270);
const RING_THICK = 14;
const INNER_SIZE = RING_SIZE - RING_THICK * 2 - 14;

// ─── Segment colors ───────────────────────────────────────────────────────────
const SEG = {
  streak: "#FF6B35",
  workouts: "#4D9FFF",
  volume: Colors.primary,
  avgTime: "#4DFFB4",
};

const WEEK_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

const ACCENT_POOL = [
  "#FF6B35",
  "#4D9FFF",
  Colors.primary,
  "#4DFFB4",
  "#FF4D9F",
  "#FFB84D",
];

// ─── Sample Data ──────────────────────────────────────────────────────────────
const SAMPLE_STATS = {
  streak: 7,
  workoutsThisMonth: 18,
  totalVolumeKg: 24600,
  avgSessionMinutes: 48,
};

const SAMPLE_WEEKLY = [
  { day: "MON", volume: 2870 },
  { day: "TUE", volume: 1950 },
  { day: "WED", volume: 3400 },
  { day: "THU", volume: 1200 },
  { day: "FRI", volume: 3800 },
  { day: "SAT", volume: 2400 },
  { day: "SUN", volume: 4100 },
];

const SAMPLE_RECENT = [
  {
    id: "1",
    name: "Push Day",
    dateLabel: "Today",
    durationMinutes: 47,
    volumeKg: 3240,
    sets: 18,
  },
  {
    id: "2",
    name: "Leg Day",
    dateLabel: "Yesterday",
    durationMinutes: 58,
    volumeKg: 4100,
    sets: 22,
  },
  {
    id: "3",
    name: "Pull Day",
    dateLabel: "Mon",
    durationMinutes: 42,
    volumeKg: 2870,
    sets: 16,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "GOOD MORNING";
  if (h < 17) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

function fmtVolume(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}k`;
  return `${kg}`;
}

function accentFor(name: string): string {
  let h = 0;
  for (const c of name) h = (h << 5) - h + c.charCodeAt(0);
  return ACCENT_POOL[Math.abs(h) % ACCENT_POOL.length];
}

function iconFor(name: string): keyof typeof Ionicons.glyphMap {
  const l = name.toLowerCase();
  if (l.includes("push") || l.includes("chest") || l.includes("press"))
    return "barbell";
  if (l.includes("pull") || l.includes("back") || l.includes("row"))
    return "fitness";
  if (l.includes("leg") || l.includes("squat")) return "walk";
  if (l.includes("core") || l.includes("ab")) return "body";
  if (l.includes("run") || l.includes("cardio")) return "bicycle";
  if (l.includes("full") || l.includes("total")) return "barbell";
  return "barbell";
}

// ─── Animated Stats Ring ──────────────────────────────────────────────────────
function StatsRing() {
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const mountAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, {
      toValue: 1,
      friction: 7,
      tension: 60,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 14000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.022,
          duration: 2600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [pulseAnim, spinAnim, mountAnim]);

  const spinRotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const mountScale = mountAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.82, 1],
  });

  const ringItems = [
    {
      icon: "flame" as const,
      label: "STREAK",
      value: `${SAMPLE_STATS.streak}d`,
      color: SEG.streak,
    },
    {
      icon: "barbell" as const,
      label: "WORKOUTS",
      value: `${SAMPLE_STATS.workoutsThisMonth}`,
      color: SEG.workouts,
    },
    {
      icon: "trending-up" as const,
      label: "VOLUME",
      value: fmtVolume(SAMPLE_STATS.totalVolumeKg),
      color: SEG.volume,
    },
    {
      icon: "time" as const,
      label: "AVG TIME",
      value: `${SAMPLE_STATS.avgSessionMinutes}m`,
      color: SEG.avgTime,
    },
  ];

  return (
    <Animated.View
      style={[
        ringStyles.wrapper,
        { opacity: mountAnim, transform: [{ scale: mountScale }] },
      ]}
    >
      <View style={ringStyles.ringContainer}>
        <Animated.View
          style={[
            ringStyles.ringPulseWrap,
            { transform: [{ scale: pulseAnim }] },
          ]}
        >
          <View
            style={[
              ringStyles.ring,
              {
                borderTopColor: SEG.streak,
                borderRightColor: SEG.workouts,
                borderBottomColor: SEG.volume,
                borderLeftColor: SEG.avgTime,
              },
            ]}
          />
          <Animated.View
            style={[
              ringStyles.shimmer,
              { transform: [{ rotate: spinRotate }] },
            ]}
          />
        </Animated.View>

        <View style={ringStyles.inner}>
          <View style={ringStyles.statsGrid}>
            {ringItems.map((item) => (
              <View key={item.label} style={ringStyles.statCell}>
                <View
                  style={[
                    ringStyles.statIconBg,
                    { backgroundColor: item.color + "22" },
                  ]}
                >
                  <Ionicons name={item.icon} size={12} color={item.color} />
                </View>
                <Text style={ringStyles.statValue}>{item.value}</Text>
                <Text style={ringStyles.statLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={ringStyles.legend}>
        {ringItems.map((item) => (
          <View key={item.label} style={ringStyles.legendItem}>
            <View
              style={[ringStyles.legendDot, { backgroundColor: item.color }]}
            />
            <Text style={ringStyles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

// ─── Weekly Volume Chart ──────────────────────────────────────────────────────
function WeeklyChart() {
  const todayIdx = (new Date().getDay() + 6) % 7;
  const maxVol = Math.max(...SAMPLE_WEEKLY.map((d) => d.volume));

  return (
    <View style={chartStyles.card}>
      <View style={chartStyles.bars}>
        {WEEK_LABELS.map((day, i) => {
          const vol = SAMPLE_WEEKLY[i]?.volume ?? 0;
          const pct = vol / maxVol;
          const isToday = i === todayIdx;
          return (
            <View key={i} style={chartStyles.barCol}>
              <View style={chartStyles.barTrack}>
                <View
                  style={[
                    chartStyles.bar,
                    {
                      height: `${Math.max(pct * 100, 5)}%` as any,
                      backgroundColor: isToday
                        ? Colors.primary
                        : Colors.primary + "55",
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  chartStyles.dayLabel,
                  isToday && chartStyles.dayLabelActive,
                ]}
              >
                {day}
              </Text>
            </View>
          );
        })}
      </View>
      <View style={chartStyles.footer}>
        <Text style={chartStyles.footerStat}>
          Peak:{" "}
          <Text style={{ color: Colors.primary }}>
            {Math.max(...SAMPLE_WEEKLY.map((d) => d.volume)).toLocaleString()}{" "}
            kg
          </Text>
        </Text>
        <Text style={chartStyles.footerStat}>
          Avg:{" "}
          <Text style={{ color: Colors.textSecondary }}>
            {Math.round(
              SAMPLE_WEEKLY.reduce((s, d) => s + d.volume, 0) /
                SAMPLE_WEEKLY.length,
            ).toLocaleString()}{" "}
            kg
          </Text>
        </Text>
      </View>
    </View>
  );
}

// ─── Activity Row ─────────────────────────────────────────────────────────────
function ActivityRow({
  item,
  isLast,
  onPress,
}: {
  item: (typeof SAMPLE_RECENT)[0];
  isLast: boolean;
  onPress: () => void;
}) {
  const color = accentFor(item.name);
  const icon = iconFor(item.name);
  const volStr =
    item.volumeKg >= 1000
      ? `${(item.volumeKg / 1000).toFixed(1)}k kg`
      : `${item.volumeKg} kg`;
  const meta = [
    item.dateLabel,
    `${item.durationMinutes} min`,
    `${item.sets} sets`,
  ].join("  ·  ");

  return (
    <>
      <Pressable style={actStyles.row} onPress={onPress}>
        <View style={[actStyles.accentBar, { backgroundColor: color }]} />
        <View style={[actStyles.iconBox, { backgroundColor: color + "20" }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <View style={actStyles.info}>
          <Text style={actStyles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={actStyles.meta}>{meta}</Text>
        </View>
        <Text style={[actStyles.volume, { color }]}>{volStr}</Text>
        <Ionicons
          name="chevron-forward"
          size={14}
          color={Colors.textTertiary}
        />
      </Pressable>
      {!isLast && <View style={actStyles.divider} />}
    </>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  // Store
  const exercises = useWorkoutStore((s) => s.exercises);
  const templates = useWorkoutStore((s) => s.templates);
  const completedWorkouts = useWorkoutStore((s) => s.completedWorkouts);
  const startRepeatSession = useWorkoutStore((s) => s.startRepeatSession);

  // Sheet state
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [confirmTemplate, setConfirmTemplate] =
    useState<WorkoutTemplate | null>(null);
  const startTemplateSession = useWorkoutStore((s) => s.startTemplateSession);

  const hasLastSession = completedWorkouts.length > 0;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 460,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 9,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleRepeatLast = () => {
    if (!hasLastSession) return;
    startRepeatSession();
    router.push("/active-session" as any);
  };

  const handleTemplateConfirm = () => {
    if (!confirmTemplate) return;
    startTemplateSession(confirmTemplate.id);
    router.push("/active-session" as any);
    setConfirmTemplate(null);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safe}>
        <Animated.ScrollView
          style={{ flex: 1, opacity: fadeAnim }}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ── */}
          <Animated.View
            style={[styles.header, { transform: [{ translateY: slideAnim }] }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{getGreeting()}</Text>
              <Text style={styles.name}>Kimheng</Text>
              <Text style={styles.sub}>Ready to lock in today?</Text>
            </View>
            <Pressable
              onPress={() => router.push("/profile" as any)}
              style={styles.avatarBtn}
            >
              <ProfileAvatar name="Kimheng" imageUri={null} size={48} />
            </Pressable>
          </Animated.View>

          {/* ── Stats Ring ── */}
          <StatsRing />

          {/* ── Quick Start Workout (blank session) ── */}
          <Pressable
            style={styles.startBtn}
            onPress={() => setShowQuickStart(true)}
          >
            {/* dumbbell instead of flash */}
            <Ionicons name="barbell" size={20} color="#fff" />
            <Text style={styles.startBtnText}>START WORKOUT</Text>
          </Pressable>

          {/* ── Secondary Actions ── */}
          <View style={styles.secondaryRow}>
            {/* Start with Template */}
            <Pressable
              style={styles.secBtn}
              onPress={() => router.push("/(tabs)/workout" as any)}
            >
              <Ionicons
                name="copy-outline"
                size={15}
                color={Colors.textSecondary}
              />
              <Text style={styles.secBtnText}>Start with Template</Text>
            </Pressable>

            {/* Last Session — repeats last workout */}
            <Pressable
              style={[styles.secBtn, !hasLastSession && styles.secBtnDisabled]}
              onPress={handleRepeatLast}
              disabled={!hasLastSession}
            >
              <Ionicons
                name="refresh-outline"
                size={15}
                color={
                  hasLastSession ? Colors.textSecondary : Colors.textTertiary
                }
              />
              <Text
                style={[
                  styles.secBtnText,
                  !hasLastSession && styles.secBtnTextDisabled,
                ]}
              >
                Last Session
              </Text>
            </Pressable>
          </View>

          {/* ── Favourite Templates ── */}
          <FavoriteTemplates
            templates={templates}
            exercises={exercises}
            onPress={(t) => setConfirmTemplate(t)}
          />

          {/* ── Weekly Volume ── */}
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>WEEKLY VOLUME</Text>
              <Pressable onPress={() => router.push("/(tabs)/progress" as any)}>
                <Text style={styles.sectionLink}>Details ›</Text>
              </Pressable>
            </View>
            <WeeklyChart />
          </View>

          {/* ── Recent Activity ── */}
          <View style={[styles.section, { marginBottom: 40 }]}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
              <Pressable onPress={() => router.push("/(tabs)/progress" as any)}>
                <Text style={styles.sectionLink}>See all ›</Text>
              </Pressable>
            </View>
            <View style={actStyles.card}>
              {SAMPLE_RECENT.map((item, i) => (
                <ActivityRow
                  key={item.id}
                  item={item}
                  isLast={i === SAMPLE_RECENT.length - 1}
                  onPress={() => router.push("/(tabs)/progress" as any)}
                />
              ))}
            </View>
          </View>
        </Animated.ScrollView>
      </SafeAreaView>

      {/* ── Quick Start Sheet ── */}
      <QuickStartSheet
        visible={showQuickStart}
        onClose={() => setShowQuickStart(false)}
      />

      {/* ── Template Confirm Sheet (from favourites) ── */}
      <TemplateConfirmSheet
        visible={!!confirmTemplate}
        template={confirmTemplate}
        exercises={exercises}
        onConfirm={handleTemplateConfirm}
        onClose={() => setConfirmTemplate(null)}
      />
    </View>
  );
}

// ─── Ring Styles ──────────────────────────────────────────────────────────────
const ringStyles = StyleSheet.create({
  wrapper: { alignItems: "center", marginTop: 4, marginBottom: 20 },
  ringContainer: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  ringPulseWrap: {
    position: "absolute",
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: RING_THICK,
  },
  shimmer: {
    position: "absolute",
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: RING_THICK,
    borderColor: "transparent",
    borderTopColor: "rgba(255,255,255,0.20)",
    borderRightColor: "rgba(255,255,255,0.07)",
  },
  inner: {
    width: INNER_SIZE,
    height: INNER_SIZE,
    borderRadius: INNER_SIZE / 2,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: INNER_SIZE - 12,
    justifyContent: "center",
    gap: 12,
  },
  statCell: { width: (INNER_SIZE - 48) / 2, alignItems: "center", gap: 2 },
  statIconBg: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  statValue: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  statLabel: {
    color: Colors.textTertiary,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
  },
  legend: {
    flexDirection: "row",
    gap: 14,
    marginTop: 14,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
});

// ─── Chart Styles ─────────────────────────────────────────────────────────────
const chartStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 120,
    gap: 6,
    marginBottom: 12,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    gap: 6,
    justifyContent: "flex-end",
  },
  barTrack: { flex: 1, width: "100%", justifyContent: "flex-end" },
  bar: { width: "100%", borderRadius: 5 },
  dayLabel: { color: Colors.textTertiary, fontSize: 10, fontWeight: "600" },
  dayLabelActive: { color: Colors.primary, fontWeight: "800" },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 10,
  },
  footerStat: { color: Colors.textTertiary, fontSize: 11, fontWeight: "600" },
});

// ─── Activity Styles ──────────────────────────────────────────────────────────
const actStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  accentBar: { width: 3, height: 36, borderRadius: 2 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1 },
  name: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 3,
  },
  meta: { color: Colors.textTertiary, fontSize: 11 },
  volume: { fontSize: 13, fontWeight: "800" },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: 69 },
});

// ─── Main Styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  safe: { flex: 1 },
  scroll: { paddingTop: 18, paddingBottom: 110, paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  eyebrow: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2.5,
    marginBottom: 5,
  },
  name: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  sub: { color: Colors.textSecondary, fontSize: 13 },
  avatarBtn: { marginTop: 4 },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: 18,
    marginBottom: 12,
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 5 },
    elevation: 10,
  },
  startBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 3,
  },
  secondaryRow: { flexDirection: "row", gap: 10, marginBottom: 26 },
  secBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secBtnDisabled: { opacity: 0.45 },
  secBtnText: { color: Colors.textSecondary, fontSize: 13, fontWeight: "600" },
  secBtnTextDisabled: { color: Colors.textTertiary },
  section: { marginBottom: 24 },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  sectionLink: { color: Colors.primary, fontSize: 12, fontWeight: "700" },
});

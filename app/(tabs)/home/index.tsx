/**
 * (tabs)/home/index.tsx
 *
 * Home screen — matches the app screenshot.
 *
 * Sections:
 *   1. Greeting + avatar
 *   2. Animated circular ring chart (4 metrics: streak, workouts, volume, avg time)
 *   3. Three workout start modes: blank, from template, last session
 *   4. Favourite Templates (FavoriteTemplates component)
 *   5. Weekly Volume bar chart (from completedWorkouts)
 */

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useMemo, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import FavoriteTemplates from "../../../components/home/Favoritetemplates";
import { ProfileAvatar } from "../../../components/profile/ProfileAvatar";
import SessionRecoveryModal from "../../../components/workout/SessionRecoveryModal";
import { Colors } from "../../../constants/theme";
import {
  SAMPLE_DASHBOARD,
  SAMPLE_SESSIONS,
  accentFor,
  fmtDuration,
  fmtRelativeDate,
  fmtVolume,
  iconFor,
} from "../../../services/sampleData";
import { useProfileStore } from "../../../store/profileStore";
import { useWorkoutStore } from "../../../store/workoutStore";

// ─── Ring chart geometry ──────────────────────────────────────────────────────
const RING_SIZE = 220;
const RING_CENTER = RING_SIZE / 2;
const NUM_SEGS = 80;
const SEG_W = 4;
const SEG_H = 14;
const SEG_TOP = 8;
const PIVOT = RING_CENTER - (SEG_TOP + SEG_H / 2);
const SEG_LEFT = RING_CENTER - SEG_W / 2;

// 4 metrics each get ~90° of the ring, with small gaps
const RING_METRICS = [
  {
    key: "streak",
    color: "#FF6B35",
    label: "STREAK",
    icon: "flame-outline" as const,
  },
  {
    key: "workouts",
    color: "#4D9FFF",
    label: "WORKOUTS",
    icon: "barbell-outline" as const,
  },
  {
    key: "volume",
    color: "#009B8E",
    label: "VOLUME",
    icon: "trending-up-outline" as const,
  },
  {
    key: "avgTime",
    color: "#4DFFB4",
    label: "AVG TIME",
    icon: "time-outline" as const,
  },
];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "GOOD MORNING";
  if (h < 17) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

// ─── Weekly volume data from completed workouts ───────────────────────────────
function buildWeeklyVolume(
  completedWorkouts: { startedAt: number; totalVolume: number }[],
): { day: string; vol: number }[] {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const result = days.map((day) => ({ day, vol: 0 }));
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  completedWorkouts.forEach((w) => {
    const d = new Date(w.startedAt);
    if (d >= startOfWeek) {
      result[d.getDay()].vol += w.totalVolume;
    }
  });
  return result;
}

// ─── Ring segment component ───────────────────────────────────────────────────
function RingChart({
  metrics,
}: {
  metrics: { value: number; max: number; color: string }[];
}) {
  // Each metric gets 1/4 of the ring (80 segs → 20 each), with 2-seg gap
  const SEGS_PER = Math.floor(NUM_SEGS / 4) - 1; // 19 filled segs per metric

  return (
    <View
      style={{
        width: RING_SIZE,
        height: RING_SIZE,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {Array.from({ length: NUM_SEGS }, (_, i) => {
        const quadrant = Math.floor(i / (NUM_SEGS / 4));
        const posInQuad = i % (NUM_SEGS / 4);
        const isGap = posInQuad >= SEGS_PER;
        const metric = metrics[quadrant];
        const pct = Math.min(1, metric.value / metric.max);
        const active = !isGap && posInQuad < Math.floor(pct * SEGS_PER);
        const angleDeg = (i / NUM_SEGS) * 360;

        return (
          <View
            key={i}
            style={{
              position: "absolute",
              width: SEG_W,
              height: SEG_H,
              top: SEG_TOP,
              left: SEG_LEFT,
              borderRadius: SEG_W / 2,
              backgroundColor: active ? metric.color : Colors.border,
              opacity: active ? 1 : 0.25,
              transform: [
                { translateY: PIVOT },
                { rotate: `${angleDeg}deg` },
                { translateY: -PIVOT },
              ],
            }}
          />
        );
      })}
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { profile } = useProfileStore();
  const {
    templates,
    exercises,
    completedWorkouts,
    startBlankSession,
    startRepeatSession,
  } = useWorkoutStore();
  const hasLastSession = completedWorkouts.length > 0;

  const weeklyVol = useMemo(
    () => buildWeeklyVolume(completedWorkouts),
    [completedWorkouts],
  );
  const weeklyMax = Math.max(...weeklyVol.map((d) => d.vol), 1);

  // Recent activity — use real completed workouts if available, else sample data
  const recentSessions = useMemo(() => {
    if (completedWorkouts.length > 0) {
      // Convert CompletedWorkout → WorkoutSession shape for display
      return [...completedWorkouts]
        .sort((a, b) => b.startedAt - a.startedAt)
        .slice(0, 4)
        .map((w) => ({
          id: parseInt(w.id) || Math.random(),
          name: w.name,
          date: new Date(w.startedAt).toISOString().slice(0, 10),
          durationMinutes: Math.round(w.durationSeconds / 60),
          totalVolumeKg: w.totalVolume,
          totalSets: w.totalSets,
          exercises: w.exercises.map((ex) => ex.exercise.name),
        }));
    }
    return SAMPLE_SESSIONS.slice(0, 4);
  }, [completedWorkouts]);

  // Animated scale for START button
  const btnScale = useRef(new Animated.Value(1)).current;
  const pressIn = () =>
    Animated.spring(btnScale, { toValue: 0.97, useNativeDriver: true }).start();
  const pressOut = () =>
    Animated.spring(btnScale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();

  const handleStartBlank = useCallback(() => {
    startBlankSession();
    router.push("/active-session");
  }, [startBlankSession]);

  const handleLastSession = useCallback(() => {
    startRepeatSession();
    router.push("/active-session");
  }, [startRepeatSession]);

  const handleStartTemplate = useCallback(() => {
    router.push("/(tabs)/workout");
  }, []);

  const handleTemplatePress = useCallback((template: any) => {
    // Navigate to workout tab where TemplateConfirmSheet will handle it
    router.push("/(tabs)/workout");
  }, []);

  // Ring metrics — capped at reasonable maxes so ring looks good
  const ringMetrics = [
    {
      value: SAMPLE_DASHBOARD.currentStreak,
      max: 30,
      color: RING_METRICS[0].color,
    },
    {
      value: SAMPLE_DASHBOARD.monthlyWorkoutCount,
      max: 20,
      color: RING_METRICS[1].color,
    },
    {
      value: SAMPLE_DASHBOARD.monthlyVolumeKg / 1000,
      max: 150,
      color: RING_METRICS[2].color,
    },
    {
      value: SAMPLE_DASHBOARD.avgDurationSeconds / 60,
      max: 90,
      color: RING_METRICS[3].color,
    },
  ];

  const firstName = profile?.name?.split(" ")[0] ?? "Athlete";

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* ── Session recovery modal (shown if app crashed during workout) ── */}
      <SessionRecoveryModal />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Greeting ── */}
        <View style={styles.greetingRow}>
          <View style={styles.greetingLeft}>
            <Text style={styles.greetingLabel}>{getGreeting()}</Text>
            <Text style={styles.greetingName}>{firstName}</Text>
            <Text style={styles.greetingSubtitle}>Ready to lock in today?</Text>
          </View>
          <Pressable
            onPress={() => router.push("/profile/view")}
            style={styles.avatarBtn}
          >
            <ProfileAvatar
              name={profile?.name ?? "A"}
              imageUri={profile?.profilePicture ?? null}
              size={48}
            />
          </Pressable>
        </View>

        {/* ── Ring chart ── */}
        <View style={styles.ringSection}>
          <View style={styles.ringOuter}>
            <RingChart metrics={ringMetrics} />

            {/* Center metrics grid */}
            <View style={styles.ringCenter} pointerEvents="none">
              <View style={styles.metricsGrid}>
                {[
                  {
                    icon: RING_METRICS[0].icon,
                    color: RING_METRICS[0].color,
                    value: `${SAMPLE_DASHBOARD.currentStreak}d`,
                    label: "STREAK",
                  },
                  {
                    icon: RING_METRICS[1].icon,
                    color: RING_METRICS[1].color,
                    value: `${SAMPLE_DASHBOARD.monthlyWorkoutCount}`,
                    label: "WORKOUTS",
                  },
                  {
                    icon: RING_METRICS[2].icon,
                    color: RING_METRICS[2].color,
                    value: fmtVolume(SAMPLE_DASHBOARD.monthlyVolumeKg),
                    label: "VOLUME",
                  },
                  {
                    icon: RING_METRICS[3].icon,
                    color: RING_METRICS[3].color,
                    value: fmtDuration(SAMPLE_DASHBOARD.avgDurationSeconds),
                    label: "AVG TIME",
                  },
                ].map((m) => (
                  <View key={m.label} style={styles.metricItem}>
                    <View
                      style={[
                        styles.metricIcon,
                        { backgroundColor: m.color + "20" },
                      ]}
                    >
                      <Ionicons name={m.icon} size={13} color={m.color} />
                    </View>
                    <Text style={styles.metricValue}>{m.value}</Text>
                    <Text style={styles.metricLabel}>{m.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            {RING_METRICS.map((m) => (
              <View key={m.key} style={styles.legendItem}>
                <View
                  style={[styles.legendDot, { backgroundColor: m.color }]}
                />
                <Text style={styles.legendLabel}>{m.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Primary CTA ── */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            style={styles.startBtn}
            onPressIn={pressIn}
            onPressOut={pressOut}
            onPress={handleStartBlank}
          >
            <Ionicons name="barbell" size={20} color="#fff" />
            <Text style={styles.startBtnText}>START WORKOUT</Text>
          </Pressable>
        </Animated.View>

        {/* ── Secondary start modes ── */}
        <View style={styles.secondaryRow}>
          <Pressable style={styles.secondaryBtn} onPress={handleStartTemplate}>
            <Ionicons
              name="copy-outline"
              size={16}
              color={Colors.textSecondary}
            />
            <Text style={styles.secondaryBtnText}>Start with Template</Text>
          </Pressable>
          <Pressable
            style={[
              styles.secondaryBtn,
              !hasLastSession && styles.secondaryBtnDisabled,
            ]}
            onPress={hasLastSession ? handleLastSession : undefined}
          >
            <Ionicons
              name="refresh-outline"
              size={16}
              color={
                hasLastSession ? Colors.textSecondary : Colors.textTertiary
              }
            />
            <Text
              style={[
                styles.secondaryBtnText,
                !hasLastSession && { color: Colors.textTertiary },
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
          onPress={handleTemplatePress}
        />

        {/* ── Weekly Volume chart ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>WEEKLY VOLUME</Text>
          <Pressable onPress={() => router.push("/(tabs)/progress")}>
            <Text style={styles.sectionLink}>Details ›</Text>
          </Pressable>
        </View>

        <View style={styles.weeklyCard}>
          <View style={styles.weeklyChart}>
            {weeklyVol.map((d) => {
              const pct = d.vol / weeklyMax;
              const isToday =
                d.day ===
                ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
                  new Date().getDay()
                ];
              return (
                <View key={d.day} style={styles.weeklyBarCol}>
                  <View style={styles.weeklyBarTrack}>
                    <View
                      style={[
                        styles.weeklyBarFill,
                        {
                          height: `${Math.max(pct * 100, 4)}%` as any,
                          backgroundColor: isToday
                            ? Colors.primary
                            : Colors.primary + "55",
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.weeklyDayLabel,
                      isToday && { color: Colors.primary, fontWeight: "700" },
                    ]}
                  >
                    {d.day}
                  </Text>
                  {d.vol > 0 && (
                    <Text style={styles.weeklyVolLabel}>
                      {fmtVolume(d.vol)}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>

          {weeklyVol.every((d) => d.vol === 0) && (
            <View style={styles.weeklyEmpty}>
              <Text style={styles.weeklyEmptyText}>
                Complete a workout this week to see your volume
              </Text>
            </View>
          )}
        </View>

        {/* ── Recent Activity ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
          <Pressable onPress={() => router.push("/(tabs)/progress")}>
            <Text style={styles.sectionLink}>See all ›</Text>
          </Pressable>
        </View>

        <View style={styles.recentCard}>
          {recentSessions.length === 0 ? (
            <View style={styles.recentEmpty}>
              <Ionicons
                name="barbell-outline"
                size={28}
                color={Colors.textTertiary}
              />
              <Text style={styles.recentEmptyText}>
                No workouts yet — start your first session!
              </Text>
            </View>
          ) : (
            recentSessions.map((session, i) => {
              const color = accentFor(session.name);
              const icon = iconFor(session.name);
              const isLast = i === recentSessions.length - 1;
              return (
                <View key={session.id}>
                  <View style={styles.recentRow}>
                    {/* Icon */}
                    <View
                      style={[
                        styles.recentIconBox,
                        { backgroundColor: color + "20" },
                      ]}
                    >
                      <Ionicons name={icon} size={18} color={color} />
                    </View>

                    {/* Info */}
                    <View style={styles.recentInfo}>
                      <Text style={styles.recentName} numberOfLines={1}>
                        {session.name}
                      </Text>
                      <Text style={styles.recentMeta}>
                        {fmtRelativeDate(session.date)} ·{" "}
                        {session.durationMinutes} min · {session.totalSets} sets
                      </Text>
                      <Text style={styles.recentExercises} numberOfLines={1}>
                        {session.exercises.slice(0, 3).join("  ·  ")}
                        {session.exercises.length > 3
                          ? `  +${session.exercises.length - 3}`
                          : ""}
                      </Text>
                    </View>

                    {/* Volume */}
                    <View style={styles.recentRight}>
                      <Text style={[styles.recentVol, { color }]}>
                        {fmtVolume(session.totalVolumeKg)} kg
                      </Text>
                      <View
                        style={[
                          styles.recentAccentBar,
                          { backgroundColor: color },
                        ]}
                      />
                    </View>
                  </View>
                  {!isLast && <View style={styles.recentDivider} />}
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: Platform.OS === "ios" ? 120 : 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 8 : 16,
  },

  // ── Greeting ──
  greetingRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  greetingLeft: { flex: 1 },
  greetingLabel: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 2,
  },
  greetingName: {
    color: Colors.text,
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  greetingSubtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: "400",
    marginTop: 4,
  },
  avatarBtn: { marginTop: 4 },

  // ── Ring ──
  ringSection: { alignItems: "center", marginBottom: 24 },
  ringOuter: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  ringCenter: {
    position: "absolute",
    width: 140,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: 136,
    gap: 8,
    justifyContent: "center",
  },
  metricItem: { alignItems: "center", width: 58, gap: 2 },
  metricIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  metricValue: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  metricLabel: {
    color: Colors.textTertiary,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  // ── Start Workout ──
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: 19,
    marginBottom: 12,
    shadowColor: Colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 5 },
    elevation: 10,
  },
  startBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 2,
  },

  // ── Secondary modes ──
  secondaryRow: { flexDirection: "row", gap: 10, marginBottom: 28 },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 14,
  },
  secondaryBtnDisabled: { opacity: 0.5 },
  secondaryBtnText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },

  // ── Section header ──
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  sectionLink: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // ── Weekly chart ──
  weeklyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 28, // ← spacing before Recent Activity
  },
  weeklyChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 160, // ← increased from 100
    gap: 6,
  },
  weeklyBarCol: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  weeklyBarTrack: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
    borderRadius: 6,
    overflow: "hidden",
  },
  weeklyBarFill: {
    width: "100%",
    borderRadius: 6,
    minHeight: 4,
  },
  weeklyDayLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "600",
  },
  weeklyVolLabel: {
    color: Colors.textTertiary,
    fontSize: 8,
    fontWeight: "600",
  },
  weeklyEmpty: {
    paddingTop: 12,
    alignItems: "center",
  },
  weeklyEmptyText: {
    color: Colors.textTertiary,
    fontSize: 12,
    textAlign: "center",
  },

  // ── Recent Activity ──
  recentCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  recentEmpty: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 10,
    paddingHorizontal: 20,
  },
  recentEmptyText: {
    color: Colors.textTertiary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  recentIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  recentInfo: { flex: 1 },
  recentName: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  recentMeta: {
    color: Colors.textTertiary,
    fontSize: 11,
    marginBottom: 2,
  },
  recentExercises: {
    color: Colors.textTertiary,
    fontSize: 10,
  },
  recentRight: {
    alignItems: "flex-end",
    gap: 5,
  },
  recentVol: {
    fontSize: 12,
    fontWeight: "800",
  },
  recentAccentBar: {
    width: 28,
    height: 3,
    borderRadius: 2,
  },
  recentDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 66,
  },
});

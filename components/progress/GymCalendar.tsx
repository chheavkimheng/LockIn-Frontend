/**
 * GymCalendar.tsx — Updated
 *
 * Calendar Workout History View (new special feature).
 *
 * Changes from original:
 *  - Tapping a day that has a completed workout opens a mini detail sheet
 *  - Workout days from workoutStore.completedWorkouts show coloured dots
 *  - Manual gym attendance (AsyncStorage) still works as before
 *  - Two dot types: primary dot = attended, accent dot = has workout data
 *
 * Special Feature: Calendar Workout History View
 *   Monthly calendar with dots on dates where workouts were completed.
 *   Tapping a dot opens the workout detail.
 */

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { MONTH_NAMES } from "../../services/sampleData";
import { useWorkoutStore } from "../../store/workoutStore";
import type { WorkoutDetail } from "../../types/progress";
import SessionDetailSheet from "./SessionDetailSheet";

const STORAGE_KEY = "gym_attendance_days";
const DAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function toKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function firstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function GymCalendar() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const completedWorkouts = useWorkoutStore((s) => s.completedWorkouts);

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [markedDays, setMarkedDays] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<WorkoutDetail | null>(
    null,
  );

  // ── Load stored attendance ──
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setMarkedDays(new Set(JSON.parse(raw) as string[]));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const persist = useCallback((days: Set<string>) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...days])).catch(
      () => {},
    );
  }, []);

  const toggleDay = useCallback(
    (key: string, isFuture: boolean) => {
      if (isFuture) return;
      setMarkedDays((prev) => {
        const next = new Set(prev);
        if (next.has(key)) {
          next.delete(key);
        } else {
          next.add(key);
        }
        persist(next);
        return next;
      });
    },
    [persist],
  );

  // ── Build workout lookup map: "YYYY-MM-DD" → completed workout ──────────────
  const workoutByDate = useMemo(() => {
    const map = new Map<string, (typeof completedWorkouts)[0]>();
    completedWorkouts.forEach((w) => {
      const d = new Date(w.startedAt);
      const key = toKey(d);
      // Keep the most recent workout per day
      const existing = map.get(key);
      if (!existing || existing.startedAt < w.startedAt) {
        map.set(key, w);
      }
    });
    return map;
  }, [completedWorkouts]);

  // ── Month navigation ──
  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
    setShowYearPicker(false);
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
    setShowYearPicker(false);
  };

  // ── Tap a day ──
  const handleDayPress = useCallback(
    (key: string, isFuture: boolean) => {
      if (isFuture) return;
      const workout = workoutByDate.get(key);
      if (workout) {
        // Build a WorkoutDetail from completed workout data
        const detail: WorkoutDetail = {
          id: parseInt(workout.id) || 0,
          name: workout.name,
          date: key,
          durationMinutes: Math.round(workout.durationSeconds / 60),
          totalVolumeKg: workout.totalVolume,
          totalSets: workout.totalSets,
          exercises: workout.exercises.map((ex) => ex.exercise.name),
          exerciseDetails: workout.exercises.map((ex, i) => ({
            exerciseId: i,
            name: ex.exercise.name,
            estimatedOneRepMax: null,
            sets: ex.sets
              .filter((s) => s.logged)
              .map((s) => ({
                reps: parseInt(s.reps) || 0,
                weightKg: parseFloat(s.weight) || 0,
              })),
          })),
        };
        setSelectedDetail(detail);
      } else {
        toggleDay(key, isFuture);
      }
    },
    [workoutByDate, toggleDay],
  );

  // ── Build grid ──
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfWeek(year, month);
  const totalCells = Math.ceil((startOffset + totalDays) / 7) * 7;

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const markedInMonth = [...markedDays].filter((k) =>
    k.startsWith(monthPrefix),
  ).length;
  const workoutsInMonth = [...workoutByDate.keys()].filter((k) =>
    k.startsWith(monthPrefix),
  ).length;

  // ── Streak (from attendance marks) ──
  const streak = useMemo(() => {
    let count = 0;
    const cur = new Date(today);
    while (markedDays.has(toKey(cur))) {
      count++;
      cur.setDate(cur.getDate() - 1);
    }
    return count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markedDays]);

  return (
    <>
      <View style={styles.container}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <Pressable style={styles.navBtn} onPress={prevMonth}>
            <Ionicons name="chevron-back" size={18} color={Colors.text} />
          </Pressable>
          <Pressable
            style={styles.monthYearBtn}
            onPress={() => setShowYearPicker((v) => !v)}
          >
            <Text style={styles.monthYearText}>
              {MONTH_NAMES[month]} {year}
            </Text>
            <Ionicons
              name={showYearPicker ? "chevron-up" : "chevron-down"}
              size={13}
              color={Colors.textTertiary}
            />
          </Pressable>
          <Pressable style={styles.navBtn} onPress={nextMonth}>
            <Ionicons name="chevron-forward" size={18} color={Colors.text} />
          </Pressable>
        </View>

        {showYearPicker && (
          <View style={styles.yearPicker}>
            <Pressable
              style={styles.yearBtn}
              onPress={() => setYear((y) => y - 1)}
            >
              <Ionicons name="remove" size={16} color={Colors.textSecondary} />
            </Pressable>
            <Text style={styles.yearPickerText}>{year}</Text>
            <Pressable
              style={styles.yearBtn}
              onPress={() => setYear((y) => y + 1)}
            >
              <Ionicons name="add" size={16} color={Colors.textSecondary} />
            </Pressable>
          </View>
        )}

        {/* ── Stats ── */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{markedInMonth}</Text>
            <Text style={styles.statLabel}>Attended</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: Colors.primary }]}>
              {workoutsInMonth}
            </Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: "#FF6B35" }]}>
              {streak}
            </Text>
            <Text style={styles.statLabel}>Streak</Text>
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: Colors.primary }]}
            />
            <Text style={styles.legendText}>Attended</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#4D9FFF" }]} />
            <Text style={styles.legendText}>Workout logged</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator
            color={Colors.primary}
            style={{ paddingVertical: 24 }}
          />
        ) : (
          <>
            {/* Day headers */}
            <View style={styles.dayHeaderRow}>
              {DAY_HEADERS.map((d) => (
                <Text key={d} style={styles.dayHeaderText}>
                  {d}
                </Text>
              ))}
            </View>

            {/* Day grid */}
            <View style={styles.grid}>
              {Array.from({ length: totalCells }).map((_, idx) => {
                const dayNum = idx - startOffset + 1;
                const isInMonth = dayNum >= 1 && dayNum <= totalDays;

                if (!isInMonth)
                  return <View key={idx} style={styles.dayCell} />;

                const cellDate = new Date(year, month, dayNum);
                cellDate.setHours(0, 0, 0, 0);
                const key = toKey(cellDate);
                const isToday = cellDate.getTime() === today.getTime();
                const isFuture = cellDate.getTime() > today.getTime();
                const isMarked = markedDays.has(key);
                const hasWorkout = workoutByDate.has(key);

                return (
                  <Pressable
                    key={key}
                    style={[styles.dayCell, isFuture && styles.dayCellFuture]}
                    onPress={() => handleDayPress(key, isFuture)}
                    disabled={isFuture}
                  >
                    <View
                      style={[
                        styles.dayInner,
                        isMarked && styles.dayInnerMarked,
                        hasWorkout && !isMarked && styles.dayInnerWorkout,
                        isToday &&
                          !isMarked &&
                          !hasWorkout &&
                          styles.dayInnerToday,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isMarked && styles.dayTextMarked,
                          hasWorkout && !isMarked && styles.dayTextWorkout,
                          isToday &&
                            !isMarked &&
                            !hasWorkout &&
                            styles.dayTextToday,
                          isFuture && styles.dayTextFuture,
                        ]}
                      >
                        {dayNum}
                      </Text>
                    </View>
                    {/* Workout dot indicator */}
                    {hasWorkout && isMarked && (
                      <View style={styles.workoutDot} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        <Text style={styles.hint}>
          Tap a day to mark attendance · Tap a workout day to view details
        </Text>
      </View>

      {/* ── Workout detail modal ── */}
      {selectedDetail && (
        <SessionDetailSheet
          detail={selectedDetail}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const CELL_SIZE = 40;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  monthYearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.background,
  },
  monthYearText: { color: Colors.text, fontSize: 16, fontWeight: "800" },
  yearPicker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingVertical: 10,
    marginBottom: 12,
  },
  yearBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  yearPickerText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "900",
    minWidth: 52,
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    marginBottom: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  statItem: { alignItems: "center", gap: 2 },
  statValue: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  statLabel: { color: Colors.textTertiary, fontSize: 10, fontWeight: "600" },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    alignSelf: "stretch",
  },

  legendRow: {
    flexDirection: "row",
    gap: 16,
    justifyContent: "center",
    paddingBottom: 8,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: Colors.textTertiary, fontSize: 10, fontWeight: "600" },

  dayHeaderRow: { flexDirection: "row", marginBottom: 4 },
  dayHeaderText: {
    flex: 1,
    textAlign: "center",
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  dayCell: {
    width: `${100 / 7}%` as any,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  dayCellFuture: { opacity: 0.25 },
  dayInner: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  dayInnerMarked: { backgroundColor: Colors.primary },
  dayInnerWorkout: {
    backgroundColor: "#4D9FFF20",
    borderWidth: 1.5,
    borderColor: "#4D9FFF",
  },
  dayInnerToday: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  dayText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 30,
  },
  dayTextMarked: { color: "#fff", fontWeight: "700" },
  dayTextWorkout: { color: "#4D9FFF", fontWeight: "700" },
  dayTextToday: { color: Colors.primary, fontWeight: "700" },
  dayTextFuture: { color: Colors.textTertiary },
  workoutDot: {
    position: "absolute",
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#4D9FFF",
  },
  hint: {
    color: Colors.textTertiary,
    fontSize: 10,
    textAlign: "center",
    marginTop: 4,
  },
});

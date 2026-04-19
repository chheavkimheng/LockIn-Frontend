/* eslint-disable no-unused-expressions */
/**
 * GymCalendar.tsx
 *
 * Real monthly calendar. Users tap days to mark gym attendance.
 * Data is stored locally in AsyncStorage — no backend required.
 *
 * Features:
 *  - Navigate months with ← / → arrows
 *  - Tap the "Month Year" header to open a year picker (+/−)
 *  - Tapping a past or today cell toggles the gym mark
 *  - Future dates are non-interactive and visually dimmed
 *  - Today gets a ring border
 *  - Marked days fill with Colors.primary
 */

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { MONTH_NAMES } from "../../services/sampleData";

const STORAGE_KEY = "gym_attendance_days"; // stores string[] of "YYYY-MM-DD"
const DAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ─── helpers ──────────────────────────────────────────────────────────────────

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
  return new Date(year, month, 1).getDay(); // 0=Sun
}

// ─── component ────────────────────────────────────────────────────────────────

export default function GymCalendar() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [markedDays, setMarkedDays] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showYearPicker, setShowYearPicker] = useState(false);

  // ── load stored days ──
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setMarkedDays(new Set(JSON.parse(raw) as string[]));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── persist helper ──
  const persist = useCallback((days: Set<string>) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...days])).catch(
      () => {},
    );
  }, []);

  // ── toggle a day ──
  const toggleDay = useCallback(
    (key: string, isFuture: boolean) => {
      if (isFuture) return;
      setMarkedDays((prev) => {
        const next = new Set(prev);
        next.has(key) ? next.delete(key) : next.add(key);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  // ── month navigation ──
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

  // ── build calendar grid ──
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfWeek(year, month);
  const totalCells = Math.ceil((startOffset + totalDays) / 7) * 7;

  // Stats for selected month
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const markedInMonth = [...markedDays].filter((k) =>
    k.startsWith(monthPrefix),
  ).length;

  return (
    <View style={styles.container}>
      {/* ── Calendar header ── */}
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

      {/* ── Year picker (inline) ── */}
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

      {/* ── Stats row ── */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{markedInMonth}</Text>
          <Text style={styles.statLabel}>This month</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: "#FF6B35" }]}>
            {markedDays.size}
          </Text>
          <Text style={styles.statLabel}>Total days</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: Colors.primary }]}>
            {(() => {
              // current streak ending today
              let count = 0;
              const cur = new Date(today);
              while (markedDays.has(toKey(cur))) {
                count++;
                cur.setDate(cur.getDate() - 1);
              }
              return count;
            })()}
          </Text>
          <Text style={styles.statLabel}>Streak</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          color={Colors.primary}
          style={{ paddingVertical: 24 }}
        />
      ) : (
        <>
          {/* ── Day-of-week headers ── */}
          <View style={styles.dayHeaderRow}>
            {DAY_HEADERS.map((d) => (
              <Text key={d} style={styles.dayHeaderText}>
                {d}
              </Text>
            ))}
          </View>

          {/* ── Day grid ── */}
          <View style={styles.grid}>
            {Array.from({ length: totalCells }).map((_, idx) => {
              const dayNum = idx - startOffset + 1;
              const isInMonth = dayNum >= 1 && dayNum <= totalDays;

              if (!isInMonth) {
                return <View key={idx} style={styles.dayCell} />;
              }

              const cellDate = new Date(year, month, dayNum);
              cellDate.setHours(0, 0, 0, 0);
              const key = toKey(cellDate);
              const isToday = cellDate.getTime() === today.getTime();
              const isFuture = cellDate.getTime() > today.getTime();
              const isMarked = markedDays.has(key);

              return (
                <Pressable
                  key={key}
                  style={[
                    styles.dayCell,
                    isMarked && styles.dayCellMarked,
                    isToday && !isMarked && styles.dayCellToday,
                    isFuture && styles.dayCellFuture,
                  ]}
                  onPress={() => toggleDay(key, isFuture)}
                  disabled={isFuture}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isMarked && styles.dayTextMarked,
                      isToday && !isMarked && styles.dayTextToday,
                      isFuture && styles.dayTextFuture,
                    ]}
                  >
                    {dayNum}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <Text style={styles.hint}>Tap a day to mark your gym session</Text>
    </View>
  );
}

// ─── styles ───────────────────────────────────────────────────────────────────

const CELL_SIZE = 38;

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
  monthYearText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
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
    marginBottom: 12,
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
  dayHeaderRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  dayHeaderText: {
    flex: 1,
    textAlign: "center",
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 8,
  },
  dayCell: {
    width: `${100 / 7}%` as any,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  dayCellMarked: {
    // The inner dot handles the fill
  },
  dayCellToday: {},
  dayCellFuture: { opacity: 0.25 },
  dayText: {
    width: 30,
    height: 30,
    textAlign: "center",
    lineHeight: 30,
    borderRadius: 15,
    color: Colors.text,
    fontSize: 13,
    fontWeight: "500",
    overflow: "hidden",
  },
  dayTextMarked: {
    backgroundColor: Colors.primary,
    color: "#fff",
    fontWeight: "700",
  },
  dayTextToday: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    color: Colors.primary,
    fontWeight: "700",
  },
  dayTextFuture: {
    color: Colors.textTertiary,
  },
  hint: {
    color: Colors.textTertiary,
    fontSize: 10,
    textAlign: "center",
    marginTop: 4,
  },
});

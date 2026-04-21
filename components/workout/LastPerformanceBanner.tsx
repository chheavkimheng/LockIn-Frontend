/**
 * LastPerformanceBanner.tsx
 *
 * Read-only banner showing the user's performance from their most recent
 * session containing this exercise. Sits above the set logging rows so
 * the user can reference it while logging new sets.
 *
 * Mirrors the `lastPerformance` field from WorkoutExerciseResponse.
 */

import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import { fmtRelativeDate } from "../../services/sampleData";
import { LastPerformance } from "../../types/workout";

interface Props {
  lastPerformance: LastPerformance;
  exerciseColor: string;
}

export default function LastPerformanceBanner({
  lastPerformance,
  exerciseColor,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  const displaySets = expanded
    ? lastPerformance.sets
    : lastPerformance.sets.slice(0, 3);

  const hasMore = lastPerformance.sets.length > 3;

  return (
    <Pressable
      style={[styles.container, { borderColor: exerciseColor + "30" }]}
      onPress={() => hasMore && setExpanded((v) => !v)}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View
          style={[styles.iconWrap, { backgroundColor: exerciseColor + "20" }]}
        >
          <Ionicons name="time-outline" size={12} color={exerciseColor} />
        </View>
        <Text style={[styles.headerLabel, { color: exerciseColor }]}>
          Last time
        </Text>
        <Text style={styles.dateText}>
          {fmtRelativeDate(lastPerformance.date)}
        </Text>
        {hasMore && (
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={12}
            color={Colors.textTertiary}
          />
        )}
      </View>

      {/* Set rows */}
      <View style={styles.setsRow}>
        {displaySets.map((set, i) => (
          <View key={i} style={styles.setChip}>
            <Text style={styles.setNum}>{set.setNumber}</Text>
            <Text style={styles.setData}>
              {set.weightKg > 0 ? `${set.weightKg}kg` : "BW"}
              <Text style={styles.setRep}> ×{set.reps}</Text>
            </Text>
          </View>
        ))}
        {!expanded && hasMore && (
          <View style={styles.moreChip}>
            <Text style={styles.moreText}>
              +{lastPerformance.sets.length - 3}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 12,
    marginTop: 8,
    backgroundColor: Colors.background,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconWrap: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  headerLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    flex: 1,
  },
  dateText: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "500",
  },
  setsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  setChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  setNum: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "700",
    minWidth: 10,
  },
  setData: {
    color: Colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
  setRep: {
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  moreChip: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
  },
  moreText: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
  },
});

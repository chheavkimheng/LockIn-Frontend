import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { useWorkoutStore } from "../../store/workoutStore";
import { ExerciseCategory, SessionExercise } from "../../types/workout";
import LastPerformanceBanner from "./LastPerformanceBanner";
import SetRow from "./SetRow";
import SuggestionCard from "./SuggestionCard";

interface Props {
  sessionExercise: SessionExercise;
  exerciseIndex: number;
  // category is passed so active-session.tsx can look up the correct rest time
  // from preferences.restTimes[category] without needing to re-read the exercise.
  onLogSet: (category: ExerciseCategory) => void;
}

export default function ActiveExerciseCard({
  sessionExercise,
  exerciseIndex,
  onLogSet,
}: Props) {
  const { exercise, sets, collapsed, notes, suggestion, lastPerformance } =
    sessionExercise;
  const {
    toggleExerciseCollapsed,
    addSet,
    deleteSet,
    updateSet,
    logSet,
    unlogSet,
    updateExerciseNotes,
    removeExerciseFromSession,
  } = useWorkoutStore();

  const collapseAnim = useRef(new Animated.Value(collapsed ? 0 : 1)).current;
  const loggedCount = sets.filter((s) => s.logged).length;
  const progress = sets.length > 0 ? loggedCount / sets.length : 0;

  useEffect(() => {
    Animated.spring(collapseAnim, {
      toValue: collapsed ? 0 : 1,
      friction: 9,
      useNativeDriver: false,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsed]);

  const contentMaxHeight = collapseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 2000],
  });

  return (
    <View style={styles.card}>
      <View style={[styles.accentBar, { backgroundColor: exercise.color }]} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <Pressable onPress={() => toggleExerciseCollapsed(exerciseIndex)}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: exercise.color + "20" },
            ]}
          >
            <Ionicons name="barbell-outline" size={20} color={exercise.color} />
          </View>
        </Pressable>

        <Pressable
          style={styles.titleArea}
          onPress={() => toggleExerciseCollapsed(exerciseIndex)}
        >
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{exercise.muscle}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>
              {loggedCount}/{sets.length} sets
            </Text>
            {/* Trend badge in header when collapsed */}
            {collapsed && suggestion && (
              <View
                style={[
                  styles.headerTrendBadge,
                  {
                    backgroundColor:
                      suggestion.trend === "IMPROVING"
                        ? "#2ECC7118"
                        : suggestion.trend === "DECLINING"
                          ? "#E74C3C18"
                          : "#F39C1218",
                  },
                ]}
              >
                <Ionicons
                  name={
                    suggestion.trend === "IMPROVING"
                      ? "trending-up"
                      : suggestion.trend === "DECLINING"
                        ? "trending-down"
                        : "remove"
                  }
                  size={9}
                  color={
                    suggestion.trend === "IMPROVING"
                      ? "#2ECC71"
                      : suggestion.trend === "DECLINING"
                        ? "#E74C3C"
                        : "#F39C12"
                  }
                />
              </View>
            )}
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: exercise.color,
                },
              ]}
            />
          </View>
        </Pressable>

        <View style={styles.headerRight}>
          <Pressable
            style={styles.removeBtn}
            onPress={() => removeExerciseFromSession(exerciseIndex)}
          >
            <Ionicons
              name="close-circle-outline"
              size={20}
              color={Colors.textTertiary}
            />
          </Pressable>
          <Pressable
            style={styles.collapseBtn}
            onPress={() => toggleExerciseCollapsed(exerciseIndex)}
          >
            <Ionicons
              name={collapsed ? "chevron-down" : "chevron-up"}
              size={18}
              color={Colors.textTertiary}
            />
          </Pressable>
        </View>
      </View>

      {/* ── Collapsible content ── */}
      <Animated.View
        style={{ maxHeight: contentMaxHeight, overflow: "hidden" }}
      >
        {/* ── Last Performance Banner ── */}
        {lastPerformance && lastPerformance.sets.length > 0 && (
          <LastPerformanceBanner
            lastPerformance={lastPerformance}
            exerciseColor={exercise.color}
          />
        )}

        {/* ── Suggestion Card ── */}
        {suggestion && <SuggestionCard suggestion={suggestion} />}

        {/* ── Set column headers ── */}
        <View style={styles.setHeaders}>
          <View style={{ width: 32 }} />
          <Text
            style={[styles.setHeaderText, { flex: 1, textAlign: "center" }]}
          >
            WEIGHT
          </Text>
          <Text
            style={[styles.setHeaderText, { flex: 1, textAlign: "center" }]}
          >
            REPS
          </Text>
          <Text
            style={[styles.setHeaderText, { width: 52, textAlign: "center" }]}
          >
            RIR
          </Text>
          <View style={{ width: 36 }} />
        </View>

        {sets.map((set, idx) => (
          <React.Fragment key={set.id}>
            {idx > 0 && <View style={styles.divider} />}
            <SetRow
              set={set}
              index={idx}
              // Pre-fill first set with suggested values (user can override)
              defaultWeight={
                idx === 0 && suggestion && !set.logged
                  ? String(suggestion.suggestedWeightKg)
                  : undefined
              }
              defaultReps={
                idx === 0 && suggestion && !set.logged
                  ? String(suggestion.suggestedReps)
                  : undefined
              }
              onLog={() => {
                logSet(exerciseIndex, set.id);
                // Pass the exercise category so the parent can start the rest
                // timer with the duration the user configured for that category.
                onLogSet(exercise.category);
              }}
              onUnlog={() => unlogSet(exerciseIndex, set.id)}
              onUpdate={(field, value) =>
                updateSet(exerciseIndex, set.id, field, value)
              }
              onDelete={() => deleteSet(exerciseIndex, set.id)}
            />
          </React.Fragment>
        ))}

        {/* ── Notes ── */}
        <View style={styles.notesWrap}>
          <Ionicons
            name="document-text-outline"
            size={14}
            color={Colors.textTertiary}
          />
          <TextInput
            style={styles.notesInput}
            placeholder="Add note…"
            placeholderTextColor={Colors.textTertiary}
            value={notes}
            onChangeText={(v) => updateExerciseNotes(exerciseIndex, v)}
            multiline
          />
        </View>

        {/* ── Add set ── */}
        <Pressable
          style={styles.addSetBtn}
          onPress={() => addSet(exerciseIndex)}
        >
          <Ionicons name="add" size={16} color={Colors.primary} />
          <Text style={styles.addSetText}>ADD SET</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
    overflow: "hidden",
  },
  accentBar: { height: 3 },
  header: { flexDirection: "row", alignItems: "center", padding: 14, gap: 10 },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  titleArea: { flex: 1, gap: 3 },
  exerciseName: { color: Colors.text, fontSize: 15, fontWeight: "800" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: { color: Colors.textTertiary, fontSize: 11, fontWeight: "500" },
  metaDot: { color: Colors.textTertiary, fontSize: 11 },
  headerTrendBadge: {
    width: 16,
    height: 16,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 2,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.surfaceElevated,
    marginTop: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 4 },
  removeBtn: { padding: 4 },
  collapseBtn: { padding: 4 },
  setHeaders: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
    marginTop: 8,
  },
  setHeaderText: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 12 },
  notesWrap: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  notesInput: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  addSetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    borderStyle: "dashed",
  },
  addSetText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
});

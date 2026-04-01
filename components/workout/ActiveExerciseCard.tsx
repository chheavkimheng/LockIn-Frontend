import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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
import { MUSCLE_ICONS } from "../../constants/workoutData";
import { useWorkoutStore } from "../../store/workoutStore";
import { SessionExercise } from "../../types/workout";
import SetRow from "./SetRow";

interface Props {
  sessionExercise: SessionExercise;
  exerciseIndex: number;
  onLogSet: (setId: string) => void;
}

export default function ActiveExerciseCard({
  sessionExercise,
  exerciseIndex,
  onLogSet,
}: Props) {
  const { exercise, sets, collapsed, notes } = sessionExercise;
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
  }, [collapsed]);

  const contentMaxHeight = collapseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, sets.length * 68 + 120],
  });

  const iconName = MUSCLE_ICONS[exercise.muscle] ?? "barbell";

  return (
    <View style={styles.card}>
      {/* Accent bar */}
      <View style={[styles.accentBar, { backgroundColor: exercise.color }]} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.iconWrap}
          onPress={() => toggleExerciseCollapsed(exerciseIndex)}
        >
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: exercise.color + "20" },
            ]}
          >
            <MaterialCommunityIcons
              name={iconName as any}
              size={20}
              color={exercise.color}
            />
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
          </View>
          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <Animated.View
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

        <View style={styles.headerActions}>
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

      {/* Collapsible content */}
      <Animated.View
        style={{ maxHeight: contentMaxHeight, overflow: "hidden" }}
      >
        {/* Set column headers */}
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

        {/* Set rows */}
        {sets.map((set, idx) => (
          <React.Fragment key={set.id}>
            {idx > 0 && <View style={styles.divider} />}
            <SetRow
              set={set}
              index={idx}
              onLog={() => {
                logSet(exerciseIndex, set.id);
                onLogSet(set.id);
              }}
              onUnlog={() => unlogSet(exerciseIndex, set.id)}
              onUpdate={(field, value) =>
                updateSet(exerciseIndex, set.id, field, value)
              }
              onDelete={() => deleteSet(exerciseIndex, set.id)}
            />
          </React.Fragment>
        ))}

        {/* Notes input */}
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

        {/* Add set */}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 10,
  },
  iconWrap: {},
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
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.surfaceElevated,
    marginTop: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 6 },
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
    fontWeight: "400",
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

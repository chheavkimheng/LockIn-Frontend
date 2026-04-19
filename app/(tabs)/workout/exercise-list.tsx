import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ExerciseRow from "../../../components/workout/ExerciseRow";
import { Colors } from "../../../constants/theme";
import { MUSCLE_GROUPS } from "../../../constants/workoutData";
import { useWorkoutStore } from "../../../store/workoutStore";
import { Exercise, ExerciseCategory } from "../../../types/workout";

// ─── Category badge config ────────────────────────────────────────────────────
const CAT_STYLE: Record<
  ExerciseCategory,
  { bg: string; text: string; label: string }
> = {
  Compound: { bg: "#FF525220", text: "#FF5252", label: "COMPOUND" },
  Isolation: { bg: "#448AFF20", text: "#448AFF", label: "ISOLATION" },
  Bodyweight: { bg: "#4CAF5020", text: "#4CAF50", label: "BODYWEIGHT" },
  Cardio: { bg: "#FF980020", text: "#FF9800", label: "CARDIO" },
  Mobility: { bg: "#00BCD420", text: "#00BCD4", label: "MOBILITY" },
};

const CATEGORY_ORDER: ExerciseCategory[] = [
  "Compound",
  "Isolation",
  "Bodyweight",
  "Cardio",
  "Mobility",
];

export default function ExerciseListScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { exercises, deleteCustomExercise } = useWorkoutStore();

  const muscleGroup = MUSCLE_GROUPS.find((c) => c.id === categoryId);

  const categoryExercises = useMemo(() => {
    if (!muscleGroup) return exercises ?? [];
    return (exercises ?? []).filter((ex) => ex.muscle === muscleGroup.muscle);
  }, [exercises, muscleGroup]);

  const coloredExercises = useMemo(() => {
    if (!muscleGroup) return categoryExercises;
    return categoryExercises.map((ex) => ({ ...ex, color: muscleGroup.color }));
  }, [categoryExercises, muscleGroup]);

  // Group by category, only show groups that have exercises
  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      cat,
      list: coloredExercises.filter((e) => e.category === cat),
    })).filter((g) => g.list.length > 0);
  }, [coloredExercises]);

  const handleDelete = (exercise: Exercise) => {
    if (!exercise.custom) return;
    deleteCustomExercise(exercise.id);
  };

  const handleExercisePress = (exercise: Exercise) => {
    router.push({
      pathname: "/(tabs)/workout/exercise-detail",
      params: { exerciseId: exercise.id, categoryId },
    });
  };

  if (!muscleGroup) {
    return (
      <View style={styles.root}>
        <Text style={{ color: Colors.text, padding: 24 }}>
          Muscle group not found.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.categoryName}>{muscleGroup.name}</Text>
          <Text style={styles.categorySubtitle}>{muscleGroup.subtitle}</Text>
        </View>
        <View
          style={[styles.colorDot, { backgroundColor: muscleGroup.color }]}
        />
      </View>

      <View
        style={[styles.accentBar, { backgroundColor: muscleGroup.color }]}
      />

      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.countLabel}>
          {coloredExercises.length} EXERCISE
          {coloredExercises.length !== 1 ? "S" : ""}
        </Text>

        {coloredExercises.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="barbell-outline"
              size={40}
              color={Colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>No exercises yet</Text>
            <Text style={styles.emptySubtitle}>
              Check back or create a custom exercise
            </Text>
          </View>
        ) : (
          grouped.map(({ cat, list }) => (
            <ExerciseGroup
              key={cat}
              title={cat}
              list={list}
              onPress={handleExercisePress}
              onDelete={handleDelete}
            />
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function ExerciseGroup({
  title,
  list,
  onPress,
  onDelete,
}: {
  title: ExerciseCategory;
  list: Exercise[];
  onPress: (e: Exercise) => void;
  onDelete: (e: Exercise) => void;
}) {
  const cfg = CAT_STYLE[title];
  return (
    <View style={styles.group}>
      <Text style={[styles.groupLabel, { color: cfg.text }]}>{cfg.label}</Text>
      <View style={styles.listCard}>
        {list.map((ex, idx) => (
          <React.Fragment key={ex.id}>
            {idx > 0 && <View style={styles.divider} />}
            <ExerciseRow
              exercise={ex}
              onPress={onPress}
              onDelete={ex.custom ? onDelete : undefined}
            />
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 14,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: { flex: 1 },
  categoryName: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  categorySubtitle: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  accentBar: { height: 2.5 },
  content: { paddingHorizontal: 20, paddingTop: 16 },
  countLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  group: { marginBottom: 20 },
  groupLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 8,
  },
  listCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16 },
  emptyState: { alignItems: "center", paddingVertical: 56, gap: 10 },
  emptyTitle: { color: Colors.text, fontSize: 17, fontWeight: "800" },
  emptySubtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: "center",
  },
});

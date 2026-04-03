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
import { WORKOUT_CATEGORIES } from "../../../constants/workoutData";
import { useWorkoutStore } from "../../../store/workoutStore";
import { Exercise } from "../../../types/workout";

export default function ExerciseListScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { exercises, deleteCustomExercise } = useWorkoutStore();

  const category = WORKOUT_CATEGORIES.find((c) => c.id === categoryId);

  const categoryExercises = useMemo(() => {
    if (!category) return exercises ?? [];
    return (exercises ?? []).filter((ex) => ex.muscle === category.muscle);
  }, [exercises, category]);

  // Force every icon color to match the card color
  const coloredExercises = useMemo(() => {
    if (!category) return categoryExercises;
    return categoryExercises.map((ex) => ({ ...ex, color: category.color }));
  }, [categoryExercises, category]);

  const compound = coloredExercises.filter((e) => e.category === "Compound");
  const accessory = coloredExercises.filter((e) => e.category === "Accessory");

  const handleDelete = (exercise: Exercise) => {
    if (!exercise.custom) return;
    deleteCustomExercise(exercise.id);
  };

  const handleExercisePress = (exercise: Exercise) => {
    router.push({
      pathname: "/(tabs)/workout/exercise-detail",
      params: {
        exerciseId: exercise.id,
        categoryId: categoryId, // ← must be here so detail screen gets the colour
      },
    });
  };

  if (!category) {
    return (
      <View style={styles.root}>
        <Text style={{ color: Colors.text, padding: 24 }}>
          Category not found.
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
          <Text style={styles.categoryName}>{category.name}</Text>
          <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
        </View>
        <View style={[styles.colorDot, { backgroundColor: category.color }]} />
      </View>

      <View style={[styles.accentBar, { backgroundColor: category.color }]} />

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
          <>
            {compound.length > 0 && (
              <ExerciseGroup
                title="Compound"
                list={compound}
                onPress={handleExercisePress}
                onDelete={handleDelete}
              />
            )}
            {accessory.length > 0 && (
              <ExerciseGroup
                title="Accessory"
                list={accessory}
                onPress={handleExercisePress}
                onDelete={handleDelete}
              />
            )}
          </>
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
  title: string;
  list: Exercise[];
  onPress: (e: Exercise) => void;
  onDelete: (e: Exercise) => void;
}) {
  const isCompound = title === "Compound";
  return (
    <View style={styles.group}>
      <Text
        style={[
          styles.groupLabel,
          isCompound ? styles.groupLabelCompound : styles.groupLabelAccessory,
        ]}
      >
        {title.toUpperCase()}
      </Text>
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
  groupLabelCompound: { color: "#FF5252" },
  groupLabelAccessory: { color: "#448AFF" },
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

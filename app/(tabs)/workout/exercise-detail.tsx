import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../../constants/theme";
import {
  EXERCISE_INSTRUCTIONS,
  MUSCLE_GROUPS,
} from "../../../constants/workoutData";
import { useWorkoutStore } from "../../../store/workoutStore";
import { ExerciseCategory } from "../../../types/workout";

// ─── Category badge styling ───────────────────────────────────────────────────
const CAT_COLORS: Record<ExerciseCategory, { bg: string; text: string }> = {
  Compound: { bg: "#FF525218", text: "#FF5252" }, // ← was "Accessory" (bug fix)
  Isolation: { bg: "#448AFF18", text: "#448AFF" },
  Bodyweight: { bg: "#4CAF5018", text: "#4CAF50" },
  Cardio: { bg: "#FF980018", text: "#FF9800" },
  Mobility: { bg: "#00BCD418", text: "#00BCD4" },
};

// ─── Default image for custom exercises with no uploaded photo ───────────────
// Shown in CustomExerciseDetail when exercise.imageUri is null/undefined.
// Drop any image you like at this path — e.g. a generic dumbbell illustration.
const DEFAULT_EXERCISE_IMAGE = require("../../../assets/images/workout/exercises/default-exercise.png");

// ─── Exercise image map ───────────────────────────────────────────────────────
// Uncomment lines as you add image files to assets/images/workout/exercises/
const EXERCISE_IMAGES: Record<string, any> = {
  ch1: require("../../../assets/images/workout/exercises/bench-press.jpg"),
  // ch2: require('../../../assets/images/workout/exercises/db-bench-press.jpg'),
  // ch3: require('../../../assets/images/workout/exercises/incline-barbell-bench.jpg'),
  // ch4: require('../../../assets/images/workout/exercises/decline-bench-press.jpg'),
  // ch5: require('../../../assets/images/workout/exercises/push-ups.jpg'),
  // ch6: require('../../../assets/images/workout/exercises/dips.jpg'),
  // ch7: require('../../../assets/images/workout/exercises/dumbbell-fly.jpg'),
  // ch8: require('../../../assets/images/workout/exercises/cable-fly.jpg'),
  // ch9: require('../../../assets/images/workout/exercises/pec-deck.jpg'),
  // ch10:require('../../../assets/images/workout/exercises/chest-pullover.jpg'),
  // bk1: require('../../../assets/images/workout/exercises/pull-ups.jpg'),
  // bk2: require('../../../assets/images/workout/exercises/chin-up.jpg'),
  // bk3: require('../../../assets/images/workout/exercises/lat-pulldown.jpg'),
  // bk4: require('../../../assets/images/workout/exercises/barbell-row.jpg'),
  // bk5: require('../../../assets/images/workout/exercises/dumbbell-row.jpg'),
  // bk6: require('../../../assets/images/workout/exercises/seated-cable-row.jpg'),
  // bk7: require('../../../assets/images/workout/exercises/tbar-row.jpg'),
  // bk8: require('../../../assets/images/workout/exercises/straight-arm-pulldown.jpg'),
  // bk9: require('../../../assets/images/workout/exercises/face-pull.jpg'),
  // bk10:require('../../../assets/images/workout/exercises/reverse-pec-deck.jpg'),
  // lg1: require('../../../assets/images/workout/exercises/barbell-squat.jpg'),
  // lg5: require('../../../assets/images/workout/exercises/romanian-deadlift.jpg'),
  // lg8: require('../../../assets/images/workout/exercises/hip-thrust.jpg'),
  // sh1: require('../../../assets/images/workout/exercises/overhead-press.jpg'),
  // ar1: require('../../../assets/images/workout/exercises/bicep-curl.jpg'),
  // ar6: require('../../../assets/images/workout/exercises/skull-crushers.jpg'),
  // co1: require('../../../assets/images/workout/exercises/plank.jpg'),
  // fb1: require('../../../assets/images/workout/exercises/deadlift.jpg'),
};

export default function ExerciseDetailScreen() {
  const { exerciseId, categoryId } = useLocalSearchParams<{
    exerciseId: string;
    categoryId?: string;
  }>();

  const exercises = useWorkoutStore((s) => s.exercises ?? []);
  const exercise = exercises.find((e) => e.id === exerciseId);

  if (!exercise) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <Pressable style={styles.backBtnTop} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.notFound}>Exercise not found.</Text>
      </View>
    );
  }

  const muscleGroup = MUSCLE_GROUPS.find((c) => c.id === categoryId);
  const displayColor = muscleGroup?.color ?? exercise.color;

  if (exercise.custom) {
    return (
      <CustomExerciseDetail exercise={exercise} displayColor={displayColor} />
    );
  }

  return (
    <DefaultExerciseDetail exercise={exercise} displayColor={displayColor} />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT EXERCISE DETAIL
// ─────────────────────────────────────────────────────────────────────────────
function DefaultExerciseDetail({
  exercise,
  displayColor,
}: {
  exercise: ReturnType<typeof useWorkoutStore.getState>["exercises"][0];
  displayColor: string;
}) {
  const detail = EXERCISE_INSTRUCTIONS[exercise.id];
  // Prefer user-uploaded image (custom exercises), fall back to bundled asset map
  const heroImage = exercise.imageUri
    ? { uri: exercise.imageUri }
    : EXERCISE_IMAGES[exercise.id];
  const catStyle = CAT_COLORS[exercise.category] ?? {
    bg: Colors.surface,
    text: Colors.textSecondary,
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.muscleBadge,
                { backgroundColor: displayColor + "22" },
              ]}
            >
              <Text style={[styles.muscleBadgeText, { color: displayColor }]}>
                {exercise.muscle}
              </Text>
            </View>
            <View style={[styles.catBadge, { backgroundColor: catStyle.bg }]}>
              <Text style={[styles.catText, { color: catStyle.text }]}>
                {exercise.category}
              </Text>
            </View>
            <View style={[styles.equipBadge]}>
              <Text style={styles.equipText}>{exercise.equipment}</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <View style={[styles.accentBar, { backgroundColor: displayColor }]} />

      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Hero image or placeholder */}
        {heroImage ? (
          <Image
            source={heroImage}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons
              name="image-outline"
              size={36}
              color={Colors.textTertiary}
            />
            <Text style={styles.placeholderText}>No image yet</Text>
          </View>
        )}

        {/* Primary / Secondary muscles */}
        {detail && (detail.primaryMuscles || detail.secondaryMuscles) && (
          <View style={styles.muscleCard}>
            {detail.primaryMuscles && detail.primaryMuscles.length > 0 && (
              <View style={styles.muscleRow}>
                <View
                  style={[
                    styles.muscleIndicator,
                    { backgroundColor: displayColor },
                  ]}
                />
                <View style={styles.muscleInfo}>
                  <Text style={styles.muscleLabel}>PRIMARY</Text>
                  <Text style={styles.muscleValue}>
                    {detail.primaryMuscles.join(" · ")}
                  </Text>
                </View>
              </View>
            )}
            {detail.secondaryMuscles && detail.secondaryMuscles.length > 0 && (
              <View style={[styles.muscleRow, { marginTop: 10 }]}>
                <View
                  style={[
                    styles.muscleIndicator,
                    { backgroundColor: displayColor + "60" },
                  ]}
                />
                <View style={styles.muscleInfo}>
                  <Text style={styles.muscleLabel}>SECONDARY</Text>
                  <Text style={styles.muscleValue}>
                    {detail.secondaryMuscles.join(" · ")}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Steps */}
        {detail?.steps && detail.steps.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>HOW TO PERFORM</Text>
            <View style={styles.sectionCard}>
              {detail.steps.map((step, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <View style={styles.stepDivider} />}
                  <View style={styles.stepRow}>
                    <View
                      style={[
                        styles.stepNum,
                        { backgroundColor: displayColor },
                      ]}
                    >
                      <Text style={styles.stepNumText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </View>
        )}

        {/* Tips */}
        {detail?.tips && detail.tips.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>COACHING CUES</Text>
            <View style={styles.sectionCard}>
              {detail.tips.map((tip, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <View style={styles.stepDivider} />}
                  <View style={styles.tipRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color={displayColor}
                    />
                    <Text style={styles.tipText}>{tip}</Text>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOM EXERCISE DETAIL
// ─────────────────────────────────────────────────────────────────────────────
function CustomExerciseDetail({
  exercise,
  displayColor,
}: {
  exercise: ReturnType<typeof useWorkoutStore.getState>["exercises"][0];
  displayColor: string;
}) {
  // Use the S3 URL when available; fall back to the bundled default image so
  // custom exercises never show an empty "No image yet" placeholder.
  const heroImage = exercise.imageUri
    ? { uri: exercise.imageUri }
    : DEFAULT_EXERCISE_IMAGE;
  const catStyle = CAT_COLORS[exercise.category] ?? {
    bg: Colors.surface,
    text: Colors.textSecondary,
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.muscleBadge,
                { backgroundColor: displayColor + "22" },
              ]}
            >
              <Text style={[styles.muscleBadgeText, { color: displayColor }]}>
                {exercise.muscle}
              </Text>
            </View>
            <View style={[styles.catBadge, { backgroundColor: catStyle.bg }]}>
              <Text style={[styles.catText, { color: catStyle.text }]}>
                {exercise.category}
              </Text>
            </View>
            <View style={styles.equipBadge}>
              <Text style={styles.equipText}>{exercise.equipment}</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <View style={[styles.accentBar, { backgroundColor: displayColor }]} />

      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Image source={heroImage} style={styles.heroImage} resizeMode="cover" />

        <View
          style={[styles.customInfoCard, { borderColor: displayColor + "40" }]}
        >
          <View
            style={[
              styles.customBadgeLarge,
              {
                backgroundColor: displayColor + "18",
                borderColor: displayColor + "40",
              },
            ]}
          >
            <Ionicons name="star-outline" size={12} color={displayColor} />
            <Text
              style={[styles.customBadgeLargeText, { color: displayColor }]}
            >
              CUSTOM EXERCISE
            </Text>
          </View>
          <Text style={[styles.customInfoTitle, { color: displayColor }]}>
            {exercise.name}
          </Text>
          <Text style={styles.customInfoBody}>
            {exercise.muscle} · {exercise.category} · {exercise.equipment}
          </Text>
        </View>

        {exercise.notes ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>YOUR NOTES</Text>
            <View style={styles.sectionCard}>
              <View style={styles.noteContentRow}>
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color={displayColor}
                />
                <Text style={styles.noteContent}>{exercise.notes}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <View style={[styles.sectionCard, styles.emptyNotesCard]}>
              <Ionicons
                name="document-text-outline"
                size={28}
                color={Colors.textTertiary}
              />
              <Text style={styles.emptyNotesText}>No notes added</Text>
              <Text style={styles.emptyNotesHint}>
                Notes added when creating a custom exercise will appear here.
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  backBtnTop: {
    padding: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
  },
  notFound: { color: Colors.text, padding: 24 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 14,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, gap: 5 },
  exerciseName: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingHorizontal: 4,
  },
  muscleBadge: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 4 },
  muscleBadgeText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
  catBadge: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 4 },
  catText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  equipBadge: {
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  equipText: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  accentBar: { height: 2.5 },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  heroImage: {
    width: "100%",
    height: 220,
    borderRadius: 18,
    marginBottom: 20,
  },
  imagePlaceholder: {
    height: 220,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  placeholderText: {
    color: Colors.textTertiary,
    fontSize: 13,
    fontWeight: "600",
  },
  muscleCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 20,
  },
  muscleRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  muscleIndicator: {
    width: 3,
    borderRadius: 2,
    alignSelf: "stretch",
    minHeight: 34,
  },
  muscleInfo: { flex: 1 },
  muscleLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 3,
  },
  muscleValue: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  section: { marginBottom: 16 },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 8,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 0,
  },
  stepDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  stepRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },
  stepNumText: { color: "#fff", fontSize: 12, fontWeight: "900" },
  stepText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  tipRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  tipText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  customBadgeLarge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderWidth: 1,
    marginBottom: 6,
    alignSelf: "flex-start",
  },
  customBadgeLargeText: { fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  customInfoCard: {
    flexDirection: "column",
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 16,
  },
  customInfoTitle: { fontSize: 13, fontWeight: "800", marginBottom: 2 },
  customInfoBody: { color: Colors.textTertiary, fontSize: 12, lineHeight: 17 },
  noteContentRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  noteContent: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  emptyNotesCard: { alignItems: "center", paddingVertical: 28, gap: 8 },
  emptyNotesText: {
    color: Colors.textTertiary,
    fontSize: 15,
    fontWeight: "700",
  },
  emptyNotesHint: {
    color: Colors.textTertiary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 16,
    paddingHorizontal: 8,
  },
});

import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../../constants/theme";
import { WORKOUT_CATEGORIES } from "../../../constants/workoutData";
import { useWorkoutStore } from "../../../store/workoutStore";

// ─── NO CATEGORY_COLORS map here — colour comes from the category card ────────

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

  // Look up the category card that was tapped — its color is the display color
  const category = WORKOUT_CATEGORIES.find((c) => c.id === categoryId);
  const displayColor = category?.color ?? exercise.color;

  const isCompound = exercise.category === "Compound";

  if (exercise.custom) {
    return (
      <CustomExerciseDetail
        exercise={exercise}
        isCompound={isCompound}
        displayColor={displayColor}
      />
    );
  }

  return (
    <DefaultExerciseDetail
      exercise={exercise}
      isCompound={isCompound}
      displayColor={displayColor}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT EXERCISE DETAIL
// ─────────────────────────────────────────────────────────────────────────────
function DefaultExerciseDetail({
  exercise,
  isCompound,
  displayColor,
}: {
  exercise: ReturnType<typeof useWorkoutStore.getState>["exercises"][0];
  isCompound: boolean;
  displayColor: string;
}) {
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
            <View
              style={[
                styles.catBadge,
                { backgroundColor: isCompound ? "#FF525218" : "#448AFF18" },
              ]}
            >
              <Text
                style={[
                  styles.catText,
                  { color: isCompound ? "#FF5252" : "#448AFF" },
                ]}
              >
                {exercise.category}
              </Text>
            </View>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {/* Accent bar uses displayColor — matches the card */}
      <View style={[styles.accentBar, { backgroundColor: displayColor }]} />

      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* ── SECTION 1: add exercise images here ── */}
        <View style={styles.imagePlaceholder}>
          <Ionicons
            name="image-outline"
            size={36}
            color={Colors.textTertiary}
          />
          <Text style={styles.placeholderText}>
            Exercise images will appear here
          </Text>
          <Text style={styles.placeholderHint}>
            See SECTION 1 in exercise-detail.tsx
          </Text>
        </View>

        {/* ── SECTION 2: replace placeholder steps with real instructions ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>HOW TO PERFORM</Text>
          <View style={styles.sectionCard}>
            <StepRow
              num={1}
              color={displayColor}
              text={`Instructions for ${exercise.name} — replace this in exercise-detail.tsx → SECTION 2`}
            />
            <StepRow
              num={2}
              color={displayColor}
              text="Continue filling in steps using the same pattern."
            />
          </View>
        </View>

        {/* ── SECTION 3: replace placeholder with real tips ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TIPS & FORM CUES</Text>
          <View style={styles.sectionCard}>
            <TipRow
              color={displayColor}
              text={`Form cues for ${exercise.name} — replace this in exercise-detail.tsx → SECTION 3`}
            />
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOM EXERCISE DETAIL
// ─────────────────────────────────────────────────────────────────────────────
function CustomExerciseDetail({
  exercise,
  isCompound,
  displayColor,
}: {
  exercise: ReturnType<typeof useWorkoutStore.getState>["exercises"][0];
  isCompound: boolean;
  displayColor: string;
}) {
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
            <View style={styles.customBadgeLarge}>
              <Ionicons
                name="create-outline"
                size={11}
                color={Colors.primary}
              />
              <Text style={styles.customBadgeLargeText}>CUSTOM</Text>
            </View>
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
            <View
              style={[
                styles.catBadge,
                { backgroundColor: isCompound ? "#FF525218" : "#448AFF18" },
              ]}
            >
              <Text
                style={[
                  styles.catText,
                  { color: isCompound ? "#FF5252" : "#448AFF" },
                ]}
              >
                {exercise.category}
              </Text>
            </View>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {/* Dashed bar for custom exercises */}
      <View style={styles.dashedBar}>
        {Array.from({ length: 30 }).map((_, i) => (
          <View
            key={i}
            style={[styles.dashSegment, { backgroundColor: displayColor }]}
          />
        ))}
      </View>

      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View
          style={[styles.customInfoCard, { borderColor: displayColor + "40" }]}
        >
          <Ionicons
            name="person-circle-outline"
            size={20}
            color={displayColor}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.customInfoTitle, { color: displayColor }]}>
              Your Custom Exercise
            </Text>
            <Text style={styles.customInfoBody}>
              You created this exercise. Add your own notes and how-to tips
              below. Images are not supported for custom exercises.
            </Text>
          </View>
        </View>

        {exercise.notes ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>YOUR NOTES & HOW-TO</Text>
            <View style={styles.sectionCard}>
              <View style={styles.noteContentRow}>
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color={displayColor}
                  style={{ marginTop: 2 }}
                />
                <Text style={styles.noteContent}>{exercise.notes}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>YOUR NOTES & HOW-TO</Text>
            <View style={[styles.sectionCard, styles.emptyNotesCard]}>
              <Ionicons
                name="create-outline"
                size={28}
                color={Colors.textTertiary}
              />
              <Text style={styles.emptyNotesText}>No notes added yet</Text>
              <Text style={styles.emptyNotesHint}>
                Delete and re-create this exercise to add notes.
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function StepRow({
  num,
  color,
  text,
}: {
  num: number;
  color: string;
  text: string;
}) {
  return (
    <View style={styles.stepRow}>
      <View style={[styles.stepNum, { backgroundColor: color }]}>
        <Text style={styles.stepNumText}>{num}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

function TipRow({ color, text }: { color: string; text: string }) {
  return (
    <View style={styles.tipRow}>
      <Ionicons name="checkmark-circle-outline" size={16} color={color} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  notFound: { color: Colors.text, padding: 24, textAlign: "center" },
  backBtnTop: {
    marginTop: Platform.OS === "ios" ? 56 : 36,
    marginLeft: 16,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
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
  headerCenter: { flex: 1, alignItems: "flex-start" },
  exerciseName: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  badgeRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  muscleBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  muscleBadgeText: { fontSize: 11, fontWeight: "700" },
  catBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  catText: { fontSize: 11, fontWeight: "700" },
  accentBar: { height: 2.5 },
  dashedBar: {
    height: 3,
    flexDirection: "row",
    overflow: "hidden",
    gap: 4,
    paddingHorizontal: 4,
  },
  dashSegment: { width: 8, height: 3, borderRadius: 2, opacity: 0.7 },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  imagePlaceholder: {
    height: 190,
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
    fontSize: 14,
    fontWeight: "600",
  },
  placeholderHint: { color: Colors.textTertiary, fontSize: 11 },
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
    gap: 12,
  },
  stepRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  stepNumText: { color: "#fff", fontSize: 12, fontWeight: "900" },
  stepText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  tipRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  tipText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  customBadgeLarge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.primary + "18",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.primary + "40",
  },
  customBadgeLargeText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  customInfoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 16,
  },
  customInfoTitle: { fontSize: 13, fontWeight: "800", marginBottom: 4 },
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

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ActiveExerciseCard from "../components/workout/ActiveExerciseCard";
import ExercisePickerSheet from "../components/workout/ExercisePickerSheet";
import RestTimerModal from "../components/workout/RestTimerModal";
import { Colors } from "../constants/theme";
import { DEFAULT_REST_SECONDS } from "../constants/workoutData";
import { useAutoSave } from "../hooks/useAutoSave";
import { usePreferencesStore } from "../store/preferencesStore";
import { useWorkoutStore } from "../store/workoutStore";
import { ExerciseCategory } from "../types/workout";

// ─── Session Timer Hook ───────────────────────────────────────────────────────
function useSessionTimer(startedAt: number) {
  const [elapsed, setElapsed] = useState(
    Math.floor((Date.now() - startedAt) / 1000),
  );
  useEffect(() => {
    const id = setInterval(
      () => setElapsed(Math.floor((Date.now() - startedAt) / 1000)),
      1000,
    );
    return () => clearInterval(id);
  }, [startedAt]);
  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;
  if (h > 0)
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function ActiveSessionScreen() {
  const { activeSession, discardSession, finishSession } = useWorkoutStore();
  const { preferences } = usePreferencesStore();

  const [showPicker, setShowPicker] = useState(false);
  const [restTimerVisible, setRestTimerVisible] = useState(false);
  // Holds the rest duration for the exercise category that was just logged.
  // Falls back to DEFAULT_REST_SECONDS if the category somehow isn't found.
  const [restTimerSeconds, setRestTimerSeconds] =
    useState<number>(DEFAULT_REST_SECONDS);

  const sessionTime = useSessionTimer(activeSession?.startedAt ?? Date.now());

  // ✅ Auto-save every 30 seconds — crash recovery
  useAutoSave();

  // Guard: if no session, go back
  useEffect(() => {
    if (!activeSession) {
      router.replace("/(tabs)/workout");
    }
  }, [activeSession]);

  if (!activeSession) return null;

  const totalLogged = activeSession.exercises.reduce(
    (t, ex) => t + ex.sets.filter((s) => s.logged).length,
    0,
  );
  const totalSets = activeSession.exercises.reduce(
    (t, ex) => t + ex.sets.length,
    0,
  );

  // ── Called by ActiveExerciseCard after a set is logged ────────────────────
  // Looks up the rest duration the user configured for this exercise category
  // in Preferences → Default Rest Times, then starts the rest timer.
  const handleSetLogged = (category: ExerciseCategory) => {
    const seconds =
      preferences.restTimes[category as keyof typeof preferences.restTimes] ??
      DEFAULT_REST_SECONDS;
    setRestTimerSeconds(seconds);
    setRestTimerVisible(true);
  };

  const handleFinish = () => {
    Alert.alert(
      "Finish Workout",
      `You've logged ${totalLogged} of ${totalSets} sets. Save this workout?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Finish",
          style: "default",
          onPress: () => {
            finishSession();
            router.replace("/(tabs)/workout");
          },
        },
      ],
    );
  };

  const handleDiscard = () => {
    Alert.alert("Discard Workout", "All progress will be lost. Are you sure?", [
      { text: "Keep Going", style: "cancel" },
      {
        text: "Discard",
        style: "destructive",
        onPress: () => {
          discardSession();
          router.replace("/(tabs)/workout");
        },
      },
    ]);
  };

  const handleSessionMenu = () => {
    Alert.alert(activeSession.name, undefined, [
      {
        text: "Rename Workout",
        onPress: () => {
          Alert.prompt?.("Rename", "Enter a new name", (name) => {
            if (name)
              useWorkoutStore.setState((s) => ({
                activeSession: s.activeSession
                  ? { ...s.activeSession, name }
                  : null,
              }));
          });
        },
      },
      { text: "Discard Workout", style: "destructive", onPress: handleDiscard },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.sessionName} numberOfLines={1}>
            {activeSession.name}
          </Text>
          <View style={styles.timerRow}>
            <View style={styles.timerDot} />
            <Text style={styles.timerText}>{sessionTime}</Text>
            <Text style={styles.statsText}>
              {totalLogged}/{totalSets} sets
            </Text>
            {/* Auto-save indicator */}
            <View style={styles.autoSaveBadge}>
              <Ionicons
                name="cloud-outline"
                size={10}
                color={Colors.textTertiary}
              />
              <Text style={styles.autoSaveText}>auto-saving</Text>
            </View>
          </View>
        </View>
        <Pressable style={styles.menuBtn} onPress={handleSessionMenu}>
          <Ionicons
            name="ellipsis-horizontal-circle-outline"
            size={28}
            color={Colors.textSecondary}
          />
        </Pressable>
      </View>

      {/* ── Progress bar ── */}
      <View style={styles.totalProgressTrack}>
        <View
          style={[
            styles.totalProgressFill,
            {
              width:
                totalSets > 0 ? `${(totalLogged / totalSets) * 100}%` : "0%",
            },
          ]}
        />
      </View>

      {/* ── Exercise Cards ── */}
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {activeSession.exercises.length === 0 ? (
          <View style={styles.emptySession}>
            <Ionicons
              name="barbell-outline"
              size={44}
              color={Colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>No exercises yet</Text>
            <Text style={styles.emptySubtitle}>
              Add exercises to start logging sets
            </Text>
            <Pressable
              style={styles.addFirstBtn}
              onPress={() => setShowPicker(true)}
            >
              <Ionicons name="add" size={18} color={Colors.text} />
              <Text style={styles.addFirstBtnText}>ADD EXERCISE</Text>
            </Pressable>
          </View>
        ) : (
          activeSession.exercises.map((se, idx) => (
            <ActiveExerciseCard
              key={`${se.exerciseId}_${idx}`}
              sessionExercise={se}
              exerciseIndex={idx}
              // Passes exercise.category up so we can start the rest timer
              // with the duration configured in Preferences for that category.
              onLogSet={handleSetLogged}
            />
          ))
        )}

        {activeSession.exercises.length > 0 && (
          <Pressable
            style={styles.addExBtn}
            onPress={() => setShowPicker(true)}
          >
            <Ionicons
              name="add-circle-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.addExText}>ADD EXERCISE</Text>
          </Pressable>
        )}

        <View style={{ height: 16 }} />
      </ScrollView>

      {/* ── Bottom bar ── */}
      <View style={styles.bottomBar}>
        <Pressable style={styles.discardBtn} onPress={handleDiscard}>
          <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
          <Text style={styles.discardText}>DISCARD</Text>
        </Pressable>
        <Pressable style={styles.finishBtn} onPress={handleFinish}>
          <Ionicons name="flag-outline" size={16} color={Colors.text} />
          <Text style={styles.finishText}>FINISH WORKOUT</Text>
        </Pressable>
      </View>

      {/* ── Rest Timer ── */}
      {/*
        defaultSeconds comes from preferences.restTimes[exercise.category].
        The user sets these per-category in Profile → Preferences → Default Rest Times.
        Changing a category's rest time in Preferences immediately takes effect
        the next time a set in that category is logged.
      */}
      <RestTimerModal
        visible={restTimerVisible}
        defaultSeconds={restTimerSeconds}
        onDismiss={() => setRestTimerVisible(false)}
      />

      {/* ── Exercise Picker ── */}
      <ExercisePickerSheet
        visible={showPicker}
        onClose={() => setShowPicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 56 : 36,
    paddingBottom: 12,
  },
  headerLeft: { flex: 1, marginRight: 12 },
  sessionName: {
    fontSize: 24,
    fontWeight: "900",
    color: Colors.text,
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  timerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  timerDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.primary,
  },
  timerText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  statsText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "500" },
  autoSaveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  autoSaveText: { color: Colors.textTertiary, fontSize: 9, fontWeight: "600" },
  menuBtn: { padding: 4 },
  totalProgressTrack: {
    height: 2,
    backgroundColor: Colors.surface,
  },
  totalProgressFill: {
    height: "100%",
    backgroundColor: Colors.primary,
  },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  emptySession: { alignItems: "center", paddingVertical: 64, gap: 10 },
  emptyTitle: { color: Colors.text, fontSize: 18, fontWeight: "800" },
  emptySubtitle: { color: Colors.textSecondary, fontSize: 13 },
  addFirstBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  addFirstBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  addExBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.primary + "55",
    borderStyle: "dashed",
    borderRadius: 16,
    paddingVertical: 17,
    marginTop: 4,
  },
  addExText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  bottomBar: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 36 : 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  discardBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: "#FF6B6B18",
    borderWidth: 1,
    borderColor: "#FF6B6B30",
  },
  discardText: {
    color: "#FF6B6B",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
  finishBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  finishText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
});

/* eslint-disable react/no-unescaped-entities */
/**
 * SessionRecoveryModal.tsx
 *
 * Shown on app launch when a saved session snapshot is found in AsyncStorage,
 * indicating the app was closed/crashed during an active workout.
 *
 * User options:
 *   "Continue" → restores the session into workoutStore and navigates to active-session
 *   "Discard"  → clears the snapshot and continues to home
 */

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import {
    clearSessionSnapshot,
    loadSessionSnapshot,
} from "../../hooks/useAutoSave";
import { useWorkoutStore } from "../../store/workoutStore";
import { ActiveSession } from "../../types/workout";

function fmtElapsed(savedAt: number): string {
  const mins = Math.floor((Date.now() - savedAt) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m ago`;
}

export default function SessionRecoveryModal() {
  const [snapshot, setSnapshot] = useState<{
    session: ActiveSession;
    savedAt: number;
  } | null>(null);
  const [visible, setVisible] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadSessionSnapshot().then((snap) => {
      if (snap) {
        setSnapshot(snap);
        setVisible(true);
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 220,
            useNativeDriver: true,
          }),
        ]).start();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleContinue = async () => {
    if (!snapshot) return;
    // Restore session into the store
    useWorkoutStore.setState({ activeSession: snapshot.session });
    await clearSessionSnapshot();
    setVisible(false);
    router.replace("/active-session");
  };

  const handleDiscard = async () => {
    await clearSessionSnapshot();
    setVisible(false);
  };

  if (!visible || !snapshot) return null;

  const totalSets = snapshot.session.exercises.reduce(
    (t, ex) => t + ex.sets.filter((s) => s.logged).length,
    0,
  );
  const totalExercises = snapshot.session.exercises.length;

  return (
    <Animated.View
      style={[styles.overlay, { opacity: opacityAnim }]}
      pointerEvents="box-none"
    >
      <Animated.View
        style={[styles.card, { transform: [{ scale: scaleAnim }] }]}
      >
        {/* Icon */}
        <View style={styles.iconWrap}>
          <Ionicons name="flash" size={28} color={Colors.warning} />
        </View>

        {/* Title */}
        <Text style={styles.title}>Unfinished Workout Found</Text>
        <Text style={styles.subtitle}>
          You have a workout that wasn't saved.
        </Text>

        {/* Session info */}
        <View style={styles.infoCard}>
          <Text style={styles.sessionName} numberOfLines={1}>
            {snapshot.session.name}
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons
                name="barbell-outline"
                size={13}
                color={Colors.textTertiary}
              />
              <Text style={styles.statText}>
                {totalExercises} exercise{totalExercises !== 1 ? "s" : ""}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons
                name="checkmark-circle-outline"
                size={13}
                color={Colors.textTertiary}
              />
              <Text style={styles.statText}>{totalSets} sets logged</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons
                name="time-outline"
                size={13}
                color={Colors.textTertiary}
              />
              <Text style={styles.statText}>
                {fmtElapsed(snapshot.savedAt)}
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable style={styles.continueBtn} onPress={handleContinue}>
            <Ionicons name="play" size={15} color="#fff" />
            <Text style={styles.continueBtnText}>Continue Workout</Text>
          </Pressable>

          <Pressable style={styles.discardBtn} onPress={handleDiscard}>
            <Text style={styles.discardBtnText}>Discard</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    zIndex: 999,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: Colors.warning + "20",
    borderWidth: 1,
    borderColor: Colors.warning + "40",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.3,
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: "center",
    marginBottom: 20,
  },
  infoCard: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 20,
    gap: 10,
  },
  sessionName: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 0,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
  },
  statText: { color: Colors.textTertiary, fontSize: 11, fontWeight: "500" },
  statDivider: {
    width: 1,
    height: 14,
    backgroundColor: Colors.border,
  },
  actions: { width: "100%", gap: 10 },
  continueBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    shadowColor: Colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  continueBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  discardBtn: {
    alignItems: "center",
    paddingVertical: 12,
  },
  discardBtnText: {
    color: Colors.textTertiary,
    fontSize: 14,
    fontWeight: "600",
  },
});

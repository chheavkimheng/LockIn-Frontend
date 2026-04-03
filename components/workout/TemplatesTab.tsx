import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { memo, useCallback } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import { useWorkoutStore } from "../../store/workoutStore";
import { Exercise, WorkoutTemplate } from "../../types/workout";
import TemplateCard from "./TemplateCard";

// ─── Renders templates as a 2-column cube grid ───────────────────────────────
function renderGrid(
  templates: WorkoutTemplate[],
  exercises: Exercise[],
  onStart: (id: string) => void,
  onOptions: (id: string) => void,
) {
  const rows: React.ReactElement[] = [];
  for (let i = 0; i < templates.length; i += 2) {
    rows.push(
      <View key={i} style={styles.gridRow}>
        <TemplateCard
          template={templates[i]}
          exercises={exercises}
          onStart={onStart}
          onOptions={onOptions}
        />
        {templates[i + 1] ? (
          <TemplateCard
            template={templates[i + 1]}
            exercises={exercises}
            onStart={onStart}
            onOptions={onOptions}
          />
        ) : (
          <View style={styles.gridPlaceholder} />
        )}
      </View>,
    );
  }
  return rows;
}

const TemplatesTab = memo(function TemplatesTab() {
  const exercises = useWorkoutStore((s) => s.exercises);
  const templates = useWorkoutStore((s) => s.templates);
  const hasLastSession = useWorkoutStore((s) => s.completedWorkouts.length > 0);
  const startBlankSession = useWorkoutStore((s) => s.startBlankSession);
  const startTemplateSession = useWorkoutStore((s) => s.startTemplateSession);
  const startRepeatSession = useWorkoutStore((s) => s.startRepeatSession);

  const handleStartBlank = useCallback(() => {
    startBlankSession();
    router.push("/active-session");
  }, [startBlankSession]);

  const handleRepeatLast = useCallback(() => {
    if (!hasLastSession) return;
    startRepeatSession();
    router.push("/active-session");
  }, [hasLastSession, startRepeatSession]);

  const handleStartTemplate = useCallback(
    (templateId: string) => {
      startTemplateSession(templateId);
      router.push("/active-session");
    },
    [startTemplateSession],
  );

  const handleOptions = useCallback((_id: string) => {
    // TODO: open options sheet
  }, []);

  return (
    <ScrollView
      style={styles.flex}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* ── Section 1: All Templates ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ALL TEMPLATES</Text>

        {templates.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="document-outline"
              size={44}
              color={Colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>No templates yet</Text>
            <Text style={styles.emptySubtitle}>
              Create one from the Quick Start section below
            </Text>
          </View>
        ) : (
          renderGrid(templates, exercises, handleStartTemplate, handleOptions)
        )}
      </View>

      {/* ── Section 2: Quick Start (Blank + Repeat Last as cubes) ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>QUICK START</Text>
        <View style={styles.gridRow}>
          {/* Blank cube */}
          <Pressable
            style={[styles.quickCube, { borderColor: Colors.primary + "60" }]}
            onPress={handleStartBlank}
          >
            <View
              style={[
                styles.quickIconWrap,
                { backgroundColor: Colors.primary + "22" },
              ]}
            >
              <Ionicons name="flash-outline" size={22} color={Colors.primary} />
            </View>
            <Text style={styles.quickName}>Blank</Text>
            <Text style={styles.quickMeta}>Start fresh</Text>
            <View
              style={[
                styles.quickBtn,
                {
                  backgroundColor: Colors.primary + "1A",
                  borderColor: Colors.primary + "55",
                },
              ]}
            >
              <Ionicons name="play" size={11} color={Colors.primary} />
              <Text style={[styles.quickBtnText, { color: Colors.primary }]}>
                START
              </Text>
            </View>
          </Pressable>

          {/* Repeat Last cube */}
          <Pressable
            style={[
              styles.quickCube,
              !hasLastSession && styles.quickCubeDisabled,
              {
                borderColor: hasLastSession
                  ? Colors.textSecondary + "50"
                  : Colors.border,
              },
            ]}
            onPress={handleRepeatLast}
            disabled={!hasLastSession}
          >
            <View
              style={[
                styles.quickIconWrap,
                {
                  backgroundColor: hasLastSession
                    ? Colors.textSecondary + "22"
                    : Colors.surface,
                },
              ]}
            >
              <Ionicons
                name="refresh-outline"
                size={22}
                color={
                  hasLastSession ? Colors.textSecondary : Colors.textTertiary
                }
              />
            </View>
            <Text
              style={[
                styles.quickName,
                !hasLastSession && styles.quickNameDisabled,
              ]}
            >
              Repeat Last
            </Text>
            <Text style={styles.quickMeta}>
              {hasLastSession ? "Last session" : "No history yet"}
            </Text>
            <View
              style={[
                styles.quickBtn,
                {
                  backgroundColor: hasLastSession
                    ? Colors.textSecondary + "1A"
                    : Colors.surface,
                  borderColor: hasLastSession
                    ? Colors.textSecondary + "55"
                    : Colors.border,
                },
              ]}
            >
              <Ionicons
                name="play"
                size={11}
                color={
                  hasLastSession ? Colors.textSecondary : Colors.textTertiary
                }
              />
              <Text
                style={[
                  styles.quickBtnText,
                  {
                    color: hasLastSession
                      ? Colors.textSecondary
                      : Colors.textTertiary,
                  },
                ]}
              >
                START
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
});

export default TemplatesTab;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // paddingBottom 120 clears the bottom tab bar (~83pt iOS) + breathing room
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 120,
  },

  // ── Grid ──────────────────────────────────────────────────────────────────
  gridRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  gridPlaceholder: {
    flex: 1,
  },

  // ── Section headers ───────────────────────────────────────────────────────
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 14,
  },

  // ── Empty state ───────────────────────────────────────────────────────────
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 10,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  emptySubtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: "center",
  },

  // ── Quick Start cubes — mirrors TemplateCard structure ────────────────────
  quickCube: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    gap: 8,
  },
  quickCubeDisabled: {
    opacity: 0.45,
  },
  quickIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  quickName: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 18,
  },
  quickNameDisabled: {
    color: Colors.textTertiary,
  },
  quickMeta: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "500",
  },
  quickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  quickBtnText: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
});

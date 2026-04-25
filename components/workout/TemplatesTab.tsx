import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { memo, useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";
import { useWorkoutStore } from "../../store/workoutStore";
import { Exercise, WorkoutTemplate } from "../../types/workout";
import CreateTemplateSheet from "./CreateTemplateSheet";
import TemplateCard from "./TemplateCard";
import TemplateConfirmSheet from "./TemplateConfirmSheet";

const MAX_FAVORITES = 5;

// ─── Custom template grid (unchanged) ────────────────────────────────────────
function renderGrid(
  templates: WorkoutTemplate[],
  exercises: Exercise[],
  onPress: (t: WorkoutTemplate) => void,
  onFavorite: (t: WorkoutTemplate) => void,
  onEdit: (t: WorkoutTemplate) => void,
  onDelete: (t: WorkoutTemplate) => void,
) {
  const rows: React.ReactElement[] = [];
  for (let i = 0; i < templates.length; i += 2) {
    rows.push(
      <View key={i} style={styles.gridRow}>
        <TemplateCard
          template={templates[i]}
          exercises={exercises}
          onPress={() => onPress(templates[i])}
          onFavorite={() => onFavorite(templates[i])}
          onEdit={templates[i].custom ? () => onEdit(templates[i]) : undefined}
          onDelete={
            templates[i].custom ? () => onDelete(templates[i]) : undefined
          }
        />
        {templates[i + 1] ? (
          <TemplateCard
            template={templates[i + 1]}
            exercises={exercises}
            onPress={() => onPress(templates[i + 1])}
            onFavorite={() => onFavorite(templates[i + 1])}
            onEdit={
              templates[i + 1].custom
                ? () => onEdit(templates[i + 1])
                : undefined
            }
            onDelete={
              templates[i + 1].custom
                ? () => onDelete(templates[i + 1])
                : undefined
            }
          />
        ) : (
          <View style={styles.gridPlaceholder} />
        )}
      </View>,
    );
  }
  return rows;
}

// ─── Difficulty config ────────────────────────────────────────────────────────
const DIFFICULTY: Record<
  string,
  { label: string; dots: number; color: string }
> = {
  "Push Day A": { label: "Intermediate", dots: 2, color: "#F39C12" },
  "Pull Day A": { label: "Intermediate", dots: 2, color: "#F39C12" },
  "Leg Day A": { label: "Hard", dots: 3, color: "#E74C3C" },
  "Upper Body": { label: "Beginner", dots: 1, color: "#2ECC71" },
  "Full Body": { label: "Hard", dots: 3, color: "#E74C3C" },
  "Upper Hyper": { label: "Intermediate", dots: 2, color: "#F39C12" },
  "Lower Hyper": { label: "Intermediate", dots: 2, color: "#F39C12" },
};
function getDifficulty(name: string) {
  return (
    DIFFICULTY[name] ?? { label: "Intermediate", dots: 2, color: "#F39C12" }
  );
}

function DifficultyDots({ count, color }: { count: number; color: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 3, alignItems: "center" }}>
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: i <= count ? color : Colors.border,
          }}
        />
      ))}
    </View>
  );
}

// ─── Recommended row card ─────────────────────────────────────────────────────
function RecommendedRow({
  template,
  exercises,
  index,
  onPress,
}: {
  template: WorkoutTemplate;
  exercises: Exercise[];
  index: number;
  onPress: () => void;
}) {
  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is Exercise => !!e);
  const muscleTags = [...new Set(templateExercises.map((e) => e.muscle))].slice(
    0,
    3,
  );
  const diff = getDifficulty(template.name);

  return (
    <Pressable style={styles.rowCard} onPress={onPress}>
      {/* Left number */}
      <View style={styles.rowIndex}>
        <Text style={[styles.rowIndexText, { color: template.color }]}>
          {String(index + 1).padStart(2, "0")}
        </Text>
      </View>

      {/* Color strip */}
      <View style={[styles.rowStrip, { backgroundColor: template.color }]} />

      {/* Content */}
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={styles.rowName} numberOfLines={1}>
            {template.name}
          </Text>
          <View
            style={[
              styles.rowStartBtn,
              {
                backgroundColor: template.color + "20",
                borderColor: template.color + "50",
              },
            ]}
          >
            <Ionicons name="play" size={10} color={template.color} />
            <Text style={[styles.rowStartText, { color: template.color }]}>
              START
            </Text>
          </View>
        </View>

        <View style={styles.rowMeta}>
          <View style={styles.rowMetaItem}>
            <Ionicons
              name="barbell-outline"
              size={11}
              color={Colors.textTertiary}
            />
            <Text style={styles.rowMetaText}>
              {template.exerciseIds.length} exercises
            </Text>
          </View>
          <View style={styles.rowMetaDot} />
          <View style={styles.rowMetaItem}>
            <Ionicons
              name="time-outline"
              size={11}
              color={Colors.textTertiary}
            />
            <Text style={styles.rowMetaText}>{template.estimatedDuration}</Text>
          </View>
          <View style={styles.rowMetaDot} />
          <DifficultyDots count={diff.dots} color={diff.color} />
          <Text style={[styles.rowDiffLabel, { color: diff.color }]}>
            {diff.label}
          </Text>
        </View>

        <View style={styles.rowTags}>
          {muscleTags.map((m) => {
            const ex = templateExercises.find((e) => e.muscle === m);
            const color = ex?.color ?? Colors.primary;
            return (
              <View
                key={m}
                style={[styles.rowTag, { backgroundColor: color + "18" }]}
              >
                <Text style={[styles.rowTagText, { color }]}>{m}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </Pressable>
  );
}

// ─── Main tab ─────────────────────────────────────────────────────────────────
const TAB_BAR_HEIGHT = 49; // standard bottom tab bar height

const TemplatesTab = memo(function TemplatesTab() {
  const insets = useSafeAreaInsets();
  const exercises = useWorkoutStore((s) => s.exercises);
  const templates = useWorkoutStore((s) => s.templates);
  const startTemplateSession = useWorkoutStore((s) => s.startTemplateSession);
  const addTemplate = useWorkoutStore((s) => s.addTemplate);
  const deleteTemplate = useWorkoutStore((s) => s.deleteTemplate);
  const toggleTemplateFavorite = useWorkoutStore(
    (s) => s.toggleTemplateFavorite,
  );

  const [showCreate, setShowCreate] = useState(false);
  const [confirmTemplate, setConfirmTemplate] =
    useState<WorkoutTemplate | null>(null);
  const [editingTemplate, setEditingTemplate] =
    useState<WorkoutTemplate | null>(null);

  const customTemplates = templates.filter((t) => t.custom);
  const defaultTemplates = templates.filter((t) => !t.custom);

  const handleTemplatePress = useCallback(
    (t: WorkoutTemplate) => setConfirmTemplate(t),
    [],
  );

  const handleConfirm = useCallback(() => {
    if (!confirmTemplate) return;
    if (!confirmTemplate.custom) {
      addTemplate(
        confirmTemplate.name,
        confirmTemplate.exerciseIds,
        confirmTemplate.color,
        confirmTemplate.estimatedDuration,
      );
    }
    startTemplateSession(confirmTemplate.id);
    router.push("/active-session");
    setConfirmTemplate(null);
  }, [confirmTemplate, startTemplateSession, addTemplate]);

  const handleFavorite = useCallback(
    (t: WorkoutTemplate) => {
      if (t.favorite) {
        toggleTemplateFavorite(t.id);
        return;
      }
      const currentCount = templates.filter((tmpl) => tmpl.favorite).length;
      if (currentCount >= MAX_FAVORITES) {
        Alert.alert(
          "Favourite Limit Reached",
          `You've hit the ${MAX_FAVORITES}-favourite limit.`,
          [{ text: "Got it" }],
        );
        return;
      }
      toggleTemplateFavorite(t.id);
    },
    [templates, toggleTemplateFavorite],
  );

  const handleEdit = useCallback(
    (t: WorkoutTemplate) => setEditingTemplate(t),
    [],
  );

  const handleDelete = useCallback(
    (t: WorkoutTemplate) => {
      Alert.alert("Delete Template", `Remove "${t.name}"?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteTemplate(t.id),
        },
      ]);
    },
    [deleteTemplate],
  );

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 16 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Create Template CTA ── */}
        <Pressable
          style={styles.createHero}
          onPress={() => setShowCreate(true)}
        >
          <View style={styles.createHeroLeft}>
            <View style={styles.createHeroIcon}>
              <Ionicons name="add" size={26} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.createHeroTitle}>Create Template</Text>
              <Text style={styles.createHeroSub}>
                Build your own custom workout
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
        </Pressable>

        {/* ── My Templates ── */}
        {customTemplates.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>MY TEMPLATES</Text>
              <Text style={styles.sectionCount}>{customTemplates.length}</Text>
            </View>
            {renderGrid(
              customTemplates,
              exercises,
              handleTemplatePress,
              handleFavorite,
              handleEdit,
              handleDelete,
            )}
          </View>
        )}

        {/* ── Recommended Templates ── */}
        {defaultTemplates.length > 0 && (
          <View style={styles.recSection}>
            {/* ── Big heading ── */}
            <View style={styles.recHeader}>
              <View style={styles.recHeaderLeft}>
                <View style={styles.recPill}>
                  <View style={styles.recPillDot} />
                  <Text style={styles.recPillText}>RECOMMENDED FOR YOU</Text>
                </View>
                <Text style={styles.recTitle}>Start Here.</Text>
                <Text style={styles.recSubtitle}>
                  Expert-designed programs for every goal.{"\n"}Pick one and
                  make it yours.
                </Text>
              </View>
              <View style={styles.recCountBlock}>
                <Text style={styles.recCountBig}>
                  {defaultTemplates.length}
                </Text>
                <Text style={styles.recCountLabel}>programs</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.recDividerRow}>
              <View style={styles.recDividerLine} />
              <Text style={styles.recDividerLabel}>FREE TO USE</Text>
              <View style={styles.recDividerLine} />
            </View>

            {/* Stacked list */}
            <View style={styles.recList}>
              {defaultTemplates.map((t, i) => (
                <RecommendedRow
                  key={t.id}
                  template={t}
                  exercises={exercises}
                  index={i}
                  onPress={() => handleTemplatePress(t)}
                />
              ))}
            </View>

            {/* Footer */}
            <View style={styles.recFooter}>
              <Ionicons
                name="information-circle-outline"
                size={13}
                color={Colors.textTertiary}
              />
              <Text style={styles.recFooterText}>
                Starting a program saves it to My Templates automatically.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <CreateTemplateSheet
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => setShowCreate(false)}
      />
      <CreateTemplateSheet
        visible={!!editingTemplate}
        templateToEdit={editingTemplate}
        onClose={() => setEditingTemplate(null)}
        onUpdated={() => setEditingTemplate(null)}
      />
      <TemplateConfirmSheet
        visible={!!confirmTemplate}
        template={confirmTemplate}
        exercises={exercises}
        onConfirm={handleConfirm}
        onClose={() => setConfirmTemplate(null)}
      />
    </View>
  );
});

export default TemplatesTab;

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 32 },

  // ── Create hero ──
  createHero: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.primary + "55",
    padding: 18,
    marginBottom: 24,
  },
  createHeroLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  createHeroIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: Colors.primary + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  createHeroTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 2,
  },
  createHeroSub: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "500",
  },

  // ── Custom grid ──
  gridRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  gridPlaceholder: { flex: 1 },
  section: { marginBottom: 28 },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  sectionCount: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },

  // ── Recommended ──
  recSection: { marginBottom: 24 },
  recHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 12,
  },
  recHeaderLeft: { flex: 1, gap: 8 },
  recPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: Colors.primary + "15",
    borderWidth: 1,
    borderColor: Colors.primary + "35",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  recPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  recPillText: {
    color: Colors.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  recTitle: {
    color: Colors.text,
    fontSize: 42,
    fontWeight: "900",
    letterSpacing: -1.5,
    lineHeight: 46,
  },
  recSubtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "400",
  },
  recCountBlock: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minWidth: 64,
  },
  recCountBig: {
    color: Colors.primary,
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -1,
  },
  recCountLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  recDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  recDividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  recDividerLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
  },

  // ── Row cards ──
  recList: { gap: 10 },
  rowCard: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    minHeight: 90,
  },
  rowIndex: {
    width: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surfaceElevated,
  },
  rowIndexText: { fontSize: 18, fontWeight: "900", letterSpacing: -0.5 },
  rowStrip: { width: 3 },
  rowBody: { flex: 1, padding: 12, gap: 6 },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  rowName: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  rowStartBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  rowStartText: { fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  rowMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  rowMetaItem: { flexDirection: "row", alignItems: "center", gap: 3 },
  rowMetaText: { color: Colors.textTertiary, fontSize: 11, fontWeight: "500" },
  rowMetaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.border,
  },
  rowDiffLabel: { fontSize: 10, fontWeight: "700" },
  rowTags: { flexDirection: "row", gap: 5, flexWrap: "wrap" },
  rowTag: { borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 },
  rowTagText: { fontSize: 9, fontWeight: "700" },

  recFooter: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 14,
    paddingHorizontal: 4,
  },
  recFooterText: {
    flex: 1,
    color: Colors.textTertiary,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "500",
  },
});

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
import { Colors } from "../../constants/theme";
import { useWorkoutStore } from "../../store/workoutStore";
import { Exercise, WorkoutTemplate } from "../../types/workout";
import CreateTemplateSheet from "./CreateTemplateSheet";
import TemplateCard from "./TemplateCard";
import TemplateConfirmSheet from "./TemplateConfirmSheet";

const MAX_FAVORITES = 5;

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

const TemplatesTab = memo(function TemplatesTab() {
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

  const handleTemplatePress = useCallback((t: WorkoutTemplate) => {
    setConfirmTemplate(t);
  }, []);

  const handleConfirm = useCallback(() => {
    if (!confirmTemplate) return;

    // Default templates don't exist in the backend — when the user first starts
    // one, save a user-owned copy (exactly like creating a custom template) so
    // the data belongs to their account.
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
      // Already favorited — always allow removal
      if (t.favorite) {
        toggleTemplateFavorite(t.id);
        return;
      }
      // Enforce 5-favourite cap
      const currentCount = templates.filter((tmpl) => tmpl.favorite).length;
      if (currentCount >= MAX_FAVORITES) {
        Alert.alert(
          "Favourite Limit Reached",
          `You've hit the ${MAX_FAVORITES}-favourite limit. Remove a favourite from another template first, then try again.`,
          [{ text: "Got it", style: "default" }],
        );
        return;
      }
      toggleTemplateFavorite(t.id);
    },
    [templates, toggleTemplateFavorite],
  );

  const handleEdit = useCallback((t: WorkoutTemplate) => {
    setEditingTemplate(t);
  }, []);

  const handleDelete = useCallback(
    (t: WorkoutTemplate) => {
      Alert.alert(
        "Delete Template",
        `Remove "${t.name}" from your templates?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => deleteTemplate(t.id),
          },
        ],
      );
    },
    [deleteTemplate],
  );

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Create Template — full-width hero CTA ── */}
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

        {/* ── Custom Templates ── */}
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

        {/* ── Default Templates ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>DEFAULT TEMPLATES</Text>
            <Text style={styles.sectionCount}>{defaultTemplates.length}</Text>
          </View>
          {defaultTemplates.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="document-outline"
                size={44}
                color={Colors.textTertiary}
              />
              <Text style={styles.emptyTitle}>No default templates</Text>
            </View>
          ) : (
            renderGrid(
              defaultTemplates,
              exercises,
              handleTemplatePress,
              handleFavorite,
              handleEdit,
              handleDelete,
            )
          )}
        </View>
      </ScrollView>

      {/* Create sheet */}
      <CreateTemplateSheet
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => setShowCreate(false)}
      />

      {/* Edit sheet — reuses CreateTemplateSheet in edit mode */}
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
  content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 120 },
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
  gridRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  gridPlaceholder: { flex: 1 },
  section: { marginBottom: 24 },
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
  emptyState: { alignItems: "center", paddingVertical: 40, gap: 10 },
  emptyTitle: { color: Colors.text, fontSize: 17, fontWeight: "800" },
});

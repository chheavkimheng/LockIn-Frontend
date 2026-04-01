import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import CreateExerciseSheet from "../../../components/workout/CreateExerciseSheet";
import ExerciseRow from "../../../components/workout/ExerciseRow";
import TemplateCard from "../../../components/workout/TemplateCard";
import { Colors } from "../../../constants/theme";
import { MUSCLE_GROUPS } from "../../../constants/workoutData";
import { useWorkoutStore } from "../../../store/workoutStore";

type Segment = "templates" | "exercises";

export default function WorkoutTab() {
  const {
    exercises,
    templates,
    activeSession,
    startBlankSession,
    startTemplateSession,
    startRepeatSession,
  } = useWorkoutStore();
  const [segment, setSegment] = useState<Segment>("templates");
  const [selectedMuscle, setSelectedMuscle] = useState("All");
  const [search, setSearch] = useState("");
  const [showCreateSheet, setShowCreateSheet] = useState(false);

  // If there's an active session already, redirect immediately
  useEffect(() => {
    if (activeSession) {
      router.replace("/active-session");
    }
  }, []);

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(-16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(headerY, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleStartTemplate = (templateId: string) => {
    startTemplateSession(templateId);
    router.push("/active-session");
  };

  const handleStartBlank = () => {
    startBlankSession();
    router.push("/active-session");
  };

  const handleRepeatLast = () => {
    startRepeatSession();
    router.push("/active-session");
  };

  const filteredExercises = exercises.filter((ex) => {
    const matchMuscle =
      selectedMuscle === "All" || ex.muscle === selectedMuscle;
    const matchSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    return matchMuscle && matchSearch;
  });

  const grouped = filteredExercises.reduce<Record<string, typeof exercises>>(
    (acc, ex) => {
      if (!acc[ex.muscle]) acc[ex.muscle] = [];
      acc[ex.muscle].push(ex);
      return acc;
    },
    {},
  );

  const favTemplates = templates.filter((t) => t.favorite);
  const otherTemplates = templates.filter((t) => !t.favorite);

  const hasLastSession = useWorkoutStore((s) => s.completedWorkouts.length > 0);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header ── */}
        <Animated.View
          style={[
            styles.header,
            { opacity: headerOpacity, transform: [{ translateY: headerY }] },
          ]}
        >
          <View style={styles.headerLeft}>
            <View style={styles.badgeRow}>
              <View style={styles.badgePill}>
                <Text style={styles.badgePillText}>FOR</Text>
              </View>
              <Text style={styles.badgeLabel}>YOUR FITNESS</Text>
            </View>
            <Text style={styles.pageTitle}>Workout</Text>
            <Text style={styles.pageSubtitle}>
              Templates & Exercise Library
            </Text>
          </View>
          {segment === "exercises" && (
            <Pressable
              style={styles.addBtn}
              onPress={() => setShowCreateSheet(true)}
            >
              <Ionicons name="add" size={24} color={Colors.text} />
            </Pressable>
          )}
        </Animated.View>

        {/* ── Segment ── */}
        <Animated.View style={[styles.segWrap, { opacity: headerOpacity }]}>
          <View style={styles.segControl}>
            {(["templates", "exercises"] as Segment[]).map((seg) => (
              <Pressable
                key={seg}
                style={[styles.segBtn, segment === seg && styles.segBtnActive]}
                onPress={() => setSegment(seg)}
              >
                <Ionicons
                  name={
                    seg === "templates"
                      ? "documents-outline"
                      : "barbell-outline"
                  }
                  size={14}
                  color={segment === seg ? Colors.text : Colors.textTertiary}
                  style={{ marginRight: 4 }}
                />
                <Text
                  style={[
                    styles.segText,
                    segment === seg && styles.segTextActive,
                  ]}
                >
                  {seg === "templates" ? "Templates" : "Exercises"}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        {/* ════ TEMPLATES ════ */}
        {segment === "templates" && (
          <>
            {/* Quick Start */}
            <View style={styles.quickRow}>
              <Pressable style={styles.quickPrimary} onPress={handleStartBlank}>
                <Ionicons
                  name="add-circle-outline"
                  size={20}
                  color={Colors.text}
                />
                <Text style={styles.quickPrimaryText}>BLANK</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.quickSecondary,
                  !hasLastSession && styles.quickSecondaryDisabled,
                ]}
                onPress={handleRepeatLast}
                disabled={!hasLastSession}
              >
                <Ionicons
                  name="refresh-outline"
                  size={18}
                  color={hasLastSession ? Colors.text : Colors.textTertiary}
                />
                <Text
                  style={[
                    styles.quickSecondaryText,
                    !hasLastSession && styles.quickSecondaryTextDisabled,
                  ]}
                >
                  REPEAT LAST
                </Text>
              </Pressable>
            </View>

            {/* Favourites */}
            {favTemplates.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionRow}>
                  <View style={styles.sectionTitleRow}>
                    <Ionicons name="star" size={12} color="#FFD93D" />
                    <Text style={styles.sectionTitle}>FAVOURITES</Text>
                  </View>
                  <Text style={styles.sectionCount}>
                    {favTemplates.length}/5
                  </Text>
                </View>
                {favTemplates.map((t) => (
                  <TemplateCard
                    key={t.id}
                    template={t}
                    exercises={exercises}
                    onStart={handleStartTemplate}
                    onOptions={(id) => console.log("Options:", id)}
                  />
                ))}
              </View>
            )}

            {/* All templates */}
            {otherTemplates.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>ALL TEMPLATES</Text>
                {otherTemplates.map((t) => (
                  <TemplateCard
                    key={t.id}
                    template={t}
                    exercises={exercises}
                    onStart={handleStartTemplate}
                    onOptions={(id) => console.log("Options:", id)}
                  />
                ))}
              </View>
            )}

            {templates.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons
                  name="document-outline"
                  size={40}
                  color={Colors.textTertiary}
                />
                <Text style={styles.emptyTitle}>No templates yet</Text>
                <Text style={styles.emptySubtitle}>
                  Start a blank workout to get going
                </Text>
              </View>
            )}
          </>
        )}

        {/* ════ EXERCISES ════ */}
        {segment === "exercises" && (
          <>
            {/* Search bar */}
            <View style={styles.searchWrap}>
              <View style={styles.searchBox}>
                <Ionicons
                  name="search-outline"
                  size={16}
                  color={Colors.textTertiary}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search exercises…"
                  placeholderTextColor={Colors.textTertiary}
                  value={search}
                  onChangeText={setSearch}
                  selectionColor={Colors.primary}
                />
                {search.length > 0 && (
                  <Pressable onPress={() => setSearch("")}>
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={Colors.textTertiary}
                    />
                  </Pressable>
                )}
              </View>
            </View>

            {/* Muscle filter */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
              contentContainerStyle={styles.filterContent}
            >
              {MUSCLE_GROUPS.map((m) => (
                <Pressable
                  key={m}
                  style={[
                    styles.filterPill,
                    selectedMuscle === m && styles.filterPillActive,
                  ]}
                  onPress={() => setSelectedMuscle(m)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selectedMuscle === m && styles.filterTextActive,
                    ]}
                  >
                    {m}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* List */}
            {filteredExercises.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="search-outline"
                  size={36}
                  color={Colors.textTertiary}
                />
                <Text style={styles.emptyTitle}>No exercises found</Text>
                <Pressable
                  style={styles.createBtn}
                  onPress={() => setShowCreateSheet(true)}
                >
                  <Ionicons name="add" size={16} color={Colors.text} />
                  <Text style={styles.createBtnText}>CREATE CUSTOM</Text>
                </Pressable>
              </View>
            ) : selectedMuscle === "All" ? (
              Object.entries(grouped).map(([muscle, exs]) => (
                <View key={muscle} style={styles.exGroup}>
                  <Text style={styles.exGroupLabel}>
                    {muscle.toUpperCase()}
                  </Text>
                  <View style={styles.exGroupCard}>
                    {exs.map((ex, idx) => (
                      <React.Fragment key={ex.id}>
                        {idx > 0 && <View style={styles.divider} />}
                        <ExerciseRow exercise={ex} />
                      </React.Fragment>
                    ))}
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.exGroup}>
                <Text style={styles.exGroupLabel}>
                  {selectedMuscle.toUpperCase()} · {filteredExercises.length}
                </Text>
                <View style={styles.exGroupCard}>
                  {filteredExercises.map((ex, idx) => (
                    <React.Fragment key={ex.id}>
                      {idx > 0 && <View style={styles.divider} />}
                      <ExerciseRow exercise={ex} />
                    </React.Fragment>
                  ))}
                </View>
              </View>
            )}

            {/* Create CTA */}
            {filteredExercises.length > 0 && (
              <Pressable
                style={styles.createCta}
                onPress={() => setShowCreateSheet(true)}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={16}
                  color={Colors.primary}
                />
                <Text style={styles.createCtaText}>CREATE CUSTOM EXERCISE</Text>
              </Pressable>
            )}
          </>
        )}
      </ScrollView>

      <CreateExerciseSheet
        visible={showCreateSheet}
        onClose={() => setShowCreateSheet(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingTop: 56,
    paddingBottom: 16,
  },
  headerLeft: { flex: 1 },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  badgePill: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgePillText: {
    color: Colors.text,
    fontWeight: "900",
    fontSize: 10,
    letterSpacing: 1.5,
  },
  badgeLabel: {
    color: Colors.text,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 3,
  },
  pageTitle: {
    fontSize: 36,
    fontWeight: "900",
    color: Colors.text,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  pageSubtitle: { fontSize: 13, color: Colors.textSecondary },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },

  segWrap: { marginBottom: 16 },
  segControl: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },
  segBtnActive: { backgroundColor: Colors.primary },
  segText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "700" },
  segTextActive: { color: Colors.text, fontWeight: "800" },

  quickRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  quickPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  quickPrimaryText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2,
  },
  quickSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 18,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  quickSecondaryDisabled: { opacity: 0.4 },
  quickSecondaryText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  quickSecondaryTextDisabled: { color: Colors.textTertiary },

  section: { marginBottom: 24 },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  sectionCount: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 12,
  },

  emptyState: { alignItems: "center", paddingVertical: 56, gap: 10 },
  emptyTitle: { color: Colors.text, fontSize: 17, fontWeight: "800" },
  emptySubtitle: { color: Colors.textSecondary, fontSize: 13 },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
  },
  createBtnText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  searchWrap: { marginBottom: 10 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 12 : 7,
    gap: 10,
  },
  searchInput: { flex: 1, color: Colors.text, fontSize: 14, fontWeight: "500" },

  filterScroll: { maxHeight: 44, marginHorizontal: -20 },
  filterContent: { paddingHorizontal: 20, gap: 8, alignItems: "center" },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: { color: Colors.textTertiary, fontSize: 12, fontWeight: "700" },
  filterTextActive: { color: Colors.text },

  exGroup: { marginBottom: 20, marginTop: 12 },
  exGroupLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 8,
  },
  exGroupCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16 },

  createCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: "dashed",
    borderRadius: 16,
    paddingVertical: 15,
    marginTop: 4,
  },
  createCtaText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
});

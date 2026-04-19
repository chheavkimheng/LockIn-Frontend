import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { useWorkoutStore } from "../../store/workoutStore";
import {
  Equipment,
  ExerciseCategory,
  WorkoutTemplate,
} from "../../types/workout";

// ─── Color options for the template accent bar ─────────────────────────────────
const TEMPLATE_COLORS = [
  "#27AE60",
  "#D35400",
  "#C0392B",
  "#16A085",
  "#2471A3",
  "#7D3C98",
  "#B7950B",
  "#1A5276",
  "#922B21",
  "#117A65",
  "#6E2FBF",
  "#E67E22",
];

const MUSCLE_FILTERS = [
  "All",
  "Chest",
  "Back",
  "Arms",
  "Shoulders",
  "Core",
  "Legs",
  "Full Body",
] as const;

const CAT_FILTERS: { label: string; value: ExerciseCategory | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Compound", value: "Compound" },
  { label: "Isolation", value: "Isolation" },
  { label: "Bodyweight", value: "Bodyweight" },
  { label: "Cardio", value: "Cardio" },
  { label: "Mobility", value: "Mobility" },
];

const EQUIP_FILTERS: { label: string; value: Equipment | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Barbell", value: "Barbell" },
  { label: "Dumbbell", value: "Dumbbell" },
  { label: "Cable", value: "Cable" },
  { label: "Machine", value: "Machine" },
  { label: "Bodyweight", value: "Bodyweight" },
  { label: "Other", value: "Other" },
];

// ─── Category badge colours (fixed: Compound was incorrectly keyed as Accessory)
const CAT_COLORS: Record<string, { bg: string; text: string }> = {
  Compound: { bg: "#FF525218", text: "#FF5252" }, // ← was "Accessory" (bug fix)
  Isolation: { bg: "#448AFF18", text: "#448AFF" },
  Bodyweight: { bg: "#4CAF5018", text: "#4CAF50" },
  Cardio: { bg: "#FF980018", text: "#FF9800" },
  Mobility: { bg: "#00BCD418", text: "#00BCD4" },
};

// Duration options
const DURATION_OPTIONS = [
  "15 min",
  "20 min",
  "30 min",
  "45 min",
  "60 min",
  "75 min",
  "90 min",
  "120 min",
];

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreated?: () => void;
  onUpdated?: () => void;
  /** Pass a custom template here to open the sheet in edit mode */
  templateToEdit?: WorkoutTemplate | null;
}

type Step = "details" | "exercises";

export default function CreateTemplateSheet({
  visible,
  onClose,
  onCreated,
  onUpdated,
  templateToEdit,
}: Props) {
  const allExercises = useWorkoutStore((s) => s.exercises ?? []);
  const addTemplate = useWorkoutStore((s) => s.addTemplate);
  const updateTemplate = useWorkoutStore((s) => s.updateTemplate);

  const isEditMode = !!templateToEdit;

  const translateY = useRef(new Animated.Value(900)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = React.useState(false);

  // ── Form state ──────────────────────────────────────────────────────────────
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("45 min");
  const [color, setColor] = useState(TEMPLATE_COLORS[0]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [nameError, setNameError] = useState<string | null>(null);

  // Exercise filter state
  const [exSearch, setExSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState<string>("All");
  const [catFilter, setCatFilter] = useState<ExerciseCategory | "All">("All");
  const [equipFilter, setEquipFilter] = useState<Equipment | "All">("All");
  const [showExFilters, setShowExFilters] = useState(false);

  // ── Animation ───────────────────────────────────────────────────────────────
  const animIn = () => {
    setMounted(true);
    // Pre-populate form when editing an existing template
    if (templateToEdit) {
      setName(templateToEdit.name);
      setDuration(templateToEdit.estimatedDuration);
      setColor(templateToEdit.color);
      setSelectedIds([...templateToEdit.exerciseIds]);
    }
    translateY.setValue(900);
    bgOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 9,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.timing(bgOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animOut = (cb?: () => void) => {
    Keyboard.dismiss();
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 900,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(bgOpacity, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMounted(false);
      resetForm();
      cb?.();
      onClose();
    });
  };

  const resetForm = () => {
    setStep("details");
    setName("");
    setDuration("45 min");
    setColor(TEMPLATE_COLORS[0]);
    setSelectedIds([]);
    setNameError(null);
    setExSearch("");
    setMuscleFilter("All");
    setCatFilter("All");
    setEquipFilter("All");
    setShowExFilters(false);
  };

  React.useEffect(() => {
    if (visible) animIn();
    else if (mounted) animOut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // ── Exercise filtering ───────────────────────────────────────────────────────
  const filteredExercises = useMemo(() => {
    return allExercises.filter((ex) => {
      const matchSearch =
        exSearch.length === 0 ||
        ex.name.toLowerCase().includes(exSearch.toLowerCase());
      const matchMuscle = muscleFilter === "All" || ex.muscle === muscleFilter;
      const matchCat = catFilter === "All" || ex.category === catFilter;
      const matchEquip = equipFilter === "All" || ex.equipment === equipFilter;
      return matchSearch && matchMuscle && matchCat && matchEquip;
    });
  }, [allExercises, exSearch, muscleFilter, catFilter, equipFilter]);

  const toggleExercise = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const moveUp = (idx: number) => {
    if (idx === 0) return;
    setSelectedIds((prev) => {
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  };

  const moveDown = (idx: number) => {
    setSelectedIds((prev) => {
      if (idx === prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  };

  // ── Save ────────────────────────────────────────────────────────────────────
  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Template name is required.");
      return;
    }
    if (trimmed.length > 60) {
      setNameError("Max 60 characters.");
      return;
    }
    if (isEditMode && templateToEdit) {
      updateTemplate(templateToEdit.id, trimmed, selectedIds, color, duration);
      onUpdated?.();
    } else {
      addTemplate(trimmed, selectedIds, color, duration);
      onCreated?.();
    }
    animOut();
  };

  const goToExercises = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Template name is required.");
      return;
    }
    setNameError(null);
    setStep("exercises");
  };

  if (!mounted && !visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: bgOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => animOut()} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        {/* Handle */}
        <View style={styles.handleWrap}>
          <View style={styles.handle} />
        </View>

        {/* Color accent on top */}
        <View style={[styles.accentBar, { backgroundColor: color }]} />

        {/* Header */}
        <View style={styles.sheetHeader}>
          {step === "exercises" ? (
            <Pressable
              style={styles.backBtn}
              onPress={() => setStep("details")}
            >
              <Ionicons name="chevron-back" size={22} color={Colors.text} />
            </Pressable>
          ) : (
            <View style={{ width: 34 }} />
          )}
          <View style={styles.headerCenter}>
            <Text style={styles.sheetTitle}>
              {step === "details"
                ? isEditMode
                  ? "Edit Template"
                  : "New Template"
                : "Add Exercises"}
            </Text>
            {step === "exercises" && (
              <Text style={styles.sheetSub}>{selectedIds.length} selected</Text>
            )}
          </View>
          <Pressable style={styles.closeBtn} onPress={() => animOut()}>
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </Pressable>
        </View>

        {/* ── STEP 1: Details ── */}
        {step === "details" && (
          <ScrollView
            style={styles.flex}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.stepContent}
          >
            {/* Name */}
            <Text style={styles.fieldLabel}>TEMPLATE NAME</Text>
            <View
              style={[styles.inputWrap, nameError ? styles.inputWrapErr : null]}
            >
              <TextInput
                style={styles.input}
                placeholder="e.g. Push Day B"
                placeholderTextColor={Colors.textTertiary}
                value={name}
                onChangeText={(v) => {
                  setName(v);
                  if (nameError) setNameError(null);
                }}
                maxLength={60}
                selectionColor={Colors.primary}
              />
            </View>
            <View style={styles.inputMeta}>
              {nameError ? (
                <Text style={styles.errorText}>{nameError}</Text>
              ) : (
                <View />
              )}
              <Text style={styles.charCount}>{name.length}/60</Text>
            </View>

            {/* Duration */}
            <Text style={styles.fieldLabel}>ESTIMATED DURATION</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.pillScroll}
            >
              {DURATION_OPTIONS.map((d) => (
                <Pressable
                  key={d}
                  style={[styles.pill, duration === d && styles.pillActive]}
                  onPress={() => setDuration(d)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      duration === d && styles.pillTextActive,
                    ]}
                  >
                    {d}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Color picker */}
            <Text style={styles.fieldLabel}>ACCENT COLOR</Text>
            <View style={styles.colorGrid}>
              {TEMPLATE_COLORS.map((c) => (
                <Pressable
                  key={c}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    color === c && styles.colorDotActive,
                  ]}
                  onPress={() => setColor(c)}
                >
                  {color === c && (
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  )}
                </Pressable>
              ))}
            </View>

            {/* Preview card */}
            <View style={[styles.previewCard, { borderColor: color + "60" }]}>
              <View
                style={[styles.previewAccent, { backgroundColor: color }]}
              />
              <View style={styles.previewInner}>
                <View
                  style={[
                    styles.previewIcon,
                    { backgroundColor: color + "22" },
                  ]}
                >
                  <Text style={[styles.previewLetter, { color }]}>
                    {name.charAt(0).toUpperCase() || "?"}
                  </Text>
                </View>
                <Text style={styles.previewName} numberOfLines={2}>
                  {name || "Template name"}
                </Text>
                <Text style={styles.previewDur}>{duration}</Text>
              </View>
            </View>

            <Pressable
              style={[styles.nextBtn, { backgroundColor: color }]}
              onPress={goToExercises}
            >
              <Text style={styles.nextBtnText}>
                {isEditMode ? "EDIT EXERCISES" : "SELECT EXERCISES"}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </Pressable>

            <View style={{ height: 40 }} />
          </ScrollView>
        )}

        {/* ── STEP 2: Exercise picker ── */}
        {step === "exercises" && (
          <View style={styles.flex}>
            {/* Search + filter toggle */}
            <View style={styles.exSearchRow}>
              <View style={styles.exSearchBox}>
                <Ionicons
                  name="search-outline"
                  size={15}
                  color={Colors.textTertiary}
                />
                <TextInput
                  style={styles.exSearchInput}
                  placeholder="Search exercises…"
                  placeholderTextColor={Colors.textTertiary}
                  value={exSearch}
                  onChangeText={setExSearch}
                  selectionColor={Colors.primary}
                />
                {exSearch.length > 0 && (
                  <Pressable onPress={() => setExSearch("")}>
                    <Ionicons
                      name="close-circle"
                      size={15}
                      color={Colors.textTertiary}
                    />
                  </Pressable>
                )}
              </View>
              <Pressable
                style={[
                  styles.filterToggle,
                  showExFilters && styles.filterToggleActive,
                ]}
                onPress={() => setShowExFilters((v) => !v)}
              >
                <Ionicons
                  name="options-outline"
                  size={17}
                  color={showExFilters ? Colors.primary : Colors.textSecondary}
                />
              </Pressable>
            </View>

            {/* Filter pills */}
            {showExFilters && (
              <View style={styles.exFilters}>
                <Text style={styles.filterMiniLabel}>MUSCLE</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.miniPillScroll}
                  contentContainerStyle={styles.miniPillContent}
                >
                  {MUSCLE_FILTERS.map((m) => (
                    <Pressable
                      key={m}
                      style={[
                        styles.miniPill,
                        muscleFilter === m && styles.miniPillActive,
                      ]}
                      onPress={() => setMuscleFilter(m)}
                    >
                      <Text
                        style={[
                          styles.miniPillText,
                          muscleFilter === m && styles.miniPillTextActive,
                        ]}
                      >
                        {m}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <Text style={[styles.filterMiniLabel, { marginTop: 7 }]}>
                  CATEGORY
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.miniPillScroll}
                  contentContainerStyle={styles.miniPillContent}
                >
                  {CAT_FILTERS.map((f) => (
                    <Pressable
                      key={f.value}
                      style={[
                        styles.miniPill,
                        catFilter === f.value && styles.miniPillActive,
                      ]}
                      onPress={() =>
                        setCatFilter(f.value as ExerciseCategory | "All")
                      }
                    >
                      <Text
                        style={[
                          styles.miniPillText,
                          catFilter === f.value && styles.miniPillTextActive,
                        ]}
                      >
                        {f.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <Text style={[styles.filterMiniLabel, { marginTop: 7 }]}>
                  EQUIPMENT
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.miniPillScroll}
                  contentContainerStyle={styles.miniPillContent}
                >
                  {EQUIP_FILTERS.map((f) => (
                    <Pressable
                      key={f.value}
                      style={[
                        styles.miniPill,
                        equipFilter === f.value && styles.miniPillActive,
                      ]}
                      onPress={() =>
                        setEquipFilter(f.value as Equipment | "All")
                      }
                    >
                      <Text
                        style={[
                          styles.miniPillText,
                          equipFilter === f.value && styles.miniPillTextActive,
                        ]}
                      >
                        {f.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            <ScrollView
              style={styles.flex}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Selected order section */}
              {selectedIds.length > 0 && (
                <View style={styles.selectedSection}>
                  <Text style={styles.selectedLabel}>
                    ORDER ({selectedIds.length})
                  </Text>
                  {selectedIds.map((id, idx) => {
                    const ex = allExercises.find((e) => e.id === id);
                    if (!ex) return null;
                    return (
                      <View key={id} style={styles.orderedRow}>
                        <View style={styles.orderBtns}>
                          <Pressable
                            onPress={() => moveUp(idx)}
                            disabled={idx === 0}
                            style={styles.orderBtn}
                          >
                            <Ionicons
                              name="chevron-up"
                              size={13}
                              color={
                                idx === 0 ? Colors.border : Colors.textSecondary
                              }
                            />
                          </Pressable>
                          <Pressable
                            onPress={() => moveDown(idx)}
                            disabled={idx === selectedIds.length - 1}
                            style={styles.orderBtn}
                          >
                            <Ionicons
                              name="chevron-down"
                              size={13}
                              color={
                                idx === selectedIds.length - 1
                                  ? Colors.border
                                  : Colors.textSecondary
                              }
                            />
                          </Pressable>
                        </View>
                        <View
                          style={[
                            styles.exIconSm,
                            { backgroundColor: ex.color + "20" },
                          ]}
                        >
                          <Ionicons
                            name="barbell-outline"
                            size={13}
                            color={ex.color}
                          />
                        </View>
                        <Text style={styles.orderedName} numberOfLines={1}>
                          {ex.name}
                        </Text>
                        <Pressable
                          onPress={() => toggleExercise(id)}
                          style={styles.removeBtn}
                        >
                          <Ionicons
                            name="close-circle"
                            size={18}
                            color={Colors.textTertiary}
                          />
                        </Pressable>
                      </View>
                    );
                  })}
                  <View style={styles.sectionDivider} />
                </View>
              )}

              {/* Browse section */}
              <Text style={styles.browseLabel}>
                {filteredExercises.length} EXERCISE
                {filteredExercises.length !== 1 ? "S" : ""}
              </Text>
              {filteredExercises.map((ex) => {
                const isSelected = selectedIds.includes(ex.id);
                const catStyle = CAT_COLORS[ex.category] ?? {
                  bg: Colors.surface,
                  text: Colors.textSecondary,
                };
                return (
                  <Pressable
                    key={ex.id}
                    style={[
                      styles.browseRow,
                      isSelected && styles.browseRowSelected,
                    ]}
                    onPress={() => toggleExercise(ex.id)}
                  >
                    <View
                      style={[
                        styles.exIconSm,
                        { backgroundColor: ex.color + "20" },
                      ]}
                    >
                      <Ionicons
                        name="barbell-outline"
                        size={14}
                        color={ex.color}
                      />
                    </View>
                    <View style={styles.browseInfo}>
                      <Text
                        style={[
                          styles.browseName,
                          isSelected && styles.browseNameSelected,
                        ]}
                      >
                        {ex.name}
                      </Text>
                      <Text style={styles.browseMeta}>
                        {ex.muscle} · {ex.equipment}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.catBadgeSm,
                        { backgroundColor: catStyle.bg },
                      ]}
                    >
                      <Text
                        style={[styles.catTextSm, { color: catStyle.text }]}
                      >
                        {ex.category}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.checkCircle,
                        isSelected && {
                          backgroundColor: Colors.primary,
                          borderColor: Colors.primary,
                        },
                      ]}
                    >
                      {isSelected && (
                        <Ionicons name="checkmark" size={13} color="#fff" />
                      )}
                    </View>
                  </Pressable>
                );
              })}
              <View style={{ height: 120 }} />
            </ScrollView>

            {/* Save CTA */}
            <View style={styles.saveCta}>
              <View style={styles.saveCtaInfo}>
                <Text style={styles.saveCtaCount}>
                  {selectedIds.length} exercises
                </Text>
                <Text style={styles.saveCtaDur}>{duration}</Text>
              </View>
              <Pressable
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor:
                      selectedIds.length === 0 ? Colors.border : color,
                  },
                ]}
                onPress={handleSave}
                disabled={selectedIds.length === 0}
              >
                <Ionicons name="checkmark" size={16} color="#fff" />
                <Text style={styles.saveBtnText}>
                  {isEditMode ? "SAVE CHANGES" : "SAVE TEMPLATE"}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  sheet: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 83 : 60,
    left: 12,
    right: 12,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 26,
    height: "85%",
    shadowColor: "#000",
    shadowOpacity: 0.45,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: -4 },
    elevation: 20,
  },
  flex: { flex: 1 },
  handleWrap: { alignItems: "center", paddingTop: 12, paddingBottom: 6 },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  accentBar: { height: 3 },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 8,
  },
  backBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  sheetTitle: { color: Colors.text, fontSize: 18, fontWeight: "900" },
  sheetSub: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Step 1 ──────────────────────────────────────────────────────────────────
  stepContent: { paddingHorizontal: 22, paddingTop: 4, paddingBottom: 20 },
  fieldLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 8,
    marginTop: 16,
  },
  inputWrap: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 13 : 9,
  },
  inputWrapErr: { borderColor: "#FF6B6B", backgroundColor: "#FF6B6B10" },
  input: { color: Colors.text, fontSize: 15, fontWeight: "500" },
  inputMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  errorText: { color: "#FF6B6B", fontSize: 12, fontWeight: "500" },
  charCount: { color: Colors.textTertiary, fontSize: 11 },
  pillScroll: { marginBottom: 4 },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginRight: 8,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "700" },
  pillTextActive: { color: Colors.text },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 4,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  colorDotActive: {
    borderWidth: 3,
    borderColor: Colors.text,
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1.5,
    overflow: "hidden",
    marginTop: 20,
    marginBottom: 20,
  },
  previewAccent: { height: 3 },
  previewInner: { padding: 14, gap: 6 },
  previewIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  previewLetter: { fontSize: 22, fontWeight: "900" },
  previewName: { color: Colors.text, fontSize: 14, fontWeight: "800" },
  previewDur: { color: Colors.textTertiary, fontSize: 12 },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  nextBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  // ── Step 2 ──────────────────────────────────────────────────────────────────
  exSearchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  exSearchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 9 : 5,
    gap: 7,
  },
  exSearchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    fontWeight: "500",
  },
  filterToggle: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filterToggleActive: {
    borderColor: Colors.primary + "70",
    backgroundColor: Colors.primary + "12",
  },
  exFilters: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterMiniLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  miniPillScroll: { maxHeight: 34 },
  miniPillContent: { gap: 6, alignItems: "center" },
  miniPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  miniPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  miniPillText: { color: Colors.textTertiary, fontSize: 11, fontWeight: "700" },
  miniPillTextActive: { color: Colors.text },

  // Selected order
  selectedSection: { paddingHorizontal: 16, paddingTop: 8 },
  selectedLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 6,
  },
  orderedRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    gap: 8,
  },
  orderBtns: { flexDirection: "column", gap: 0 },
  orderBtn: { padding: 2 },
  exIconSm: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  orderedName: { flex: 1, color: Colors.text, fontSize: 13, fontWeight: "700" },
  removeBtn: { padding: 2 },
  sectionDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 10,
  },

  // Browse
  browseLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  browseRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  browseRowSelected: { backgroundColor: Colors.primary + "0A" },
  browseInfo: { flex: 1 },
  browseName: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
  },
  browseNameSelected: { color: Colors.primary },
  browseMeta: { color: Colors.textTertiary, fontSize: 11 },
  catBadgeSm: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  catTextSm: { fontSize: 9, fontWeight: "700", letterSpacing: 0.5 },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },

  // Save CTA
  saveCta: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 12,
  },
  saveCtaInfo: { flex: 1 },
  saveCtaCount: { color: Colors.text, fontSize: 14, fontWeight: "800" },
  saveCtaDur: { color: Colors.textTertiary, fontSize: 12, marginTop: 1 },
  saveBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
});

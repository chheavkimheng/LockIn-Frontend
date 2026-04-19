import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Modal,
  PanResponder,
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
import { Exercise, ExerciseCategory } from "../../types/workout";

// ─── Constants ────────────────────────────────────────────────────────────────
const MUSCLE_FILTERS = [
  "All",
  "Chest",
  "Back",
  "Arms",
  "Shoulders",
  "Core",
  "Legs",
  "Full Body",
];

const DURATION_OPTIONS = [
  "30 min",
  "45 min",
  "60 min",
  "75 min",
  "90 min",
  "120 min",
];

const CAT_COLORS: Record<ExerciseCategory, { bg: string; text: string }> = {
  Compound: { bg: "#FF525218", text: "#FF5252" },
  Isolation: { bg: "#448AFF18", text: "#448AFF" },
  Bodyweight: { bg: "#4CAF5018", text: "#4CAF50" },
  Cardio: { bg: "#FF980018", text: "#FF9800" },
  Mobility: { bg: "#00BCD418", text: "#00BCD4" },
};

const SHEET_HEIGHT = 680;

// ─── Tabs ─────────────────────────────────────────────────────────────────────
type Tab = "exercises" | "settings";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function QuickStartSheet({ visible, onClose }: Props) {
  const exercises = useWorkoutStore((s) => s.exercises ?? []);
  const startBlankSession = useWorkoutStore((s) => s.startBlankSession);
  const addExerciseToSession = useWorkoutStore((s) => s.addExerciseToSession);

  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  // ── Exercise picker state ──────────────────────────────────────────────────
  const [tab, setTab] = useState<Tab>("exercises");
  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // ── Settings state ─────────────────────────────────────────────────────────
  const [duration, setDuration] = useState("60 min");

  // ── Animations ────────────────────────────────────────────────────────────
  const animateIn = () => {
    translateY.setValue(SHEET_HEIGHT);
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

  const animateOut = (cb?: () => void) => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: SHEET_HEIGHT,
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
      setSearch("");
      setMuscle("All");
      setSelected(new Set());
      setTab("exercises");
      setDuration("60 min");
      cb?.();
      onClose();
    });
  };

  useEffect(() => {
    if (visible) {
      setMounted(true);
      animateIn();
    } else if (mounted) {
      animateOut();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 100 || g.vy > 0.6) animateOut();
        else
          Animated.spring(translateY, {
            toValue: 0,
            friction: 8,
            useNativeDriver: true,
          }).start();
      },
    }),
  ).current;

  // ── Filtered exercises ─────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return exercises.filter((ex) => {
      const matchMuscle = muscle === "All" || ex.muscle === muscle;
      const matchSearch = ex.name.toLowerCase().includes(search.toLowerCase());
      return matchMuscle && matchSearch;
    });
  }, [exercises, muscle, search]);

  const toggleSelect = (exercise: Exercise) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(exercise.id)) next.delete(exercise.id);
      else next.add(exercise.id);
      return next;
    });
  };

  const handleStart = () => {
    animateOut(() => {
      startBlankSession();
      // Add selected exercises in order
      selected.forEach((id) => addExerciseToSession(id));
      router.push("/active-session" as any);
    });
  };

  return (
    <Modal
      visible={mounted || visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => animateOut()}
    >
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: bgOpacity }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => animateOut()}
        />
      </Animated.View>

      {/* Sheet */}
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        {/* Handle */}
        <View style={styles.handleWrap} {...pan.panHandlers}>
          <View style={styles.handle} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconWrap}>
              <Ionicons name="barbell" size={18} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.title}>Quick Start</Text>
              <Text style={styles.subtitle}>Build your workout on the fly</Text>
            </View>
          </View>
          <Pressable onPress={() => animateOut()} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </Pressable>
        </View>

        {/* Tab bar */}
        <View style={styles.tabBar}>
          <Pressable
            style={[styles.tabBtn, tab === "exercises" && styles.tabBtnActive]}
            onPress={() => setTab("exercises")}
          >
            <Ionicons
              name="barbell-outline"
              size={14}
              color={tab === "exercises" ? Colors.primary : Colors.textTertiary}
            />
            <Text
              style={[
                styles.tabLabel,
                tab === "exercises" && styles.tabLabelActive,
              ]}
            >
              Exercises
            </Text>
            {selected.size > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{selected.size}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            style={[styles.tabBtn, tab === "settings" && styles.tabBtnActive]}
            onPress={() => setTab("settings")}
          >
            <Ionicons
              name="timer-outline"
              size={14}
              color={tab === "settings" ? Colors.primary : Colors.textTertiary}
            />
            <Text
              style={[
                styles.tabLabel,
                tab === "settings" && styles.tabLabelActive,
              ]}
            >
              Settings
            </Text>
          </Pressable>
        </View>

        {/* ── EXERCISES TAB ── */}
        {tab === "exercises" && (
          <>
            {/* Search */}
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

            {/* Muscle filter pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
              contentContainerStyle={styles.filterContent}
            >
              {MUSCLE_FILTERS.map((m) => (
                <Pressable
                  key={m}
                  style={[
                    styles.filterPill,
                    muscle === m && styles.filterPillActive,
                  ]}
                  onPress={() => setMuscle(m)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      muscle === m && styles.filterTextActive,
                    ]}
                  >
                    {m}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Exercise list */}
            <ScrollView
              style={styles.list}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {filtered.length === 0 ? (
                <View style={styles.empty}>
                  <Ionicons
                    name="search-outline"
                    size={32}
                    color={Colors.textTertiary}
                  />
                  <Text style={styles.emptyText}>No exercises found</Text>
                </View>
              ) : (
                filtered.map((ex, idx) => {
                  const isSelected = selected.has(ex.id);
                  const catStyle = CAT_COLORS[ex.category] ?? {
                    bg: Colors.surface,
                    text: Colors.textSecondary,
                  };
                  return (
                    <React.Fragment key={ex.id}>
                      {idx > 0 && <View style={styles.divider} />}
                      <Pressable
                        style={[
                          styles.exRow,
                          isSelected && styles.exRowSelected,
                        ]}
                        onPress={() => toggleSelect(ex)}
                      >
                        <View
                          style={[
                            styles.iconCircle,
                            { backgroundColor: ex.color + "22" },
                          ]}
                        >
                          <Ionicons
                            name="barbell-outline"
                            size={18}
                            color={ex.color}
                          />
                        </View>
                        <View style={styles.exInfo}>
                          <Text style={styles.exName}>{ex.name}</Text>
                          <View style={styles.exMetaRow}>
                            <Text style={styles.exMeta}>{ex.muscle}</Text>
                            <View
                              style={[
                                styles.catBadge,
                                { backgroundColor: catStyle.bg },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.catText,
                                  { color: catStyle.text },
                                ]}
                              >
                                {ex.category}
                              </Text>
                            </View>
                          </View>
                        </View>
                        <View
                          style={[
                            styles.checkCircle,
                            isSelected && styles.checkCircleActive,
                          ]}
                        >
                          {isSelected && (
                            <Ionicons name="checkmark" size={14} color="#fff" />
                          )}
                        </View>
                      </Pressable>
                    </React.Fragment>
                  );
                })
              )}
              <View style={{ height: 40 }} />
            </ScrollView>
          </>
        )}

        {/* ── SETTINGS TAB ── */}
        {tab === "settings" && (
          <ScrollView
            style={styles.settingsScroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Estimated duration */}
            <View style={styles.settingSection}>
              <Text style={styles.settingLabel}>ESTIMATED DURATION</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pillRow}
              >
                {DURATION_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt}
                    style={[styles.pill, duration === opt && styles.pillActive]}
                    onPress={() => setDuration(opt)}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        duration === opt && styles.pillTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Selected exercises summary */}
            {selected.size > 0 && (
              <View style={styles.settingSection}>
                <Text style={styles.settingLabel}>
                  SELECTED EXERCISES ({selected.size})
                </Text>
                <View style={styles.selectedList}>
                  {[...selected].map((id) => {
                    const ex = exercises.find((e) => e.id === id);
                    if (!ex) return null;
                    return (
                      <View key={id} style={styles.selectedItem}>
                        <View
                          style={[
                            styles.selectedDot,
                            { backgroundColor: ex.color },
                          ]}
                        />
                        <Text style={styles.selectedName}>{ex.name}</Text>
                        <Text style={styles.selectedMuscle}>{ex.muscle}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={{ height: 120 }} />
          </ScrollView>
        )}

        {/* ── CTA ── */}
        <View style={styles.ctaWrap}>
          {selected.size === 0 ? (
            <View style={styles.ctaHint}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={Colors.textTertiary}
              />
              <Text style={styles.ctaHintText}>
                Select at least 1 exercise to begin
              </Text>
            </View>
          ) : (
            <Pressable style={styles.startBtn} onPress={handleStart}>
              <Ionicons name="barbell" size={18} color="#fff" />
              <Text style={styles.startBtnText}>
                START — {selected.size} EXERCISE{selected.size !== 1 ? "S" : ""}
              </Text>
            </Pressable>
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surfaceElevated,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingBottom: Platform.OS === "ios" ? 34 : 16,
    height: SHEET_HEIGHT,
  },
  handleWrap: { alignItems: "center", paddingTop: 12, paddingBottom: 6 },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primary + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "900", color: Colors.text },
  subtitle: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontWeight: "500",
    marginTop: 1,
  },
  closeBtn: { padding: 4 },

  // ── Tab bar ────────────────────────────────────────────────────────────────
  tabBar: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 3,
    gap: 3,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  tabBtnActive: { backgroundColor: Colors.surfaceElevated },
  tabLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textTertiary,
  },
  tabLabelActive: { color: Colors.primary },
  badge: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },

  // ── Search ─────────────────────────────────────────────────────────────────
  searchWrap: { paddingHorizontal: 16, marginBottom: 8 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 6,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    fontWeight: "500",
  },

  // ── Filter pills ───────────────────────────────────────────────────────────
  filterScroll: { maxHeight: 44 },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: "center",
    paddingVertical: 4,
  },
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
  filterText: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "700",
  },
  filterTextActive: { color: Colors.text },

  // ── Exercise list ──────────────────────────────────────────────────────────
  list: { flex: 1, marginTop: 8 },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  exRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  exRowSelected: {
    backgroundColor: Colors.primary + "0C",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  exInfo: { flex: 1 },
  exName: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  exMetaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  exMeta: { color: Colors.textTertiary, fontSize: 12 },
  catBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  catText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
  },
  checkCircleActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  empty: { alignItems: "center", paddingVertical: 40, gap: 12 },
  emptyText: {
    color: Colors.textTertiary,
    fontSize: 14,
    fontWeight: "600",
  },

  // ── Settings tab ───────────────────────────────────────────────────────────
  settingsScroll: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  settingSection: { marginBottom: 24 },
  settingLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 10,
  },
  pillRow: {
    gap: 8,
    paddingBottom: 4,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  pillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  pillText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "700" },
  pillTextActive: { color: "#fff" },
  selectedList: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  selectedItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  selectedDot: { width: 8, height: 8, borderRadius: 4 },
  selectedName: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  selectedMuscle: { color: Colors.textTertiary, fontSize: 11 },

  // ── CTA ───────────────────────────────────────────────────────────────────
  ctaWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  ctaHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  ctaHintText: {
    color: Colors.textTertiary,
    fontSize: 13,
    fontWeight: "500",
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: Colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  startBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
});

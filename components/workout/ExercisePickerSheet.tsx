import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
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
import { MUSCLE_GROUPS, MUSCLE_ICONS } from "../../constants/workoutData";
import { useWorkoutStore } from "../../store/workoutStore";
import { Exercise } from "../../types/workout";

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd?: (exerciseId: string) => void;
}

const SHEET_HEIGHT = 600;

export default function ExercisePickerSheet({
  visible,
  onClose,
  onAdd,
}: Props) {
  const { exercises, addExerciseToSession } = useWorkoutStore();
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("All");
  const [added, setAdded] = useState<Set<string>>(new Set());

  const dismiss = () => {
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
      setSelectedMuscle("All");
      setAdded(new Set());
      onClose();
    });
  };

  useEffect(() => {
    if (visible) {
      setMounted(true);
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
    } else if (mounted) {
      dismiss();
    }
  }, [visible]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 100 || g.vy > 0.6) dismiss();
        else
          Animated.spring(translateY, {
            toValue: 0,
            friction: 8,
            useNativeDriver: true,
          }).start();
      },
    }),
  ).current;

  const filtered = useMemo(
    () =>
      exercises.filter((ex) => {
        const matchMuscle =
          selectedMuscle === "All" || ex.muscle === selectedMuscle;
        const matchSearch = ex.name
          .toLowerCase()
          .includes(search.toLowerCase());
        return matchMuscle && matchSearch;
      }),
    [exercises, selectedMuscle, search],
  );

  const handleAdd = (exercise: Exercise) => {
    addExerciseToSession(exercise.id);
    setAdded((prev) => new Set([...prev, exercise.id]));
    onAdd?.(exercise.id);
  };

  if (!mounted && !visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.backdrop, { opacity: bgOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />
      </Animated.View>

      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        {/* Handle */}
        <View style={styles.handleWrap} {...panResponder.panHandlers}>
          <View style={styles.handle} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Add Exercise</Text>
          <Pressable onPress={dismiss} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </Pressable>
        </View>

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
              const isAdded = added.has(ex.id);
              const iconName = MUSCLE_ICONS[ex.muscle] ?? "barbell";
              return (
                <React.Fragment key={ex.id}>
                  {idx > 0 && <View style={styles.divider} />}
                  <Pressable
                    style={styles.exRow}
                    onPress={() => !isAdded && handleAdd(ex)}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        { backgroundColor: ex.color + "20" },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={iconName as any}
                        size={18}
                        color={ex.color}
                      />
                    </View>
                    <View style={styles.exInfo}>
                      <Text style={styles.exName}>{ex.name}</Text>
                      <Text style={styles.exMeta}>
                        {ex.muscle} · {ex.category}
                      </Text>
                    </View>
                    <View style={[styles.addBtn, isAdded && styles.addBtnDone]}>
                      <Ionicons
                        name={isAdded ? "checkmark" : "add"}
                        size={18}
                        color={isAdded ? Colors.primary : Colors.textSecondary}
                      />
                    </View>
                  </Pressable>
                </React.Fragment>
              );
            })
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </Animated.View>
    </View>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: Platform.OS === "ios" ? 34 : 16,
    height: SHEET_HEIGHT,
  },
  handleWrap: { alignItems: "center", paddingTop: 12, paddingBottom: 8 },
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
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  title: { fontSize: 20, fontWeight: "900", color: Colors.text },
  closeBtn: { padding: 4 },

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
  searchInput: { flex: 1, color: Colors.text, fontSize: 14, fontWeight: "500" },

  filterScroll: { maxHeight: 44 },
  filterContent: { paddingHorizontal: 16, gap: 8, alignItems: "center" },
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

  list: { flex: 1, marginTop: 8 },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16 },
  exRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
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
    marginBottom: 2,
  },
  exMeta: { color: Colors.textTertiary, fontSize: 12 },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnDone: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary + "40",
  },

  empty: { alignItems: "center", paddingVertical: 40, gap: 12 },
  emptyText: { color: Colors.textTertiary, fontSize: 14, fontWeight: "600" },
});

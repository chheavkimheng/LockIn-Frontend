import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";
import { MUSCLE_GROUPS } from "../../constants/workoutData";
import { useWorkoutStore } from "../../store/workoutStore";
import { Equipment, ExerciseCategory } from "../../types/workout";
import ExerciseCategoryCard from "./ExerciseCategoryCard";

const CATEGORY_FILTERS: { label: string; value: ExerciseCategory | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Compound", value: "Compound" },
  { label: "Isolation", value: "Isolation" },
  { label: "Bodyweight", value: "Bodyweight" },
  { label: "Cardio", value: "Cardio" },
  { label: "Mobility", value: "Mobility" },
];

const EQUIPMENT_FILTERS: { label: string; value: Equipment | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Barbell", value: "Barbell" },
  { label: "Dumbbell", value: "Dumbbell" },
  { label: "Cable", value: "Cable" },
  { label: "Machine", value: "Machine" },
  { label: "Bodyweight", value: "Bodyweight" },
  { label: "Other", value: "Other" },
];

interface Props {
  onCreatePress?: () => void;
}

const TAB_BAR_HEIGHT = 49;

export default function ExercisesTab({ onCreatePress }: Props) {
  const insets = useSafeAreaInsets();
  const exercises = useWorkoutStore((s) => s.exercises ?? []);
  const loadExercises = useWorkoutStore((s) => s.loadExercises);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<
    ExerciseCategory | "All"
  >("All");
  const [equipmentFilter, setEquipmentFilter] = useState<Equipment | "All">(
    "All",
  );

  // ── Fetch exercises from API on mount ────────────────────────────────────────
  useEffect(() => {
    loadExercises();
  }, [loadExercises]);

  const isSearching =
    search.length > 0 || categoryFilter !== "All" || equipmentFilter !== "All";

  const filteredForSearch = isSearching
    ? exercises.filter((ex) => {
        const matchSearch =
          search.length === 0 ||
          ex.name.toLowerCase().includes(search.toLowerCase());
        const matchCat =
          categoryFilter === "All" || ex.category === categoryFilter;
        const matchEquip =
          equipmentFilter === "All" || ex.equipment === equipmentFilter;
        return matchSearch && matchCat && matchEquip;
      })
    : [];

  const hasActiveFilters =
    categoryFilter !== "All" || equipmentFilter !== "All";

  const handleCategoryPress = (categoryId: string) => {
    router.push({
      pathname: "/(tabs)/workout/exercise-list",
      params: { categoryId },
    });
  };

  return (
    <View style={styles.root}>
      {/* Search + Filter row */}
      <View style={styles.searchRow}>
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
        <Pressable
          style={[
            styles.filterBtn,
            (showFilters || hasActiveFilters) && styles.filterBtnActive,
          ]}
          onPress={() => setShowFilters((v) => !v)}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={hasActiveFilters ? Colors.primary : Colors.textSecondary}
          />
          {hasActiveFilters && <View style={styles.filterDot} />}
        </Pressable>
      </View>

      {/* Filter panels */}
      {showFilters && (
        <View style={styles.filtersWrap}>
          {/* Category filter */}
          <Text style={styles.filterLabel}>CATEGORY</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillScroll}
            contentContainerStyle={styles.pillContent}
          >
            {CATEGORY_FILTERS.map((f) => (
              <Pressable
                key={f.value}
                style={[
                  styles.pill,
                  categoryFilter === f.value && styles.pillActive,
                ]}
                onPress={() =>
                  setCategoryFilter(f.value as ExerciseCategory | "All")
                }
              >
                <Text
                  style={[
                    styles.pillText,
                    categoryFilter === f.value && styles.pillTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Equipment filter */}
          <Text style={[styles.filterLabel, { marginTop: 10 }]}>EQUIPMENT</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillScroll}
            contentContainerStyle={styles.pillContent}
          >
            {EQUIPMENT_FILTERS.map((f) => (
              <Pressable
                key={f.value}
                style={[
                  styles.pill,
                  equipmentFilter === f.value && styles.pillActive,
                ]}
                onPress={() => setEquipmentFilter(f.value as Equipment | "All")}
              >
                <Text
                  style={[
                    styles.pillText,
                    equipmentFilter === f.value && styles.pillTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {hasActiveFilters && (
            <Pressable
              style={styles.clearFilters}
              onPress={() => {
                setCategoryFilter("All");
                setEquipmentFilter("All");
              }}
            >
              <Ionicons
                name="close-circle-outline"
                size={13}
                color={Colors.primary}
              />
              <Text style={styles.clearFiltersText}>CLEAR FILTERS</Text>
            </Pressable>
          )}
        </View>
      )}

      {isSearching ? (
        // ── Search / filter results ──
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.searchContent,
            { paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 16 },
          ]}
        >
          {filteredForSearch.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="search-outline"
                size={36}
                color={Colors.textTertiary}
              />
              <Text style={styles.emptyTitle}>No exercises found</Text>
              <Pressable style={styles.createBtn} onPress={onCreatePress}>
                <Ionicons name="add" size={16} color={Colors.text} />
                <Text style={styles.createBtnText}>CREATE CUSTOM</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.resultsLabel}>
                {filteredForSearch.length} RESULT
                {filteredForSearch.length !== 1 ? "S" : ""}
              </Text>
              <View style={styles.resultsList}>
                {filteredForSearch.map((ex, idx) => {
                  const isAccessory = ex.category === "Compound";
                  const isIsolation = ex.category === "Isolation";
                  const catColor = isAccessory
                    ? "#FF5252"
                    : isIsolation
                      ? "#448AFF"
                      : ex.category === "Bodyweight"
                        ? "#4CAF50"
                        : Colors.textSecondary;
                  const catBg = isAccessory
                    ? "#FF525218"
                    : isIsolation
                      ? "#448AFF18"
                      : ex.category === "Bodyweight"
                        ? "#4CAF5018"
                        : Colors.surface;
                  return (
                    <React.Fragment key={ex.id}>
                      {idx > 0 && <View style={styles.divider} />}
                      <Pressable
                        style={styles.searchRow2}
                        onPress={() =>
                          router.push({
                            pathname: "/(tabs)/workout/exercise-detail",
                            params: { exerciseId: ex.id },
                          })
                        }
                      >
                        <View
                          style={[
                            styles.searchIcon,
                            { backgroundColor: ex.color + "22" },
                          ]}
                        >
                          <Ionicons
                            name="barbell-outline"
                            size={16}
                            color={ex.color}
                          />
                        </View>
                        <View style={styles.searchInfo}>
                          <Text style={styles.searchName}>{ex.name}</Text>
                          <Text style={styles.searchMeta}>
                            {ex.muscle} · {ex.equipment}
                          </Text>
                        </View>
                        <View
                          style={[styles.catBadge, { backgroundColor: catBg }]}
                        >
                          <Text style={[styles.catText, { color: catColor }]}>
                            {ex.category}
                          </Text>
                        </View>
                        {ex.custom && (
                          <View style={styles.customBadge}>
                            <Text style={styles.customBadgeText}>CUSTOM</Text>
                          </View>
                        )}
                      </Pressable>
                    </React.Fragment>
                  );
                })}
              </View>
              <Pressable style={styles.createCta} onPress={onCreatePress}>
                <Ionicons
                  name="add-circle-outline"
                  size={16}
                  color={Colors.primary}
                />
                <Text style={styles.createCtaText}>CREATE CUSTOM EXERCISE</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      ) : (
        // ── Category cards + Create CTA ──
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.categoryContent,
            { paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 16 },
          ]}
        >
          {/* Create custom exercise — pinned at top */}
          <Pressable style={styles.createTopBtn} onPress={onCreatePress}>
            <View style={styles.createTopIcon}>
              <Ionicons name="add" size={20} color={Colors.primary} />
            </View>
            <View style={styles.createTopText}>
              <Text style={styles.createTopTitle}>Create Custom Exercise</Text>
              <Text style={styles.createTopSub}>
                Add your own movement to the library
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={Colors.textTertiary}
            />
          </Pressable>

          <Text style={styles.categoryHeading}>MUSCLE GROUPS</Text>
          {MUSCLE_GROUPS.map((cat) => (
            <ExerciseCategoryCard
              key={cat.id}
              category={cat}
              onPress={() => handleCategoryPress(cat.id)}
            />
          ))}
          <View style={{ height: 16 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },

  // ── Search row ──
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 10,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  searchInput: { flex: 1, color: Colors.text, fontSize: 14, fontWeight: "500" },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBtnActive: {
    borderColor: Colors.primary + "70",
    backgroundColor: Colors.primary + "12",
  },
  filterDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.primary,
  },

  // ── Filter panels ──
  filtersWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 8,
  },
  filterLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 7,
  },
  pillScroll: { maxHeight: 38 },
  pillContent: { gap: 7, alignItems: "center", paddingRight: 4 },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { color: Colors.textTertiary, fontSize: 12, fontWeight: "700" },
  pillTextActive: { color: Colors.text },
  clearFilters: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  clearFiltersText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  // ── Category view ──
  categoryContent: { paddingHorizontal: 20, paddingBottom: 32 },
  categoryHeading: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 14,
  },

  // ── Create custom top banner ──
  createTopBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.primary + "50",
    padding: 14,
    marginBottom: 20,
  },
  createTopIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primary + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  createTopText: { flex: 1 },
  createTopTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 2,
  },
  createTopSub: { color: Colors.textTertiary, fontSize: 12 },

  // ── Search results ──
  searchContent: { paddingHorizontal: 20, paddingBottom: 32 },
  resultsLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 10,
  },
  resultsList: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 12,
  },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16 },
  searchRow2: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  searchInfo: { flex: 1 },
  searchName: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  searchMeta: { color: Colors.textTertiary, fontSize: 12 },
  catBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  catText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  customBadge: {
    backgroundColor: Colors.primary + "22",
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  customBadgeText: {
    color: Colors.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  emptyState: { alignItems: "center", paddingVertical: 56, gap: 12 },
  emptyTitle: { color: Colors.text, fontSize: 17, fontWeight: "800" },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 4,
  },
  createBtnText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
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

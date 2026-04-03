import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { WORKOUT_CATEGORIES } from "../../constants/workoutData";
import { useWorkoutStore } from "../../store/workoutStore";
import ExerciseCategoryCard from "./ExerciseCategoryCard";

interface Props {
  // Passed from index.tsx so the CreateExerciseSheet modal is rendered at the
  // root level (above the tab bar) instead of inside the scroll view.
  onCreatePress?: () => void;
}

export default function ExercisesTab({ onCreatePress }: Props) {
  const exercises = useWorkoutStore((s) => s.exercises ?? []);
  const [search, setSearch] = useState("");

  const isSearching = search.length > 0;
  const filteredForSearch = isSearching
    ? exercises.filter((ex) =>
        ex.name.toLowerCase().includes(search.toLowerCase()),
      )
    : [];

  const handleCategoryPress = (categoryId: string) => {
    router.push({
      pathname: "/(tabs)/workout/exercise-list",
      params: { categoryId },
    });
  };

  return (
    <View style={styles.root}>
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

      {isSearching ? (
        // ── Search results ──
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.searchContent}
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
                {filteredForSearch.length} RESULTS
              </Text>
              <View style={styles.resultsList}>
                {filteredForSearch.map((ex, idx) => {
                  const isCompound = ex.category === "Compound";
                  return (
                    <React.Fragment key={ex.id}>
                      {idx > 0 && <View style={styles.divider} />}
                      <Pressable
                        style={styles.searchRow}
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
                          <Text style={styles.searchMeta}>{ex.muscle}</Text>
                        </View>
                        <View
                          style={[
                            styles.catBadge,
                            {
                              backgroundColor: isCompound
                                ? "#FF525218"
                                : "#448AFF18",
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.catText,
                              { color: isCompound ? "#FF5252" : "#448AFF" },
                            ]}
                          >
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
              {/* Single create CTA at the bottom of search results */}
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
        // ── 6 category cards ──
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.categoryContent}
        >
          <Text style={styles.categoryHeading}>WORKOUT CATEGORIES</Text>
          {WORKOUT_CATEGORIES.map((cat) => (
            <ExerciseCategoryCard
              key={cat.id}
              category={cat}
              onPress={() => handleCategoryPress(cat.id)}
            />
          ))}
          {/* Single create CTA — no duplicate + button in the header */}
          <Pressable style={styles.createCta} onPress={onCreatePress}>
            <Ionicons
              name="add-circle-outline"
              size={16}
              color={Colors.primary}
            />
            <Text style={styles.createCtaText}>CREATE CUSTOM EXERCISE</Text>
          </Pressable>
          <View style={{ height: 16 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  searchWrap: { paddingHorizontal: 20, paddingBottom: 10 },
  searchBox: {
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
  categoryContent: { paddingHorizontal: 20, paddingBottom: 100 },
  categoryHeading: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 14,
  },
  searchContent: { paddingHorizontal: 20, paddingBottom: 100 },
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
  searchRow: {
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

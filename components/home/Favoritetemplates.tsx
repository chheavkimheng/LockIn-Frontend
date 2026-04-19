import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { memo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import { Exercise, WorkoutTemplate } from "../../types/workout";

const MAX_FAVORITES = 5;

interface Props {
  templates: WorkoutTemplate[];
  exercises: Exercise[];
  onPress: (template: WorkoutTemplate) => void;
}

const FavoriteTemplates = memo(function FavoriteTemplates({
  templates,
  exercises,
  onPress,
}: Props) {
  const favorites = templates.filter((t) => t.favorite).slice(0, MAX_FAVORITES);
  const isEmpty = favorites.length === 0;

  return (
    <View style={styles.container}>
      {/* ── Section header ── */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={styles.sectionTitle}>FAVOURITE TEMPLATES</Text>
          {!isEmpty && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>
                {favorites.length}/{MAX_FAVORITES}
              </Text>
            </View>
          )}
        </View>
        {!isEmpty && (
          <Pressable
            onPress={() => router.push("/(tabs)/workout" as any)}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Text style={styles.manageLink}>Manage ›</Text>
          </Pressable>
        )}
      </View>

      {isEmpty ? (
        /* ── Empty state ── */
        <Pressable
          style={styles.emptyBox}
          onPress={() => router.push("/(tabs)/workout" as any)}
        >
          <View style={styles.emptyIconWrap}>
            <Ionicons name="heart-outline" size={26} color={Colors.primary} />
          </View>
          <View style={styles.emptyTextWrap}>
            <Text style={styles.emptyTitle}>No favourites yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the{" "}
              <Ionicons
                name="heart-outline"
                size={11}
                color={Colors.textTertiary}
              />{" "}
              on any template to pin it here for quick access.
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={Colors.textTertiary}
          />
        </Pressable>
      ) : (
        /* ── Favorites scroll + slot dots ── */
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {favorites.map((template) => {
              const templateExercises = template.exerciseIds
                .map((id) => exercises.find((e) => e.id === id))
                .filter((e): e is Exercise => !!e);

              const muscleTags = [
                ...new Set(templateExercises.map((e) => e.muscle)),
              ].slice(0, 2);

              return (
                <Pressable
                  key={template.id}
                  style={[styles.card, { borderColor: template.color + "50" }]}
                  onPress={() => onPress(template)}
                >
                  {/* Accent bar */}
                  <View
                    style={[
                      styles.accentBar,
                      { backgroundColor: template.color },
                    ]}
                  />

                  {/* Icon */}
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: template.color + "22" },
                    ]}
                  >
                    <Text style={[styles.iconText, { color: template.color }]}>
                      {template.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  {/* Name */}
                  <Text style={styles.name} numberOfLines={2}>
                    {template.name}
                  </Text>

                  {/* Meta */}
                  <View style={styles.metaRow}>
                    <Ionicons
                      name="barbell-outline"
                      size={10}
                      color={Colors.textTertiary}
                    />
                    <Text style={styles.metaText}>
                      {template.exerciseIds.length}
                    </Text>
                    <Text style={styles.metaDot}>·</Text>
                    <Ionicons
                      name="time-outline"
                      size={10}
                      color={Colors.textTertiary}
                    />
                    <Text style={styles.metaText}>
                      {template.estimatedDuration}
                    </Text>
                  </View>

                  {/* Muscle tags */}
                  <View style={styles.tagsRow}>
                    {muscleTags.map((m) => {
                      const ex = templateExercises.find((e) => e.muscle === m);
                      const color = ex?.color ?? Colors.primary;
                      return (
                        <View
                          key={m}
                          style={[
                            styles.tag,
                            { backgroundColor: color + "22" },
                          ]}
                        >
                          <Text style={[styles.tagText, { color }]}>{m}</Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Start hint */}
                  <View
                    style={[
                      styles.startHint,
                      { borderColor: template.color + "55" },
                    ]}
                  >
                    <Ionicons name="play" size={8} color={template.color} />
                    <Text
                      style={[styles.startHintText, { color: template.color }]}
                    >
                      TAP TO START
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Slot indicator dots */}
          <View style={styles.dotsRow}>
            {Array.from({ length: MAX_FAVORITES }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i < favorites.length ? styles.dotFilled : styles.dotEmpty,
                ]}
              />
            ))}
            <Text style={styles.slotsLabel}>
              {MAX_FAVORITES - favorites.length} slot
              {MAX_FAVORITES - favorites.length !== 1 ? "s" : ""} remaining
            </Text>
          </View>
        </View>
      )}
    </View>
  );
});

export default FavoriteTemplates;

const styles = StyleSheet.create({
  container: { marginBottom: 24 },

  // ── Header ──────────────────────────────────────────────────────────────────
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  countBadge: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  countText: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
  },
  manageLink: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // ── Empty state ──────────────────────────────────────────────────────────────
  emptyBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: "dashed",
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  emptyIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: Colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTextWrap: { flex: 1 },
  emptyTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 3,
  },
  emptySubtitle: {
    color: Colors.textTertiary,
    fontSize: 12,
    lineHeight: 17,
  },

  // ── Cards ────────────────────────────────────────────────────────────────────
  scrollContent: {
    gap: 10,
    paddingRight: 4,
  },
  card: {
    width: 150,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    padding: 12,
    gap: 6,
  },
  accentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  iconText: { fontSize: 20, fontWeight: "900" },
  name: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 17,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    flexWrap: "wrap",
  },
  metaText: { color: Colors.textTertiary, fontSize: 10, fontWeight: "500" },
  metaDot: { color: Colors.textTertiary, fontSize: 10 },
  tagsRow: { flexDirection: "row", gap: 4, flexWrap: "wrap" },
  tag: { borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontSize: 9, fontWeight: "700" },
  startHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  startHintText: { fontSize: 8, fontWeight: "900", letterSpacing: 0.8 },

  // ── Slot dots ────────────────────────────────────────────────────────────────
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotFilled: {
    backgroundColor: "#FF4D6D",
  },
  dotEmpty: {
    backgroundColor: Colors.border,
  },
  slotsLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "600",
    marginLeft: 4,
  },
});

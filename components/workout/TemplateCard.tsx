import { Ionicons } from "@expo/vector-icons";
import React, { memo, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import { Exercise, WorkoutTemplate } from "../../types/workout";

interface Props {
  template: WorkoutTemplate;
  exercises: Exercise[];
  onPress: () => void;
  onFavorite: () => void;
  onEdit?: () => void; // only passed for custom templates
  onDelete?: () => void; // only passed for custom templates
}

const TemplateCard = memo(function TemplateCard({
  template,
  exercises,
  onPress,
  onFavorite,
  onEdit,
  onDelete,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const heartScale = useRef(new Animated.Value(1)).current;

  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is Exercise => !!e);

  const muscleSet = [...new Set(templateExercises.map((e) => e.muscle))].slice(
    0,
    2,
  );

  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();

  const pressOut = () =>
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();

  const handleFavorite = (e: any) => {
    e.stopPropagation?.();
    // Pop animation on the heart
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.4,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
    onFavorite();
  };

  return (
    <Animated.View
      style={[
        styles.card,
        { transform: [{ scale }], borderColor: template.color + "50" },
      ]}
    >
      <View style={[styles.accentBar, { backgroundColor: template.color }]} />

      <Pressable
        style={styles.inner}
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={onPress}
      >
        {/* Top row: icon + action buttons */}
        <View style={styles.topRow}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: template.color + "22" },
            ]}
          >
            <Text style={[styles.iconInitial, { color: template.color }]}>
              {template.name.charAt(0).toUpperCase()}
            </Text>
          </View>

          {/* Favorite + Edit + Delete buttons */}
          <View style={styles.actionBtns}>
            {/* Heart — available on ALL templates */}
            <Animated.View style={{ transform: [{ scale: heartScale }] }}>
              <Pressable
                style={[
                  styles.favoriteBtn,
                  template.favorite && styles.favoriteBtnActive,
                ]}
                onPress={handleFavorite}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              >
                <Ionicons
                  name={template.favorite ? "heart" : "heart-outline"}
                  size={13}
                  color={template.favorite ? "#FF4D6D" : Colors.textSecondary}
                />
              </Pressable>
            </Animated.View>

            {/* Edit — custom templates only */}
            {onEdit && (
              <Pressable
                style={styles.editBtn}
                onPress={(e) => {
                  e.stopPropagation?.();
                  onEdit();
                }}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              >
                <Ionicons
                  name="pencil-outline"
                  size={13}
                  color={Colors.textSecondary}
                />
              </Pressable>
            )}

            {/* Delete — custom templates only */}
            {onDelete && (
              <Pressable
                style={styles.deleteBtn}
                onPress={(e) => {
                  e.stopPropagation?.();
                  onDelete();
                }}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              >
                <Ionicons name="trash-outline" size={13} color="#FF6B6B" />
              </Pressable>
            )}
          </View>
        </View>

        {/* Name + custom badge */}
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={2}>
            {template.name}
          </Text>
          {template.custom && (
            <View style={styles.customBadge}>
              <Text style={[styles.customBadgeText, { color: template.color }]}>
                CUSTOM
              </Text>
            </View>
          )}
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <Ionicons
            name="barbell-outline"
            size={10}
            color={Colors.textTertiary}
          />
          <Text style={styles.metaText}>{template.exerciseIds.length} ex</Text>
          <Text style={styles.metaDot}>·</Text>
          <Ionicons name="time-outline" size={10} color={Colors.textTertiary} />
          <Text style={styles.metaText}>{template.estimatedDuration}</Text>
        </View>

        {/* Muscle tags */}
        <View style={styles.tagsRow}>
          {muscleSet.map((m) => {
            const ex = templateExercises.find((e) => e.muscle === m);
            const color = ex?.color ?? Colors.primary;
            return (
              <View
                key={m}
                style={[styles.tag, { backgroundColor: color + "22" }]}
              >
                <Text style={[styles.tagText, { color }]}>{m}</Text>
              </View>
            );
          })}
        </View>

        {/* Start hint */}
        <View
          style={[styles.startHint, { borderColor: template.color + "55" }]}
        >
          <Ionicons name="play" size={9} color={template.color} />
          <Text style={[styles.startHintText, { color: template.color }]}>
            TAP TO START
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
});

export default TemplateCard;

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  accentBar: { height: 3 },
  inner: { padding: 12, gap: 7 },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconInitial: { fontSize: 22, fontWeight: "900" },
  actionBtns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  favoriteBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteBtnActive: {
    backgroundColor: "#FF4D6D18",
    borderColor: "#FF4D6D40",
  },
  editBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#FF6B6B18",
    alignItems: "center",
    justifyContent: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
    marginTop: 4,
  },
  name: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "800",
    flexShrink: 1,
    lineHeight: 18,
  },
  customBadge: {
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  customBadgeText: { fontSize: 8, fontWeight: "900", letterSpacing: 0.8 },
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
    paddingHorizontal: 7,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  startHintText: { fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
});

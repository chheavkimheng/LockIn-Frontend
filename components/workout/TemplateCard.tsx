import { Ionicons } from "@expo/vector-icons";
import React, { memo, useRef } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { Exercise, WorkoutTemplate } from "../../types/workout";

const TEMPLATE_IMAGES: Record<string, any> = {
  // t1: require('../../assets/images/workout/templates/push-day.jpg'),
};

interface Props {
  template: WorkoutTemplate;
  exercises: Exercise[];
  onStart: (templateId: string) => void;
  onOptions: (templateId: string) => void;
}

const TemplateCard = memo(function TemplateCard({
  template,
  exercises,
  onStart,
  onOptions,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const templateImage = TEMPLATE_IMAGES[template.id];

  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is Exercise => !!e);

  // Max 2 tags to keep card compact in the grid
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

  return (
    <Animated.View
      style={[
        styles.card,
        { transform: [{ scale }], borderColor: template.color + "50" },
      ]}
    >
      {/* Colored top accent line */}
      <View style={[styles.accentBar, { backgroundColor: template.color }]} />

      {/* Tapping anywhere on the card starts the template */}
      <Pressable
        style={styles.inner}
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={() => onStart(template.id)}
        onLongPress={() => onOptions(template.id)}
        delayLongPress={400}
      >
        {/* ── Icon ── */}
        <View
          style={[styles.iconWrap, { backgroundColor: template.color + "22" }]}
        >
          {templateImage ? (
            <Image
              source={templateImage}
              style={styles.iconImg}
              resizeMode="cover"
            />
          ) : (
            <Text style={[styles.iconInitial, { color: template.color }]}>
              {template.name.charAt(0).toUpperCase()}
            </Text>
          )}
        </View>

        {/* ── Name ── */}
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={2}>
            {template.name}
          </Text>
        </View>

        {/* ── Meta: exercise count + duration ── */}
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

        {/* ── Muscle group tags ── */}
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
      </Pressable>
    </Animated.View>
  );
});

export default TemplateCard;

const styles = StyleSheet.create({
  // flex:1 fills exactly half the grid row
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  accentBar: { height: 3 },
  inner: { padding: 12, gap: 8 },

  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconImg: { width: "100%", height: "100%" },
  iconInitial: { fontSize: 22, fontWeight: "900" },

  nameRow: { flexDirection: "row", alignItems: "flex-start", gap: 4 },
  name: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "800",
    flexShrink: 1,
    lineHeight: 18,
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
});

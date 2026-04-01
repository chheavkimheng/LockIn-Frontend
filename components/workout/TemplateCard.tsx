import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import { Exercise, WorkoutTemplate } from "../../types/workout";

interface Props {
  template: WorkoutTemplate;
  exercises: Exercise[];
  onStart: (templateId: string) => void;
  onOptions: (templateId: string) => void;
}

export default function TemplateCard({
  template,
  exercises,
  onStart,
  onOptions,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is Exercise => !!e);

  const muscleSet = [...new Set(templateExercises.map((e) => e.muscle))].slice(
    0,
    3,
  );

  return (
    <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
      <View style={[styles.accentBar, { backgroundColor: template.color }]} />
      <Pressable
        style={styles.inner}
        onPressIn={() =>
          Animated.spring(scale, {
            toValue: 0.97,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, {
            toValue: 1,
            friction: 5,
            useNativeDriver: true,
          }).start()
        }
        onPress={() => onStart(template.id)}
      >
        {/* Left */}
        <View
          style={[styles.iconWrap, { backgroundColor: template.color + "20" }]}
        >
          <MaterialCommunityIcons
            name={"barbell" as any}
            size={24}
            color={template.color}
          />
        </View>

        {/* Info */}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{template.name}</Text>
            {template.favorite && (
              <Ionicons name="star" size={12} color="#FFD93D" />
            )}
          </View>
          <View style={styles.metaRow}>
            <Ionicons
              name="barbell-outline"
              size={11}
              color={Colors.textTertiary}
            />
            <Text style={styles.metaText}>
              {template.exerciseIds.length} exercises
            </Text>
            <Text style={styles.metaDot}>·</Text>
            <Ionicons
              name="time-outline"
              size={11}
              color={Colors.textTertiary}
            />
            <Text style={styles.metaText}>{template.estimatedDuration}</Text>
          </View>

          {/* Muscle tags */}
          <View style={styles.tagsRow}>
            {muscleSet.map((m) => {
              const ex = templateExercises.find((e) => e.muscle === m);
              return (
                <View
                  key={m}
                  style={[
                    styles.tag,
                    { backgroundColor: (ex?.color ?? Colors.primary) + "20" },
                  ]}
                >
                  <Text
                    style={[
                      styles.tagText,
                      { color: ex?.color ?? Colors.primary },
                    ]}
                  >
                    {m}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            style={[
              styles.startBtn,
              {
                backgroundColor: template.color + "20",
                borderColor: template.color + "60",
              },
            ]}
            onPress={() => onStart(template.id)}
          >
            <Ionicons name="play" size={14} color={template.color} />
            <Text style={[styles.startText, { color: template.color }]}>
              START
            </Text>
          </Pressable>
          <Pressable
            style={styles.optionsBtn}
            onPress={() => onOptions(template.id)}
          >
            <Ionicons
              name="ellipsis-horizontal"
              size={16}
              color={Colors.textTertiary}
            />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 10,
  },
  accentBar: { height: 2.5 },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 4 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { color: Colors.text, fontSize: 15, fontWeight: "800" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { color: Colors.textTertiary, fontSize: 11, fontWeight: "500" },
  metaDot: { color: Colors.textTertiary, fontSize: 11 },
  tagsRow: { flexDirection: "row", gap: 6, marginTop: 2 },
  tag: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  tagText: { fontSize: 10, fontWeight: "700" },
  actions: { alignItems: "flex-end", gap: 8 },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  startText: { fontSize: 11, fontWeight: "900", letterSpacing: 1 },
  optionsBtn: { padding: 4 },
});

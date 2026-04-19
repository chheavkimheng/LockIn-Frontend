import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { Exercise, WorkoutTemplate } from "../../types/workout";

const { height: SCREEN_H } = Dimensions.get("window");
// Tab bar height (approx 83pt iOS, 60pt Android)
const TAB_H = Platform.OS === "ios" ? 83 : 60;
// Modal max height — sits above tab bar, leaves some screen at top
const MODAL_MAX_H = SCREEN_H - TAB_H - 60;

interface Props {
  visible: boolean;
  template: WorkoutTemplate | null;
  exercises: Exercise[];
  onConfirm: () => void;
  onClose: () => void;
}

const CAT_COLORS: Record<string, { bg: string; text: string }> = {
  Compound: { bg: "#FF525218", text: "#FF5252" },
  Isolation: { bg: "#448AFF18", text: "#448AFF" },
  Bodyweight: { bg: "#4CAF5018", text: "#4CAF50" },
  Cardio: { bg: "#FF980018", text: "#FF9800" },
  Mobility: { bg: "#00BCD418", text: "#00BCD4" },
};

export default function TemplateConfirmSheet({
  visible,
  template,
  exercises,
  onConfirm,
  onClose,
}: Props) {
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = React.useState(false);

  const animIn = () => {
    setMounted(true);
    scaleAnim.setValue(0.88);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animOut = (cb?: () => void) => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMounted(false);
      cb?.();
      onClose();
    });
  };

  useEffect(() => {
    if (visible) animIn();
    else if (mounted) animOut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!mounted && !visible) return null;
  if (!template) return null;

  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is Exercise => !!e);

  const muscleTags = [...new Set(templateExercises.map((e) => e.muscle))];

  return (
    // Full-screen overlay — centered modal
    <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => animOut()} />

      <Animated.View
        style={[styles.modal, { transform: [{ scale: scaleAnim }] }]}
      >
        {/* Colored top accent */}
        <View style={[styles.accentBar, { backgroundColor: template.color }]} />

        {/* Header */}
        <View style={styles.header}>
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
          <View style={styles.headerInfo}>
            <View style={styles.titleRow}>
              <Text style={styles.templateName} numberOfLines={1}>
                {template.name}
              </Text>
              {template.custom && (
                <View style={styles.customBadge}>
                  <Text style={styles.customBadgeText}>CUSTOM</Text>
                </View>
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
          </View>
          <Pressable style={styles.closeBtn} onPress={() => animOut()}>
            <Ionicons name="close" size={20} color={Colors.textTertiary} />
          </Pressable>
        </View>

        {/* Muscle tags */}
        {muscleTags.length > 0 && (
          <View style={styles.tagsRow}>
            {muscleTags.map((m) => {
              const ex = templateExercises.find((e) => e.muscle === m);
              const color = ex?.color ?? Colors.primary;
              return (
                <View
                  key={m}
                  style={[styles.muscleTag, { backgroundColor: color + "22" }]}
                >
                  <Text style={[styles.muscleTagText, { color }]}>{m}</Text>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.divider} />

        {/* Exercise list */}
        <Text style={styles.exerciseListLabel}>EXERCISES IN THIS TEMPLATE</Text>
        <ScrollView
          style={styles.exList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.exListContent}
        >
          {templateExercises.map((ex, idx) => {
            const catStyle = CAT_COLORS[ex.category] ?? {
              bg: Colors.surface,
              text: Colors.textSecondary,
            };
            return (
              <View key={ex.id} style={styles.exRow}>
                <View style={styles.exNum}>
                  <Text style={styles.exNumText}>{idx + 1}</Text>
                </View>
                <View
                  style={[styles.exIcon, { backgroundColor: ex.color + "20" }]}
                >
                  <Ionicons name="barbell-outline" size={14} color={ex.color} />
                </View>
                <View style={styles.exInfo}>
                  <Text style={styles.exName}>{ex.name}</Text>
                  <Text style={styles.exMeta}>
                    {ex.muscle} · {ex.equipment}
                  </Text>
                </View>
                <View
                  style={[styles.catBadge, { backgroundColor: catStyle.bg }]}
                >
                  <Text style={[styles.catText, { color: catStyle.text }]}>
                    {ex.category}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* CTA */}
        <View style={styles.ctaRow}>
          <Pressable style={styles.cancelBtn} onPress={() => animOut()}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={[styles.startBtn, { backgroundColor: template.color }]}
            onPress={() => animOut(onConfirm)}
          >
            <Ionicons name="play" size={16} color="#fff" />
            <Text style={styles.startText}>START WORKOUT</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // ── Full-screen backdrop — centred modal ────────────────────────────────────
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.70)",
    zIndex: 100,
    // Push the modal up so it floats above the tab bar
    paddingHorizontal: 16,
    paddingBottom: TAB_H + 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modal: {
    width: "100%",
    maxHeight: MODAL_MAX_H,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.45,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 8 },
    elevation: 20,
  },
  accentBar: { height: 3 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: { fontSize: 22, fontWeight: "900" },
  headerInfo: { flex: 1 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 3,
  },
  templateName: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "900",
    flexShrink: 1,
  },
  customBadge: {
    backgroundColor: Colors.primary + "22",
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  customBadgeText: {
    color: Colors.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { color: Colors.textTertiary, fontSize: 12, fontWeight: "500" },
  metaDot: { color: Colors.textTertiary, fontSize: 10 },
  closeBtn: { padding: 4 },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  muscleTag: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  muscleTagText: { fontSize: 11, fontWeight: "700" },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 18,
    marginBottom: 10,
  },
  exerciseListLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    paddingHorizontal: 18,
    marginBottom: 6,
  },
  exList: { flexShrink: 1 },
  exListContent: { paddingHorizontal: 14, paddingBottom: 10 },
  exRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    gap: 10,
  },
  exNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  exNumText: { color: Colors.textTertiary, fontSize: 11, fontWeight: "700" },
  exIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  exInfo: { flex: 1 },
  exName: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 1,
  },
  exMeta: { color: Colors.textTertiary, fontSize: 11 },
  catBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  catText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  ctaRow: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  cancelText: { color: Colors.textSecondary, fontSize: 14, fontWeight: "700" },
  startBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  startText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
});

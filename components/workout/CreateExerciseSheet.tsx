import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Keyboard,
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
import { MuscleGroup } from "../../types/workout";

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

const MUSCLES: MuscleGroup[] = [
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
];
const CATEGORIES = ["Compound", "Accessory"] as const;
const SHEET_HEIGHT = 520;

export default function CreateExerciseSheet({
  visible,
  onClose,
  onCreated,
}: Props) {
  const { addCustomExercise, exercises } = useWorkoutStore();
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  const [name, setName] = useState("");
  const [muscle, setMuscle] = useState<MuscleGroup>("Chest");
  const [category, setCategory] = useState<"Compound" | "Accessory">(
    "Compound",
  );
  const [nameError, setNameError] = useState<string | null>(null);

  const dismiss = () => {
    Keyboard.dismiss();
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
      onClose();
    });
  };

  useEffect(() => {
    if (visible) {
      setName("");
      setNameError(null);
      setMuscle("Chest");
      setCategory("Compound");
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
        if (g.dy > 100 || g.vy > 0.6) {
          dismiss();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            friction: 8,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Exercise name is required.");
      return;
    }
    if (trimmed.length > 100) {
      setNameError("Max 100 characters.");
      return;
    }
    if (exercises.some((e) => e.name.toLowerCase() === trimmed.toLowerCase())) {
      setNameError("An exercise with this name already exists.");
      return;
    }
    addCustomExercise({ name: trimmed, muscle, category });
    onCreated?.();
    dismiss();
  };

  if (!mounted && !visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: bgOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        {/* Drag handle */}
        <View style={styles.handleWrap} {...panResponder.panHandlers}>
          <View style={styles.handle} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>New Exercise</Text>
          <Pressable onPress={dismiss} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {/* Name */}
          <Text style={styles.fieldLabel}>EXERCISE NAME</Text>
          <View
            style={[styles.inputWrap, nameError ? styles.inputWrapErr : null]}
          >
            <TextInput
              style={styles.input}
              placeholder="e.g. Cable Lateral Raise"
              placeholderTextColor={Colors.textTertiary}
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (nameError) setNameError(null);
              }}
              maxLength={100}
              selectionColor={Colors.primary}
              autoFocus={visible}
            />
          </View>
          <View style={styles.inputMeta}>
            {nameError ? (
              <Text style={styles.errorText}>
                <Ionicons name="alert-circle-outline" size={12} /> {nameError}
              </Text>
            ) : (
              <View />
            )}
            <Text style={styles.charCount}>{name.length}/100</Text>
          </View>

          {/* Muscle */}
          <Text style={styles.fieldLabel}>MUSCLE GROUP</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillScroll}
          >
            {MUSCLES.map((m) => (
              <Pressable
                key={m}
                style={[styles.pill, muscle === m && styles.pillActive]}
                onPress={() => setMuscle(m)}
              >
                <Text
                  style={[
                    styles.pillText,
                    muscle === m && styles.pillTextActive,
                  ]}
                >
                  {m}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Category */}
          <Text style={styles.fieldLabel}>TYPE</Text>
          <View style={styles.catRow}>
            {CATEGORIES.map((c) => (
              <Pressable
                key={c}
                style={[styles.catBtn, category === c && styles.catBtnActive]}
                onPress={() => setCategory(c)}
              >
                <Text
                  style={[
                    styles.catText,
                    category === c && styles.catTextActive,
                  ]}
                >
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Actions */}
          <View style={styles.btnRow}>
            <Pressable style={styles.cancelBtn} onPress={dismiss}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Ionicons name="checkmark" size={16} color={Colors.text} />
              <Text style={styles.saveText}>SAVE EXERCISE</Text>
            </Pressable>
          </View>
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
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
    minHeight: SHEET_HEIGHT,
  },
  handleWrap: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 8,
  },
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
    paddingBottom: 16,
  },
  title: { fontSize: 20, fontWeight: "900", color: Colors.text },
  closeBtn: { padding: 4 },

  content: { paddingHorizontal: 24, paddingBottom: 8 },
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
    paddingVertical: Platform.OS === "ios" ? 14 : 9,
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

  catRow: { flexDirection: "row", gap: 12 },
  catBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  catBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "700" },
  catTextActive: { color: Colors.text, fontWeight: "800" },

  btnRow: { flexDirection: "row", gap: 12, marginTop: 28 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  cancelText: { color: Colors.textSecondary, fontSize: 14, fontWeight: "700" },
  saveBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  saveText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
});

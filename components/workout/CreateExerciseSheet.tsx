import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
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

const MUSCLES: MuscleGroup[] = [
  "Chest",
  "Back",
  "Arms",
  "Shoulders",
  "Abs",
  "Legs",
];
const CATEGORIES = ["Compound", "Accessory"] as const;

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export default function CreateExerciseSheet({
  visible,
  onClose,
  onCreated,
}: Props) {
  const { addCustomExercise, exercises } = useWorkoutStore();

  // ── Animation: scale + fade from centre ──────────────────────────────────
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  const [name, setName] = useState("");
  const [muscle, setMuscle] = useState<MuscleGroup>("Chest");
  const [category, setCategory] = useState<"Compound" | "Accessory">(
    "Compound",
  );
  const [notes, setNotes] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  const show = () => {
    setMounted(true);
    scaleAnim.setValue(0.85);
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

  const hide = (cb?: () => void) => {
    Keyboard.dismiss();
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.88,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMounted(false);
      resetForm();
      cb?.();
      onClose();
    });
  };

  const resetForm = () => {
    setName("");
    setNotes("");
    setNameError(null);
    setMuscle("Chest");
    setCategory("Compound");
  };

  useEffect(() => {
    if (visible) show();
    else if (mounted) hide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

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
    addCustomExercise({
      name: trimmed,
      muscle,
      category,
      notes: notes.trim() || undefined,
    });
    onCreated?.();
    hide();
  };

  if (!mounted && !visible) return null;

  return (
    // Full-screen backdrop — tap outside to dismiss
    <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => hide()} />

      {/* KeyboardAvoidingView shifts the centred card up when keyboard appears */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kav}
        keyboardVerticalOffset={0}
      >
        {/* Centred popup card — scales in from centre */}
        <Animated.View
          style={[styles.card, { transform: [{ scale: scaleAnim }] }]}
        >
          {/* Header — title only; no redundant × button (dismiss = tap outside or Cancel) */}
          <View style={styles.header}>
            <Text style={styles.title}>New Exercise</Text>
            {/* Single × button — top right of card */}
            <Pressable style={styles.closeBtn} onPress={() => hide()}>
              <Ionicons name="close" size={20} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
            bounces={false}
          >
            {/* Exercise name */}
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
                returnKeyType="done"
                autoFocus={visible}
              />
            </View>
            <View style={styles.inputMeta}>
              {nameError ? (
                <Text style={styles.errorText}>{nameError}</Text>
              ) : (
                <View />
              )}
              <Text style={styles.charCount}>{name.length}/100</Text>
            </View>

            {/* Muscle group */}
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

            {/* Type */}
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

            {/* Notes — text only; no image upload for custom exercises */}
            <Text style={styles.fieldLabel}>NOTES & HOW-TO (optional)</Text>
            <View style={styles.notesWrap}>
              <TextInput
                style={styles.notesInput}
                placeholder="Add instructions, tips, or cues…"
                placeholderTextColor={Colors.textTertiary}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                selectionColor={Colors.primary}
                textAlignVertical="top"
              />
            </View>

            {/* Action buttons */}
            <View style={styles.btnRow}>
              <Pressable style={styles.cancelBtn} onPress={() => hide()}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleSave}>
                <Ionicons name="checkmark" size={16} color={Colors.text} />
                <Text style={styles.saveText}>SAVE EXERCISE</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // ── Full-screen semi-transparent backdrop ─────────────────────────────────
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
    zIndex: 200,
    // Centre the card
    alignItems: "center",
    justifyContent: "center",
  },
  // KeyboardAvoidingView wraps only the card so the backdrop stays full-screen
  kav: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  // ── Centred card ──────────────────────────────────────────────────────────
  card: {
    width: "100%",
    maxHeight: "100%",
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 24, // rounded on ALL sides — not just top
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 4,
  },
  title: { fontSize: 20, fontWeight: "900", color: Colors.text },
  closeBtn: { padding: 4 },

  content: { paddingHorizontal: 24, paddingBottom: 24 },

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
    paddingVertical: Platform.OS === "ios" ? 13 : 9,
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

  notesWrap: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 80,
  },
  notesInput: { color: Colors.text, fontSize: 14, lineHeight: 20 },

  btnRow: { flexDirection: "row", gap: 12, marginTop: 24 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  cancelText: { color: Colors.textSecondary, fontSize: 14, fontWeight: "700" },
  saveBtn: {
    flex: 2,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 10,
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

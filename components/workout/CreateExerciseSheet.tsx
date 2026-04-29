import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useRef, useState } from "react";
import {
  ActionSheetIOS,
  Alert,
  Animated,
  Image,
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
import { Equipment, ExerciseCategory, MuscleGroup } from "../../types/workout";

const MUSCLES: MuscleGroup[] = [
  "Chest",
  "Back",
  "Arms",
  "Shoulders",
  "Core",
  "Legs",
  "Full Body",
];
const CATEGORIES: ExerciseCategory[] = [
  "Compound",
  "Isolation",
  "Bodyweight",
  "Cardio",
  "Mobility",
];
const EQUIPMENTS: Equipment[] = [
  "Barbell",
  "Dumbbell",
  "Cable",
  "Machine",
  "Bodyweight",
  "Other",
];

// ── Image picker helpers (mirrors useImagePicker.ts approach exactly) ─────────
const openCamera = async (): Promise<string | null> => {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) {
    Alert.alert(
      "Camera Permission Required",
      "Please allow camera access in your device settings.",
    );
    return null;
  }
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.8,
  });
  if (result.canceled || !result.assets[0]) return null;
  return result.assets[0].uri;
};

const openLibrary = async (): Promise<string | null> => {
  const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!granted) {
    Alert.alert(
      "Photo Library Permission Required",
      "Please allow photo access in your device settings.",
    );
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.8,
  });
  if (result.canceled || !result.assets[0]) return null;
  return result.assets[0].uri;
};

const pickExerciseImage = (
  onPicked: (uri: string) => void,
  setLoading: (v: boolean) => void,
) => {
  const options = ["Take Photo", "Choose from Library", "Cancel"];

  if (Platform.OS === "ios") {
    ActionSheetIOS.showActionSheetWithOptions(
      { options, cancelButtonIndex: 2 },
      async (index) => {
        setLoading(true);
        try {
          let uri: string | null = null;
          if (index === 0) uri = await openCamera();
          if (index === 1) uri = await openLibrary();
          if (uri) onPicked(uri);
        } finally {
          setLoading(false);
        }
      },
    );
  } else {
    Alert.alert("Exercise Photo", "Choose an option", [
      {
        text: "Take Photo",
        onPress: async () => {
          setLoading(true);
          const uri = await openCamera();
          setLoading(false);
          if (uri) onPicked(uri);
        },
      },
      {
        text: "Choose from Library",
        onPress: async () => {
          setLoading(true);
          const uri = await openLibrary();
          setLoading(false);
          if (uri) onPicked(uri);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }
};

// ─────────────────────────────────────────────────────────────────────────────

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

  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  const [name, setName] = useState("");
  const [muscle, setMuscle] = useState<MuscleGroup>("Chest");
  const [category, setCategory] = useState<ExerciseCategory>("Compound");
  const [equipment, setEquipment] = useState<Equipment>("Barbell");
  const [notes, setNotes] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  // ── NEW: tracks API call in-flight so the button shows a spinner ────────────
  const [isSaving, setIsSaving] = useState(false);

  // ── Animation ───────────────────────────────────────────────────────────────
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
    setEquipment("Barbell");
    setImageUri(null);
    setImageLoading(false);
    setIsSaving(false);
  };

  useEffect(() => {
    if (visible) show();
    else if (mounted) hide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // ── Image picker ────────────────────────────────────────────────────────────
  const handleImagePress = () => {
    pickExerciseImage((uri) => setImageUri(uri), setImageLoading);
  };

  const handleRemoveImage = () => {
    Alert.alert("Remove Photo", "Remove this exercise photo?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => setImageUri(null),
      },
    ]);
  };

  // ── Save — now async to properly await the API call ─────────────────────────
  const handleSave = async () => {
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

    setIsSaving(true);
    try {
      await addCustomExercise({
        name: trimmed,
        muscle,
        category,
        equipment,
        notes: notes.trim() || undefined,
        imageUri: imageUri ?? undefined,
      });
      onCreated?.();
      hide();
    } catch {
      // addCustomExercise already handles errors gracefully (optimistic update
      // stays in the store), so we just re-enable the button here.
      setIsSaving(false);
    }
  };

  if (!mounted && !visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => hide()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kav}
        keyboardVerticalOffset={0}
      >
        <Animated.View
          style={[styles.card, { transform: [{ scale: scaleAnim }] }]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>New Exercise</Text>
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

            {/* Muscle Group */}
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
            <Text style={styles.fieldLabel}>CATEGORY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.pillScroll}
            >
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c}
                  style={[styles.pill, category === c && styles.pillActive]}
                  onPress={() => setCategory(c)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      category === c && styles.pillTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Equipment */}
            <Text style={styles.fieldLabel}>EQUIPMENT</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.pillScroll}
            >
              {EQUIPMENTS.map((eq) => (
                <Pressable
                  key={eq}
                  style={[styles.pill, equipment === eq && styles.pillActive]}
                  onPress={() => setEquipment(eq)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      equipment === eq && styles.pillTextActive,
                    ]}
                  >
                    {eq}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Exercise Photo */}
            <Text style={styles.fieldLabel}>EXERCISE PHOTO (optional)</Text>
            {imageUri ? (
              <View style={styles.imagePreviewWrap}>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.imagePreview}
                  resizeMode="cover"
                />
                <View style={styles.imageActions}>
                  <Pressable
                    style={styles.imageActionBtn}
                    onPress={handleImagePress}
                  >
                    <Ionicons
                      name="camera-outline"
                      size={15}
                      color={Colors.textSecondary}
                    />
                    <Text style={styles.imageActionText}>Change</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.imageActionBtn, styles.imageActionRemove]}
                    onPress={handleRemoveImage}
                  >
                    <Ionicons name="trash-outline" size={15} color="#FF6B6B" />
                    <Text
                      style={[styles.imageActionText, { color: "#FF6B6B" }]}
                    >
                      Remove
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                style={[
                  styles.imageUploadArea,
                  imageLoading && styles.imageUploadAreaLoading,
                ]}
                onPress={handleImagePress}
                disabled={imageLoading}
              >
                <View style={styles.imageUploadIcon}>
                  {imageLoading ? (
                    <Ionicons
                      name="hourglass-outline"
                      size={26}
                      color={Colors.primary}
                    />
                  ) : (
                    <Ionicons
                      name="camera-outline"
                      size={26}
                      color={Colors.primary}
                    />
                  )}
                </View>
                <Text style={styles.imageUploadTitle}>
                  {imageLoading ? "Loading…" : "Add Photo"}
                </Text>
                <Text style={styles.imageUploadSub}>
                  {imageLoading
                    ? "Please wait"
                    : "Tap to choose from camera or library"}
                </Text>
              </Pressable>
            )}

            {/* Notes */}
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

            {/* Buttons */}
            <View style={styles.btnRow}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => hide()}
                disabled={isSaving}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.saveBtn, isSaving && styles.saveBtnLoading]}
                onPress={handleSave}
                disabled={isSaving}
              >
                <Ionicons
                  name={isSaving ? "hourglass-outline" : "checkmark"}
                  size={16}
                  color={Colors.text}
                />
                <Text style={styles.saveText}>
                  {isSaving ? "SAVING…" : "SAVE EXERCISE"}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
    zIndex: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  kav: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    maxHeight: "92%",
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 24,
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

  // ── Image ─────────────────────────────────────────────────────────────────
  imageUploadArea: {
    height: 110,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.primary + "55",
    borderStyle: "dashed",
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  imageUploadAreaLoading: {
    opacity: 0.6,
  },
  imageUploadIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: Colors.primary + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  imageUploadTitle: { color: Colors.primary, fontSize: 14, fontWeight: "800" },
  imageUploadSub: { color: Colors.textTertiary, fontSize: 12 },
  imagePreviewWrap: {
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  imagePreview: { width: "100%", height: 160 },
  imageActions: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  imageActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    backgroundColor: Colors.surface,
  },
  imageActionRemove: { borderLeftWidth: 1, borderLeftColor: Colors.border },
  imageActionText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "700",
  },

  // ── Notes & buttons ───────────────────────────────────────────────────────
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
  saveBtnLoading: { opacity: 0.7 },
  saveText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
});

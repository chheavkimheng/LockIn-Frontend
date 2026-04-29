import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ProfileAvatar } from "../../../components/profile/ProfileAvatar";
import { WeightInput } from "../../../components/profile/WeightInput";
import { Colors as COLORS } from "../../../constants/theme";
import { useImagePicker } from "../../../hooks/useImagePicker";
import { useProfileStore } from "../../../store/profileStore";
import { WeightUnit } from "../../../types/profile";

export default function EditProfileScreen() {
  const router = useRouter();
  const { profile, isSaving, updateProfile, uploadProfilePicture, clearError } =
    useProfileStore();
  const { pickImage, isPickerLoading } = useImagePicker();

  const [draftImage, setDraftImage] = useState<string | null | undefined>(
    undefined,
  );
  const [draftWeight, setDraftWeight] = useState<number | null>(
    profile?.bodyweight ?? null,
  );
  const [draftUnit, setDraftUnit] = useState<WeightUnit>(
    profile?.weightUnit ?? "kg",
  );
  const [weightError, setWeightError] = useState<string | null>(null);

  const currentImage =
    draftImage !== undefined ? draftImage : (profile?.imageUrl ?? null);
  const imageChanged = draftImage !== undefined;
  const weightChanged =
    draftWeight !== profile?.bodyweight || draftUnit !== profile?.weightUnit;
  const hasChanges = imageChanged || weightChanged;

  const handlePickImage = () => {
    pickImage((uri) => setDraftImage(uri));
  };

  const handleRemoveImage = () => {
    Alert.alert(
      "Remove Photo",
      "Are you sure you want to remove your profile photo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => setDraftImage(null),
        },
      ],
    );
  };

  const handleSave = async () => {
    if (weightError) return;
    try {
      // Image upload uses multipart/form-data — call separately from the JSON update.
      // Only upload if the user picked a new image (draftImage is a local URI string).
      if (imageChanged && draftImage) {
        await uploadProfilePicture(draftImage);
      }
      // Update name/bodyweight/unit via JSON if anything changed there.
      if (weightChanged) {
        await updateProfile({
          bodyweight: draftWeight,
          weightUnit: draftUnit,
        });
      }
      router.back();
    } catch (err: any) {
      Alert.alert("Save Failed", err?.message ?? "Unknown error");
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        "Discard Changes",
        "You have unsaved changes. Discard them?",
        [
          { text: "Keep Editing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => {
              clearError();
              router.back();
            },
          },
        ],
      );
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Nav bar */}
        <View style={styles.navbar}>
          <TouchableOpacity onPress={handleCancel} style={styles.navSide}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Edit Profile</Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!hasChanges || isSaving || !!weightError}
            style={[
              styles.saveBtn,
              (!hasChanges || !!weightError) && styles.saveBtnDisabled,
            ]}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={COLORS.background} />
            ) : (
              <Text
                style={[
                  styles.saveText,
                  (!hasChanges || !!weightError) && styles.saveTextDisabled,
                ]}
              >
                Save
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Profile picture */}
          <View style={styles.avatarSection}>
            <ProfileAvatar
              name={profile?.name ?? ""}
              imageUri={currentImage}
              size={100}
              editable
              isLoading={isPickerLoading}
              onPress={handlePickImage}
            />
            <Text style={styles.avatarHint}>Tap photo to change</Text>
            <Text style={styles.avatarFormats}>Supported: JPG, JPEG, PNG</Text>
            {currentImage && (
              <TouchableOpacity
                onPress={handleRemoveImage}
                style={styles.removeBtn}
              >
                <Ionicons name="trash-outline" size={14} color={COLORS.error} />
                <Text style={styles.removeBtnText}>Remove photo</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Bodyweight */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Body Stats</Text>
            <View style={styles.card}>
              <WeightInput
                value={draftWeight}
                unit={draftUnit}
                onChange={(val, unit) => {
                  setDraftWeight(val);
                  setDraftUnit(unit);
                }}
                onError={setWeightError}
              />
              {weightError && (
                <View style={styles.errorRow}>
                  <Ionicons
                    name="alert-circle"
                    size={14}
                    color={COLORS.error}
                  />
                  <Text style={styles.errorText}>{weightError}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Info note */}
          <View style={styles.infoNote}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={COLORS.info}
            />
            <Text style={styles.infoText}>
              Your bodyweight is used in strength calculations and progress
              tracking.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  navSide: { width: 70 },
  navTitle: { color: COLORS.text, fontSize: 16, fontWeight: "700" },
  cancelText: { color: COLORS.textSecondary, fontSize: 15 },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 70,
    minHeight: 36,
  },
  saveBtnDisabled: { backgroundColor: COLORS.surfaceElevated },
  saveText: { color: COLORS.background, fontSize: 14, fontWeight: "700" },
  saveTextDisabled: { color: COLORS.textDisabled },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 48,
    paddingTop: 28,
    gap: 24,
  },
  avatarSection: { alignItems: "center", gap: 8 },
  avatarHint: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4 },
  avatarFormats: { color: COLORS.textTertiary, fontSize: 11 },
  removeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  removeBtnText: { color: COLORS.error, fontSize: 13 },
  section: { gap: 10 },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 12,
  },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  errorText: { color: COLORS.error, fontSize: 13 },
  infoNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  infoText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    flex: 1,
    lineHeight: 20,
  },
});

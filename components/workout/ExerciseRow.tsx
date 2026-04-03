import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  Alert,
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { Exercise } from "../../types/workout";

// ─── Exercise image map ───────────────────────────────────────────────────────
// Add exercise images to: assets/images/workout/exercises/
// Uncomment the matching line and add the file to activate.
// Key = exercise id (e.g. 'e3' for Bench Press)
const EXERCISE_IMAGES: Record<string, any> = {
  // e3:  require('../../assets/images/workout/exercises/bench-press.jpg'),
  // e2:  require('../../assets/images/workout/exercises/deadlift.jpg'),
  // e1:  require('../../assets/images/workout/exercises/barbell-squat.jpg'),
  // ... add more as needed
};

// ─── Badge colors ─────────────────────────────────────────────────────────────
// Compound = RED text/background
// Accessory = BLUE text/background
const COMPOUND_BG = "#FF525220";
const COMPOUND_TEXT = "#FF5252";
const ACCESSORY_BG = "#448AFF20";
const ACCESSORY_TEXT = "#448AFF";

interface Props {
  exercise: Exercise;
  onPress?: (exercise: Exercise) => void;
  onDelete?: (exercise: Exercise) => void;
  rightElement?: React.ReactNode;
}

export default function ExerciseRow({
  exercise,
  onPress,
  onDelete,
  rightElement,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const image = EXERCISE_IMAGES[exercise.id];

  const handleDelete = () => {
    Alert.alert(
      "Delete Exercise",
      `Remove "${exercise.name}" from your library?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete?.(exercise),
        },
      ],
    );
  };

  const isCompound = exercise.category === "Compound";

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={styles.row}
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
        onPress={() => onPress?.(exercise)}
      >
        {/* Icon — color matches the category card color (exercise.color) */}
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: exercise.color + "20",
              borderColor: exercise.color + "40",
            },
          ]}
        >
          {image ? (
            // IMAGE PLACEHOLDER — add image to assets/images/workout/exercises/{id}.jpg
            <Image source={image} style={styles.iconImg} resizeMode="cover" />
          ) : (
            // Ionicons barbell-outline — valid icon; color = category card color
            <Ionicons name="barbell-outline" size={20} color={exercise.color} />
          )}
        </View>

        {/* Info */}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{exercise.name}</Text>
            {exercise.custom && (
              <View style={styles.customBadge}>
                <Text style={styles.customBadgeText}>CUSTOM</Text>
              </View>
            )}
          </View>
          <Text style={styles.muscle}>{exercise.muscle}</Text>
        </View>

        {rightElement ?? (
          <View style={styles.rightSection}>
            {/* Compound = RED, Accessory = BLUE */}
            <View
              style={[
                styles.catBadge,
                { backgroundColor: isCompound ? COMPOUND_BG : ACCESSORY_BG },
              ]}
            >
              <Text
                style={[
                  styles.catText,
                  { color: isCompound ? COMPOUND_TEXT : ACCESSORY_TEXT },
                ]}
              >
                {exercise.category}
              </Text>
            </View>

            {/* Delete button — only for custom exercises */}
            {exercise.custom && onDelete && (
              <Pressable style={styles.deleteBtn} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={14} color="#FF6B6B" />
              </Pressable>
            )}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    overflow: "hidden",
  },
  iconImg: { width: "100%", height: "100%" },
  info: { flex: 1 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  name: { color: Colors.text, fontSize: 14, fontWeight: "700", flexShrink: 1 },
  muscle: { color: Colors.textSecondary, fontSize: 12, fontWeight: "500" },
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
  rightSection: { flexDirection: "row", alignItems: "center", gap: 8 },
  catBadge: { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  catText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#FF6B6B18",
    alignItems: "center",
    justifyContent: "center",
  },
});

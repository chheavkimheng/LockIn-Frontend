import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { Exercise, ExerciseCategory } from "../../types/workout";

// ─── Category badge config ────────────────────────────────────────────────────
const CAT_COLORS: Record<ExerciseCategory, { bg: string; text: string }> = {
  Compound: { bg: "#FF525220", text: "#FF5252" },
  Isolation: { bg: "#448AFF20", text: "#448AFF" },
  Bodyweight: { bg: "#4CAF5020", text: "#4CAF50" },
  Cardio: { bg: "#FF980020", text: "#FF9800" },
  Mobility: { bg: "#00BCD420", text: "#00BCD4" },
};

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
  const catStyle = CAT_COLORS[exercise.category] ?? {
    bg: Colors.surface,
    text: Colors.textSecondary,
  };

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
        {/* Icon */}
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: exercise.color + "20",
              borderColor: exercise.color + "40",
            },
          ]}
        >
          <Ionicons name="barbell-outline" size={20} color={exercise.color} />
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
          <Text style={styles.muscle}>
            {exercise.muscle} · {exercise.equipment}
          </Text>
        </View>

        {rightElement ?? (
          <View style={styles.rightSection}>
            <View style={[styles.catBadge, { backgroundColor: catStyle.bg }]}>
              <Text style={[styles.catText, { color: catStyle.text }]}>
                {exercise.category}
              </Text>
            </View>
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

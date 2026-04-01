import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import { MUSCLE_ICONS } from "../../constants/workoutData";
import { Exercise } from "../../types/workout";

interface Props {
  exercise: Exercise;
  onPress?: (exercise: Exercise) => void;
  rightElement?: React.ReactNode;
}

export default function ExerciseRow({
  exercise,
  onPress,
  rightElement,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const iconName = MUSCLE_ICONS[exercise.muscle] ?? "barbell";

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
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: exercise.color + "18",
              borderColor: exercise.color + "35",
            },
          ]}
        >
          <MaterialCommunityIcons
            name={iconName as any}
            size={20}
            color={exercise.color}
          />
        </View>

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
          <View
            style={[
              styles.catBadge,
              exercise.category === "Compound" ? styles.catComp : styles.catAcc,
            ]}
          >
            <Text
              style={[
                styles.catText,
                exercise.category === "Compound"
                  ? styles.catTextComp
                  : styles.catTextAcc,
              ]}
            >
              {exercise.category}
            </Text>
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
  },
  info: { flex: 1 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  name: { color: Colors.text, fontSize: 14, fontWeight: "700" },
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
  catBadge: { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  catComp: { backgroundColor: Colors.primary + "18" },
  catAcc: { backgroundColor: Colors.surfaceElevated },
  catText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  catTextComp: { color: Colors.primary },
  catTextAcc: { color: Colors.textTertiary },
});

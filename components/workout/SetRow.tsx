import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { SetEntry } from "../../types/workout";

interface SetRowProps {
  set: SetEntry;
  index: number;
  onLog: () => void;
  onUnlog: () => void;
  // onUpdate is now called onBlur / onEndEditing — NOT on every keystroke.
  // This prevents the store from updating on every character → stops page re-renders mid-typing.
  onUpdate: (field: "weight" | "reps" | "rir", value: string) => void;
  onDelete: () => void;
  // Pre-fill first set with suggestion values (user can still edit freely)
  defaultWeight?: string;
  defaultReps?: string;
}

export default function SetRow({
  set,
  index,
  onLog,
  onUnlog,
  onUpdate,
  onDelete,
  defaultWeight,
  defaultReps,
}: SetRowProps) {
  const [showDelete, setShowDelete] = useState(false);

  // ── LOCAL state for inputs (does NOT touch the store while typing) ────────
  // The component is mounted with key={set.id} in the parent, so this local state
  // is correctly initialized per set and never stale.
  const [localWeight, setLocalWeight] = useState(
    set.weight || defaultWeight || "",
  );
  const [localReps, setLocalReps] = useState(set.reps || defaultReps || "");
  const [localRir, setLocalRir] = useState(set.rir);

  // ── Animated values — kept on SEPARATE Animated.View nodes ───────────────
  // flashAnim → backgroundColor (useNativeDriver: false — JS only)
  // scaleAnim → transform scale  (useNativeDriver: true  — native only)
  // Mixing both on the same view causes the "moved to native" crash.
  const flashAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const deleteAnim = useRef(new Animated.Value(0)).current;

  const handleLog = useCallback(() => {
    if (set.logged) {
      onUnlog();
      return;
    }

    // Sync any pending input values BEFORE logging
    onUpdate("weight", localWeight);
    onUpdate("reps", localReps);
    onUpdate("rir", localRir);

    // Scale — native driver (own outer view)
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.96,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    // Flash — JS driver (own inner view)
    Animated.sequence([
      Animated.timing(flashAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: false,
      }),
    ]).start();

    onLog();
  }, [
    set.logged,
    localWeight,
    localReps,
    localRir,
    flashAnim,
    scaleAnim,
    onLog,
    onUnlog,
    onUpdate,
  ]);

  const toggleDelete = () => {
    const toValue = showDelete ? 0 : 1;
    Animated.spring(deleteAnim, {
      toValue,
      friction: 8,
      useNativeDriver: false,
    }).start();
    setShowDelete((v) => !v);
  };

  const rowBg = flashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", Colors.primary + "28"],
  });
  const deleteW = deleteAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 46],
  });

  return (
    // Outer — native driver for scale ONLY
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      {/* Inner — JS driver for background flash ONLY */}
      <Animated.View style={[styles.row, { backgroundColor: rowBg }]}>
        {/* Set number — long press to reveal delete */}
        <Pressable
          style={styles.setNumArea}
          onLongPress={toggleDelete}
          onPress={() => showDelete && toggleDelete()}
        >
          <View
            style={[styles.setNumWrap, set.logged && styles.setNumWrapLogged]}
          >
            <Text style={[styles.setNum, set.logged && styles.setNumLogged]}>
              {index + 1}
            </Text>
          </View>
        </Pressable>

        {/* Inputs — local state only; store updated on endEditing/blur */}
        <View style={styles.inputGroup}>
          <View style={[styles.inputBox, set.logged && styles.inputBoxLogged]}>
            <TextInput
              style={styles.inputField}
              keyboardType="decimal-pad"
              placeholder="—"
              placeholderTextColor={Colors.textTertiary}
              value={localWeight}
              onChangeText={setLocalWeight}
              onEndEditing={() => onUpdate("weight", localWeight)}
              onBlur={() => onUpdate("weight", localWeight)}
              editable={!set.logged}
              selectTextOnFocus
            />
            <Text style={styles.inputUnit}>kg</Text>
          </View>

          <View style={[styles.inputBox, set.logged && styles.inputBoxLogged]}>
            <TextInput
              style={styles.inputField}
              keyboardType="number-pad"
              placeholder="—"
              placeholderTextColor={Colors.textTertiary}
              value={localReps}
              onChangeText={setLocalReps}
              onEndEditing={() => onUpdate("reps", localReps)}
              onBlur={() => onUpdate("reps", localReps)}
              editable={!set.logged}
              selectTextOnFocus
            />
            <Text style={styles.inputUnit}>reps</Text>
          </View>

          <View
            style={[styles.inputBoxSmall, set.logged && styles.inputBoxLogged]}
          >
            <TextInput
              style={styles.inputFieldSmall}
              keyboardType="number-pad"
              placeholder="—"
              placeholderTextColor={Colors.textTertiary}
              value={localRir}
              onChangeText={setLocalRir}
              onEndEditing={() => onUpdate("rir", localRir)}
              onBlur={() => onUpdate("rir", localRir)}
              editable={!set.logged}
              selectTextOnFocus
            />
            <Text style={styles.inputUnitSmall}>RIR</Text>
          </View>
        </View>

        {/* Delete reveal */}
        <Animated.View style={[styles.deleteArea, { width: deleteW }]}>
          <Pressable style={styles.deleteBtn} onPress={onDelete}>
            <Ionicons name="trash-outline" size={15} color="#FF6B6B" />
          </Pressable>
        </Animated.View>

        {/* Log / unlog */}
        <Pressable style={styles.logBtn} onPress={handleLog}>
          <Ionicons
            name={set.logged ? "checkmark-circle" : "ellipse-outline"}
            size={26}
            color={set.logged ? Colors.primary : Colors.textTertiary}
          />
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  setNumArea: { width: 32, alignItems: "center" },
  setNumWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  setNumWrapLogged: { backgroundColor: Colors.primary + "30" },
  setNum: { color: Colors.textTertiary, fontSize: 11, fontWeight: "700" },
  setNumLogged: { color: Colors.primary },
  inputGroup: { flex: 1, flexDirection: "row", gap: 6 },
  inputBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: Platform.OS === "ios" ? 9 : 5,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputBoxLogged: {
    backgroundColor: Colors.primary + "15",
    borderColor: Colors.primary + "40",
  },
  inputField: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  inputUnit: { color: Colors.textTertiary, fontSize: 10, fontWeight: "600" },
  inputBoxSmall: {
    width: 52,
    alignItems: "center",
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    paddingVertical: Platform.OS === "ios" ? 5 : 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputFieldSmall: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
    width: "100%",
  },
  inputUnitSmall: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  deleteArea: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#FF6B6B18",
    alignItems: "center",
    justifyContent: "center",
  },
  logBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});

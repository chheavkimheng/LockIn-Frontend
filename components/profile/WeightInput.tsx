import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors as COLORS, WEIGHT_LIMITS } from "../../constants/theme";
import { convertWeight, validateWeight } from "../../lib/utils";
import { WeightUnit } from "../../types/profile";

interface WeightInputProps {
  value: number | null;
  unit: WeightUnit;
  onChange: (value: number, unit: WeightUnit) => void;
  onError: (error: string | null) => void;
}

export const WeightInput: React.FC<WeightInputProps> = ({
  value,
  unit,
  onChange,
  onError,
}) => {
  const [inputText, setInputText] = useState(value ? String(value) : "");
  const [activeUnit, setActiveUnit] = useState<WeightUnit>(unit);

  useEffect(() => {
    setInputText(value ? String(value) : "");
    setActiveUnit(unit);
  }, [value, unit]);

  const handleUnitSwitch = (newUnit: WeightUnit) => {
    if (newUnit === activeUnit) return;
    onError(null);
    const parsed = parseFloat(inputText);
    if (!isNaN(parsed) && parsed > 0) {
      const converted =
        Math.round(convertWeight(parsed, activeUnit, newUnit) * 10) / 10;
      setInputText(String(converted));
      setActiveUnit(newUnit);
      onChange(converted, newUnit);
    } else {
      setActiveUnit(newUnit);
    }
  };

  const handleChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");
    setInputText(cleaned);
    onError(null);
    const parsed = parseFloat(cleaned);
    if (cleaned === "" || isNaN(parsed)) return;
    const err = validateWeight(parsed, activeUnit);
    if (err) {
      onError(err);
      return;
    }
    onChange(parsed, activeUnit);
  };

  const { min, max } = WEIGHT_LIMITS[activeUnit];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Bodyweight</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={handleChange}
          keyboardType="decimal-pad"
          placeholder="0.0"
          placeholderTextColor={COLORS.textDisabled}
          returnKeyType="done"
          maxLength={6}
        />
        <View style={styles.toggle}>
          {(["kg", "lbs"] as WeightUnit[]).map((u) => (
            <TouchableOpacity
              key={u}
              style={[
                styles.toggleBtn,
                activeUnit === u && styles.toggleBtnActive,
              ]}
              onPress={() => handleUnitSwitch(u)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.toggleText,
                  activeUnit === u && styles.toggleTextActive,
                ]}
              >
                {u}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <Text style={styles.hint}>
        Valid range: {min}–{max} {activeUnit}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  inputRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "600",
  },
  toggle: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  toggleBtn: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleBtnActive: { backgroundColor: COLORS.primary },
  toggleText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  toggleTextActive: {
    color: COLORS.background,
    fontWeight: "700",
  },
  hint: {
    color: COLORS.textTertiary,
    fontSize: 11,
  },
});

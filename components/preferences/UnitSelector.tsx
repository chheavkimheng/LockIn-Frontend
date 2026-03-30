import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors as COLORS } from "../../constants/theme";
import { WeightUnit } from "../../types/profile";

interface UnitSelectorProps {
  value: WeightUnit;
  onChange: (unit: WeightUnit) => void;
  isLast?: boolean;
}

const UNITS: { value: WeightUnit; label: string; sub: string }[] = [
  { value: "kg", label: "Metric", sub: "Kilograms (kg)" },
  { value: "lbs", label: "Imperial", sub: "Pounds (lbs)" },
];

export const UnitSelector: React.FC<UnitSelectorProps> = ({
  value,
  onChange,
  isLast = false,
}) => (
  <View style={[styles.row, isLast && styles.rowLast]}>
    <View style={styles.iconWrap}>
      <Ionicons name="scale-outline" size={18} color={COLORS.textSecondary} />
    </View>
    <View style={styles.content}>
      <Text style={styles.label}>Weight Unit</Text>
      <View style={styles.options}>
        {UNITS.map((u) => (
          <TouchableOpacity
            key={u.value}
            style={[styles.option, value === u.value && styles.optionActive]}
            onPress={() => onChange(u.value)}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.optionLabel,
                value === u.value && styles.optionLabelActive,
              ]}
            >
              {u.label}
            </Text>
            <Text
              style={[
                styles.optionSub,
                value === u.value && styles.optionSubActive,
              ]}
            >
              {u.sub}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  iconWrap: {
    width: 28,
    alignItems: "center",
    paddingTop: 2,
  },
  content: {
    flex: 1,
    gap: 12,
  },
  label: {
    color: COLORS.text,
    fontSize: 15,
  },
  options: {
    flexDirection: "row",
    gap: 10,
  },
  option: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 2,
  },
  optionActive: {
    backgroundColor: COLORS.primaryMuted,
    borderColor: COLORS.primary,
  },
  optionLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  optionLabelActive: {
    color: COLORS.primary,
  },
  optionSub: {
    color: COLORS.textTertiary,
    fontSize: 11,
  },
  optionSubActive: {
    color: COLORS.primaryHover,
  },
});

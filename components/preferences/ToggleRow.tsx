import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { Colors as COLORS } from "../../constants/theme";

interface ToggleRowProps {
  icon: string;
  label: string;
  description?: string;
  value: boolean;
  onChange: (val: boolean) => void;
  isLast?: boolean;
}

export const ToggleRow: React.FC<ToggleRowProps> = ({
  icon,
  label,
  description,
  value,
  onChange,
  isLast = false,
}) => (
  <View style={[styles.row, isLast && styles.rowLast]}>
    <View style={styles.iconWrap}>
      <Ionicons name={icon as any} size={18} color={COLORS.textSecondary} />
    </View>
    <View style={styles.text}>
      <Text style={styles.label}>{label}</Text>
      {description && <Text style={styles.desc}>{description}</Text>}
    </View>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ false: COLORS.border, true: COLORS.primary }}
      thumbColor={COLORS.background}
    />
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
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
  },
  text: {
    flex: 1,
    gap: 2,
  },
  label: {
    color: COLORS.text,
    fontSize: 15,
  },
  desc: {
    color: COLORS.textTertiary,
    fontSize: 12,
  },
});

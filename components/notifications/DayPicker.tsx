import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors as COLORS, DAYS_OF_WEEK } from "../../constants/theme";
import { DayOfWeek } from "../../types/notification";

interface DayPickerProps {
  activeDays: DayOfWeek[];
  onToggle: (day: DayOfWeek) => void;
  disabled?: boolean;
}

export const DayPicker: React.FC<DayPickerProps> = ({
  activeDays,
  onToggle,
  disabled = false,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Repeat on</Text>
      <View style={styles.days}>
        {DAYS_OF_WEEK.map((day) => {
          const isActive = activeDays.includes(day.key);
          return (
            <TouchableOpacity
              key={day.key}
              style={[
                styles.dayBtn,
                isActive && styles.dayBtnActive,
                disabled && styles.dayBtnDisabled,
              ]}
              onPress={() => !disabled && onToggle(day.key)}
              activeOpacity={disabled ? 1 : 0.7}
              accessibilityLabel={day.label}
              accessibilityState={{ selected: isActive }}
            >
              <Text
                style={[
                  styles.dayText,
                  isActive && styles.dayTextActive,
                  disabled && styles.dayTextDisabled,
                ]}
              >
                {day.short}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeDays.length === 0 && !disabled && (
        <Text style={styles.noDaysWarning}>
          ⚠ Select at least one day to receive reminders
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  days: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  dayBtn: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dayBtnActive: {
    backgroundColor: COLORS.primaryMuted,
    borderColor: COLORS.primary,
  },
  dayBtnDisabled: {
    opacity: 0.4,
  },
  dayText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  dayTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  dayTextDisabled: {
    color: COLORS.textDisabled,
  },
  noDaysWarning: {
    color: COLORS.warning,
    fontSize: 12,
  },
});

import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors as COLORS, MINUTE_OPTIONS } from "../../constants/theme";
import { formatHour, formatTime } from "../../lib/utils";
import { ReminderTime } from "../../types/notification";

interface TimePickerProps {
  value: ReminderTime;
  onChange: (time: ReminderTime) => void;
  disabled?: boolean;
}

// Build 24 hour options
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const [visible, setVisible] = useState(false);
  const [draftHour, setDraftHour] = useState(value.hour);
  const [draftMinute, setDraftMinute] = useState(value.minute);

  const handleOpen = () => {
    if (disabled) return;
    setDraftHour(value.hour);
    setDraftMinute(value.minute);
    setVisible(true);
  };

  const handleConfirm = () => {
    onChange({ hour: draftHour, minute: draftMinute });
    setVisible(false);
  };

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.label}>Reminder time</Text>
        <TouchableOpacity
          style={[styles.timeBtn, disabled && styles.timeBtnDisabled]}
          onPress={handleOpen}
          activeOpacity={disabled ? 1 : 0.75}
        >
          <Ionicons
            name="time-outline"
            size={18}
            color={disabled ? COLORS.textDisabled : COLORS.primary}
          />
          <Text style={[styles.timeText, disabled && styles.timeTextDisabled]}>
            {formatTime(value)}
          </Text>
          {!disabled && (
            <Ionicons
              name="chevron-down"
              size={16}
              color={COLORS.textTertiary}
            />
          )}
        </TouchableOpacity>
      </View>

      {/* Time picker modal */}
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <SafeAreaView style={styles.overlay}>
          <View style={styles.sheet}>
            {/* Handle */}
            <View style={styles.handle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Set Reminder Time</Text>
              <Text style={styles.sheetSub}>Daily workout reminder</Text>
            </View>

            {/* Preview */}
            <View style={styles.preview}>
              <Text style={styles.previewTime}>
                {formatTime({ hour: draftHour, minute: draftMinute })}
              </Text>
            </View>

            {/* Hour + Minute columns */}
            <View style={styles.columns}>
              {/* Hour column */}
              <View style={styles.column}>
                <Text style={styles.columnLabel}>Hour</Text>
                <ScrollView
                  style={styles.scroll}
                  showsVerticalScrollIndicator={false}
                >
                  {HOURS.map((h) => (
                    <TouchableOpacity
                      key={h}
                      style={[
                        styles.option,
                        draftHour === h && styles.optionActive,
                      ]}
                      onPress={() => setDraftHour(h)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          draftHour === h && styles.optionTextActive,
                        ]}
                      >
                        {formatHour(h)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <Text style={styles.colon}>:</Text>

              {/* Minute column */}
              <View style={styles.column}>
                <Text style={styles.columnLabel}>Minute</Text>
                <ScrollView
                  style={styles.scroll}
                  showsVerticalScrollIndicator={false}
                >
                  {MINUTE_OPTIONS.map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[
                        styles.option,
                        draftMinute === m && styles.optionActive,
                      ]}
                      onPress={() => setDraftMinute(m)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          draftMinute === m && styles.optionTextActive,
                        ]}
                      >
                        {String(m).padStart(2, "0")}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleConfirm}
              >
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  timeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  timeBtnDisabled: {
    opacity: 0.45,
  },
  timeText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "600",
  },
  timeTextDisabled: {
    color: COLORS.textDisabled,
  },

  // Modal
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingBottom: 24,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 8,
  },
  sheetHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sheetTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
  },
  sheetSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  preview: {
    alignItems: "center",
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  previewTime: {
    color: COLORS.primary,
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
  },
  columns: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 8,
  },
  column: {
    flex: 1,
    gap: 8,
  },
  columnLabel: {
    color: COLORS.textTertiary,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    textAlign: "center",
  },
  scroll: {
    maxHeight: 180,
  },
  colon: {
    color: COLORS.textSecondary,
    fontSize: 24,
    fontWeight: "700",
    marginTop: 32,
  },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 2,
  },
  optionActive: {
    backgroundColor: COLORS.primaryMuted,
  },
  optionText: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  optionTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 16,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: "600",
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
  },
  confirmText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: "700",
  },
});

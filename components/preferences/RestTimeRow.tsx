import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors as COLORS, REST_TIME_OPTIONS } from "../../constants/theme";
import { formatRestTime } from "../../lib/utils";

interface RestTimeRowProps {
  icon: string;
  label: string;
  value: number;
  onChange: (seconds: number) => void;
  isLast?: boolean;
}

export const RestTimeRow: React.FC<RestTimeRowProps> = ({
  icon,
  label,
  value,
  onChange,
  isLast = false,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const handleSelect = (seconds: number) => {
    onChange(seconds);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.row, isLast && styles.rowLast]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.75}
      >
        <View style={styles.iconWrap}>
          <Ionicons name={icon as any} size={18} color={COLORS.textSecondary} />
        </View>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.valueChip}>
          <Text style={styles.valueText}>{formatRestTime(value)}</Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={COLORS.textTertiary}
          />
        </View>
      </TouchableOpacity>

      {/* Rest time picker modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {/* Handle */}
            <View style={styles.handle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <Text style={styles.modalSub}>Select default rest time</Text>
            </View>

            <FlatList
              data={REST_TIME_OPTIONS}
              keyExtractor={(item) => String(item)}
              renderItem={({ item }) => {
                const isSelected = item === value;
                return (
                  <TouchableOpacity
                    style={[styles.option, isSelected && styles.optionSelected]}
                    onPress={() => handleSelect(item)}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {formatRestTime(item)}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark"
                        size={18}
                        color={COLORS.primary}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              showsVerticalScrollIndicator={false}
              style={styles.optionList}
            />

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
};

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
  label: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
  },
  valueChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  valueText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingBottom: 16,
    maxHeight: "70%",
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
  modalHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
  },
  modalSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  optionList: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  optionSelected: {
    backgroundColor: COLORS.primaryMuted,
  },
  optionText: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  optionTextSelected: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  cancelBtn: {
    marginHorizontal: 20,
    marginTop: 12,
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
});

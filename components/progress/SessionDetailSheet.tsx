import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { fmtRelativeDate, fmtVolume } from "../../services/sampleData";
import type { WorkoutDetail } from "../../types/progress";

const { height: SH } = Dimensions.get("window");
// Fixed card height — required so that flex:1 on the inner ScrollView
// has a concrete parent value to expand against.
const CARD_HEIGHT = SH * 0.72;

interface Props {
  detail: WorkoutDetail;
  onClose: () => void;
}

export default function SessionDetailSheet({ detail, onClose }: Props) {
  // Guard: exerciseDetails may be absent if a plain WorkoutSession was passed
  const exercises = detail.exerciseDetails ?? [];

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/*
        Layout strategy for scrollable modal:
        - Outer View is the full-screen container (flex:1, centered)
        - An absolutely-filled Pressable sits BEHIND the card as the backdrop tap target
        - The card is a plain View sibling — no Pressable ancestor wraps the ScrollView,
          so scroll gestures reach it unobstructed
      */}
      <View style={styles.backdrop}>
        {/* Backdrop tap target — absolutely fills behind the card */}
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />

        {/* Card — plain View, never wrapped in a Pressable */}
        <View style={styles.card}>
          {/* ── Header (fixed, outside ScrollView) ── */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1}>
                {detail.name}
              </Text>
              <Text style={styles.subtitle}>
                {fmtRelativeDate(detail.date)} · {detail.durationMinutes} min ·{" "}
                {fmtVolume(detail.totalVolumeKg)} kg
              </Text>
            </View>
            <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={16} color={Colors.textSecondary} />
            </Pressable>
          </View>

          {/* ── Scrollable body (flex:1 expands into CARD_HEIGHT - header) ── */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {exercises.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons
                  name="barbell-outline"
                  size={28}
                  color={Colors.textTertiary}
                />
                <Text style={styles.emptyText}>
                  No exercise details available
                </Text>
              </View>
            ) : (
              exercises.map((ex) => (
                <View key={ex.exerciseId} style={styles.exBlock}>
                  {/* Exercise name + optional 1RM badge */}
                  <View style={styles.exHeader}>
                    <Text style={styles.exName} numberOfLines={1}>
                      {ex.name}
                    </Text>
                    {ex.estimatedOneRepMax != null && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                          {ex.estimatedOneRepMax.toFixed(1)} kg 1RM
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Table column headers */}
                  <View style={styles.tableHeader}>
                    {["SET", "WEIGHT", "REPS", "VOL"].map((h) => (
                      <Text key={h} style={styles.colHdr}>
                        {h}
                      </Text>
                    ))}
                  </View>

                  {/* Set rows */}
                  {ex.sets.map((set, i) => (
                    <View
                      key={i}
                      style={[styles.setRow, i % 2 === 1 && styles.setRowAlt]}
                    >
                      <Text style={styles.cell}>{i + 1}</Text>
                      <Text style={styles.cell}>
                        {set.weightKg > 0 ? `${set.weightKg} kg` : "BW"}
                      </Text>
                      <Text style={styles.cell}>{set.reps}</Text>
                      <Text style={[styles.cell, { color: Colors.primary }]}>
                        {set.weightKg > 0
                          ? `${(set.weightKg * set.reps).toLocaleString()} kg`
                          : "—"}
                      </Text>
                    </View>
                  ))}
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Full-screen container — plain View (not Pressable); the backdrop tap
  // target is a separate absolutely-positioned Pressable inside it.
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  // Fixed height is the critical fix — gives the ScrollView a concrete
  // parent height so flex:1 actually expands instead of collapsing.
  card: {
    width: "100%",
    maxWidth: 480,
    height: CARD_HEIGHT,
    backgroundColor: Colors.background,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 18,
  },

  // Header stays fixed at the top
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  title: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 3,
    letterSpacing: -0.3,
  },
  subtitle: { color: Colors.textTertiary, fontSize: 12 },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginLeft: 10,
  },

  // Scrollable area fills whatever height remains below the header
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 24 },

  // Empty state (shown when exerciseDetails is missing/empty)
  emptyWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 10,
  },
  emptyText: {
    color: Colors.textTertiary,
    fontSize: 13,
    textAlign: "center",
  },

  // Exercise card
  exBlock: {
    marginBottom: 14,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  exHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  exName: { color: Colors.text, fontSize: 14, fontWeight: "700", flex: 1 },
  badge: {
    backgroundColor: Colors.primary + "20",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 8,
  },
  badgeText: { color: Colors.primary, fontSize: 11, fontWeight: "700" },

  // Set table
  tableHeader: {
    flexDirection: "row",
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: Colors.background,
  },
  colHdr: {
    flex: 1,
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  setRow: { flexDirection: "row", paddingHorizontal: 14, paddingVertical: 9 },
  setRowAlt: { backgroundColor: Colors.border + "30" },
  cell: { flex: 1, color: Colors.text, fontSize: 13, fontWeight: "500" },
});

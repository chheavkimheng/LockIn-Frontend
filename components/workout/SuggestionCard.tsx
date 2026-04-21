/**
 * SuggestionCard.tsx
 *
 * Displays the progressive overload suggestion for an exercise during an
 * active workout session.
 *
 * Color-coded by trend:
 *   🟢 Green  — IMPROVING   (volume up >5%)
 *   🟡 Yellow — STABLE      (within ±5%)
 *   🔴 Red    — DECLINING   (volume down >5%)
 *   ⚪ Grey   — INSUFFICIENT_DATA (first time / no history)
 */

import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { TREND_CONFIG } from "../../services/progressiveOverload";
import { ProgressionSuggestion } from "../../types/workout";

interface Props {
  suggestion: ProgressionSuggestion;
}

export default function SuggestionCard({ suggestion }: Props) {
  const cfg = TREND_CONFIG[suggestion.trend];

  return (
    <View
      style={[
        styles.card,
        { borderColor: cfg.color + "40", backgroundColor: cfg.bg },
      ]}
    >
      {/* Left accent strip */}
      <View style={[styles.strip, { backgroundColor: cfg.color }]} />

      <View style={styles.content}>
        {/* Header row */}
        <View style={styles.headerRow}>
          <View
            style={[styles.iconWrap, { backgroundColor: cfg.color + "25" }]}
          >
            <Ionicons name="bulb-outline" size={13} color={cfg.color} />
          </View>
          <Text style={[styles.headerText, { color: cfg.color }]}>
            Suggested
          </Text>

          {/* Trend badge */}
          <View
            style={[
              styles.trendBadge,
              {
                backgroundColor: cfg.color + "20",
                borderColor: cfg.color + "50",
              },
            ]}
          >
            <Ionicons name={cfg.icon as any} size={10} color={cfg.color} />
            <Text style={[styles.trendLabel, { color: cfg.color }]}>
              {cfg.label}
            </Text>
          </View>
        </View>

        {/* Weight & reps */}
        <View style={styles.valuesRow}>
          <Text style={[styles.valueText, { color: cfg.color }]}>
            {suggestion.suggestedWeightKg > 0
              ? `${suggestion.suggestedWeightKg} kg`
              : "Bodyweight"}{" "}
            <Text style={styles.valueSep}>×</Text> {suggestion.suggestedReps}{" "}
            reps
          </Text>
        </View>

        {/* Reasoning */}
        <Text style={styles.reasoning} numberOfLines={2}>
          {suggestion.reasoning}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    marginHorizontal: 12,
    marginTop: 8,
    overflow: "hidden",
  },
  strip: {
    width: 3,
  },
  content: {
    flex: 1,
    padding: 10,
    gap: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconWrap: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
    flex: 1,
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  trendLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  valuesRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  valueText: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  valueSep: {
    fontWeight: "400",
    opacity: 0.6,
  },
  reasoning: {
    fontSize: 10,
    color: "#A7B4B3",
    lineHeight: 14,
    fontWeight: "500",
  },
});

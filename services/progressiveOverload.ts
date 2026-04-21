/**
 * progressiveOverload.ts
 *
 * Frontend implementation of the Progressive Overload Algorithm.
 *
 * When backend is ready, replace the local calculation functions with real
 * API responses — the WorkoutExerciseResponse will already include
 * `lastPerformance` and `suggestion` fields directly.
 *
 * Until then, this service:
 *  1. Computes estimated 1RM using the Epley formula
 *  2. Detects trend across last 3 sessions by comparing session volume
 *  3. Generates a weight/rep suggestion with color-coded trend classification
 */

import {
    LastPerformance,
    LastPerformanceSet,
    ProgressionSuggestion,
    ProgressTrend,
} from "../types/workout";

// ─── Epley 1RM Formula ────────────────────────────────────────────────────────
// Standard formula: 1RM = weight × (1 + reps / 30)
// Only meaningful for reps > 1; for 1-rep sets, the weight IS the 1RM.
export function epleyOneRepMax(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

// ─── Session Volume ───────────────────────────────────────────────────────────
// Volume = sum of (weight × reps) for all sets in a session
export function calculateSessionVolume(sets: LastPerformanceSet[]): number {
  return sets.reduce((total, set) => total + set.weightKg * set.reps, 0);
}

// ─── Best Set 1RM ─────────────────────────────────────────────────────────────
// Returns the highest estimated 1RM across all sets
export function bestSetOneRepMax(sets: LastPerformanceSet[]): number {
  if (!sets.length) return 0;
  return Math.max(...sets.map((s) => epleyOneRepMax(s.weightKg, s.reps)));
}

// ─── Trend Detection ──────────────────────────────────────────────────────────
// Requires at least 3 sessions to classify trend.
// Compares the average of the last 2 sessions against the one before.
//   > +5%  → IMPROVING
//   < -5%  → DECLINING
//   else   → STABLE
export function detectTrend(volumes: number[]): ProgressTrend {
  if (volumes.length < 2) return "INSUFFICIENT_DATA";

  const recent = volumes[volumes.length - 1];
  const previous = volumes[volumes.length - 2];

  if (previous === 0) return "INSUFFICIENT_DATA";

  const changePct = ((recent - previous) / previous) * 100;

  if (changePct > 5) return "IMPROVING";
  if (changePct < -5) return "DECLINING";
  return "STABLE";
}

// ─── Suggestion Weight Rounding ───────────────────────────────────────────────
// Rounds to nearest 2.5 kg increment (standard plate-loading increment)
export function roundToIncrement(
  weight: number,
  increment: number = 2.5,
): number {
  return Math.round(weight / increment) * increment;
}

// ─── Core Suggestion Generator ────────────────────────────────────────────────
// Given the last performance and recent trend, produces the next session target.
//
// Logic:
//   IMPROVING  → increase weight by 2.5 kg, maintain reps
//   STABLE     → maintain weight, attempt +1 rep
//   DECLINING  → reduce weight by 5% (deload), maintain reps
//   INSUFFICIENT_DATA → use last weight/reps as-is
export function generateProgressionSuggestion(
  lastPerformance: LastPerformance,
  trend: ProgressTrend = "INSUFFICIENT_DATA",
): ProgressionSuggestion {
  if (!lastPerformance.sets.length) {
    return {
      suggestedWeightKg: 0,
      suggestedReps: 8,
      trend: "INSUFFICIENT_DATA",
      reasoning: "No previous data — enter your starting weight.",
    };
  }

  // Use the best (heaviest) set from last session as the baseline
  const bestSet = lastPerformance.sets.reduce((best, set) =>
    set.weightKg > best.weightKg ? set : best,
  );

  switch (trend) {
    case "IMPROVING":
      return {
        suggestedWeightKg: roundToIncrement(bestSet.weightKg + 2.5),
        suggestedReps: bestSet.reps,
        trend,
        reasoning: `Volume up >5% — increase weight by 2.5 kg`,
      };

    case "STABLE":
      return {
        suggestedWeightKg: bestSet.weightKg,
        suggestedReps: bestSet.reps + 1,
        trend,
        reasoning: `Performance stable — add 1 rep before increasing weight`,
      };

    case "DECLINING":
      return {
        suggestedWeightKg: roundToIncrement(bestSet.weightKg * 0.95),
        suggestedReps: bestSet.reps,
        trend,
        reasoning: `Volume down >5% — deload 5% to recover and rebuild`,
      };

    case "INSUFFICIENT_DATA":
    default:
      return {
        suggestedWeightKg: bestSet.weightKg,
        suggestedReps: bestSet.reps,
        trend: "INSUFFICIENT_DATA",
        reasoning: `Based on your last session — adjust as needed`,
      };
  }
}

// ─── Convenience: Full Pipeline ───────────────────────────────────────────────
// Computes suggestion from last performance + an array of recent session volumes.
// `recentVolumes` should be ordered oldest → newest, max last 3 sessions.
export function computeSuggestion(
  lastPerformance: LastPerformance | null,
  recentVolumes: number[] = [],
): ProgressionSuggestion | null {
  if (!lastPerformance) return null;
  const trend = detectTrend(recentVolumes);
  return generateProgressionSuggestion(lastPerformance, trend);
}

// ─── Trend display helpers (used by SuggestionCard) ──────────────────────────
export const TREND_CONFIG: Record<
  ProgressTrend,
  { color: string; bg: string; icon: string; label: string }
> = {
  IMPROVING: {
    color: "#2ECC71",
    bg: "#2ECC7118",
    icon: "trending-up",
    label: "IMPROVING",
  },
  STABLE: {
    color: "#F39C12",
    bg: "#F39C1218",
    icon: "remove",
    label: "STABLE",
  },
  DECLINING: {
    color: "#E74C3C",
    bg: "#E74C3C18",
    icon: "trending-down",
    label: "DECLINING",
  },
  INSUFFICIENT_DATA: {
    color: "#6C7A79",
    bg: "#6C7A7918",
    icon: "help-circle-outline",
    label: "FIRST TIME",
  },
};

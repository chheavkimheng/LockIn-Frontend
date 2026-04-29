// services/exerciseService.ts
//
// Bridges the gap between the backend exercise API and the frontend static
// instruction data. The backend stores exercises with numeric IDs (1–70 for
// system exercises) while the frontend keyed EXERCISE_INSTRUCTIONS on short
// string IDs (ch1–fb10). This file owns that mapping and the merge logic.

import { EXERCISE_INSTRUCTIONS, MUSCLE_COLORS } from "../constants/workoutData";
import {
  Equipment,
  Exercise,
  ExerciseCategory,
  MuscleGroup,
} from "../types/workout";

// ─── Backend response shape ───────────────────────────────────────────────────
// Mirrors what GET /exercises/user returns from the Spring Boot API.
//
// NOTE: Spring Boot may serialize camelCase Java fields as snake_case JSON
// (e.g. muscleGroup → muscle_group, isCustom → is_custom) depending on the
// Jackson naming strategy configured on the server. We accept both here.
export interface BackendExercise {
  id: number;
  name: string;
  // camelCase variant (Jackson default)
  muscleGroup?: string; // uppercase: "CHEST", "FULL_BODY", …
  // snake_case variant (Jackson SNAKE_CASE strategy)
  muscle_group?: string;
  category: string; // uppercase: "COMPOUND", "ISOLATION", …
  equipment: string; // uppercase: "BARBELL", "BODYWEIGHT", …
  // camelCase variant
  isCustom?: boolean;
  // snake_case variant
  is_custom?: boolean;
  // S3 image URL — null when no image has been uploaded for this exercise
  imageUrl?: string | null;
  image_url?: string | null;
  defaultRestSeconds?: number | null;
  default_rest_seconds?: number | null;
}

// ─── DB numeric ID → frontend instruction key ─────────────────────────────────
// Backend seeds exercises in a fixed order (V2__seed_system_exercises.sql).
// IDs 1-70 are guaranteed by BIGSERIAL; map them to the instruction keys used
// in EXERCISE_INSTRUCTIONS so exercise-detail.tsx can look up steps/tips.
const DB_ID_TO_INSTRUCTION_KEY: Record<number, string> = {
  // CHEST (1–10)
  1: "ch1",
  2: "ch2",
  3: "ch3",
  4: "ch4",
  5: "ch5",
  6: "ch6",
  7: "ch7",
  8: "ch8",
  9: "ch9",
  10: "ch10",
  // BACK (11–20)
  11: "bk1",
  12: "bk2",
  13: "bk3",
  14: "bk4",
  15: "bk5",
  16: "bk6",
  17: "bk7",
  18: "bk8",
  19: "bk9",
  20: "bk10",
  // LEGS (21–30)
  21: "lg1",
  22: "lg2",
  23: "lg3",
  24: "lg4",
  25: "lg5",
  26: "lg6",
  27: "lg7",
  28: "lg8",
  29: "lg9",
  30: "lg10",
  // SHOULDERS (31–40)
  31: "sh1",
  32: "sh2",
  33: "sh3",
  34: "sh4",
  35: "sh5",
  36: "sh6",
  37: "sh7",
  38: "sh8",
  39: "sh9",
  40: "sh10",
  // ARMS (41–50)
  41: "ar1",
  42: "ar2",
  43: "ar3",
  44: "ar4",
  45: "ar5",
  46: "ar6",
  47: "ar7",
  48: "ar8",
  49: "ar9",
  50: "ar10",
  // CORE (51–60)
  51: "co1",
  52: "co2",
  53: "co3",
  54: "co4",
  55: "co5",
  56: "co6",
  57: "co7",
  58: "co8",
  59: "co9",
  60: "co10",
  // FULL BODY (61–70)
  61: "fb1",
  62: "fb2",
  63: "fb3",
  64: "fb4",
  65: "fb5",
  66: "fb6",
  67: "fb7",
  68: "fb8",
  69: "fb9",
  70: "fb10",
};

// ─── Enum converters (UPPER_SNAKE → Title Case) ───────────────────────────────
const MUSCLE_MAP: Record<string, MuscleGroup> = {
  CHEST: "Chest",
  BACK: "Back",
  LEGS: "Legs",
  SHOULDERS: "Shoulders",
  ARMS: "Arms",
  CORE: "Core",
  FULL_BODY: "Full Body",
  // Handle alternative spellings the backend may send
  "FULL BODY": "Full Body",
};

const CATEGORY_MAP: Record<string, ExerciseCategory> = {
  COMPOUND: "Compound",
  ISOLATION: "Isolation",
  BODYWEIGHT: "Bodyweight",
  CARDIO: "Cardio",
  MOBILITY: "Mobility",
};

const EQUIPMENT_MAP: Record<string, Equipment> = {
  BARBELL: "Barbell",
  DUMBBELL: "Dumbbell",
  MACHINE: "Machine",
  CABLE: "Cable",
  BODYWEIGHT: "Bodyweight",
  // Handle alternative spellings the backend may send
  BODY_WEIGHT: "Bodyweight",
  FREE_WEIGHT: "Dumbbell",
  OTHER: "Other",
};

// ─── Core transform ───────────────────────────────────────────────────────────
/**
 * Converts a single BackendExercise into a frontend Exercise.
 *
 * Handles both camelCase (default Jackson) and snake_case (Jackson SNAKE_CASE
 * strategy) field names from the Spring Boot API. The root cause of exercises
 * appearing as "Full Body · Other" is that `muscleGroup` arrives as
 * `muscle_group` in the JSON, so `raw.muscleGroup` is undefined and falls back
 * to the "Full Body" default. We now read whichever variant is present.
 *
 * For system exercises (isCustom=false, id 1–70) the frontend id is the
 * matching instruction key (e.g. "ch1") so EXERCISE_INSTRUCTIONS lookups in
 * exercise-detail.tsx keep working without any changes to that screen.
 *
 * For user-created exercises the id becomes "custom_<backendId>" so it stays
 * unique and never collides with system keys.
 */
function transformExercise(raw: BackendExercise): Exercise {
  // ── Resolve field names (camelCase OR snake_case) ──────────────────────────
  // Whichever variant the backend sends, pick it up. Fall back to empty string
  // so the map lookups below simply return the default value rather than crash.
  const muscleRaw = (raw.muscleGroup ?? raw.muscle_group ?? "").toUpperCase();
  const categoryRaw = (raw.category ?? "").toUpperCase();
  const equipmentRaw = (raw.equipment ?? "").toUpperCase();
  const isCustom = raw.isCustom ?? raw.is_custom ?? false;

  // ── Map to strongly-typed frontend enums ───────────────────────────────────
  const muscle = MUSCLE_MAP[muscleRaw] ?? "Full Body";
  const category = CATEGORY_MAP[categoryRaw] ?? "Compound";
  const equipment = EQUIPMENT_MAP[equipmentRaw] ?? "Other";

  // ── Warn in dev when a value isn't in our maps (helps catch new enum vals) ─
  if (__DEV__) {
    if (muscleRaw && !MUSCLE_MAP[muscleRaw]) {
      console.warn(
        `[exerciseService] Unknown muscleGroup value: "${muscleRaw}" (id=${raw.id})`,
      );
    }
    if (equipmentRaw && !EQUIPMENT_MAP[equipmentRaw]) {
      console.warn(
        `[exerciseService] Unknown equipment value: "${equipmentRaw}" (id=${raw.id})`,
      );
    }
  }

  // ── Determine the stable frontend ID ───────────────────────────────────────
  const frontendId: string = isCustom
    ? `custom_${raw.id}`
    : (DB_ID_TO_INSTRUCTION_KEY[raw.id] ?? String(raw.id));

  // ── Resolve S3 image URL ────────────────────────────────────────────────────
  // For custom exercises: imageUrl is null when the user didn't upload a photo.
  // UI components must fall back to a local placeholder in that case
  // (e.g. require("../../assets/images/default-exercise.png")).
  // For system exercises this field is not used — they rely on static assets.
  const imageUri = raw.imageUrl ?? raw.image_url ?? null;

  return {
    id: frontendId,
    name: raw.name,
    muscle,
    category,
    equipment,
    color: MUSCLE_COLORS[muscle],
    custom: isCustom,
    imageUri: imageUri ?? undefined,
  };
}

// ─── Public merge function ────────────────────────────────────────────────────
/**
 * Takes the raw array returned by GET /exercises/user and produces a fully
 * enriched Exercise[] ready for the workout store.
 *
 * System exercises automatically receive instructions from
 * EXERCISE_INSTRUCTIONS via their mapped key. Custom exercises have no
 * instructions (exercise-detail shows the custom card instead).
 *
 * Usage:
 *   const raw = await api.getUserExercises();
 *   const exercises = mergeExercisesWithInstructions(raw);
 */
export function mergeExercisesWithInstructions(
  backendExercises: BackendExercise[],
): Exercise[] {
  return backendExercises.map(transformExercise);
}

// ─── Instruction key helper ───────────────────────────────────────────────────
/**
 * Given a frontend Exercise id, returns the EXERCISE_INSTRUCTIONS key to use.
 * For system exercises the id *is* the key (e.g. "ch1").
 * For custom exercises there is no key — returns null.
 */
export function getInstructionKey(exerciseId: string): string | null {
  if (exerciseId.startsWith("custom_")) return null;
  return EXERCISE_INSTRUCTIONS[exerciseId] ? exerciseId : null;
}

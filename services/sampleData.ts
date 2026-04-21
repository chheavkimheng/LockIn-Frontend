/**
 * sampleData.ts
 *
 * Comprehensive sample/mock data covering every screen in the app.
 * Replace individual sections with real API responses when the backend is ready.
 *
 * Sections:
 *  1. Dashboard stats         → Progress > Overview
 *  2. Workout sessions        → Progress > History
 *  3. Workout detail          → SessionDetailSheet
 *  4. Exercise options + 1RM  → Progress > Charts
 *  5. Chart data              → Progress > Charts
 *  6. Personal records        → Progress > Overview
 *  7. Progressive Overload    → ActiveExerciseCard (suggestion + lastPerformance)
 *  8. Pure helpers            → All screens
 */

import { Ionicons } from "@expo/vector-icons";
import type {
  ChartPoint,
  DashboardStats,
  ExerciseOption,
  HistoryPage,
  PersonalRecord,
  WorkoutDetail,
  WorkoutSession,
} from "../types/progress";
import type {
  LastPerformance,
  ProgressionSuggestion
} from "../types/workout";

// ─── 1. Dashboard Stats ───────────────────────────────────────────────────────
// Used by: Progress > Overview — "THIS MONTH" stats grid

export const SAMPLE_DASHBOARD: DashboardStats = {
  monthlyWorkoutCount: 14,
  monthlyVolumeKg: 86400,
  currentStreak: 7,
  avgDurationSeconds: 3120, // 52 minutes
};

// ─── 2. Workout Sessions ──────────────────────────────────────────────────────
// Used by: Progress > Overview (last 3), Progress > History (all 20)
// Exercise names must exactly match DEFAULT_EXERCISES in workoutData.ts

export const SAMPLE_SESSIONS: WorkoutSession[] = [
  // ── April 2026 ──
  {
    id: 1,
    name: "Push Day A",
    date: "2026-04-07",
    durationMinutes: 47,
    totalVolumeKg: 3240,
    totalSets: 18,
    exercises: [
      "Incline Barbell Bench",
      "Overhead Press",
      "DB Bench Press",
      "Lateral Raise",
      "Triceps Pushdown",
    ],
  },
  {
    id: 2,
    name: "Leg Day A",
    date: "2026-04-06",
    durationMinutes: 58,
    totalVolumeKg: 4100,
    totalSets: 22,
    exercises: [
      "Barbell Squat",
      "Romanian Deadlift",
      "Leg Press",
      "Leg Curl",
      "Bulgarian Split Squat",
    ],
  },
  {
    id: 3,
    name: "Pull Day A",
    date: "2026-04-05",
    durationMinutes: 42,
    totalVolumeKg: 2870,
    totalSets: 16,
    exercises: [
      "Pull-ups",
      "Lat Pulldown",
      "Barbell Row",
      "Dumbbell Row",
      "Face Pull",
    ],
  },
  {
    id: 4,
    name: "Push Day A",
    date: "2026-04-03",
    durationMinutes: 50,
    totalVolumeKg: 3100,
    totalSets: 18,
    exercises: [
      "Incline Barbell Bench",
      "Overhead Press",
      "DB Bench Press",
      "Cable Fly",
      "Triceps Pushdown",
    ],
  },
  {
    id: 5,
    name: "Leg Day A",
    date: "2026-04-01",
    durationMinutes: 55,
    totalVolumeKg: 3950,
    totalSets: 20,
    exercises: [
      "Barbell Squat",
      "Romanian Deadlift",
      "Leg Curl",
      "Hip Thrust",
      "Standing Calf Raise",
    ],
  },
  // ── March 2026 ──
  {
    id: 6,
    name: "Pull Day A",
    date: "2026-03-30",
    durationMinutes: 44,
    totalVolumeKg: 2750,
    totalSets: 16,
    exercises: [
      "Pull-ups",
      "Lat Pulldown",
      "Barbell Row",
      "Seated Cable Row",
      "Face Pull",
    ],
  },
  {
    id: 7,
    name: "Full Body",
    date: "2026-03-28",
    durationMinutes: 65,
    totalVolumeKg: 5200,
    totalSets: 26,
    exercises: [
      "Deadlift",
      "Barbell Squat",
      "Romanian Deadlift",
      "Hip Thrust",
      "Push Press",
    ],
  },
  {
    id: 8,
    name: "Push Day A",
    date: "2026-03-26",
    durationMinutes: 48,
    totalVolumeKg: 3180,
    totalSets: 18,
    exercises: [
      "Incline Barbell Bench",
      "DB Shoulder Press",
      "Skull Crushers",
      "Cable Fly",
      "Lateral Raise",
    ],
  },
  {
    id: 9,
    name: "Leg Day A",
    date: "2026-03-24",
    durationMinutes: 60,
    totalVolumeKg: 4300,
    totalSets: 22,
    exercises: [
      "Front Squat",
      "Hip Thrust",
      "Bulgarian Split Squat",
      "Leg Extension",
      "Standing Calf Raise",
    ],
  },
  {
    id: 10,
    name: "Pull Day A",
    date: "2026-03-22",
    durationMinutes: 43,
    totalVolumeKg: 2920,
    totalSets: 17,
    exercises: [
      "Barbell Row",
      "Lat Pulldown",
      "Face Pull",
      "T-bar Row",
      "Straight-arm Pulldown",
    ],
  },
  {
    id: 11,
    name: "Upper Hyper",
    date: "2026-03-20",
    durationMinutes: 38,
    totalVolumeKg: 1840,
    totalSets: 20,
    exercises: [
      "Barbell Curl",
      "Skull Crushers",
      "Hammer Curl",
      "Triceps Pushdown",
      "Bicep Curl",
    ],
  },
  {
    id: 12,
    name: "Push Day A",
    date: "2026-03-18",
    durationMinutes: 52,
    totalVolumeKg: 3050,
    totalSets: 19,
    exercises: [
      "Bench Press",
      "Arnold Press",
      "Triceps Pushdown",
      "Lateral Raise",
      "Cable Fly",
    ],
  },
  {
    id: 13,
    name: "Leg Day A",
    date: "2026-03-16",
    durationMinutes: 57,
    totalVolumeKg: 3880,
    totalSets: 21,
    exercises: [
      "Barbell Squat",
      "Leg Press",
      "Standing Calf Raise",
      "Romanian Deadlift",
      "Leg Curl",
    ],
  },
  {
    id: 14,
    name: "Pull Day A",
    date: "2026-03-14",
    durationMinutes: 41,
    totalVolumeKg: 2700,
    totalSets: 15,
    exercises: [
      "Sumo Deadlift",
      "Seated Cable Row",
      "Chin-up",
      "Face Pull",
      "Straight-arm Pulldown",
    ],
  },
  {
    id: 15,
    name: "Upper Hyper",
    date: "2026-03-12",
    durationMinutes: 35,
    totalVolumeKg: 1620,
    totalSets: 16,
    exercises: [
      "Overhead Press",
      "Lateral Raise",
      "Rear Delt Fly",
      "DB Shoulder Press",
      "Cable Lateral Raise",
    ],
  },
  {
    id: 16,
    name: "Push Day A",
    date: "2026-03-10",
    durationMinutes: 49,
    totalVolumeKg: 2980,
    totalSets: 18,
    exercises: [
      "Decline Bench Press",
      "Overhead Press",
      "Cable Fly",
      "Skull Crushers",
      "Triceps Pushdown",
    ],
  },
  {
    id: 17,
    name: "Full Body",
    date: "2026-03-08",
    durationMinutes: 70,
    totalVolumeKg: 5500,
    totalSets: 28,
    exercises: [
      "Deadlift",
      "Bench Press",
      "Barbell Squat",
      "Romanian Deadlift",
      "Push Press",
    ],
  },
  {
    id: 18,
    name: "Leg Day A",
    date: "2026-03-06",
    durationMinutes: 54,
    totalVolumeKg: 3750,
    totalSets: 20,
    exercises: [
      "Romanian Deadlift",
      "Leg Extension",
      "Hip Thrust",
      "Bulgarian Split Squat",
      "Leg Press",
    ],
  },
  {
    id: 19,
    name: "Pull Day A",
    date: "2026-03-04",
    durationMinutes: 45,
    totalVolumeKg: 2810,
    totalSets: 16,
    exercises: [
      "T-bar Row",
      "Pull-ups",
      "Straight-arm Pulldown",
      "Seated Cable Row",
      "Lat Pulldown",
    ],
  },
  {
    id: 20,
    name: "Upper Hyper",
    date: "2026-03-02",
    durationMinutes: 36,
    totalVolumeKg: 1780,
    totalSets: 18,
    exercises: [
      "Barbell Curl",
      "Hammer Curl",
      "Skull Crushers",
      "Overhead Tricep Extension",
      "Concentration Curl",
    ],
  },
];

export const SAMPLE_HISTORY_PAGE: HistoryPage = {
  data: SAMPLE_SESSIONS,
  page: 1,
  totalPages: 3,
};

// ─── 3. Workout Detail ────────────────────────────────────────────────────────
// Used by: SessionDetailSheet (tap any session row)

export const SAMPLE_DETAIL: WorkoutDetail = {
  id: 1,
  name: "Push Day A",
  date: "2026-04-07",
  durationMinutes: 47,
  totalVolumeKg: 3240,
  totalSets: 18,
  exercises: [
    "Incline Barbell Bench",
    "Overhead Press",
    "DB Bench Press",
    "Lateral Raise",
    "Triceps Pushdown",
  ],
  exerciseDetails: [
    {
      exerciseId: 3,
      name: "Incline Barbell Bench",
      estimatedOneRepMax: 100.0,
      sets: [
        { reps: 6, weightKg: 80 },
        { reps: 6, weightKg: 80 },
        { reps: 5, weightKg: 82.5 },
        { reps: 5, weightKg: 82.5 },
      ],
    },
    {
      exerciseId: 31,
      name: "Overhead Press",
      estimatedOneRepMax: 85.0,
      sets: [
        { reps: 8, weightKg: 60 },
        { reps: 8, weightKg: 60 },
        { reps: 7, weightKg: 62.5 },
      ],
    },
    {
      exerciseId: 2,
      name: "DB Bench Press",
      estimatedOneRepMax: 95.0,
      sets: [
        { reps: 10, weightKg: 36 },
        { reps: 10, weightKg: 36 },
        { reps: 9, weightKg: 38 },
      ],
    },
    {
      exerciseId: 34,
      name: "Lateral Raise",
      estimatedOneRepMax: 25.0,
      sets: [
        { reps: 15, weightKg: 12 },
        { reps: 15, weightKg: 12 },
        { reps: 12, weightKg: 14 },
      ],
    },
    {
      exerciseId: 45,
      name: "Triceps Pushdown",
      estimatedOneRepMax: 52.5,
      sets: [
        { reps: 12, weightKg: 35 },
        { reps: 12, weightKg: 35 },
        { reps: 10, weightKg: 37.5 },
      ],
    },
  ],
};

// ─── 4. Exercise Options + 1RM ────────────────────────────────────────────────
// Used by: Progress > Charts (exercise selector + 1RM ranking table)

export const SAMPLE_EXERCISES: ExerciseOption[] = [
  // CHEST (1–10)
  { id: 1, name: "Bench Press", currentOneRepMax: 112.5 },
  { id: 2, name: "DB Bench Press", currentOneRepMax: 95.0 },
  { id: 3, name: "Incline Barbell Bench", currentOneRepMax: 100.0 },
  { id: 4, name: "Decline Bench Press", currentOneRepMax: 107.5 },
  { id: 5, name: "Push-ups", currentOneRepMax: null },
  { id: 6, name: "Dips", currentOneRepMax: null },
  { id: 7, name: "Dumbbell Fly", currentOneRepMax: 52.0 },
  { id: 8, name: "Cable Fly", currentOneRepMax: 48.0 },
  { id: 9, name: "Pec Deck", currentOneRepMax: 65.0 },
  { id: 10, name: "Chest Pullover", currentOneRepMax: 45.0 },
  // BACK (11–20)
  { id: 11, name: "Pull-ups", currentOneRepMax: null },
  { id: 12, name: "Chin-up", currentOneRepMax: null },
  { id: 13, name: "Lat Pulldown", currentOneRepMax: 88.0 },
  { id: 14, name: "Barbell Row", currentOneRepMax: 120.0 },
  { id: 15, name: "Dumbbell Row", currentOneRepMax: 85.0 },
  { id: 16, name: "Seated Cable Row", currentOneRepMax: 92.5 },
  { id: 17, name: "T-bar Row", currentOneRepMax: 105.0 },
  { id: 18, name: "Straight-arm Pulldown", currentOneRepMax: 42.0 },
  { id: 19, name: "Face Pull", currentOneRepMax: 35.0 },
  { id: 20, name: "Reverse Pec Deck", currentOneRepMax: 55.0 },
  // LEGS (21–30)
  { id: 21, name: "Barbell Squat", currentOneRepMax: 145.0 },
  { id: 22, name: "Front Squat", currentOneRepMax: 115.0 },
  { id: 23, name: "Goblet Squat", currentOneRepMax: 60.0 },
  { id: 24, name: "Leg Press", currentOneRepMax: 220.0 },
  { id: 25, name: "Romanian Deadlift", currentOneRepMax: 130.0 },
  { id: 26, name: "Leg Extension", currentOneRepMax: 75.0 },
  { id: 27, name: "Leg Curl", currentOneRepMax: 65.0 },
  { id: 28, name: "Hip Thrust", currentOneRepMax: 140.0 },
  { id: 29, name: "Standing Calf Raise", currentOneRepMax: 90.0 },
  { id: 30, name: "Bulgarian Split Squat", currentOneRepMax: 80.0 },
  // SHOULDERS (31–40)
  { id: 31, name: "Overhead Press", currentOneRepMax: 85.0 },
  { id: 32, name: "DB Shoulder Press", currentOneRepMax: 70.0 },
  { id: 33, name: "Arnold Press", currentOneRepMax: 60.0 },
  { id: 34, name: "Lateral Raise", currentOneRepMax: 25.0 },
  { id: 35, name: "Front Raise", currentOneRepMax: 22.5 },
  { id: 36, name: "Rear Delt Fly", currentOneRepMax: 20.0 },
  { id: 37, name: "Cable Lateral Raise", currentOneRepMax: 18.0 },
  { id: 38, name: "Upright Row", currentOneRepMax: 72.5 },
  { id: 39, name: "Face Pull", currentOneRepMax: 35.0 },
  { id: 40, name: "Push Press", currentOneRepMax: 95.0 },
  // ARMS (41–50)
  { id: 41, name: "Bicep Curl", currentOneRepMax: 40.0 },
  { id: 42, name: "Barbell Curl", currentOneRepMax: 55.0 },
  { id: 43, name: "Hammer Curl", currentOneRepMax: 38.0 },
  { id: 44, name: "Preacher Curl", currentOneRepMax: 50.0 },
  { id: 45, name: "Triceps Pushdown", currentOneRepMax: 52.5 },
  { id: 46, name: "Skull Crushers", currentOneRepMax: 65.0 },
  { id: 47, name: "Overhead Tricep Extension", currentOneRepMax: 45.0 },
  { id: 48, name: "Close-grip Bench Press", currentOneRepMax: 90.0 },
  { id: 49, name: "Dips (Triceps)", currentOneRepMax: null },
  { id: 50, name: "Concentration Curl", currentOneRepMax: 30.0 },
  // CORE (51–60)
  { id: 51, name: "Plank", currentOneRepMax: null },
  { id: 52, name: "Hanging Leg Raise", currentOneRepMax: null },
  { id: 53, name: "Ab Wheel Rollout", currentOneRepMax: null },
  { id: 54, name: "Russian Twist", currentOneRepMax: null },
  { id: 55, name: "Cable Crunch", currentOneRepMax: 50.0 },
  { id: 56, name: "Pallof Press", currentOneRepMax: 30.0 },
  { id: 57, name: "Side Plank", currentOneRepMax: null },
  { id: 58, name: "Dead Bug", currentOneRepMax: null },
  { id: 59, name: "L-sit", currentOneRepMax: null },
  { id: 60, name: "Bicycle Crunch", currentOneRepMax: null },
  // FULL BODY (61–70)
  { id: 61, name: "Deadlift", currentOneRepMax: 180.0 },
  { id: 62, name: "Barbell Squat", currentOneRepMax: 145.0 },
  { id: 63, name: "Romanian Deadlift", currentOneRepMax: 130.0 },
  { id: 64, name: "Good Morning", currentOneRepMax: 80.0 },
  { id: 65, name: "Hip Thrust", currentOneRepMax: 140.0 },
  { id: 66, name: "Push Press", currentOneRepMax: 95.0 },
  { id: 67, name: "Sumo Deadlift", currentOneRepMax: 170.0 },
  { id: 68, name: "Front Squat", currentOneRepMax: 115.0 },
  { id: 69, name: "Walking Lunge", currentOneRepMax: null },
  { id: 70, name: "Barbell Lunge", currentOneRepMax: 85.0 },
];

// ─── 5. Chart Data ────────────────────────────────────────────────────────────
// Used by: Progress > Charts

function buildChart(base: number, count = 7): ChartPoint[] {
  const dates = [
    "2026-03-01",
    "2026-03-08",
    "2026-03-15",
    "2026-03-22",
    "2026-03-29",
    "2026-04-05",
    "2026-04-07",
  ];
  return dates.slice(0, count).map((date, i) => ({
    date,
    value: parseFloat((base + i * (base * 0.025)).toFixed(1)),
  }));
}

function buildVolumeChart(base: number, count = 7): ChartPoint[] {
  const dates = [
    "2026-03-01",
    "2026-03-08",
    "2026-03-15",
    "2026-03-22",
    "2026-03-29",
    "2026-04-05",
    "2026-04-07",
  ];
  const jitter = [0, 300, -100, 400, 100, -130, 370];
  return dates.slice(0, count).map((date, i) => ({
    date,
    value: base + jitter[i],
  }));
}

export function getChartData(
  exerciseId: number,
  metric: "ONE_RM" | "VOLUME",
): ChartPoint[] {
  const ex = SAMPLE_EXERCISES.find((e) => e.id === exerciseId);
  if (!ex || ex.currentOneRepMax == null) return [];
  if (metric === "ONE_RM") return buildChart(ex.currentOneRepMax * 0.88);
  return buildVolumeChart(ex.currentOneRepMax * 18);
}

export const SAMPLE_1RM_CHART: ChartPoint[] = buildChart(100);
export const SAMPLE_VOLUME_CHART: ChartPoint[] = buildVolumeChart(2400);

// ─── 6. Personal Records ──────────────────────────────────────────────────────
// Used by: Progress > Overview

export const SAMPLE_PRS: PersonalRecord[] = [
  {
    exerciseName: "Deadlift",
    weightKg: 160,
    reps: 3,
    date: "2026-04-05",
    estimatedOneRepMax: 180.0,
  },
  {
    exerciseName: "Barbell Squat",
    weightKg: 130,
    reps: 3,
    date: "2026-04-01",
    estimatedOneRepMax: 145.0,
  },
  {
    exerciseName: "Bench Press",
    weightKg: 100,
    reps: 3,
    date: "2026-04-07",
    estimatedOneRepMax: 112.5,
  },
  {
    exerciseName: "Overhead Press",
    weightKg: 72.5,
    reps: 3,
    date: "2026-04-03",
    estimatedOneRepMax: 85.0,
  },
  {
    exerciseName: "Romanian Deadlift",
    weightKg: 110,
    reps: 3,
    date: "2026-03-30",
    estimatedOneRepMax: 130.0,
  },
];

// ─── 7. Progressive Overload Data ─────────────────────────────────────────────
// Used by: ActiveExerciseCard — LastPerformanceBanner + SuggestionCard
//
// When backend is ready, replace this with the `lastPerformance` and
// `suggestion` fields returned directly in WorkoutExerciseResponse.
//
// Structure:
//   SAMPLE_LAST_PERFORMANCES[exerciseName] → LastPerformance
//   SAMPLE_SUGGESTIONS[exerciseName]       → ProgressionSuggestion

// ── Last Performances (keyed by exact exercise name) ──────────────────────────

export const SAMPLE_LAST_PERFORMANCES: Record<string, LastPerformance> = {
  // ── CHEST ──
  "Bench Press": {
    date: "2026-03-18",
    sets: [
      { setNumber: 1, weightKg: 100, reps: 5 },
      { setNumber: 2, weightKg: 100, reps: 5 },
      { setNumber: 3, weightKg: 102.5, reps: 4 },
      { setNumber: 4, weightKg: 102.5, reps: 3 },
    ],
  },
  "Incline Barbell Bench": {
    date: "2026-04-03",
    sets: [
      { setNumber: 1, weightKg: 80, reps: 6 },
      { setNumber: 2, weightKg: 80, reps: 6 },
      { setNumber: 3, weightKg: 80, reps: 5 },
    ],
  },
  "DB Bench Press": {
    date: "2026-04-03",
    sets: [
      { setNumber: 1, weightKg: 36, reps: 10 },
      { setNumber: 2, weightKg: 36, reps: 10 },
      { setNumber: 3, weightKg: 38, reps: 8 },
    ],
  },
  "Cable Fly": {
    date: "2026-04-03",
    sets: [
      { setNumber: 1, weightKg: 15, reps: 15 },
      { setNumber: 2, weightKg: 15, reps: 15 },
      { setNumber: 3, weightKg: 17.5, reps: 12 },
    ],
  },
  "Decline Bench Press": {
    date: "2026-03-10",
    sets: [
      { setNumber: 1, weightKg: 95, reps: 6 },
      { setNumber: 2, weightKg: 95, reps: 5 },
      { setNumber: 3, weightKg: 97.5, reps: 4 },
    ],
  },
  // ── BACK ──
  "Pull-ups": {
    date: "2026-04-05",
    sets: [
      { setNumber: 1, weightKg: 0, reps: 10 },
      { setNumber: 2, weightKg: 0, reps: 9 },
      { setNumber: 3, weightKg: 0, reps: 8 },
    ],
  },
  "Lat Pulldown": {
    date: "2026-04-05",
    sets: [
      { setNumber: 1, weightKg: 72.5, reps: 10 },
      { setNumber: 2, weightKg: 72.5, reps: 10 },
      { setNumber: 3, weightKg: 75, reps: 8 },
    ],
  },
  "Barbell Row": {
    date: "2026-04-05",
    sets: [
      { setNumber: 1, weightKg: 90, reps: 8 },
      { setNumber: 2, weightKg: 90, reps: 8 },
      { setNumber: 3, weightKg: 92.5, reps: 7 },
    ],
  },
  "Dumbbell Row": {
    date: "2026-04-05",
    sets: [
      { setNumber: 1, weightKg: 40, reps: 12 },
      { setNumber: 2, weightKg: 40, reps: 12 },
      { setNumber: 3, weightKg: 42, reps: 10 },
    ],
  },
  "Face Pull": {
    date: "2026-04-05",
    sets: [
      { setNumber: 1, weightKg: 25, reps: 20 },
      { setNumber: 2, weightKg: 25, reps: 20 },
      { setNumber: 3, weightKg: 27.5, reps: 15 },
    ],
  },
  "Seated Cable Row": {
    date: "2026-03-30",
    sets: [
      { setNumber: 1, weightKg: 75, reps: 12 },
      { setNumber: 2, weightKg: 75, reps: 12 },
      { setNumber: 3, weightKg: 77.5, reps: 10 },
    ],
  },
  "T-bar Row": {
    date: "2026-03-22",
    sets: [
      { setNumber: 1, weightKg: 60, reps: 10 },
      { setNumber: 2, weightKg: 60, reps: 10 },
      { setNumber: 3, weightKg: 65, reps: 8 },
    ],
  },
  // ── LEGS ──
  "Barbell Squat": {
    date: "2026-04-06",
    sets: [
      { setNumber: 1, weightKg: 120, reps: 5 },
      { setNumber: 2, weightKg: 120, reps: 5 },
      { setNumber: 3, weightKg: 125, reps: 4 },
      { setNumber: 4, weightKg: 125, reps: 4 },
    ],
  },
  "Romanian Deadlift": {
    date: "2026-04-06",
    sets: [
      { setNumber: 1, weightKg: 100, reps: 8 },
      { setNumber: 2, weightKg: 100, reps: 8 },
      { setNumber: 3, weightKg: 105, reps: 7 },
    ],
  },
  "Leg Press": {
    date: "2026-04-06",
    sets: [
      { setNumber: 1, weightKg: 180, reps: 12 },
      { setNumber: 2, weightKg: 180, reps: 12 },
      { setNumber: 3, weightKg: 200, reps: 10 },
    ],
  },
  "Leg Curl": {
    date: "2026-04-06",
    sets: [
      { setNumber: 1, weightKg: 55, reps: 12 },
      { setNumber: 2, weightKg: 55, reps: 12 },
      { setNumber: 3, weightKg: 57.5, reps: 10 },
    ],
  },
  "Bulgarian Split Squat": {
    date: "2026-04-06",
    sets: [
      { setNumber: 1, weightKg: 30, reps: 10 },
      { setNumber: 2, weightKg: 30, reps: 10 },
      { setNumber: 3, weightKg: 32.5, reps: 8 },
    ],
  },
  "Hip Thrust": {
    date: "2026-04-01",
    sets: [
      { setNumber: 1, weightKg: 120, reps: 10 },
      { setNumber: 2, weightKg: 120, reps: 10 },
      { setNumber: 3, weightKg: 125, reps: 8 },
    ],
  },
  "Standing Calf Raise": {
    date: "2026-04-01",
    sets: [
      { setNumber: 1, weightKg: 80, reps: 15 },
      { setNumber: 2, weightKg: 80, reps: 15 },
      { setNumber: 3, weightKg: 80, reps: 12 },
    ],
  },
  "Leg Extension": {
    date: "2026-03-24",
    sets: [
      { setNumber: 1, weightKg: 60, reps: 15 },
      { setNumber: 2, weightKg: 60, reps: 15 },
      { setNumber: 3, weightKg: 65, reps: 12 },
    ],
  },
  // ── SHOULDERS ──
  "Overhead Press": {
    date: "2026-04-03",
    sets: [
      { setNumber: 1, weightKg: 60, reps: 8 },
      { setNumber: 2, weightKg: 60, reps: 8 },
      { setNumber: 3, weightKg: 62.5, reps: 7 },
    ],
  },
  "Lateral Raise": {
    date: "2026-04-03",
    sets: [
      { setNumber: 1, weightKg: 12, reps: 15 },
      { setNumber: 2, weightKg: 12, reps: 15 },
      { setNumber: 3, weightKg: 14, reps: 12 },
    ],
  },
  "DB Shoulder Press": {
    date: "2026-03-26",
    sets: [
      { setNumber: 1, weightKg: 30, reps: 10 },
      { setNumber: 2, weightKg: 30, reps: 10 },
      { setNumber: 3, weightKg: 32, reps: 8 },
    ],
  },
  "Arnold Press": {
    date: "2026-03-18",
    sets: [
      { setNumber: 1, weightKg: 24, reps: 10 },
      { setNumber: 2, weightKg: 24, reps: 10 },
      { setNumber: 3, weightKg: 26, reps: 8 },
    ],
  },
  // ── ARMS ──
  "Triceps Pushdown": {
    date: "2026-04-03",
    sets: [
      { setNumber: 1, weightKg: 35, reps: 12 },
      { setNumber: 2, weightKg: 35, reps: 12 },
      { setNumber: 3, weightKg: 37.5, reps: 10 },
    ],
  },
  "Skull Crushers": {
    date: "2026-03-26",
    sets: [
      { setNumber: 1, weightKg: 40, reps: 12 },
      { setNumber: 2, weightKg: 40, reps: 10 },
      { setNumber: 3, weightKg: 42.5, reps: 8 },
    ],
  },
  "Barbell Curl": {
    date: "2026-03-20",
    sets: [
      { setNumber: 1, weightKg: 40, reps: 10 },
      { setNumber: 2, weightKg: 40, reps: 10 },
      { setNumber: 3, weightKg: 42.5, reps: 8 },
    ],
  },
  "Hammer Curl": {
    date: "2026-03-20",
    sets: [
      { setNumber: 1, weightKg: 18, reps: 12 },
      { setNumber: 2, weightKg: 18, reps: 12 },
      { setNumber: 3, weightKg: 20, reps: 10 },
    ],
  },
  "Bicep Curl": {
    date: "2026-03-20",
    sets: [
      { setNumber: 1, weightKg: 15, reps: 12 },
      { setNumber: 2, weightKg: 15, reps: 12 },
      { setNumber: 3, weightKg: 17.5, reps: 10 },
    ],
  },
  // ── FULL BODY ──
  Deadlift: {
    date: "2026-04-05",
    sets: [
      { setNumber: 1, weightKg: 140, reps: 5 },
      { setNumber: 2, weightKg: 150, reps: 4 },
      { setNumber: 3, weightKg: 160, reps: 3 },
    ],
  },
  "Push Press": {
    date: "2026-03-28",
    sets: [
      { setNumber: 1, weightKg: 70, reps: 6 },
      { setNumber: 2, weightKg: 70, reps: 6 },
      { setNumber: 3, weightKg: 75, reps: 5 },
    ],
  },
  "Sumo Deadlift": {
    date: "2026-03-14",
    sets: [
      { setNumber: 1, weightKg: 130, reps: 5 },
      { setNumber: 2, weightKg: 140, reps: 4 },
      { setNumber: 3, weightKg: 150, reps: 3 },
    ],
  },
  "Front Squat": {
    date: "2026-03-24",
    sets: [
      { setNumber: 1, weightKg: 90, reps: 6 },
      { setNumber: 2, weightKg: 90, reps: 6 },
      { setNumber: 3, weightKg: 95, reps: 5 },
    ],
  },
};

// ── Suggestions (keyed by exact exercise name) ────────────────────────────────
// These are generated by the progressive overload algorithm based on trend
// across the last 3 sessions. Trend is color-coded in SuggestionCard.

export const SAMPLE_SUGGESTIONS: Record<string, ProgressionSuggestion> = {
  // IMPROVING exercises (volume up >5% across last 3 sessions)
  "Incline Barbell Bench": {
    suggestedWeightKg: 82.5,
    suggestedReps: 6,
    trend: "IMPROVING",
    reasoning: "Volume up 7.2% — increase weight by 2.5 kg",
  },
  "Barbell Squat": {
    suggestedWeightKg: 127.5,
    suggestedReps: 5,
    trend: "IMPROVING",
    reasoning: "Volume up 6.8% — increase weight by 2.5 kg",
  },
  "Barbell Row": {
    suggestedWeightKg: 92.5,
    suggestedReps: 8,
    trend: "IMPROVING",
    reasoning: "Volume up 8.1% — increase weight by 2.5 kg",
  },
  Deadlift: {
    suggestedWeightKg: 162.5,
    suggestedReps: 3,
    trend: "IMPROVING",
    reasoning: "Volume up 5.6% — increase weight by 2.5 kg",
  },
  "Overhead Press": {
    suggestedWeightKg: 62.5,
    suggestedReps: 8,
    trend: "IMPROVING",
    reasoning: "Volume up 6.3% — increase weight by 2.5 kg",
  },
  "Lat Pulldown": {
    suggestedWeightKg: 75,
    suggestedReps: 10,
    trend: "IMPROVING",
    reasoning: "Volume up 5.2% — increase weight by 2.5 kg",
  },
  "Hip Thrust": {
    suggestedWeightKg: 127.5,
    suggestedReps: 10,
    trend: "IMPROVING",
    reasoning: "Volume up 9.3% — increase weight by 2.5 kg",
  },

  // STABLE exercises (within ±5%)
  "DB Bench Press": {
    suggestedWeightKg: 38,
    suggestedReps: 11,
    trend: "STABLE",
    reasoning: "Performance stable — add 1 rep before increasing weight",
  },
  "Romanian Deadlift": {
    suggestedWeightKg: 105,
    suggestedReps: 8,
    trend: "STABLE",
    reasoning: "Performance stable — add 1 rep before increasing weight",
  },
  "Leg Press": {
    suggestedWeightKg: 200,
    suggestedReps: 11,
    trend: "STABLE",
    reasoning: "Performance stable — add 1 rep before increasing weight",
  },
  "Triceps Pushdown": {
    suggestedWeightKg: 37.5,
    suggestedReps: 12,
    trend: "STABLE",
    reasoning: "Performance stable — add 1 rep before increasing weight",
  },
  "Face Pull": {
    suggestedWeightKg: 27.5,
    suggestedReps: 17,
    trend: "STABLE",
    reasoning: "Performance stable — add 2 reps before progressing",
  },
  "Dumbbell Row": {
    suggestedWeightKg: 42,
    suggestedReps: 11,
    trend: "STABLE",
    reasoning: "Performance stable — add 1 rep before increasing weight",
  },
  "Bulgarian Split Squat": {
    suggestedWeightKg: 32.5,
    suggestedReps: 9,
    trend: "STABLE",
    reasoning: "Performance stable — add 1 rep before increasing weight",
  },
  "Lateral Raise": {
    suggestedWeightKg: 14,
    suggestedReps: 13,
    trend: "STABLE",
    reasoning: "Performance stable — add 1 rep before increasing weight",
  },

  // DECLINING exercises (volume down >5%)
  "Leg Curl": {
    suggestedWeightKg: 52.5,
    suggestedReps: 12,
    trend: "DECLINING",
    reasoning: "Volume down 6.4% — deload 5% to recover and rebuild",
  },
  "Skull Crushers": {
    suggestedWeightKg: 40,
    suggestedReps: 10,
    trend: "DECLINING",
    reasoning: "Volume down 7.1% — deload and focus on form",
  },
  "Standing Calf Raise": {
    suggestedWeightKg: 75,
    suggestedReps: 15,
    trend: "DECLINING",
    reasoning: "Volume down 5.8% — consider deload or form check",
  },

  // INSUFFICIENT_DATA exercises (first time / less than 2 sessions)
  "Cable Fly": {
    suggestedWeightKg: 15,
    suggestedReps: 15,
    trend: "INSUFFICIENT_DATA",
    reasoning: "Based on your last session — adjust as needed",
  },
  "Bench Press": {
    suggestedWeightKg: 102.5,
    suggestedReps: 5,
    trend: "INSUFFICIENT_DATA",
    reasoning: "Not enough sessions yet for trend analysis",
  },
  "Pull-ups": {
    suggestedWeightKg: 0,
    suggestedReps: 10,
    trend: "INSUFFICIENT_DATA",
    reasoning: "Bodyweight — focus on adding 1 rep each session",
  },
};

// ─── Convenience Lookup ───────────────────────────────────────────────────────
// Used by workoutStore when building SessionExercise objects

export function getLastPerformance(
  exerciseName: string,
): LastPerformance | undefined {
  return SAMPLE_LAST_PERFORMANCES[exerciseName];
}

export function getSuggestion(
  exerciseName: string,
): ProgressionSuggestion | undefined {
  return SAMPLE_SUGGESTIONS[exerciseName];
}

// ─── 8. Pure Helpers ──────────────────────────────────────────────────────────
// Used by multiple screens

export const ACCENT_POOL = [
  "#FF6B35",
  "#4D9FFF",
  "#7C5CFC",
  "#4DFFB4",
  "#FF4D9F",
  "#FFB84D",
] as const;

export function accentFor(name: string): string {
  let h = 0;
  for (const c of name) h = (h << 5) - h + c.charCodeAt(0);
  return ACCENT_POOL[Math.abs(h) % ACCENT_POOL.length];
}

export function iconFor(name: string): keyof typeof Ionicons.glyphMap {
  const l = name.toLowerCase();
  if (
    l.includes("push") ||
    l.includes("bench") ||
    l.includes("press") ||
    l.includes("chest")
  )
    return "barbell";
  if (
    l.includes("pull") ||
    l.includes("back") ||
    l.includes("row") ||
    l.includes("deadlift")
  )
    return "fitness";
  if (l.includes("leg") || l.includes("squat") || l.includes("lunge"))
    return "walk";
  if (l.includes("core") || l.includes("ab") || l.includes("plank"))
    return "body";
  if (l.includes("full") || l.includes("total")) return "flash";
  if (l.includes("curl") || l.includes("tricep") || l.includes("arm"))
    return "barbell-outline";
  if (l.includes("shoulder") || l.includes("delt") || l.includes("lateral"))
    return "accessibility-outline";
  return "barbell";
}

export function fmtVolume(kg: number): string {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)}k` : `${kg}`;
}

export function fmtDuration(totalSeconds: number): string {
  const mins = Math.round(totalSeconds / 60);
  return `${mins}m`;
}

export function fmtRelativeDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return d.toLocaleDateString("en-US", { weekday: "short" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function fmtShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

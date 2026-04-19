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

// ─── Sample data (replace with real API responses) ────────────────────────────

export const SAMPLE_DASHBOARD: DashboardStats = {
  monthlyWorkoutCount: 14,
  monthlyVolumeKg: 86400,
  currentStreak: 7,
  avgDurationSeconds: 3120, // 52 minutes
};

export const SAMPLE_SESSIONS: WorkoutSession[] = [
  // ── April 2026 ──
  {
    id: 1,
    name: "Push Day",
    date: "2026-04-07",
    durationMinutes: 47,
    totalVolumeKg: 3240,
    totalSets: 18,
    exercises: ["Bench Press", "Overhead Press", "Tricep Dip"],
  },
  {
    id: 2,
    name: "Leg Day",
    date: "2026-04-06",
    durationMinutes: 58,
    totalVolumeKg: 4100,
    totalSets: 22,
    exercises: ["Barbell Squat", "Romanian Deadlift", "Leg Press"],
  },
  {
    id: 3,
    name: "Pull Day",
    date: "2026-04-05",
    durationMinutes: 42,
    totalVolumeKg: 2870,
    totalSets: 16,
    exercises: ["Deadlift", "Pull-ups", "Barbell Row"],
  },
  {
    id: 4,
    name: "Push Day",
    date: "2026-04-03",
    durationMinutes: 50,
    totalVolumeKg: 3100,
    totalSets: 18,
    exercises: ["Bench Press", "Overhead Press", "Cable Fly"],
  },
  {
    id: 5,
    name: "Leg Day",
    date: "2026-04-01",
    durationMinutes: 55,
    totalVolumeKg: 3950,
    totalSets: 20,
    exercises: ["Barbell Squat", "Romanian Deadlift", "Leg Curl"],
  },
  // ── March 2026 ──
  {
    id: 6,
    name: "Pull Day",
    date: "2026-03-30",
    durationMinutes: 44,
    totalVolumeKg: 2750,
    totalSets: 16,
    exercises: ["Deadlift", "Pull-ups", "Barbell Row"],
  },
  {
    id: 7,
    name: "Full Body",
    date: "2026-03-28",
    durationMinutes: 65,
    totalVolumeKg: 5200,
    totalSets: 26,
    exercises: ["Barbell Squat", "Bench Press", "Deadlift"],
  },
  {
    id: 8,
    name: "Push Day",
    date: "2026-03-26",
    durationMinutes: 48,
    totalVolumeKg: 3180,
    totalSets: 18,
    exercises: ["Incline Barbell Bench", "DB Shoulder Press", "Skull Crushers"],
  },
  {
    id: 9,
    name: "Leg Day",
    date: "2026-03-24",
    durationMinutes: 60,
    totalVolumeKg: 4300,
    totalSets: 22,
    exercises: ["Front Squat", "Hip Thrust", "Bulgarian Split Squat"],
  },
  {
    id: 10,
    name: "Pull Day",
    date: "2026-03-22",
    durationMinutes: 43,
    totalVolumeKg: 2920,
    totalSets: 17,
    exercises: ["Barbell Row", "Lat Pulldown", "Face Pull"],
  },
  {
    id: 11,
    name: "Arms Day",
    date: "2026-03-20",
    durationMinutes: 38,
    totalVolumeKg: 1840,
    totalSets: 20,
    exercises: ["Barbell Curl", "Skull Crushers", "Hammer Curl"],
  },
  {
    id: 12,
    name: "Push Day",
    date: "2026-03-18",
    durationMinutes: 52,
    totalVolumeKg: 3050,
    totalSets: 19,
    exercises: ["Bench Press", "Arnold Press", "Triceps Pushdown"],
  },
  {
    id: 13,
    name: "Leg Day",
    date: "2026-03-16",
    durationMinutes: 57,
    totalVolumeKg: 3880,
    totalSets: 21,
    exercises: ["Barbell Squat", "Leg Press", "Standing Calf Raise"],
  },
  {
    id: 14,
    name: "Pull Day",
    date: "2026-03-14",
    durationMinutes: 41,
    totalVolumeKg: 2700,
    totalSets: 15,
    exercises: ["Sumo Deadlift", "Seated Cable Row", "Chin-up"],
  },
  {
    id: 15,
    name: "Shoulders Day",
    date: "2026-03-12",
    durationMinutes: 35,
    totalVolumeKg: 1620,
    totalSets: 16,
    exercises: ["Overhead Press", "Lateral Raise", "Rear Delt Fly"],
  },
  {
    id: 16,
    name: "Push Day",
    date: "2026-03-10",
    durationMinutes: 49,
    totalVolumeKg: 2980,
    totalSets: 18,
    exercises: ["Decline Bench Press", "Overhead Press", "Cable Fly"],
  },
  {
    id: 17,
    name: "Full Body",
    date: "2026-03-08",
    durationMinutes: 70,
    totalVolumeKg: 5500,
    totalSets: 28,
    exercises: ["Deadlift", "Bench Press", "Barbell Squat"],
  },
  {
    id: 18,
    name: "Leg Day",
    date: "2026-03-06",
    durationMinutes: 54,
    totalVolumeKg: 3750,
    totalSets: 20,
    exercises: ["Romanian Deadlift", "Leg Extension", "Hip Thrust"],
  },
  {
    id: 19,
    name: "Pull Day",
    date: "2026-03-04",
    durationMinutes: 45,
    totalVolumeKg: 2810,
    totalSets: 16,
    exercises: ["T-bar Row", "Pull-ups", "Straight-arm Pulldown"],
  },
  {
    id: 20,
    name: "Arms Day",
    date: "2026-03-02",
    durationMinutes: 36,
    totalVolumeKg: 1780,
    totalSets: 20,
    exercises: ["Preacher Curl", "Overhead Tricep Ext.", "Concentration Curl"],
  },
  // ── February 2026 ──
  {
    id: 21,
    name: "Push Day",
    date: "2026-02-28",
    durationMinutes: 46,
    totalVolumeKg: 2900,
    totalSets: 18,
    exercises: ["Bench Press", "DB Shoulder Press", "Close-grip Bench Press"],
  },
  {
    id: 22,
    name: "Leg Day",
    date: "2026-02-26",
    durationMinutes: 59,
    totalVolumeKg: 3820,
    totalSets: 21,
    exercises: ["Barbell Squat", "Walking Lunge", "Leg Curl"],
  },
  {
    id: 23,
    name: "Pull Day",
    date: "2026-02-24",
    durationMinutes: 40,
    totalVolumeKg: 2640,
    totalSets: 15,
    exercises: ["Deadlift", "Dumbbell Row", "Reverse Pec Deck"],
  },
  {
    id: 24,
    name: "Core Blast",
    date: "2026-02-22",
    durationMinutes: 28,
    totalVolumeKg: 620,
    totalSets: 14,
    exercises: ["Plank", "Hanging Leg Raise", "Cable Crunch"],
  },
  {
    id: 25,
    name: "Push Day",
    date: "2026-02-20",
    durationMinutes: 51,
    totalVolumeKg: 3020,
    totalSets: 19,
    exercises: ["Incline Barbell Bench", "Lateral Raise", "Triceps Pushdown"],
  },
  {
    id: 26,
    name: "Leg Day",
    date: "2026-02-18",
    durationMinutes: 56,
    totalVolumeKg: 3700,
    totalSets: 20,
    exercises: ["Front Squat", "Goblet Squat", "Standing Calf Raise"],
  },
  {
    id: 27,
    name: "Full Body",
    date: "2026-02-16",
    durationMinutes: 68,
    totalVolumeKg: 5100,
    totalSets: 27,
    exercises: ["Deadlift", "Bench Press", "Overhead Press"],
  },
  {
    id: 28,
    name: "Pull Day",
    date: "2026-02-14",
    durationMinutes: 44,
    totalVolumeKg: 2730,
    totalSets: 16,
    exercises: ["Barbell Row", "Lat Pulldown", "Face Pull"],
  },
  {
    id: 29,
    name: "Shoulders Day",
    date: "2026-02-12",
    durationMinutes: 34,
    totalVolumeKg: 1540,
    totalSets: 15,
    exercises: ["Push Press", "Cable Lateral Raise", "Upright Row"],
  },
  {
    id: 30,
    name: "Arms Day",
    date: "2026-02-10",
    durationMinutes: 37,
    totalVolumeKg: 1860,
    totalSets: 20,
    exercises: ["Barbell Curl", "Skull Crushers", "Hammer Curl"],
  },
];

export const SAMPLE_HISTORY_PAGE: HistoryPage = {
  data: SAMPLE_SESSIONS,
  page: 1,
  totalPages: 3, // 30 sessions / 10 per page
};

export const SAMPLE_DETAIL: WorkoutDetail = {
  id: 1,
  name: "Push Day",
  date: "2026-04-07",
  durationMinutes: 47,
  totalVolumeKg: 3240,
  totalSets: 18,
  exercises: ["Bench Press", "Overhead Press", "Tricep Dip"],
  exerciseDetails: [
    {
      exerciseId: 1,
      name: "Bench Press",
      estimatedOneRepMax: 112.5,
      sets: [
        { reps: 5, weightKg: 90 },
        { reps: 5, weightKg: 90 },
        { reps: 5, weightKg: 90 },
        { reps: 4, weightKg: 95 },
      ],
    },
    {
      exerciseId: 2,
      name: "Overhead Press",
      estimatedOneRepMax: 75.2,
      sets: [
        { reps: 8, weightKg: 55 },
        { reps: 8, weightKg: 55 },
        { reps: 7, weightKg: 57.5 },
      ],
    },
    {
      exerciseId: 3,
      name: "Tricep Dip",
      estimatedOneRepMax: null,
      sets: [
        { reps: 12, weightKg: 0 },
        { reps: 10, weightKg: 0 },
        { reps: 10, weightKg: 0 },
      ],
    },
  ],
};

// ─── All 70 exercises from DEFAULT_EXERCISES with sample 1RM data ─────────────
// null currentOneRepMax = bodyweight / no-load exercises (shows empty state)

export const SAMPLE_EXERCISES: ExerciseOption[] = [
  // CHEST (ch1–ch10)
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

  // BACK (bk1–bk10)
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

  // LEGS (lg1–lg10)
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

  // SHOULDERS (sh1–sh10)
  { id: 31, name: "Overhead Press", currentOneRepMax: 85.0 },
  { id: 32, name: "DB Shoulder Press", currentOneRepMax: 70.0 },
  { id: 33, name: "Arnold Press", currentOneRepMax: 60.0 },
  { id: 34, name: "Lateral Raise", currentOneRepMax: 25.0 },
  { id: 35, name: "Front Raise", currentOneRepMax: 22.5 },
  { id: 36, name: "Rear Delt Fly", currentOneRepMax: 20.0 },
  { id: 37, name: "Cable Lateral Raise", currentOneRepMax: 18.0 },
  { id: 38, name: "Upright Row", currentOneRepMax: 72.5 },
  { id: 39, name: "Face Pull (Shoulders)", currentOneRepMax: 35.0 },
  { id: 40, name: "Push Press", currentOneRepMax: 95.0 },

  // ARMS (ar1–ar10)
  { id: 41, name: "Bicep Curl", currentOneRepMax: 40.0 },
  { id: 42, name: "Barbell Curl", currentOneRepMax: 55.0 },
  { id: 43, name: "Hammer Curl", currentOneRepMax: 38.0 },
  { id: 44, name: "Preacher Curl", currentOneRepMax: 50.0 },
  { id: 45, name: "Triceps Pushdown", currentOneRepMax: 52.5 },
  { id: 46, name: "Skull Crushers", currentOneRepMax: 65.0 },
  { id: 47, name: "Overhead Tricep Ext.", currentOneRepMax: 45.0 },
  { id: 48, name: "Close-grip Bench Press", currentOneRepMax: 90.0 },
  { id: 49, name: "Dips (Triceps)", currentOneRepMax: null },
  { id: 50, name: "Concentration Curl", currentOneRepMax: 30.0 },

  // CORE (co1–co10)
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

  // FULL BODY (fb1–fb10)
  { id: 61, name: "Deadlift", currentOneRepMax: 180.0 },
  { id: 62, name: "Squat (Full Body)", currentOneRepMax: 145.0 },
  { id: 63, name: "Romanian DL (FB)", currentOneRepMax: 130.0 },
  { id: 64, name: "Good Morning", currentOneRepMax: 80.0 },
  { id: 65, name: "Hip Thrust (FB)", currentOneRepMax: 140.0 },
  { id: 66, name: "Push Press (FB)", currentOneRepMax: 95.0 },
  { id: 67, name: "Sumo Deadlift", currentOneRepMax: 170.0 },
  { id: 68, name: "Front Squat (FB)", currentOneRepMax: 115.0 },
  { id: 69, name: "Walking Lunge", currentOneRepMax: null },
  { id: 70, name: "Barbell Lunge", currentOneRepMax: 85.0 },
];

// ─── Sample chart data keyed by exercise id ───────────────────────────────────
// Exercises without 1RM (null) return [] → empty state shown in UI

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
  // Volume: rough estimate — orm * 5 reps * 4 sets * 8 sessions spread
  return buildVolumeChart(ex.currentOneRepMax * 18);
}

// Keep legacy exports used by existing code
export const SAMPLE_1RM_CHART: ChartPoint[] = buildChart(100);
export const SAMPLE_VOLUME_CHART: ChartPoint[] = buildVolumeChart(2400);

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
];

// ─── Pure helper functions ────────────────────────────────────────────────────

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

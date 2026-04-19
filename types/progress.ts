// ─── API-aligned TypeScript interfaces ───────────────────────────────────────
// Variable names match the backend contract exactly.
// Do NOT rename fields here — only update mappers in api.ts.

// GET /api/progress/dashboard
export interface DashboardStats {
  monthlyWorkoutCount: number; // workouts this month
  monthlyVolumeKg: number; // total kg lifted this month
  currentStreak: number; // current streak in days
  avgDurationSeconds: number; // average session duration in seconds
}

// GET /api/progress/history (one item in paginated list)
export interface WorkoutSession {
  id: number;
  name: string;
  date: string; // ISO "YYYY-MM-DD"
  durationMinutes: number;
  totalVolumeKg: number;
  totalSets: number;
  exercises: string[]; // exercise name summary list
}

// GET /api/progress/history (paginated wrapper)
export interface HistoryPage {
  data: WorkoutSession[];
  page: number;
  totalPages: number;
}

// GET /api/progress/history/{id}
export interface SetDetail {
  reps: number;
  weightKg: number;
}

export interface ExerciseDetail {
  exerciseId: number;
  name: string;
  sets: SetDetail[];
  estimatedOneRepMax: number | null; // null → no badge shown
}

export interface WorkoutDetail extends WorkoutSession {
  exerciseDetails: ExerciseDetail[];
}

// GET /api/progress/chart/{exerciseId}?metric=ONE_RM|VOLUME
export interface ChartPoint {
  date: string; // "YYYY-MM-DD"
  value: number;
}

// GET /api/exercises/{id}/1rm
export interface ExerciseOption {
  id: number;
  name: string;
  currentOneRepMax: number | null; // null → 400 from API → show empty state
}

export interface PersonalRecord {
  exerciseName: string;
  weightKg: number;
  reps: number;
  date: string;
  estimatedOneRepMax: number;
}

export type ChartMetric = "ONE_RM" | "VOLUME";

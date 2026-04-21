export type MuscleGroup =
  | "Chest"
  | "Back"
  | "Legs"
  | "Shoulders"
  | "Arms"
  | "Core"
  | "Full Body";

export type ExerciseCategory =
  | "Compound"
  | "Isolation"
  | "Bodyweight"
  | "Cardio"
  | "Mobility";

export type Equipment =
  | "Barbell"
  | "Dumbbell"
  | "Cable"
  | "Machine"
  | "Bodyweight"
  | "Other";

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  category: ExerciseCategory;
  equipment: Equipment;
  color: string;
  custom: boolean;
  notes?: string;
  imageUri?: string;
}

export interface SetEntry {
  id: string;
  weight: string;
  reps: string;
  rir: string;
  logged: boolean;
  loggedAt?: number;
}

// ─── Progressive Overload Types ───────────────────────────────────────────────

export type ProgressTrend =
  | "IMPROVING"
  | "STABLE"
  | "DECLINING"
  | "INSUFFICIENT_DATA";

export interface LastPerformanceSet {
  setNumber: number;
  weightKg: number;
  reps: number;
}

/**
 * The user's performance from the most recent session containing this exercise.
 * Mirrors the `lastPerformance` field from WorkoutExerciseResponse.
 */
export interface LastPerformance {
  date: string; // "YYYY-MM-DD"
  sets: LastPerformanceSet[];
}

/**
 * AI-generated training suggestion for the upcoming set.
 * Mirrors the `suggestion` field from WorkoutExerciseResponse.
 */
export interface ProgressionSuggestion {
  suggestedWeightKg: number;
  suggestedReps: number;
  trend: ProgressTrend;
  reasoning: string; // human-readable explanation
}

// ─── Session Types ────────────────────────────────────────────────────────────

export interface SessionExercise {
  exerciseId: string;
  exercise: Exercise;
  sets: SetEntry[];
  collapsed: boolean;
  notes: string;
  /** Populated when starting from a template or repeat session */
  lastPerformance?: LastPerformance;
  /** Auto-generated suggestion based on progressive overload algorithm */
  suggestion?: ProgressionSuggestion;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exerciseIds: string[];
  color: string;
  estimatedDuration: string;
  favorite: boolean;
  custom: boolean;
  createdAt: number;
  lastUsed?: number;
}

export interface ActiveSession {
  id: string;
  templateId?: string;
  name: string;
  startedAt: number;
  exercises: SessionExercise[];
}

export interface CompletedWorkout {
  id: string;
  templateId?: string;
  name: string;
  startedAt: number;
  finishedAt: number;
  durationSeconds: number;
  exercises: SessionExercise[];
  totalVolume: number;
  totalSets: number;
}

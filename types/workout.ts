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
  imageUri?: string; // local URI for custom exercise photo
}

export interface SetEntry {
  id: string;
  weight: string;
  reps: string;
  rir: string;
  logged: boolean;
  loggedAt?: number;
}

export interface SessionExercise {
  exerciseId: string;
  exercise: Exercise;
  sets: SetEntry[];
  collapsed: boolean;
  notes: string;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exerciseIds: string[];
  color: string;
  estimatedDuration: string; // e.g. "45 min"
  favorite: boolean;
  custom: boolean; // true = user-created; false = built-in default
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

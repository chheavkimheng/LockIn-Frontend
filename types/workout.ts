export type MuscleGroup =
  | "Chest"
  | "Back"
  | "Legs"
  | "Shoulders"
  | "Arms"
  | "Abs";
export type ExerciseCategory = "Compound" | "Accessory";

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  category: ExerciseCategory;
  color: string; // equals the category card color — icon color matches card
  custom: boolean;
  notes?: string; // user's own how-to note; also populated for custom exercises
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
  estimatedDuration: string;
  favorite: boolean;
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

export type WeightUnit = "kg" | "lbs";
export type ThemeMode = "light" | "dark";

// Matches ExerciseCategory in types/workout.ts exactly — 5 real workout categories
export type ExerciseCategory =
  | "Compound"
  | "Isolation"
  | "Bodyweight"
  | "Cardio"
  | "Mobility";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  profilePicture: string | null;
  bodyweight: number | null;
  weightUnit: WeightUnit;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfilePayload {
  bodyweight?: number | null;
  weightUnit?: WeightUnit;
  profilePicture?: string | null;
}

export interface UserPreferences {
  weightUnit: WeightUnit;
  themeMode: ThemeMode;
  restTimes: Record<ExerciseCategory, number>;
}

export interface UpdatePreferencesPayload {
  weightUnit?: WeightUnit;
  themeMode?: ThemeMode;
  restTimes?: Partial<Record<ExerciseCategory, number>>;
}

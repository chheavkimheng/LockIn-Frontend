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
  // Full S3 URL returned by both GET and PUT /users/me.
  // Always present — backend serves a default avatar even before the user
  // uploads a photo.
  imageUrl: string | null;
  bodyweight: number | null;
  weightUnit: WeightUnit;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfilePayload {
  name?: string;
  bodyweight?: number | null;
  weightUnit?: WeightUnit;
  // Profile image is uploaded separately via uploadProfileImage() —
  // it uses multipart/form-data and is NOT part of this JSON payload.
}

export interface UserPreferences {
  weightUnit: WeightUnit;
  themeMode: ThemeMode; // local-only — never sent to / received from backend
  restTimes: Record<ExerciseCategory, number>;
}

export interface UpdatePreferencesPayload {
  weightUnit?: WeightUnit;
  themeMode?: ThemeMode; // local-only, preserved in store, not forwarded to API
  restTimes?: Partial<Record<ExerciseCategory, number>>;
}

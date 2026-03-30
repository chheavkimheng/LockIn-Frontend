export type WeightUnit = 'kg' | 'lbs';
export type ThemeMode = 'light' | 'dark';
export type ExerciseCategory = 'compound' | 'cardio' | 'flexibility' | 'hiit';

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
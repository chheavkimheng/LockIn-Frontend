import { Platform } from "react-native";
import { DayOfWeek, NotificationPreferences } from "../types/notification";
import { UserPreferences } from "../types/profile";

// ─── COLORS ───────────────────────────────────────────────────────────────────
export const Colors = {
  // Backgrounds
  background: "#0F1415",
  surface: "#151B1C",
  surfaceElevated: "#1C2426", // unified name (was 'elevatedSurface' in Colors)

  // Borders
  border: "#2A3335",

  // Primary
  primary: "#009B8E",
  primaryHover: "#00B3A3",
  primaryMuted: "#1F6F6A",
  primaryGradient: "#00C2B2",

  // Text
  text: "#E6F1F0", // unified name (was 'textPrimary' in Colors)
  textSecondary: "#A7B4B3",
  textTertiary: "#6C7A79",
  textDisabled: "#4A5554",
  textMuted: "#4A5554",

  // Semantic
  success: "#2ECC71",
  warning: "#F39C12",
  error: "#E74C3C",
  info: "#3498DB",

  // Accent
  accentGlow: "#37E6D4",

  // Legacy light/dark structure (kept for compatibility)
  light: {
    text: "#E6F1F0",
    background: "#0F1415",
    tint: "#009B8E",
    icon: "#A7B4B3",
    tabIconDefault: "#6C7A79",
    tabIconSelected: "#009B8E",
  },
  dark: {
    text: "#E6F1F0",
    background: "#0F1415",
    tint: "#009B8E",
    icon: "#A7B4B3",
    tabIconDefault: "#6C7A79",
    tabIconSelected: "#009B8E",
  },
};

// ─── FONTS ────────────────────────────────────────────────────────────────────
export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// ─── PROFILE ──────────────────────────────────────────────────────────────────
export const WEIGHT_LIMITS = {
  kg: { min: 30, max: 300 },
  lbs: { min: 66, max: 661 },
};

export const VALID_IMAGE_TYPES = ["jpg", "jpeg", "png"];

// ─── PREFERENCES ──────────────────────────────────────────────────────────────
// restTimes keys match ExerciseCategory in types/workout.ts and types/profile.ts
export const DEFAULT_PREFERENCES: UserPreferences = {
  weightUnit: "kg",
  themeMode: "dark",
  restTimes: {
    Compound: 180, // 3 min — heavy multi-joint lifts
    Isolation: 90, // 1.5 min — single-joint accessory work
    Bodyweight: 60, // 1 min — push-ups, pull-ups, dips, etc.
    Cardio: 60, // 1 min — between cardio intervals
    Mobility: 30, // 30 s — stretching & flexibility
  },
};

export const REST_TIME_OPTIONS = [15, 30, 45, 60, 90, 120, 180, 240, 300];

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
export const DAYS_OF_WEEK: { key: DayOfWeek; short: string; label: string }[] =
  [
    { key: "monday", short: "M", label: "Monday" },
    { key: "tuesday", short: "T", label: "Tuesday" },
    { key: "wednesday", short: "W", label: "Wednesday" },
    { key: "thursday", short: "T", label: "Thursday" },
    { key: "friday", short: "F", label: "Friday" },
    { key: "saturday", short: "S", label: "Saturday" },
    { key: "sunday", short: "S", label: "Sunday" },
  ];

export const MINUTE_OPTIONS = [0, 15, 30, 45];

// FR-NOTIFY-001: default 6:00 PM, every day
export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  enabled: false,
  reminderTime: { hour: 18, minute: 0 },
  activeDays: [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ],
};

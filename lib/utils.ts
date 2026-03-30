import { WEIGHT_LIMITS } from "../constants/theme";
import { ReminderTime } from "../types/notification";
import { WeightUnit } from "../types/profile";

// ─── DATE ─────────────────────────────────────────────────────────────────────
export const formatDate = (isoString: string): string => {
  return new Date(isoString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// ─── PROFILE ──────────────────────────────────────────────────────────────────
export const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const kgToLbs = (kg: number): number =>
  Math.round(kg * 2.20462 * 10) / 10;

export const lbsToKg = (lbs: number): number =>
  Math.round((lbs / 2.20462) * 10) / 10;

export const convertWeight = (
  value: number,
  from: WeightUnit,
  to: WeightUnit,
): number => {
  if (from === to) return value;
  return from === "kg" ? kgToLbs(value) : lbsToKg(value);
};

export const validateWeight = (
  value: number,
  unit: WeightUnit,
): string | null => {
  if (isNaN(value) || value <= 0) return "Please enter a valid weight";
  const { min, max } = WEIGHT_LIMITS[unit];
  if (value < min) return `Minimum is ${min} ${unit}`;
  if (value > max) return `Maximum is ${max} ${unit}`;
  return null;
};

// ─── PREFERENCES ──────────────────────────────────────────────────────────────
export const formatRestTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
};

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
export const formatTime = (time: ReminderTime): string => {
  const period = time.hour >= 12 ? "PM" : "AM";
  const hour12 = time.hour % 12 === 0 ? 12 : time.hour % 12;
  const minute = String(time.minute).padStart(2, "0");
  return `${hour12}:${minute} ${period}`;
};

export const formatHour = (hour: number): string => {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h} ${period}`;
};

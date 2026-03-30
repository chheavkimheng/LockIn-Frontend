/**
 * profileService.ts
 *
 * ─── FOR THE BACKEND TEAM ─────────────────────────────────────────────────────
 * Endpoints:
 *   GET  /api/users/me        → fetch profile
 *   PUT  /api/users/me        → update profile (name, bodyweightKg)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { UpdateProfilePayload, UserProfile } from "../types/profile";

const API_BASE_URL = "https://your-ec2-domain.com"; // TODO: replace with real URL

// ─── Helper: build auth headers ──────────────────────────────────────────────
const authHeaders = async () => {
  const token = await AsyncStorage.getItem("jwt_token");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

export const getProfile = async (): Promise<UserProfile> => {
  const res = await fetch(`${API_BASE_URL}/api/users/me`, {
    headers: await authHeaders(),
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("Failed to fetch profile");
  const data = await res.json();
  return mapProfileResponse(data);
};

export const updateProfile = async (
  payload: UpdateProfilePayload,
): Promise<UserProfile> => {
  const res = await fetch(`${API_BASE_URL}/api/users/me`, {
    method: "PUT",
    headers: await authHeaders(),
    body: JSON.stringify(mapProfilePayload(payload)),
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (res.status === 400) throw new Error("VALIDATION_ERROR");
  if (!res.ok) throw new Error("Failed to update profile");
  const data = await res.json();
  return mapProfileResponse(data);
};

// ─── Mappers: backend shape ↔ frontend shape ──────────────────────────────────

// Backend → Frontend
const mapProfileResponse = (data: any): UserProfile => ({
  id: String(data.id),
  name: data.name,
  email: data.email,
  profilePicture: data.profilePicture ?? null,
  bodyweight: data.bodyweightKg ?? null,
  weightUnit: data.preferredUnits === "LBS" ? "lbs" : "kg",
  createdAt: data.createdAt,
  updatedAt: data.updatedAt,
});

// Frontend → Backend
const mapProfilePayload = (payload: UpdateProfilePayload) => ({
  ...(payload.bodyweight !== undefined && { bodyweightKg: payload.bodyweight }),
  ...(payload.weightUnit !== undefined && {
    preferredUnits: payload.weightUnit.toUpperCase(),
  }),
  ...(payload.profilePicture !== undefined && {
    profilePicture: payload.profilePicture,
  }),
});

/**
 * profileService.ts
 *
 * Phase 2 — Profile Management
 *
 * Endpoints (via api.ts):
 *   GET /users/me          → PROFILE-00  fetch current user
 *   PUT /users/me          → PROFILE-01..04  update name / bodyweight
 *   PUT /users/me (image)  → profile photo upload via multipart/form-data
 *
 * All auth headers are injected by api.ts (reads token from storage).
 * Errors thrown here propagate to profileStore, which surfaces them to the UI.
 */

import { UpdateProfilePayload, UserProfile } from "../types/profile";
import { api } from "./api";

// ─── Public API ───────────────────────────────────────────────────────────────

export const getProfile = async (): Promise<UserProfile> => {
  const data = await api.getMe();
  return mapProfileResponse(data);
};

export const updateProfile = async (
  payload: UpdateProfilePayload,
): Promise<UserProfile> => {
  const data = await api.updateMe(mapProfilePayload(payload));
  return mapProfileResponse(data);
};

// Uploads a profile photo via multipart/form-data (PUT /users/me, field: image).
// The backend always returns imageUrl in the response — use it to update the store.
export const uploadProfileImage = async (
  imageUri: string,
): Promise<UserProfile> => {
  const data = await api.uploadProfileImage(imageUri);
  return mapProfileResponse(data);
};

// ─── Mappers ──────────────────────────────────────────────────────────────────

// Backend → Frontend
const mapProfileResponse = (data: any): UserProfile => ({
  id: String(data.id),
  name: data.name,
  email: data.email,
  // Backend returns the full S3 URL as imageUrl.
  // Always present (default avatar served from S3 until user uploads a photo).
  imageUrl: data.profileImageUrl ?? null,
  bodyweight: data.bodyweightKg ?? null,
  weightUnit: data.preferredUnits?.toUpperCase() === "LBS" ? "lbs" : "kg",
  createdAt: data.createdAt,
  updatedAt: data.updatedAt,
});

// Frontend → Backend (JSON fields only — image upload is handled separately)
const mapProfilePayload = (
  payload: UpdateProfilePayload,
): Record<string, unknown> => ({
  ...(payload.name !== undefined && { name: payload.name }),
  ...(payload.bodyweight !== undefined && { bodyweightKg: payload.bodyweight }),
  ...(payload.weightUnit !== undefined && {
    preferredUnits: payload.weightUnit.toUpperCase(),
  }),
});

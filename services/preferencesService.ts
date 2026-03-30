/**
 * preferencesService.ts
 *
 * ─── FOR THE BACKEND TEAM ─────────────────────────────────────────────────────
 * Endpoints:
 *   GET  /api/users/me/preferences  → fetch preferences
 *   PUT  /api/users/me/preferences  → update preferences
 *
 * Backend field names:
 *   preferredUnits          → "KG" | "LBS"
 *   defaultRestSeconds      → { COMPOUND: 180, CARDIO: 60, ... }
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { DEFAULT_PREFERENCES } from "../constants/theme";
import { UpdatePreferencesPayload, UserPreferences } from "../types/profile";

// TODO: Uncomment when backend is ready
// const authHeaders = async () => {
//   const token = await AsyncStorage.getItem("jwt_token");
//   return {
//     Authorization: `Bearer ${token}`,
//     "Content-Type": "application/json",
//   };
// };

// ─── MOCK ─────────────────────────────────────────────────────────────────────
let mockState: any = {
  preferredUnits: "KG",
  darkMode: true,
  defaultRestSeconds: {
    COMPOUND: 180,
    CARDIO: 60,
    FLEXIBILITY: 30,
    HIIT: 45,
  },
};
// ─────────────────────────────────────────────────────────────────────────────

export const getPreferences = async (): Promise<UserPreferences> => {
  // TODO: uncomment when backend is ready
  // const res = await fetch(`${API_BASE_URL}/api/users/me/preferences`, {
  //   headers: await authHeaders(),
  // });
  // if (res.status === 401) throw new Error('UNAUTHORIZED');
  // if (!res.ok) throw new Error('Failed to fetch preferences');
  // const data = await res.json();
  // return mapPreferencesResponse(data);

  await new Promise((r) => setTimeout(r, 500));
  return mapPreferencesResponse(mockState);
};

export const savePreferences = async (
  payload: UpdatePreferencesPayload,
): Promise<UserPreferences> => {
  // TODO: uncomment when backend is ready
  // const res = await fetch(`${API_BASE_URL}/api/users/me/preferences`, {
  //   method: 'PUT',
  //   headers: await authHeaders(),
  //   body: JSON.stringify(mapPreferencesPayload(payload)),
  // });
  // if (res.status === 401) throw new Error('UNAUTHORIZED');
  // if (res.status === 400) throw new Error('VALIDATION_ERROR');
  // if (!res.ok) throw new Error('Failed to save preferences');
  // const data = await res.json();
  // return mapPreferencesResponse(data);

  await new Promise((r) => setTimeout(r, 400));
  const mapped = mapPreferencesPayload(payload);
  mockState = {
    ...mockState,
    ...mapped,
    defaultRestSeconds: {
      ...mockState.defaultRestSeconds,
      ...(mapped.defaultRestSeconds ?? {}),
    },
  };
  return mapPreferencesResponse(mockState);
};

// ─── Mappers ──────────────────────────────────────────────────────────────────

// Backend → Frontend
const mapPreferencesResponse = (data: any): UserPreferences => ({
  weightUnit: data.preferredUnits === "LBS" ? "lbs" : "kg",
  themeMode: data.darkMode ? "dark" : "light",
  restTimes: {
    compound:
      data.defaultRestSeconds?.COMPOUND ??
      DEFAULT_PREFERENCES.restTimes.compound,
    cardio:
      data.defaultRestSeconds?.CARDIO ?? DEFAULT_PREFERENCES.restTimes.cardio,
    flexibility:
      data.defaultRestSeconds?.FLEXIBILITY ??
      DEFAULT_PREFERENCES.restTimes.flexibility,
    hiit: data.defaultRestSeconds?.HIIT ?? DEFAULT_PREFERENCES.restTimes.hiit,
  },
});

// Frontend → Backend
const mapPreferencesPayload = (payload: UpdatePreferencesPayload) => ({
  ...(payload.weightUnit && {
    preferredUnits: payload.weightUnit.toUpperCase(),
  }),
  ...(payload.themeMode && {
    darkMode: payload.themeMode === "dark",
  }),
  ...(payload.restTimes && {
    defaultRestSeconds: {
      ...(payload.restTimes.compound !== undefined && {
        COMPOUND: payload.restTimes.compound,
      }),
      ...(payload.restTimes.cardio !== undefined && {
        CARDIO: payload.restTimes.cardio,
      }),
      ...(payload.restTimes.flexibility !== undefined && {
        FLEXIBILITY: payload.restTimes.flexibility,
      }),
      ...(payload.restTimes.hiit !== undefined && {
        HIIT: payload.restTimes.hiit,
      }),
    },
  }),
});

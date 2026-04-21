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
 *   defaultRestSeconds      → {
 *     COMPOUND: 180, ISOLATION: 90, BODYWEIGHT: 60, CARDIO: 60, MOBILITY: 30
 *   }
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
// Keys match the 5 ExerciseCategory values: Compound, Isolation, Bodyweight,
// Cardio, Mobility — stored as uppercase on the backend.
let mockState: any = {
  preferredUnits: "KG",
  darkMode: true,
  defaultRestSeconds: {
    COMPOUND: 180,
    ISOLATION: 90,
    BODYWEIGHT: 60,
    CARDIO: 60,
    MOBILITY: 30,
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
    Compound:
      data.defaultRestSeconds?.COMPOUND ??
      DEFAULT_PREFERENCES.restTimes.Compound,
    Isolation:
      data.defaultRestSeconds?.ISOLATION ??
      DEFAULT_PREFERENCES.restTimes.Isolation,
    Bodyweight:
      data.defaultRestSeconds?.BODYWEIGHT ??
      DEFAULT_PREFERENCES.restTimes.Bodyweight,
    Cardio:
      data.defaultRestSeconds?.CARDIO ?? DEFAULT_PREFERENCES.restTimes.Cardio,
    Mobility:
      data.defaultRestSeconds?.MOBILITY ??
      DEFAULT_PREFERENCES.restTimes.Mobility,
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
      ...(payload.restTimes.Compound !== undefined && {
        COMPOUND: payload.restTimes.Compound,
      }),
      ...(payload.restTimes.Isolation !== undefined && {
        ISOLATION: payload.restTimes.Isolation,
      }),
      ...(payload.restTimes.Bodyweight !== undefined && {
        BODYWEIGHT: payload.restTimes.Bodyweight,
      }),
      ...(payload.restTimes.Cardio !== undefined && {
        CARDIO: payload.restTimes.Cardio,
      }),
      ...(payload.restTimes.Mobility !== undefined && {
        MOBILITY: payload.restTimes.Mobility,
      }),
    },
  }),
});

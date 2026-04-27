// services/api.ts
import { getToken } from "./storage";

const BASE_URL = "http://192.168.1.3:8080/api";

// ─── Shared helper ────────────────────────────────────────────────────────────
// Builds headers for authenticated requests
async function authHeaders(): Promise<HeadersInit> {
  const token = await getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ─── Auth endpoints (Phase 1) ─────────────────────────────────────────────────
export const api = {
  // AUTH-01 / AUTH-02 / AUTH-03 — POST /auth/register
  register: async (data: {
    fullName: string;
    email: string;
    password: string;
  }) => {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.fullName,
        email: data.email,
        password: data.password,
      }),
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Registration failed (status ${response.status})`,
      );
    }
    return responseData; // { id, email, name, token }
  },

  // AUTH-04 / AUTH-05 — POST /auth/login
  login: async (data: { email: string; password: string }) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
      }),
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message || `Login failed (status ${response.status})`,
      );
    }
    return responseData; // { token }
  },

  // ─── Profile endpoints (Phase 2) ───────────────────────────────────────────
  // PROFILE-00 — GET /users/me
  getMe: async () => {
    const response = await fetch(`${BASE_URL}/users/me`, {
      method: "GET",
      headers: await authHeaders(),
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to fetch profile (status ${response.status})`,
      );
    }
    return responseData;
  },

  // PROFILE-01 / PROFILE-02 / PROFILE-03 / PROFILE-04 — PUT /users/me
  updateMe: async (payload: Record<string, unknown>) => {
    const response = await fetch(`${BASE_URL}/users/me`, {
      method: "PUT",
      headers: await authHeaders(),
      body: JSON.stringify(payload),
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to update profile (status ${response.status})`,
      );
    }
    return responseData;
  },

  // PROFILE-05 / PROFILE-06 / PROFILE-07 — PUT /users/me/preferences
  updatePreferences: async (payload: Record<string, unknown>) => {
    const response = await fetch(`${BASE_URL}/users/me/preferences`, {
      method: "PUT",
      headers: await authHeaders(),
      body: JSON.stringify(payload),
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to update preferences (status ${response.status})`,
      );
    }
    return responseData;
  },
};

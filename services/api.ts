// services/api.ts
import { getToken } from "./storage";

const BASE_URL = "http://13.215.48.9:8080/api";

// ─── Shared helpers ───────────────────────────────────────────────────────────
async function authHeaders(): Promise<HeadersInit> {
  const token = await getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// For multipart/form-data requests — omit Content-Type so fetch sets the
// boundary automatically. Only the Authorization header is forwarded.
async function authHeadersMultipart(): Promise<HeadersInit> {
  const token = await getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Build a FormData file entry from a local image URI (React Native style).
// Accepts .jpg / .jpeg / .png.
function fileFromUri(
  uri: string,
  fieldName: string,
): { uri: string; name: string; type: string } {
  const filename = uri.split("/").pop() ?? `${fieldName}.jpg`;
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const mimeType = ext === "png" ? "image/png" : "image/jpeg";
  return { uri, name: filename, type: mimeType };
}

export const api = {
  // ─── Phase 1: Auth ──────────────────────────────────────────────────────────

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
      body: JSON.stringify({ email: data.email, password: data.password }),
    });
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message || `Login failed (status ${response.status})`,
      );
    }
    return responseData; // { token }
  },

  // ─── Phase 2: Profile ───────────────────────────────────────────────────────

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

  // PROFILE-01–04 — PUT /users/me  (name, bodyweight, units, etc.)
  // Backend only accepts multipart/form-data on this endpoint — JSON is not supported.
  updateMe: async (payload: Record<string, unknown>) => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    const response = await fetch(`${BASE_URL}/users/me`, {
      method: "PUT",
      headers: await authHeadersMultipart(),
      body: formData,
    });
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to update profile (status ${response.status})`,
      );
    }
    return responseData; // includes imageUrl (S3 URL)
  },

  // PUT /users/me  — profile image upload via multipart/form-data.
  // The backend always returns imageUrl (S3 URL) in the response, even before
  // the user uploads a photo (a default avatar is served from S3).
  uploadProfileImage: async (imageUri: string) => {
    const formData = new FormData();
    formData.append("image", fileFromUri(imageUri, "image") as any);

    const response = await fetch(`${BASE_URL}/users/me`, {
      method: "PUT",
      headers: await authHeadersMultipart(),
      body: formData,
    });
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to upload profile image (status ${response.status})`,
      );
    }
    return responseData; // { ..., imageUrl: "https://...s3...amazonaws.com/avatars/..." }
  },

  // PROFILE-05–07 — PUT /users/me/preferences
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

  // ─── Phase 3: Exercises ─────────────────────────────────────────────────────

  // EXER-13 — GET /exercises/system
  // Returns all 70 system exercises (is_custom = false).
  getSystemExercises: async () => {
    const response = await fetch(`${BASE_URL}/exercises/system`, {
      method: "GET",
      headers: await authHeaders(),
    });
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to fetch system exercises (status ${response.status})`,
      );
    }
    return responseData; // BackendExercise[]
  },

  // EXER-14 — GET /exercises/user
  // Returns system exercises + the authenticated user's custom exercises.
  // This is the main endpoint used by the app to populate the exercise library.
  getUserExercises: async () => {
    const response = await fetch(`${BASE_URL}/exercises/user`, {
      method: "GET",
      headers: await authHeaders(),
    });
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to fetch exercises (status ${response.status})`,
      );
    }
    return responseData; // BackendExercise[]
  },

  // EXER-01 / EXER-04 — POST /exercises
  // Creates a custom exercise for the authenticated user.
  // Uses multipart/form-data so the optional exercise photo can be attached.
  // If no image is provided the field is simply omitted; the backend will
  // return imageUrl as null in that case.
  createCustomExercise: async (data: {
    name: string;
    muscleGroup: string; // uppercase: "CHEST" | "BACK" | …
    category: string; // uppercase: "COMPOUND" | "ISOLATION" | …
    equipment: string; // uppercase: "BARBELL" | "DUMBBELL" | …
    defaultRestSeconds?: number;
    imageUri?: string; // local file URI from image picker (optional)
  }) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("muscleGroup", data.muscleGroup);
    formData.append("category", data.category);
    formData.append("equipment", data.equipment);
    if (data.defaultRestSeconds !== undefined) {
      formData.append("defaultRestSeconds", String(data.defaultRestSeconds));
    }
    if (data.imageUri) {
      formData.append("image", fileFromUri(data.imageUri, "image") as any);
    }

    const response = await fetch(`${BASE_URL}/exercises`, {
      method: "POST",
      headers: await authHeadersMultipart(),
      body: formData,
    });
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to create exercise (status ${response.status})`,
      );
    }
    return responseData; // BackendExercise — imageUrl is null if no image was uploaded
  },

  // EXER-06 — PUT /exercises/:id
  // Updates the authenticated user's own custom exercise.
  // Uses multipart/form-data so an updated photo can be attached.
  updateCustomExercise: async (
    id: number,
    data: {
      name?: string;
      muscleGroup?: string;
      category?: string;
      equipment?: string;
      defaultRestSeconds?: number;
      imageUri?: string; // local file URI from image picker (optional)
    },
  ) => {
    const formData = new FormData();
    if (data.name !== undefined) formData.append("name", data.name);
    if (data.muscleGroup !== undefined)
      formData.append("muscleGroup", data.muscleGroup);
    if (data.category !== undefined) formData.append("category", data.category);
    if (data.equipment !== undefined)
      formData.append("equipment", data.equipment);
    if (data.defaultRestSeconds !== undefined) {
      formData.append("defaultRestSeconds", String(data.defaultRestSeconds));
    }
    if (data.imageUri) {
      formData.append("image", fileFromUri(data.imageUri, "image") as any);
    }

    const response = await fetch(`${BASE_URL}/exercises/${id}`, {
      method: "PUT",
      headers: await authHeadersMultipart(),
      body: formData,
    });
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Failed to update exercise (status ${response.status})`,
      );
    }
    return responseData; // updated BackendExercise — imageUrl is null if no image was uploaded
  },

  // EXER-09 — DELETE /exercises/:id
  // Deletes the authenticated user's own custom exercise.
  // Will fail (409/400) if the exercise is referenced by a template or workout.
  deleteCustomExercise: async (id: number) => {
    const response = await fetch(`${BASE_URL}/exercises/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!response.ok) {
      const responseData = await response.json().catch(() => ({}));
      throw new Error(
        responseData.message ||
          `Failed to delete exercise (status ${response.status})`,
      );
    }
    // 204 No Content on success — no body to parse
  },
};

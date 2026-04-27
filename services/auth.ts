// services/auth.ts
import { useProfileStore } from "../store/profileStore";
import { api } from "./api";
import { clearToken, saveToken } from "./storage";

export const register = async (
  fullName: string,
  email: string,
  password: string,
) => {
  const data = await api.register({ fullName, email, password });

  // Save JWT so all subsequent requests are authenticated
  if (data.token) {
    await saveToken(data.token);
  }

  // Populate the profile store immediately after registering
  await useProfileStore.getState().fetchProfile();

  return data;
};

export const login = async (email: string, password: string) => {
  const data = await api.login({ email, password });

  // Save JWT so all subsequent requests are authenticated
  if (data.token) {
    await saveToken(data.token);
  }

  // Populate the profile store immediately after logging in
  await useProfileStore.getState().fetchProfile();

  return data;
};

export const logout = async () => {
  await clearToken();
  // Clear cached profile so the next user starts fresh
  useProfileStore.getState().clearProfile();
};

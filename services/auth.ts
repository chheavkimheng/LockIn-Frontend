// services/auth.ts
import { api } from "./api";
import { clearToken, saveToken } from "./storage";

export const register = async (
  fullName: string,
  email: string,
  password: string,
) => {
  const data = await api.register({ fullName, email, password });
  console.log("Register response:", data);
  // The token is in the field "token"
  if (data.token) {
    await saveToken(data.token);
  }
  return data;
};

export const login = async (email: string, password: string) => {
  const data = await api.login({ email, password });
  console.log("Login response:", data);
  if (data.token) {
    await saveToken(data.token);
  }
  return data;
};

export const logout = async () => {
  await clearToken();
};

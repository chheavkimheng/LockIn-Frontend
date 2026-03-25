// Replace with your actual backend URL
const BASE_URL = "http://192.168.1.2:8080/api";

export const api = {
  register: async (data: {
    fullName: string;
    email: string;
    password: string;
  }) => {
    const requestBody = {
      name: data.fullName,
      email: data.email,
      password: data.password,
    };

    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();
    if (!response.ok) {
      console.error("Registration error response:", responseData);
      throw new Error(
        responseData.message ||
          `Registration failed (status ${response.status})`,
      );
    }
    return responseData;
  },

  login: async (data: { email: string; password: string }) => {
    const requestBody = {
      email: data.email, // ✅ changed from usernameOrEmail to email
      password: data.password,
    };

    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();
    if (!response.ok) {
      console.error("Login error response:", responseData);
      throw new Error(
        responseData.message || `Login failed (status ${response.status})`,
      );
    }
    return responseData;
  },
};

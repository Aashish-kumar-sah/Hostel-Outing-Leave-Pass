import { apiRequest } from "./client.js";

export function login(credentials) {
  return apiRequest("/auth/login", { method: "POST", body: credentials });
}

export function register(details) {
  return apiRequest("/auth/register", { method: "POST", body: details });
}

export function requestPasswordReset(email) {
  return apiRequest("/auth/forgot-password", { method: "POST", body: { email } });
}

export function resetPassword(token, password) {
  return apiRequest("/auth/reset-password", { method: "POST", body: { token, password } });
}

export function logout() {
  return apiRequest("/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return apiRequest("/auth/me");
}

export function getDashboard() {
  return apiRequest("/dashboard");
}

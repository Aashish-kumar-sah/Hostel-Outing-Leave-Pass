import { apiRequest } from "./client.js";

export function login(credentials) {
  return apiRequest("/auth/login", { method: "POST", body: credentials });
}

export function register(details) {
  return apiRequest("/auth/register", { method: "POST", body: details });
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

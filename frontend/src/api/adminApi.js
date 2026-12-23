import { apiRequest } from "./client.js";

export function createStaffAccount(details) {
  return apiRequest("/admin/users", { method: "POST", body: details });
}

export async function getUsers() {
  const result = await apiRequest("/admin/users");
  return result.users;
}

export function updateUser(id, details) {
  return apiRequest(`/admin/users/${id}`, { method: "PUT", body: details });
}

export function deleteUser(id) {
  return apiRequest(`/admin/users/${id}`, { method: "DELETE" });
}

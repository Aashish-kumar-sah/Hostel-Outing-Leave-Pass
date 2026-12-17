import { apiRequest } from "./client.js";

export function createStaffAccount(details) {
  return apiRequest("/admin/users", { method: "POST", body: details });
}

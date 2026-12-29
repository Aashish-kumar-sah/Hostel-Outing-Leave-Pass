import { apiRequest } from "./client.js";

export async function getStudents() {
  const result = await apiRequest("/students");
  return Array.isArray(result) ? result : result.students;
}

export async function createStudent(details) {
  return apiRequest("/students", { method: "POST", body: details });
}

export async function updateStudent(id, details) {
  return apiRequest(`/students/${id}`, { method: "PUT", body: details });
}

export function deleteStudent(id) {
  return apiRequest(`/students/${id}`, { method: "DELETE" });
}

import { apiRequest } from "./client.js";

export async function getPasses() {
  const result = await apiRequest("/passes");
  return result.passes;
}

export async function createPass(pass) {
  const result = await apiRequest("/passes", { method: "POST", body: pass });
  return result.pass;
}

export async function updatePass(id, pass) {
  const result = await apiRequest(`/passes/${id}`, {
    method: "PUT",
    body: pass,
  });
  return result.pass;
}

export function deletePass(id) {
  return apiRequest(`/passes/${id}`, { method: "DELETE" });
}

export function attachPassFiles(id, attachments) {
  return apiRequest(`/passes/${id}/attachments`, {
    method: "POST",
    body: { attachments },
  });
}

export async function reviewPass(id, status) {
  const result = await apiRequest(`/passes/${id}/review`, {
    method: "PATCH",
    body: { status },
  });
  return result.pass;
}

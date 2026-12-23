const PASS_TYPES = new Set(["outing", "leave"]);
const REVIEW_STATUSES = new Set(["approved", "rejected"]);
const ATTACHMENT_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;

export function validatePassAttachments(attachments) {
  if (attachments === undefined) return null;
  if (!Array.isArray(attachments) || attachments.length > 3) return "A pass can have up to 3 attachments";
  for (const file of attachments) {
    if (!file || typeof file.name !== "string" || !file.name.trim() || file.name.length > 120) {
      return "Each attachment needs a filename of 120 characters or fewer";
    }
    if (!ATTACHMENT_TYPES.has(file.mimeType) || typeof file.data !== "string") {
      return "Attachments must be PDF, PNG, JPG, or WebP files";
    }
    const prefix = `data:${file.mimeType};base64,`;
    if (!file.data.startsWith(prefix) || !/^[A-Za-z0-9+/]+={0,2}$/.test(file.data.slice(prefix.length))) {
      return "An attachment has invalid file data";
    }
    if (Buffer.from(file.data.slice(prefix.length), "base64").length > MAX_ATTACHMENT_BYTES) {
      return "Each attachment must be 4 MB or smaller";
    }
  }
  return null;
}

export function validatePassInput(body) {
  const { passType, destination, reason, departureAt, expectedReturnAt } =
    body ?? {};

  if (!PASS_TYPES.has(passType)) {
    return "Pass type must be outing or leave";
  }
  if (typeof destination !== "string" || !destination.trim()) {
    return "Destination is required";
  }
  if (destination.trim().length > 200) {
    return "Destination must be 200 characters or fewer";
  }
  if (typeof reason !== "string" || reason.trim().length < 5) {
    return "Reason must be at least 5 characters";
  }
  if (reason.trim().length > 1000) {
    return "Reason must be 1000 characters or fewer";
  }
  if (
    typeof departureAt !== "string" ||
    !departureAt ||
    Number.isNaN(Date.parse(departureAt))
  ) {
    return "A valid departure time is required";
  }
  if (
    typeof expectedReturnAt !== "string" ||
    !expectedReturnAt ||
    Number.isNaN(Date.parse(expectedReturnAt))
  ) {
    return "A valid expected return time is required";
  }
  if (Date.parse(departureAt) <= Date.now()) {
    return "Departure time must be in the future";
  }
  if (Date.parse(expectedReturnAt) <= Date.parse(departureAt)) {
    return "Expected return time must be after departure";
  }
  return null;
}

export function validatePassReview(body) {
  if (!REVIEW_STATUSES.has(body?.status)) {
    return "Review status must be approved or rejected";
  }
  return null;
}

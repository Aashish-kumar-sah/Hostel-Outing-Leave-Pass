const PASS_TYPES = new Set(["outing", "leave"]);
const REVIEW_STATUSES = new Set(["approved", "rejected"]);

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

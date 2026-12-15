import assert from "node:assert/strict";
import test from "node:test";
import { validatePassInput, validatePassReview } from "./passValidator.js";

function validPass() {
  const departureAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const expectedReturnAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  return {
    passType: "outing",
    destination: "City library",
    reason: "Study group meeting",
    departureAt,
    expectedReturnAt,
  };
}

test("accepts a valid future pass request", () => {
  assert.equal(validatePassInput(validPass()), null);
});

test("rejects unsupported pass types and short reasons", () => {
  assert.match(validatePassInput({ ...validPass(), passType: "holiday" }), /Pass type/);
  assert.match(validatePassInput({ ...validPass(), reason: "Work" }), /at least 5/);
});

test("rejects past departures and returns before departure", () => {
  const past = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  assert.match(validatePassInput({ ...validPass(), departureAt: past }), /future/);

  const departureAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const expectedReturnAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  assert.match(
    validatePassInput({ ...validPass(), departureAt, expectedReturnAt }),
    /after departure/,
  );
});

test("only allows approve or reject review outcomes", () => {
  assert.equal(validatePassReview({ status: "approved" }), null);
  assert.equal(validatePassReview({ status: "rejected" }), null);
  assert.match(validatePassReview({ status: "pending" }), /approved or rejected/);
});

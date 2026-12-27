import assert from "node:assert/strict";
import test from "node:test";
import { mealUnderstandingErrorMessage } from "./meal-understanding-errors.mjs";

test("returns a recovery-focused timeout message", () => {
  const error = new Error("timeout");
  error.name = "TimeoutError";
  assert.match(mealUnderstandingErrorMessage(error), /took too long/);
  assert.match(mealUnderstandingErrorMessage(error), /description is still here/);
});

test("returns a connection-specific message for fetch failures", () => {
  assert.match(mealUnderstandingErrorMessage(new TypeError("Failed to fetch")), /could not connect/);
});

test("preserves safe, explicit server messages", () => {
  assert.equal(mealUnderstandingErrorMessage(new Error("Ahuva's AI is not enabled in this Preview environment yet.")), "Ahuva's AI is not enabled in this Preview environment yet.");
});

test("uses a stable fallback for unknown failures", () => {
  assert.match(mealUnderstandingErrorMessage(null), /temporarily unavailable/);
});

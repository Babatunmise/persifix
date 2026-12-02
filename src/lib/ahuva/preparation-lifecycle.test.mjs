import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizePreparationUseIntent,
  requiresExtendedUseHandling,
} from "./preparation-lifecycle.mjs";

test("accepts explicit one-occasion intent", () => {
  assert.equal(normalizePreparationUseIntent("single_occasion"), "single_occasion");
  assert.equal(requiresExtendedUseHandling("single_occasion"), false);
});

test("accepts explicit extended-use intent", () => {
  assert.equal(normalizePreparationUseIntent("extended_use"), "extended_use");
  assert.equal(requiresExtendedUseHandling("extended_use"), true);
});

test("preserves an undecided answer without treating it as immediate use", () => {
  assert.equal(normalizePreparationUseIntent("undecided"), "undecided");
  assert.equal(requiresExtendedUseHandling("undecided"), false);
});

test("does not infer a classification from missing or unsupported values", () => {
  assert.equal(normalizePreparationUseIntent(undefined), null);
  assert.equal(normalizePreparationUseIntent(null), null);
  assert.equal(normalizePreparationUseIntent("long_term"), null);
  assert.equal(requiresExtendedUseHandling(undefined), false);
  assert.equal(requiresExtendedUseHandling("long_term"), false);
});

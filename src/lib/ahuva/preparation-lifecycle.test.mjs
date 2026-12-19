import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizePreparationUseIntent,
  requiresExtendedUseHandling,
  shouldAskPreparationLifecycle,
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

test("asks about lifecycle only when the description signals multi-occasion intent", () => {
  assert.equal(shouldAskPreparationLifecycle("I am meal prepping rice for later"), true);
  assert.equal(shouldAskPreparationLifecycle("Cook ahead for the week"), true);
  assert.equal(shouldAskPreparationLifecycle("I want leftovers for several meals"), true);
  assert.equal(shouldAskPreparationLifecycle("Make vegetable soup for several days"), true);
  assert.equal(shouldAskPreparationLifecycle("Cook rice for 3 days"), true);
});

test("does not infer lifecycle from dish identity, cuisine, quantity or household size", () => {
  assert.equal(shouldAskPreparationLifecycle("A large pot of jollof rice"), false);
  assert.equal(shouldAskPreparationLifecycle("Rice and soup, enough for six people"), false);
  assert.equal(shouldAskPreparationLifecycle("Traditional Nigerian stew"), false);
});

test("recognises explicit day-based preparation cues without relying on batch size", () => {
  assert.equal(shouldAskPreparationLifecycle("Prepare rice for the next 3 days"), true);
  assert.equal(shouldAskPreparationLifecycle("Make soup for 2 days"), true);
  assert.equal(shouldAskPreparationLifecycle("A large pot of soup"), false);
});

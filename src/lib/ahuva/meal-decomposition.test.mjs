import test from "node:test";
import assert from "node:assert/strict";
import { createManualPreparationDraft, validateMealDecomposition } from "./meal-decomposition.mjs";

const valid = {
  message: "I understand three separate preparations.",
  preparations: [
    { name: "Rice", confidence: "high" },
    { name: "Vegetable soup", confidence: "high" },
    { name: "Grilled chicken", confidence: "high" },
  ],
  ambiguities: [],
};

test("accepts a valid multi-preparation proposal", () => {
  const result = validateMealDecomposition(valid);
  assert.equal(result.ok, true);
  assert.equal(result.value.preparations.length, 3);
});

test("rejects an empty or oversized preparation list", () => {
  assert.equal(validateMealDecomposition({ ...valid, preparations: [] }).ok, false);
  assert.equal(validateMealDecomposition({ ...valid, preparations: Array(9).fill(valid.preparations[0]) }).ok, false);
});

test("rejects duplicate preparation identities", () => {
  assert.equal(validateMealDecomposition({
    ...valid,
    preparations: [
      { name: "Rice", confidence: "high" },
      { name: " rice ", confidence: "medium" },
    ],
  }).ok, false);
});

test("rejects invalid confidence and malformed ambiguity questions", () => {
  assert.equal(validateMealDecomposition({
    ...valid,
    preparations: [{ name: "Rice", confidence: "certain" }],
  }).ok, false);
  assert.equal(validateMealDecomposition({
    ...valid,
    ambiguities: [{ description: "Chicken", question: "Separate dish?", options: ["Yes"] }],
  }).ok, false);
});

test("accepts bounded ambiguity options", () => {
  const result = validateMealDecomposition({
    ...valid,
    ambiguities: [{
      description: "The chicken may belong to the soup or be separate.",
      question: "How should I treat the chicken?",
      options: ["Part of the soup", "Separate grilled preparation"],
    }],
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.ambiguities.length, 1);
});


test("creates a manual preparation draft without guessing meal boundaries", () => {
  const result = createManualPreparationDraft("  Rice with vegetable soup and grilled chicken  ");
  assert.deepEqual(result, {
    ok: true,
    value: { preparations: [{ name: "Rice with vegetable soup and grilled chicken" }] },
  });
});

test("rejects empty and oversized manual meal descriptions", () => {
  assert.deepEqual(createManualPreparationDraft("   "), {
    ok: false,
    error: "invalid_description",
  });
  assert.deepEqual(createManualPreparationDraft("x".repeat(1_201)), {
    ok: false,
    error: "invalid_description",
  });
});

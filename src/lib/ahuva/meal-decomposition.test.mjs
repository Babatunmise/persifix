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

test("rejects invalid confidence but safely drops malformed optional ambiguity questions", () => {
  assert.equal(validateMealDecomposition({
    ...valid,
    preparations: [{ name: "Rice", confidence: "certain" }],
  }).ok, false);
  const result = validateMealDecomposition({
    ...valid,
    ambiguities: [{ description: "Chicken", question: "Separate dish?", options: ["Yes"] }],
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.ambiguities, []);
});

test("preserves valid clarification questions while dropping malformed ones", () => {
  const result = validateMealDecomposition({
    ...valid,
    ambiguities: [
      { description: "Chicken", question: "Is it separate?", options: ["Part of the soup", "Separate dish"] },
      { description: "Oil", question: "Which oil?", options: [""] },
    ],
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.ambiguities, [
    { description: "Chicken", question: "Is it separate?", options: ["Part of the soup", "Separate dish"] },
  ]);
});

test("ignores a malformed ambiguity container without losing valid meal data", () => {
  const result = validateMealDecomposition({ ...valid, ambiguities: "not-an-array" });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.ambiguities, []);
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


test("validates natural-language ingredient extraction without inventing quantities", () => {
  const result = validateMealDecomposition({
    ...valid,
    ingredients: [
      { name: "Long-grain rice", quantity: "2 cups", preparationState: "cooked" },
      { name: "Chicken", quantity: null, preparationState: null },
      { name: "Red onions", quantity: "1 large", preparationState: "raw" },
    ],
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.ingredients, [
    { name: "Long-grain rice", quantity: "2 cups", preparationState: "cooked" },
    { name: "Chicken", quantity: null },
    { name: "Red onions", quantity: "1 large", preparationState: "raw" },
  ]);
});

test("rejects invented or invalid ingredient quantities and preparation states", () => {
  assert.equal(validateMealDecomposition({
    ...valid,
    ingredients: [{ name: "Rice", quantity: "", preparationState: null }],
  }).ok, false);
  assert.equal(validateMealDecomposition({
    ...valid,
    ingredients: [{ name: "Rice", quantity: null, preparationState: "boiled-ish" }],
  }).ok, false);
});

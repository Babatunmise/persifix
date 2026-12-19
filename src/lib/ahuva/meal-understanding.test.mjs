import assert from "node:assert/strict";
import test from "node:test";
import {
  createSharedIngredientAssignments,
  identifyPreparations,
  splitPreparationName,
} from "./meal-understanding.mjs";

test("recognises a meal with comma-separated dishes and a clear final preparation", () => {
  assert.deepEqual(
    identifyPreparations("Jollof rice, vegetable soup and grilled chicken"),
    ["Jollof rice", "vegetable soup", "grilled chicken"],
  );
});

test("keeps compound dishes together", () => {
  assert.deepEqual(identifyPreparations("Rice and beans"), ["Rice and beans"]);
  assert.deepEqual(
    identifyPreparations("Macaroni and cheese"),
    ["Macaroni and cheese"],
  );
});

test("separates two clearly named cooking preparations", () => {
  assert.deepEqual(
    identifyPreparations("Grilled chicken and roasted vegetables"),
    ["Grilled chicken", "roasted vegetables"],
  );
});

test("supports semicolon and newline boundaries", () => {
  assert.deepEqual(
    identifyPreparations("Soup; rice\nSteamed fish"),
    ["Soup", "rice", "Steamed fish"],
  );
});

test("preserves ambiguous conjunctions for user review", () => {
  assert.deepEqual(
    identifyPreparations("Rice and beans and grilled chicken"),
    ["Rice and beans", "grilled chicken"],
  );
  assert.deepEqual(splitPreparationName("Rice and beans"), [
    "Rice",
    "beans",
  ]);
});

test("does not invent preparations from empty input", () => {
  assert.deepEqual(identifyPreparations("  ;, \n "), []);
  assert.equal(splitPreparationName("Rice"), null);
});


test("creates independent uses when one ingredient is shared across preparations", () => {
  assert.deepEqual(
    createSharedIngredientAssignments("  olive oil  ", ["rice", "soup"]),
    [
      { preparationId: "rice", name: "olive oil", amount: "" },
      { preparationId: "soup", name: "olive oil", amount: "" },
    ],
  );
});

test("deduplicates preparation targets without merging their ingredient uses", () => {
  assert.deepEqual(
    createSharedIngredientAssignments("salt", ["rice", "rice", "soup"]),
    [
      { preparationId: "rice", name: "salt", amount: "" },
      { preparationId: "soup", name: "salt", amount: "" },
    ],
  );
});

test("does not create a shared assignment for fewer than two preparations", () => {
  assert.deepEqual(createSharedIngredientAssignments("salt", ["rice"]), []);
  assert.deepEqual(createSharedIngredientAssignments("salt", []), []);
  assert.deepEqual(createSharedIngredientAssignments("   ", ["rice", "soup"]), []);
});

test("separates clearly named dish preparations while preserving compound dishes", () => {
  assert.deepEqual(
    identifyPreparations("Jollof rice and tomato chicken soup"),
    ["Jollof rice", "tomato chicken soup"],
  );
  assert.deepEqual(
    identifyPreparations("Rice and beans"),
    ["Rice and beans"],
  );
  assert.deepEqual(
    identifyPreparations("Macaroni and cheese"),
    ["Macaroni and cheese"],
  );
});

test("accepts representative meal names from different cuisines without region-specific routing", () => {
  for (const meal of [
    "Pasta alla norma",
    "Vegetable stir-fry",
    "Chicken tikka masala",
    "Fish tacos",
    "Jollof rice",
  ]) {
    assert.deepEqual(identifyPreparations(meal), [meal]);
  }
});

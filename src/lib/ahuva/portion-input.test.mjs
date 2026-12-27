import assert from "node:assert/strict";
import test from "node:test";
import { matchFoodPortionLabel, parseHouseholdPortionInput } from "./portion-input.mjs";

test("parses explicit metric household measures, fractions and count measures", () => {
  assert.deepEqual(parseHouseholdPortionInput("2 metric cups"), {
    status: "parsed",
    amount: 2,
    unitCode: "cup_metric",
    unitName: "metric cup (250 mL)",
    descriptor: "",
    originalText: "2 metric cups",
  });
  assert.equal(parseHouseholdPortionInput("½ metric tbsp").amount, 0.5);
  assert.equal(parseHouseholdPortionInput("1 US cup").unitCode, "cup_us");
  assert.equal(parseHouseholdPortionInput("3 pieces").unitCode, "piece");
  assert.equal(parseHouseholdPortionInput("250 ml").unitCode, "ml");
  assert.equal(parseHouseholdPortionInput("1 medium").unitCode, "each");
});

test("requires clarification for household measures without a specified standard", () => {
  const cup = parseHouseholdPortionInput("2 cups");
  assert.equal(cup.status, "ambiguous_unit");
  assert.deepEqual(cup.candidates.map((item) => item.unitCode), ["cup_metric", "cup_us"]);

  const tablespoon = parseHouseholdPortionInput("1 tbsp");
  assert.equal(tablespoon.status, "ambiguous_unit");
  assert.deepEqual(tablespoon.candidates.map((item) => item.unitCode), ["tbsp_metric", "tbsp_us"]);

  const teaspoon = parseHouseholdPortionInput("½ teaspoon");
  assert.equal(teaspoon.status, "ambiguous_unit");
  assert.deepEqual(teaspoon.candidates.map((item) => item.unitCode), ["tsp_metric", "tsp_us"]);
});

test("does not guess unsupported or unquantified units", () => {
  assert.equal(parseHouseholdPortionInput("a handful").status, "not_a_portion");
  assert.equal(parseHouseholdPortionInput("2 handfuls").status, "unsupported");
  assert.equal(parseHouseholdPortionInput("0 cups").status, "blocked");
});

test("matches exact food-specific portions and prefers a more specific descriptor", () => {
  const portions = [
    { id: "plain", unitCode: "cup_metric", portionLabel: "1 cup", quantity: 1, massGrams: 150 },
    { id: "chopped", unitCode: "cup_metric", portionLabel: "1 cup chopped", quantity: 1, massGrams: 130 },
  ];
  const result = matchFoodPortionLabel({
    quantityText: "2 metric cups",
    ingredientName: "chopped onions",
    portions,
  });
  assert.equal(result.status, "matched");
  assert.equal(result.portion.id, "chopped");
});

test("does not choose between equally specific portion definitions", () => {
  const result = matchFoodPortionLabel({
    quantityText: "1 metric cup",
    ingredientName: "rice",
    portions: [
      { id: "a", unitCode: "cup_metric", portionLabel: "1 cup", quantity: 1, massGrams: 150 },
      { id: "b", unitCode: "cup_metric", portionLabel: "2 cups", quantity: 2, massGrams: 300 },
    ],
  });
  assert.equal(result.status, "ambiguous");
});

test("requires exact food-specific unit code", () => {
  const result = matchFoodPortionLabel({
    quantityText: "1 US cup",
    ingredientName: "rice",
    portions: [{ id: "a", unitCode: "cup_metric", portionLabel: "1 cup", quantity: 1, massGrams: 150 }],
  });
  assert.equal(result.status, "not_found");
});

test("matches plural count measures to singular source labels", () => {
  const result = matchFoodPortionLabel({
    quantityText: "2 slices",
    ingredientName: "wholegrain bread slices",
    portions: [
      { id: "slice", unitCode: "piece", portionLabel: "1 slice", quantity: 1, massGrams: 32 },
    ],
  });
  assert.equal(result.status, "matched");
  assert.equal(result.portion.id, "slice");
});

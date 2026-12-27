import assert from "node:assert/strict";
import test from "node:test";
import { matchFoodPortionLabel, parseHouseholdPortionInput } from "./portion-input.mjs";

test("parses metric household measures, fractions and count measures", () => {
  assert.deepEqual(parseHouseholdPortionInput("2 cups"), {
    status: "parsed",
    amount: 2,
    unitCode: "cup_metric",
    unitName: "metric cup (250 mL)",
    descriptor: "",
    originalText: "2 cups",
  });
  assert.equal(parseHouseholdPortionInput("½ tbsp").amount, 0.5);
  assert.equal(parseHouseholdPortionInput("1 US cup").unitCode, "cup_us");
  assert.equal(parseHouseholdPortionInput("3 pieces").unitCode, "piece");
  assert.equal(parseHouseholdPortionInput("250 ml").unitCode, "ml");
  assert.equal(parseHouseholdPortionInput("1 medium").unitCode, "each");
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
    quantityText: "2 cups",
    ingredientName: "chopped onions",
    portions,
  });
  assert.equal(result.status, "matched");
  assert.equal(result.portion.id, "chopped");
});

test("does not choose between equally specific portion definitions", () => {
  const result = matchFoodPortionLabel({
    quantityText: "1 cup",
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

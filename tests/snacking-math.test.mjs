import test from "node:test";
import assert from "node:assert/strict";
import { calculateSnackReview } from "../src/lib/snacking-math.ts";

test("scales per-serving label values to multiple servings", () => {
  assert.deepEqual(calculateSnackReview({
    basis: "serving",
    servingSizeGrams: 30,
    servingsPlanned: 2,
    plannedPortionGrams: null,
    sodiumMgPerBasis: 120,
    saltGramsPerBasis: null,
    saturatedFatGramsPerBasis: 1.5,
    fibreGramsPerBasis: 2,
  }), {
    portionGrams: 60,
    sodiumMg: 240,
    sodiumFromSalt: false,
    saturatedFatGrams: 3,
    fibreGrams: 4,
  });
});

test("scales per-100-g values to the planned portion", () => {
  assert.deepEqual(calculateSnackReview({
    basis: "100g",
    servingSizeGrams: null,
    servingsPlanned: null,
    plannedPortionGrams: 45,
    sodiumMgPerBasis: 400,
    saltGramsPerBasis: null,
    saturatedFatGramsPerBasis: 3,
    fibreGramsPerBasis: 5,
  }), {
    portionGrams: 45,
    sodiumMg: 180,
    sodiumFromSalt: false,
    saturatedFatGrams: 1.35,
    fibreGrams: 2.25,
  });
});

test("converts salt to sodium when the label does not provide sodium", () => {
  const result = calculateSnackReview({
    basis: "100g",
    servingSizeGrams: null,
    servingsPlanned: null,
    plannedPortionGrams: 50,
    sodiumMgPerBasis: null,
    saltGramsPerBasis: 1.5,
    saturatedFatGramsPerBasis: null,
    fibreGramsPerBasis: null,
  });

  assert.equal(result?.sodiumMg, 300);
  assert.equal(result?.sodiumFromSalt, true);
  assert.equal(result?.saturatedFatGrams, null);
  assert.equal(result?.fibreGrams, null);
});

test("uses directly printed sodium when both sodium and salt are supplied", () => {
  const result = calculateSnackReview({
    basis: "serving",
    servingSizeGrams: 25,
    servingsPlanned: 1,
    plannedPortionGrams: null,
    sodiumMgPerBasis: 80,
    saltGramsPerBasis: 1,
    saturatedFatGramsPerBasis: null,
    fibreGramsPerBasis: null,
  });

  assert.equal(result?.sodiumMg, 80);
  assert.equal(result?.sodiumFromSalt, false);
});

test("does not calculate a per-serving portion without a valid declared serving size", () => {
  const result = calculateSnackReview({
    basis: "serving",
    servingSizeGrams: null,
    servingsPlanned: 1,
    plannedPortionGrams: null,
    sodiumMgPerBasis: 100,
    saltGramsPerBasis: null,
    saturatedFatGramsPerBasis: null,
    fibreGramsPerBasis: null,
  });

  assert.equal(result, null);
});

test("does not invent missing nutrient values", () => {
  const result = calculateSnackReview({
    basis: "100g",
    servingSizeGrams: null,
    servingsPlanned: null,
    plannedPortionGrams: 30,
    sodiumMgPerBasis: null,
    saltGramsPerBasis: null,
    saturatedFatGramsPerBasis: null,
    fibreGramsPerBasis: null,
  });

  assert.deepEqual(result, {
    portionGrams: 30,
    sodiumMg: null,
    sodiumFromSalt: false,
    saturatedFatGrams: null,
    fibreGrams: null,
  });
});

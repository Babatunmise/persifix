import assert from "node:assert/strict";
import test from "node:test";
import { convertFoodPortionToEdibleMass } from "./food-portions.mjs";

const source = {
  id: "cnf-2026",
  version: "2026",
  useStatus: "approved",
  permittedStorage: true,
  permittedRedistribution: true,
  importStatus: "completed",
};
const portion = {
  foodId: "cooked-rice",
  sourceId: "cnf-2026",
  quantity: 1,
  unitCode: "cup_us",
  massGrams: 158,
  confidenceClass: "high",
  method: "source_defined_measure",
};

test("converts a food-specific exact household portion to edible grams", () => {
  const result = convertFoodPortionToEdibleMass({
    foodId: "cooked-rice",
    amount: 2,
    unitCode: "cup_us",
    portion,
    source,
  });
  assert.equal(result.status, "converted");
  assert.equal(result.conversion.massGrams, 316);
  assert.equal(result.conversion.confidence, "high");
});

test("does not apply a portion to another food or another unit", () => {
  assert.equal(convertFoodPortionToEdibleMass({
    foodId: "raw-rice", amount: 1, unitCode: "cup_us", portion, source,
  }).status, "blocked");
  assert.equal(convertFoodPortionToEdibleMass({
    foodId: "cooked-rice", amount: 1, unitCode: "tbsp_us", portion, source,
  }).status, "blocked");
});

test("requires an approved, redistributable source", () => {
  const result = convertFoodPortionToEdibleMass({
    foodId: "cooked-rice",
    amount: 1,
    unitCode: "cup_us",
    portion,
    source: { ...source, permittedRedistribution: false },
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("portion_source_not_approved_for_use"));
});

test("does not use portions without an explicit edible mass", () => {
  const result = convertFoodPortionToEdibleMass({
    foodId: "cooked-rice",
    amount: 1,
    unitCode: "cup_us",
    portion: { ...portion, massGrams: null },
    source,
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("source_portion_mass_unavailable"));
});

test("requires confirmation before using a moderate-confidence conversion", () => {
  const moderate = { ...portion, confidenceClass: "moderate" };
  const result = convertFoodPortionToEdibleMass({
    foodId: "cooked-rice", amount: 1, unitCode: "cup_us", portion: moderate, source,
  });
  assert.equal(result.status, "confirmation_required");
  assert.equal(result.estimate.massGrams, 158);
  assert.equal(result.estimate.requiresUserConfirmation, true);
  const confirmed = convertFoodPortionToEdibleMass({
    foodId: "cooked-rice", amount: 1, unitCode: "cup_us", portion: moderate, source,
    confirmModerateEstimate: true,
  });
  assert.equal(confirmed.status, "converted");
  assert.equal(confirmed.conversion.userConfirmedEstimate, true);
});

test("blocks limited and unrated source portions", () => {
  for (const confidenceClass of ["limited", "unrated"]) {
    const result = convertFoodPortionToEdibleMass({
      foodId: "cooked-rice",
      amount: 1,
      unitCode: "cup_us",
      portion: { ...portion, confidenceClass },
      source,
    });
    assert.equal(result.status, "blocked");
    assert.ok(result.issues.includes("source_portion_confidence_too_low"));
  }
});

test("rejects generic volume conversion when no food-specific portion exists", () => {
  const result = convertFoodPortionToEdibleMass({
    foodId: "unknown-food",
    amount: 1,
    unitCode: "cup_us",
    portion: null,
    source,
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("food_specific_portion_required"));
});

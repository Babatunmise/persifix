import assert from "node:assert/strict";
import test from "node:test";
import { validateFoodRecordMatch } from "./food-record-matching.mjs";

const source = {
  id: "source-a",
  version: "2026.1",
  license: "CC0",
  attribution: "Source attribution",
  commercialUseApproved: true,
};

const foodIdentity = {
  id: "ingredient-tomato",
  type: "ingredient",
  canonicalName: "Tomato",
  origin: "user_entered",
};

const foodRecord = {
  foodId: "food-record-tomato-cooked",
  sourceFoodId: "source-tomato-cooked",
  foodName: "Tomato, cooked",
  preparationState: "cooked",
  source,
};

test("accepts an explicit user-confirmed ingredient record match with exact preparation state", () => {
  const result = validateFoodRecordMatch({
    foodIdentity,
    foodRecord,
    preparationState: "cooked",
    userConfirmed: true,
  });
  assert.equal(result.status, "matched");
  assert.equal(result.match.ingredientIdentityId, "ingredient-tomato");
  assert.equal(result.match.foodId, "food-record-tomato-cooked");
  assert.equal(result.match.sourceVersion, "2026.1");
});

test("blocks a match until the user confirms it", () => {
  const result = validateFoodRecordMatch({
    foodIdentity,
    foodRecord,
    preparationState: "cooked",
    userConfirmed: false,
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("food_record_match_requires_user_confirmation"));
});

test("blocks preparation-state mismatch rather than substituting raw or cooked records", () => {
  const result = validateFoodRecordMatch({
    foodIdentity,
    foodRecord,
    preparationState: "raw",
    userConfirmed: true,
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("food_record_preparation_state_mismatch"));
  assert.ok(result.issues.includes("explicit_ingredient_preparation_state_required") === false);
});

test("blocks sources without explicit commercial-use approval", () => {
  const result = validateFoodRecordMatch({
    foodIdentity,
    foodRecord: { ...foodRecord, source: { ...source, commercialUseApproved: false } },
    preparationState: "cooked",
    userConfirmed: true,
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("food_record_source_commercial_use_not_approved"));
});

test("requires exact source, record and version for catalogue identities", () => {
  const result = validateFoodRecordMatch({
    foodIdentity: {
      ...foodIdentity,
      origin: "catalog",
      sourceRef: { sourceId: "source-b", recordId: "other-record", version: "2025.1" },
    },
    foodRecord,
    preparationState: "cooked",
    userConfirmed: true,
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("catalog_identity_source_mismatch"));
  assert.ok(result.issues.includes("catalog_identity_record_mismatch"));
  assert.ok(result.issues.includes("catalog_identity_version_mismatch"));
});

test("rejects invalid preparation states and dish identities", () => {
  const invalidState = validateFoodRecordMatch({
    foodIdentity,
    foodRecord,
    preparationState: "unknown",
    userConfirmed: true,
  });
  assert.equal(invalidState.status, "blocked");
  assert.ok(invalidState.issues.includes("explicit_ingredient_preparation_state_required"));

  const dishIdentity = validateFoodRecordMatch({
    foodIdentity: { ...foodIdentity, type: "dish" },
    foodRecord,
    preparationState: "cooked",
    userConfirmed: true,
  });
  assert.equal(dishIdentity.status, "blocked");
  assert.ok(dishIdentity.issues.includes("food_record_match_requires_ingredient_identity"));
});

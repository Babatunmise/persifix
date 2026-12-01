import assert from "node:assert/strict";
import test from "node:test";
import {
  validateFoodIdentity,
  validateIngredientUse,
  validatePreparation,
} from "./food-identity.mjs";

test("accepts a user-entered ingredient without requiring a catalogue", () => {
  assert.deepEqual(
    validateFoodIdentity({
      id: "ingredient-1",
      type: "ingredient",
      canonicalName: "leafy greens",
      origin: "user_entered",
    }),
    { valid: true, issues: [] },
  );
});

test("preserves multilingual and regional names without forcing a default locale", () => {
  const result = validateFoodIdentity({
    id: "ingredient-2",
    type: "ingredient",
    canonicalName: "cassava leaves",
    origin: "user_entered",
    names: [
      { name: "cassava leaves", language: "en", region: "global" },
      { name: "pondu", language: "ln", region: "Central Africa" },
    ],
  });
  assert.equal(result.valid, true);
});

test("requires traceable source identity for catalogue-backed food records", () => {
  const missingSource = validateFoodIdentity({
    id: "ingredient-3",
    type: "ingredient",
    canonicalName: "oats",
    origin: "catalog",
  });
  assert.equal(missingSource.valid, false);
  assert.ok(missingSource.issues.includes("catalog_source_reference_required"));

  const traceable = validateFoodIdentity({
    id: "ingredient-3",
    type: "ingredient",
    canonicalName: "oats",
    origin: "catalog",
    sourceRef: { sourceId: "source-a", recordId: "food-123", version: "2026.1" },
  });
  assert.equal(traceable.valid, true);
});

test("requires variants to retain their base identity and distinguishing descriptor", () => {
  const result = validateFoodIdentity({
    id: "ingredient-4",
    type: "ingredient",
    canonicalName: "red lentils",
    origin: "user_entered",
    variant: { baseFoodId: "lentils", descriptor: "red, split and hulled" },
  });
  assert.equal(result.valid, true);
});

test("keeps dish identity separate from an explicit preparation and state", () => {
  const dish = validateFoodIdentity({
    id: "dish-1",
    type: "dish",
    canonicalName: "vegetable stew",
    origin: "user_entered",
  });
  const preparation = validatePreparation({
    id: "prep-1",
    dishId: "dish-1",
    name: "slow-cooked vegetable stew",
    preparationState: "cooked",
  });
  assert.equal(dish.valid, true);
  assert.equal(preparation.valid, true);
});

test("rejects preparation records without an explicit preparation state", () => {
  const result = validatePreparation({
    id: "prep-1",
    dishId: "dish-1",
    name: "vegetable stew",
  });
  assert.equal(result.valid, false);
  assert.ok(result.issues.includes("explicit_preparation_state_required"));
});

test("preserves suggested, selected and used ingredient states as distinct", () => {
  for (const state of ["suggested", "selected", "used"]) {
    const result = validateIngredientUse({
      id: `use-${state}`,
      ingredientId: "ingredient-1",
      preparationId: "prep-1",
      state,
    });
    assert.equal(result.valid, true);
  }
});

test("accepts an explicit preparation state on an ingredient use", () => {
  assert.equal(validateIngredientUse({
    id: "use-1", ingredientId: "ingredient-1", preparationId: "prep-1",
    state: "selected", preparationState: "cooked",
  }).valid, true);
});

test("rejects unsupported ingredient preparation states without requiring one", () => {
  const missing = validateIngredientUse({ id: "use-1", ingredientId: "ingredient-1", preparationId: "prep-1", state: "selected" });
  const invalid = validateIngredientUse({ id: "use-2", ingredientId: "ingredient-1", preparationId: "prep-1", state: "selected", preparationState: "unknown" });
  assert.equal(missing.valid, true);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.issues.includes("ingredient_use_preparation_state_invalid"));
});

test("does not require or invent an ingredient amount", () => {
  const result = validateIngredientUse({
    id: "use-1",
    ingredientId: "ingredient-1",
    preparationId: "prep-1",
    state: "selected",
  });
  assert.equal(result.valid, true);
});

test("validates explicit ingredient amounts when supplied", () => {
  assert.equal(validateIngredientUse({
    id: "use-1",
    ingredientId: "ingredient-1",
    preparationId: "prep-1",
    state: "used",
    amount: { value: 25, unit: "g" },
  }).valid, true);

  assert.equal(validateIngredientUse({
    id: "use-2",
    ingredientId: "ingredient-1",
    preparationId: "prep-1",
    state: "used",
    amount: { value: 0, unit: "g" },
  }).valid, false);
});

test("rejects conflated or incomplete identity and use states", () => {
  assert.equal(validateFoodIdentity({ id: "x", type: "recipe", canonicalName: "x", origin: "user_entered" }).valid, false);
  assert.equal(validateIngredientUse({ id: "x", ingredientId: "y", preparationId: "z", state: "consumed" }).valid, false);
});

import assert from "node:assert/strict";
import test from "node:test";
import { validateFoodCompositionRecord } from "./food-composition.mjs";
import { calculateMealNutrients } from "./pot-math.mjs";

function foodRecord(foodId, {
  sodium = 0,
  sodiumUnit = "mg",
  preparationState = "cooked",
  commercialUseApproved = true,
  valueType = "analytical",
  nutrients = null,
} = {}) {
  return {
    foodId,
    foodName: foodId,
    preparationState,
    source: {
      id: "test-source",
      name: "Test source",
      version: "1.0",
      license: "Test licence record",
      attribution: "Test attribution",
      commercialUseApproved,
    },
    nutrients: nutrients ?? [{
      nutrientId: "sodium",
      value: sodium,
      unit: sodiumUnit,
      basis: "per_100g_edible",
      valueType,
    }],
  };
}

function use(id, record, edibleMassGrams = 100, preparationState = "cooked") {
  return { id, foodRecord: record, edibleMassGrams, preparationState };
}

test("validates explicit food identity, preparation, nutrient basis and provenance", () => {
  assert.deepEqual(
    validateFoodCompositionRecord(foodRecord("cooked-lentils")),
    { valid: true, issues: [] },
  );
});

test("calculates reproducible nutrient amounts from known edible gram weights", () => {
  const result = calculateMealNutrients({
    ingredientUses: [
      use("lentils", foodRecord("lentils", { sodium: 120 }), 50),
      use("tomatoes", foodRecord("tomatoes", { sodium: 40 }), 100),
    ],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "complete");
  assert.equal(result.massBasis, "edible_grams");
  assert.equal(result.nutrients[0].total, 100);
  assert.equal(result.nutrients[0].unit, "mg");
  assert.equal(result.nutrients[0].contributions[0].amount, 60);
  assert.equal(result.nutrients[0].contributions[1].amount, 40);
});

test("does not treat a missing nutrient as zero or present a partial subtotal as a total", () => {
  const withoutSodium = foodRecord("plain-rice", {
    nutrients: [{
      nutrientId: "fibre",
      value: 1.2,
      unit: "g",
      basis: "per_100g_edible",
      valueType: "analytical",
    }],
  });
  const result = calculateMealNutrients({
    ingredientUses: [
      use("rice", withoutSodium, 100),
      use("beans", foodRecord("beans", { sodium: 20 }), 100),
    ],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrients[0].status, "incomplete");
  assert.equal(result.nutrients[0].total, null);
  assert.equal(result.nutrients[0].knownSubtotal, 20);
  assert.equal(result.nutrients[0].knownSubtotalIsPartial, true);
  assert.deepEqual(result.nutrients[0].missingIngredientUseIds, ["rice"]);
});

test("refuses to add values expressed in different units", () => {
  const result = calculateMealNutrients({
    ingredientUses: [
      use("one", foodRecord("one", { sodium: 10, sodiumUnit: "mg" })),
      use("two", foodRecord("two", { sodium: 1, sodiumUnit: "g" })),
    ],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrients[0].total, null);
  assert.equal(result.nutrients[0].issue, "mixed_units_require_source_adapter_normalisation");
});

test("blocks records whose commercial-use approval is not confirmed", () => {
  const result = calculateMealNutrients({
    ingredientUses: [use("rice", foodRecord("rice", { commercialUseApproved: false }))],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "blocked");
  assert.ok(result.details.some((item) => item.issue === "source_commercial_use_not_approved"));
});

test("blocks unknown, zero or invalid edible mass instead of inferring quantity", () => {
  for (const mass of [undefined, 0, -5, Number.NaN]) {
    const result = calculateMealNutrients({
      ingredientUses: [{
        id: "rice",
        foodRecord: foodRecord("rice"),
        edibleMassGrams: mass,
        preparationState: "cooked",
      }],
      nutrientIds: ["sodium"],
    });
    assert.equal(result.status, "blocked");
  }
});

test("blocks a food composition record whose preparation state does not match the ingredient use", () => {
  const result = calculateMealNutrients({
    ingredientUses: [use("rice", foodRecord("raw-rice", { preparationState: "raw" }), 100, "cooked")],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "blocked");
  assert.ok(result.details.some((item) => item.issue === "food_preparation_state_mismatch"));
});

test("preserves estimated provenance in the result rather than hiding it", () => {
  const result = calculateMealNutrients({
    ingredientUses: [use("rice", foodRecord("rice", { valueType: "estimated" }), 100)],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "complete");
  assert.deepEqual(result.nutrients[0].valueTypes, ["estimated"]);
});

test("rejects invalid or duplicate nutrient records", () => {
  const record = foodRecord("rice", {
    nutrients: [
      { nutrientId: "sodium", value: 1, unit: "mg", basis: "per_100g_edible", valueType: "analytical" },
      { nutrientId: "sodium", value: 2, unit: "mg", basis: "per_100g_edible", valueType: "analytical" },
    ],
  });
  const validation = validateFoodCompositionRecord(record);
  assert.equal(validation.valid, false);
  assert.ok(validation.issues.includes("duplicate_nutrient_id:sodium"));
});

test("blocks empty meal input and invalid nutrient requests", () => {
  assert.equal(calculateMealNutrients({ ingredientUses: [], nutrientIds: ["sodium"] }).status, "blocked");
  assert.equal(calculateMealNutrients({ ingredientUses: [use("rice", foodRecord("rice"))], nutrientIds: [] }).status, "blocked");
});

test("does not imply a zero nutrient value when every ingredient value is missing", () => {
  const result = calculateMealNutrients({
    ingredientUses: [
      use("rice", foodRecord("rice", { nutrients: [{
        nutrientId: "fibre", value: 1, unit: "g", basis: "per_100g_edible", valueType: "analytical",
      }] })),
      use("fish", foodRecord("fish", { nutrients: [{
        nutrientId: "protein", value: 20, unit: "g", basis: "per_100g_edible", valueType: "analytical",
      }] })),
    ],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrients[0].total, null);
  assert.equal(result.nutrients[0].knownSubtotal, null);
  assert.equal(result.nutrients[0].knownSubtotalIsPartial, true);
  assert.equal(result.nutrients[0].missingIngredientUseIds.length, 2);
});

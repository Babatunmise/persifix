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
  confidenceClass = "high",
  nutrients = null,
  nutrientId = "sodium",
  dimension = "mass",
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
      nutrientId,
      value: sodium,
      unit: sodiumUnit,
      dimension,
      basis: "per_100g_edible",
      valueType,
      confidenceClass,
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
      dimension: "mass",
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

test("normalises compatible mass units before adding values", () => {
  const result = calculateMealNutrients({
    ingredientUses: [
      use("one", foodRecord("one", { sodium: 10, sodiumUnit: "mg" })),
      use("two", foodRecord("two", { sodium: 1, sodiumUnit: "g" })),
    ],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "complete");
  assert.equal(result.nutrients[0].total, 1010);
  assert.equal(result.nutrients[0].unit, "mg");
  assert.equal(result.nutrients[0].contributions[1].sourceUnit, "g");
  assert.equal(result.nutrients[0].contributions[1].amount, 1000);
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
      { nutrientId: "sodium", value: 1, unit: "mg", dimension: "mass", basis: "per_100g_edible", valueType: "analytical" },
      { nutrientId: "sodium", value: 2, unit: "mg", dimension: "mass", basis: "per_100g_edible", valueType: "analytical" },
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
        nutrientId: "fibre", value: 1, unit: "g", dimension: "mass", basis: "per_100g_edible", valueType: "analytical",
      }] })),
      use("fish", foodRecord("fish", { nutrients: [{
        nutrientId: "protein", value: 20, unit: "g", dimension: "mass", basis: "per_100g_edible", valueType: "analytical",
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

test("normalises energy values from kilojoules to kilocalories", () => {
  const result = calculateMealNutrients({
    ingredientUses: [
      use("rice", foodRecord("rice", {
        sodium: 418.4,
        sodiumUnit: "kJ",
        nutrientId: "energy",
        dimension: "energy",
      }), 100),
    ],
    nutrientIds: ["energy"],
  });

  assert.equal(result.status, "complete");
  assert.equal(result.nutrients[0].unit, "kcal");
  assert.ok(Math.abs(result.nutrients[0].total - 100) < 1e-10);
});

test("does not convert volume units into nutrient mass", () => {
  const result = calculateMealNutrients({
    ingredientUses: [
      use("rice", foodRecord("rice", { sodium: 10, sodiumUnit: "ml" })),
    ],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrients[0].total, null);
  assert.deepEqual(result.nutrients[0].unsupportedUnitIngredientUseIds, ["rice"]);
});

test("preserves CNF source metadata and refuses provisional nutrient totals", () => {
  const provisional = foodRecord("provisional-food", {
    sodium: 15,
    valueType: "provisional",
  });
  provisional.nutrients[0].sourceCode = 5;
  provisional.nutrients[0].sourceDescription = "Provisional";
  provisional.nutrients[0].observations = 4;
  provisional.nutrients[0].standardError = 1.2;
  provisional.nutrients[0].lastUpdatedAt = "2026-05-08";

  const result = calculateMealNutrients({
    ingredientUses: [use("food", provisional, 100)],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrients[0].total, null);
  assert.equal(result.nutrients[0].issue, "nutrient_source_quality_requires_review");
  assert.deepEqual(result.nutrients[0].qualityReviewIngredientUseIds, ["food"]);
  assert.equal(result.nutrients[0].contributions[0].sourceCode, 5);
  assert.equal(result.nutrients[0].contributions[0].observations, 4);
  assert.equal(result.nutrients[0].contributions[0].standardError, 1.2);
  assert.equal(result.nutrients[0].contributions[0].lastUpdatedAt, "2026-05-08");
});

test("does not treat an assumed-zero nutrient as a verified zero in meal totals", () => {
  const assumedZero = foodRecord("assumed-zero-food", {
    sodium: 0,
    valueType: "assumed_zero",
  });
  const result = calculateMealNutrients({
    ingredientUses: [use("food", assumedZero, 100)],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrients[0].total, null);
  assert.equal(result.nutrients[0].issue, "nutrient_source_quality_requires_review");
});

test("rejects an assumed-zero source record if the published value is not zero", () => {
  const invalid = foodRecord("invalid-assumed-zero", {
    sodium: 5,
    valueType: "assumed_zero",
  });
  const result = calculateMealNutrients({
    ingredientUses: [use("food", invalid, 100)],
    nutrientIds: ["sodium"],
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.details.some((item) => item.issue === "assumed_zero_source_must_have_zero_value"));
});

test("blocks industry values with incomplete documentation and survey-only legacy values", () => {
  for (const valueType of ["industry_unverified", "survey_legacy"]) {
    const record = foodRecord(`restricted-${valueType}`, {
      sodium: 20,
      valueType,
    });
    const result = calculateMealNutrients({
      ingredientUses: [use("food", record, 100)],
      nutrientIds: ["sodium"],
    });
    assert.equal(result.status, "incomplete", valueType);
    assert.equal(result.nutrients[0].total, null, valueType);
    assert.equal(result.nutrients[0].issue, "nutrient_source_quality_requires_review", valueType);
  }
});

test("retains external-reference provenance while labelling the total", () => {
  const external = foodRecord("external-reference-food", {
    sodium: 80,
    valueType: "external_reference",
  });
  const result = calculateMealNutrients({
    ingredientUses: [use("food", external, 100)],
    nutrientIds: ["sodium"],
  });
  assert.equal(result.status, "complete");
  assert.equal(result.nutrients[0].total, 80);
  assert.equal(result.nutrients[0].quality, "external_reference");
});

test("labels declared and literature-derived values as estimates", () => {
  for (const valueType of ["label_declared", "literature_derived", "regulatory_adjusted"]) {
    const record = foodRecord(`estimated-${valueType}`, {
      sodium: 45,
      valueType,
    });
    const result = calculateMealNutrients({
      ingredientUses: [use("food", record, 100)],
      nutrientIds: ["sodium"],
    });
    assert.equal(result.status, "complete", valueType);
    assert.equal(result.nutrients[0].quality, "derived_or_estimated", valueType);
  }
});


test("blocks limited-confidence nutrient values and preserves moderate confidence", () => {
  const limited = foodRecord("limited-food", { sodium: 40, confidenceClass: "limited" });
  const limitedResult = calculateMealNutrients({
    ingredientUses: [use("limited", limited, 100)],
    nutrientIds: ["sodium"],
  });
  assert.equal(limitedResult.status, "incomplete");
  assert.equal(limitedResult.nutrients[0].total, null);
  assert.deepEqual(limitedResult.nutrients[0].confidenceReviewIngredientUseIds, ["limited"]);

  const moderate = foodRecord("moderate-food", { sodium: 40, confidenceClass: "moderate" });
  const moderateResult = calculateMealNutrients({
    ingredientUses: [use("moderate", moderate, 100)],
    nutrientIds: ["sodium"],
  });
  assert.equal(moderateResult.status, "complete");
  assert.equal(moderateResult.nutrients[0].total, 40);
  assert.equal(moderateResult.nutrients[0].contributions[0].confidenceClass, "moderate");
});

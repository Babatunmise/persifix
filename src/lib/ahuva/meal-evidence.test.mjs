import assert from "node:assert/strict";
import test from "node:test";
import { buildMealEvidence } from "./meal-evidence.mjs";

function foodRecord(foodId, { preparationState = "cooked", commercialUseApproved = true, nutrients = null } = {}) {
  return {
    foodId,
    foodName: foodId,
    sourceFoodSourceDescription: "CNF food source: underlying USDA reference with no changes",
    preparationState,
    source: {
      id: "source-a",
      name: "Reference source",
      version: "1.0",
      license: "CC0",
      attribution: "Reference source",
      commercialUseApproved,
    },
    nutrients: nutrients ?? [{
      nutrientId: "sodium",
      value: 20,
      unit: "mg",
      dimension: "mass",
      basis: "per_100g_edible",
      valueType: "analytical",
    }],
  };
}

function calculation(status = "complete", total = 20) {
  return {
    status,
    nutrients: [{
      nutrientId: "sodium",
      status: status === "complete" ? "complete" : "incomplete",
      total: status === "complete" ? total : null,
      unit: "mg",
      issue: status === "complete" ? undefined : "nutrient_missing_for_one_or_more_ingredients",
      contributions: [{
        ingredientUseId: "rice",
        amount: total,
        unit: "mg",
        valueType: "analytical",
        sourceId: "source-a",
        sourceVersion: "1.0",
        sourceLicense: "CC0",
        sourceCode: "NA",
        sourceDescription: "Analytical",
      }],
    }],
  };
}

test("builds source-backed ingredient evidence and deterministic meal totals", () => {
  const result = buildMealEvidence({
    mealDescription: "Rice and vegetables",
    preparations: ["Cooked rice"],
    ingredientUses: [{
      id: "rice",
      foodRecord: foodRecord("rice"),
      preparationState: "cooked",
      edibleMassGrams: 150,
      quantitySource: "user_entered",
    }],
    nutrientCalculation: calculation(),
  });
  assert.equal(result.status, "complete");
  assert.equal(result.ingredients[0].quantity.edibleMassGrams, 150);
  assert.equal(result.ingredients[0].source.license, "CC0");
  assert.equal(result.ingredients[0].source.foodSourceDescription, "CNF food source: underlying USDA reference with no changes");
  assert.equal(result.nutrientTotals[0].total, 20);
  assert.equal(result.nutrientTotals[0].contributions[0].ingredientName, "rice");
  assert.equal(result.nutrientTotals[0].contributions[0].sourceLicense, "CC0");
  assert.equal(result.interpretation, null);
});

test("does not invent meal totals when an ingredient quantity is unknown", () => {
  const result = buildMealEvidence({
    mealDescription: "Rice and vegetables",
    ingredientUses: [{
      id: "rice",
      foodRecord: foodRecord("rice"),
      preparationState: "cooked",
      edibleMassGrams: null,
      quantitySource: "unknown",
    }],
    nutrientCalculation: calculation(),
  });
  assert.equal(result.status, "incomplete");
  assert.equal(result.ingredients[0].quantity.status, "unknown");
  assert.equal(result.nutrientTotals[0].total, null);
  assert.equal(result.nutrientTotals[0].status, "incomplete");
  assert.equal(result.limitations[0].code, "ingredient_quantity_unknown");
});

test("does not expose partial nutrient subtotals as complete meal totals", () => {
  const result = buildMealEvidence({
    mealDescription: "Rice and vegetables",
    ingredientUses: [{
      id: "rice",
      foodRecord: foodRecord("rice"),
      preparationState: "cooked",
      edibleMassGrams: 150,
      quantitySource: "user_entered",
    }],
    nutrientCalculation: calculation("incomplete"),
  });
  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrientTotals[0].total, null);
  assert.equal(result.nutrientTotals[0].status, "incomplete");
});

test("blocks unapproved sources and preparation-state mismatch", () => {
  const unapproved = buildMealEvidence({
    mealDescription: "Rice",
    ingredientUses: [{
      id: "rice",
      foodRecord: foodRecord("rice", { commercialUseApproved: false }),
      preparationState: "cooked",
      edibleMassGrams: 100,
      quantitySource: "user_entered",
    }],
    nutrientCalculation: calculation(),
  });
  assert.equal(unapproved.status, "blocked");
  assert.ok(unapproved.issues.some((item) => item.code === "food_source_not_approved_for_commercial_use"));

  const mismatch = buildMealEvidence({
    mealDescription: "Rice",
    ingredientUses: [{
      id: "rice",
      foodRecord: foodRecord("rice", { preparationState: "raw" }),
      preparationState: "cooked",
      edibleMassGrams: 100,
      quantitySource: "user_entered",
    }],
    nutrientCalculation: calculation(),
  });
  assert.equal(mismatch.status, "blocked");
  assert.ok(mismatch.issues.some((item) => item.code === "preparation_state_mismatch"));
});

test("blocks malformed, duplicate or impossible quantity records", () => {
  const base = {
    id: "rice",
    foodRecord: foodRecord("rice"),
    preparationState: "cooked",
    edibleMassGrams: 100,
    quantitySource: "user_entered",
  };
  const duplicate = buildMealEvidence({
    mealDescription: "Rice",
    ingredientUses: [base, base],
    nutrientCalculation: calculation(),
  });
  assert.equal(duplicate.status, "blocked");

  const impossible = buildMealEvidence({
    mealDescription: "Rice",
    ingredientUses: [{ ...base, edibleMassGrams: 100, quantitySource: "unknown" }],
    nutrientCalculation: calculation(),
  });
  assert.equal(impossible.status, "blocked");
});


test("does not publish complete totals when any ingredient lacks a verified food match", () => {
  const result = buildMealEvidence({
    mealDescription: "Rice and local seasoning",
    ingredientUses: [{
      id: "rice",
      foodRecord: foodRecord("rice"),
      preparationState: "cooked",
      edibleMassGrams: 150,
      quantitySource: "user_entered",
    }],
    unmatchedIngredients: [{ id: "seasoning", name: "Local seasoning" }],
    nutrientCalculation: calculation(),
  });
  assert.equal(result.status, "incomplete");
  assert.equal(result.nutrientTotals[0].total, null);
  assert.equal(result.nutrientTotals[0].status, "incomplete");
  assert.equal(result.unmatchedIngredients[0].name, "Local seasoning");
  assert.ok(result.limitations.some((item) => item.code === "ingredient_food_match_unavailable"));
});


test("preserves confirmed food-specific portion provenance", () => {
  const result = buildMealEvidence({
    mealDescription: "Cooked rice",
    ingredientUses: [{
      id: "rice",
      foodRecord: foodRecord("rice"),
      preparationState: "cooked",
      edibleMassGrams: 150,
      quantitySource: "food_portion_conversion",
      portionLabel: "1 metric cup (250 mL), cooked",
      quantityConfidenceClass: "moderate",
      userConfirmedPortion: true,
    }],
    nutrientCalculation: calculation(),
  });
  assert.equal(result.status, "complete");
  assert.equal(result.ingredients[0].quantity.source, "food_portion_conversion");
  assert.equal(result.ingredients[0].quantity.portionLabel, "1 metric cup (250 mL), cooked");
  assert.equal(result.ingredients[0].quantity.confidenceClass, "moderate");
  assert.equal(result.ingredients[0].quantity.userConfirmedPortion, true);
});

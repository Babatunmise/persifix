import assert from "node:assert/strict";
import test from "node:test";
import { interpretMealEvidence } from "./meal-interpretation-rules.mjs";

function evidence(ingredients = []) {
  return { schemaVersion: 1, status: "incomplete", ingredients };
}

function ingredient(name, nutrientComposition) {
  return { name, nutrientComposition };
}

test("generates heart-relevant context from ingredient reference values without meal quantities", () => {
  const result = interpretMealEvidence(evidence([
    ingredient("Seasoning cube", [
      { nutrientId: "sodium", valuePer100gEdible: 18000, unit: "mg", confidenceClass: "high" },
    ]),
    ingredient("Chicken", [
      { nutrientId: "saturated_fat", valuePer100gEdible: 1200, unit: "mg", confidenceClass: "moderate" },
      { nutrientId: "potassium", valuePer100gEdible: 250, unit: "mg", confidenceClass: "high" },
    ]),
    ingredient("Beans", [
      { nutrientId: "dietary_fibre", valuePer100gEdible: 6.4, unit: "g", confidenceClass: "high" },
    ]),
  ]));
  assert.equal(result.status, "available");
  assert.deepEqual(result.insights.map((item) => item.nutrientId), [
    "sodium", "saturated_fat", "dietary_fibre", "potassium",
  ]);
  const sodium = result.insights.find((item) => item.nutrientId === "sodium");
  assert.equal(sodium.referenceValues[0].ingredientName, "Seasoning cube");
  assert.equal(sodium.referenceValues[0].amount, 18000);
  assert.equal(sodium.referenceBasis, "per 100 g edible portion");
  assert.equal(result.policy.noMealTotalWithoutQuantities, true);
  assert.equal(result.policy.noPerMealDailyLimitConversion, true);
});

test("does not invent reference values for nutrients absent from source records", () => {
  const result = interpretMealEvidence(evidence([
    ingredient("Rice", [{ nutrientId: "energy", valuePer100gEdible: 130, unit: "kcal" }]),
  ]));
  assert.equal(result.insights.length, 0);
  assert.ok(result.dataGaps.some((item) => item.nutrientId === "sodium" && item.missingIsNotZero));
});

test("retains source citations for relevant nutrient education", () => {
  const result = interpretMealEvidence(evidence([
    ingredient("Salt", [{ nutrientId: "sodium", valuePer100gEdible: 39000, unit: "mg" }]),
  ]));
  const sodium = result.insights.find((item) => item.nutrientId === "sodium");
  assert.ok(sodium.sources.some((source) => source.id === "who-sodium-2026"));
});

test("blocks absent or blocked evidence", () => {
  assert.equal(interpretMealEvidence(null).status, "blocked");
  assert.equal(interpretMealEvidence({ schemaVersion: 1, status: "blocked" }).status, "blocked");
});

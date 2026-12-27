import assert from "node:assert/strict";
import test from "node:test";
import { interpretMealEvidence } from "./meal-interpretation-rules.mjs";

function evidence({ status = "complete", nutrients = [] } = {}) {
  return {
    schemaVersion: 1,
    status,
    nutrientTotals: nutrients,
  };
}

function nutrient(nutrientId, total, unit = "mg", status = "complete", contributions = []) {
  return {
    nutrientId,
    status,
    total: status === "complete" ? total : null,
    unit,
    contributionsStatus: status === "complete" ? "complete" : "partial",
    contributions,
  };
}

test("generates sodium insight only from a complete measured total", () => {
  const result = interpretMealEvidence(evidence({
    nutrients: [nutrient("sodium", 840, "mg", "complete", [
      { ingredientUseId: "cube", ingredientName: "Seasoning cube", amount: 500, unit: "mg" },
      { ingredientUseId: "salt", ingredientName: "Salt", amount: 340, unit: "mg" },
    ])],
  }));
  const insight = result.insights.find((item) => item.nutrientId === "sodium");
  assert.equal(insight.total, 840);
  assert.equal(insight.contributors[0].ingredientName, "Seasoning cube");
  assert.ok(insight.sources.some((source) => source.id === "who-sodium-2026"));
  assert.equal(result.policy.noPerMealDailyLimitConversion, true);
});

test("does not turn incomplete nutrient subtotals into health claims", () => {
  const result = interpretMealEvidence(evidence({
    status: "incomplete",
    nutrients: [nutrient("sodium", null, "mg", "incomplete", [
      { ingredientUseId: "salt", ingredientName: "Salt", amount: 100, unit: "mg" },
    ])],
  }));
  assert.equal(result.insights.length, 0);
  assert.ok(result.dataGaps.some((item) => item.nutrientId === "sodium" && item.missingIsNotZero));
});

test("generates distinct fat, fibre and potassium context without meal scoring", () => {
  const result = interpretMealEvidence(evidence({
    nutrients: [
      nutrient("saturated_fat", 3200, "mg"),
      nutrient("dietary_fibre", 7000, "mg"),
      nutrient("potassium", 420, "mg"),
    ],
  }));
  assert.deepEqual(result.insights.map((item) => item.nutrientId), [
    "saturated_fat", "dietary_fibre", "potassium",
  ]);
  assert.equal(result.insights.find((item) => item.nutrientId === "saturated_fat").total, 3.2);
  assert.equal(result.insights.find((item) => item.nutrientId === "saturated_fat").unit, "g");
  assert.equal(result.insights.find((item) => item.nutrientId === "dietary_fibre").total, 7);
  assert.equal(result.insights.find((item) => item.nutrientId === "dietary_fibre").unit, "g");
  assert.equal(result.policy.noMealHealthScore, true);
  assert.equal(result.policy.noPersonalisedTargets, true);
});

test("never assumes unavailable trans fat is zero", () => {
  const result = interpretMealEvidence(evidence({
    nutrients: [nutrient("sodium", 0)],
  }));
  assert.ok(result.dataGaps.some((item) => item.nutrientId === "trans_fat" && item.missingIsNotZero));
  assert.ok(!result.insights.some((item) => item.nutrientId === "trans_fat"));
});

test("blocks absent or blocked evidence", () => {
  assert.equal(interpretMealEvidence(null).status, "blocked");
  assert.equal(interpretMealEvidence({ schemaVersion: 1, status: "blocked" }).status, "blocked");
});


test("preserves confidence labels in ingredient-level insight contributors", () => {
  const result = interpretMealEvidence(evidence({
    nutrients: [nutrient("sodium", 840, "mg", "complete", [
      { ingredientUseId: "cube", ingredientName: "Stock cube", amount: 840, unit: "mg", confidenceClass: "moderate" },
    ])],
  }));
  assert.equal(result.insights[0].contributors[0].confidenceClass, "moderate");
});

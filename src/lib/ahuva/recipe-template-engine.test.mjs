import assert from "node:assert/strict";
import test from "node:test";
import { findRecipeTemplates, scaleRecipeTemplate, validateRecipeTemplate } from "./recipe-template-engine.mjs";
import { RECIPE_TEMPLATE_REGISTRY } from "./recipe-template-registry.mjs";

const approvedFixture = {
  id: "test-jollof",
  name: "Test Jollof",
  aliases: ["test jollof"],
  variantNote: "Synthetic test fixture; not a real recipe recommendation.",
  reviewStatus: "source_checked",
  baseBatch: { amount: 500, unit: "g", ingredient: "rice" },
  source: {
    kind: "published_recipe",
    title: "Synthetic test source",
    publisher: "Ahuva test fixture",
    url: "https://example.test/recipe",
    checkedAt: "2026-12-17",
    commercialUse: "approved",
    derivativeUse: "approved",
  },
  ingredients: [
    { name: "Rice", amount: "500", unit: "g", category: "Staple", scalingPolicy: "linear" },
    { name: "Tomatoes", amount: "400", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
    { name: "Stock", amount: "700", unit: "ml", category: "Liquid", scalingPolicy: "linear" },
    { name: "Seasoning", amount: "to taste", unit: "", category: "Seasoning & flavour", scalingPolicy: "manual" },
    { name: "Oil", amount: "2", unit: "tbsp", category: "Cooking fat", scalingPolicy: "manual" },
  ],
  steps: [{ instruction: "Follow the synthetic test method.", duration: "" }],
};

test("live recipe registry remains unavailable until commercial and derivative rights are cleared", () => {
  assert.equal(RECIPE_TEMPLATE_REGISTRY.length, 4);
  for (const template of RECIPE_TEMPLATE_REGISTRY) {
    assert.deepEqual(validateRecipeTemplate(template), { ok: false, reason: "source_rights_not_cleared" });
  }
  assert.deepEqual(findRecipeTemplates("Nigerian jollof rice"), []);
});

test("rejects a recipe source without explicit commercial and derivative-use approval", () => {
  assert.deepEqual(
    validateRecipeTemplate({ ...approvedFixture, source: { ...approvedFixture.source, commercialUse: "not_cleared" } }),
    { ok: false, reason: "source_rights_not_cleared" },
  );
  assert.deepEqual(
    validateRecipeTemplate({ ...approvedFixture, source: { ...approvedFixture.source, derivativeUse: "not_cleared" } }),
    { ok: false, reason: "source_rights_not_cleared" },
  );
});

test("accepts a reviewed template only when its source rights are explicitly approved", () => {
  assert.equal(validateRecipeTemplate(approvedFixture).ok, true);
});

test("scales only permitted source-backed ingredients and leaves subjective amounts manual", () => {
  const result = scaleRecipeTemplate(approvedFixture, 750);
  assert.equal(result.supported, true);
  assert.equal(result.factor, 1.5);
  assert.equal(result.targetBatch, "750 g");
  assert.equal(result.ingredients.find((item) => item.name === "Tomatoes").scaledAmount, "600 g");
  assert.equal(result.ingredients.find((item) => item.name === "Stock").scaledAmount, "1050 ml");
  assert.equal(result.ingredients.find((item) => item.name === "Seasoning").scaled, false);
  assert.equal(result.ingredients.find((item) => item.name === "Oil").scaled, false);
});

test("carries explicit source and quantity provenance with every scaled result", () => {
  const result = scaleRecipeTemplate(approvedFixture, 1000);
  assert.equal(result.quantityProvenance.type, "verified_recipe_source");
  assert.equal(result.quantityProvenance.sourceTitle, "Synthetic test source");
  assert.equal(result.quantityProvenance.baseBatch, "500 g");
  assert.equal(result.quantityProvenance.targetBatch, "1000 g");
  assert.equal(result.quantityProvenance.factor, 2);
});

test("rejects unreviewed templates and invalid target batch sizes", () => {
  assert.deepEqual(validateRecipeTemplate({ ...approvedFixture, reviewStatus: "draft" }), { ok: false, reason: "source_not_reviewed" });
  assert.deepEqual(scaleRecipeTemplate(approvedFixture, 0), { supported: false, reason: "invalid_target_batch" });
  assert.deepEqual(scaleRecipeTemplate(approvedFixture, Number.NaN), { supported: false, reason: "invalid_target_batch" });
});

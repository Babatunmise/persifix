import assert from "node:assert/strict";
import test from "node:test";
import { createCookingDraft, parseCookingDraft } from "./cooking-draft.mjs";

const validData = {
  meal: "Jollof rice and vegetable soup",
  stage: "workspace",
  preparationItems: [{ id: "prep-1", name: "Jollof rice", intendedUse: null }],
  ingredients: [{ id: 123, preparationId: "prep-1", name: "Rice", amount: "3", unit: "cups", availability: "have" }],
  clarificationIndex: 0,
  ingredientDraft: "",
  selectedPreparationId: "prep-1",
  quantities: { "prep-1": "3 cups" },
  scalePlans: { "prep-1": { originalBatch: "4", targetBatch: "6", unit: "cup" } },
  workspaceIngredientDrafts: { "prep-1": "" },
  cookingMethods: { "prep-1": "Steam, then simmer" },
  cookingSteps: [{ id: "step-1", preparationId: "prep-1", text: "Wash the rice", done: false }],
  stepDraft: "",
  stepPreparationId: "prep-1",
  sodiumUseByPreparation: {},
  cookingFatByPreparation: {},
  ingredientDetailsByPreparation: {},
};

test("creates and restores a versioned cooking draft without changing user-entered values", () => {
  const draft = createCookingDraft(validData, "2026-12-17T12:00:00.000Z");
  assert.equal(draft.version, 1);
  assert.equal(draft.data.ingredients[0].amount, "3");
  assert.equal(parseCookingDraft(JSON.stringify(draft)).data.cookingSteps[0].text, "Wash the rice");
});

test("rejects malformed, oversized and unsupported draft versions", () => {
  assert.equal(parseCookingDraft("{"), null);
  assert.equal(parseCookingDraft("x".repeat(64_001)), null);
  assert.equal(parseCookingDraft(JSON.stringify({ version: 2, savedAt: "now", data: validData })), null);
});

test("rejects invalid preparation links and unknown availability states", () => {
  const invalid = structuredClone(validData);
  invalid.ingredients[0].availability = "consumed";
  assert.equal(createCookingDraft(invalid, "now"), null);
});

test("rejects drafts that exceed bounded collection sizes", () => {
  const invalid = structuredClone(validData);
  invalid.ingredients = Array.from({ length: 201 }, (_, id) => ({
    id, preparationId: "prep-1", name: "Rice", amount: "", unit: "", availability: "undecided",
  }));
  assert.equal(createCookingDraft(invalid, "now"), null);
});

test("preserves explicit intended-use state and normalises older drafts to unknown", () => {
  const explicit = structuredClone(validData);
  explicit.preparationItems[0].intendedUse = "extended_use";
  const saved = createCookingDraft(explicit, "2026-12-17T12:00:00.000Z");
  assert.equal(parseCookingDraft(JSON.stringify(saved)).data.preparationItems[0].intendedUse, "extended_use");

  const older = createCookingDraft(validData, "2026-12-17T12:00:00.000Z");
  assert.equal(parseCookingDraft(JSON.stringify(older)).data.preparationItems[0].intendedUse, null);
});

test("rejects unsupported intended-use values in saved drafts", () => {
  const invalid = structuredClone(validData);
  invalid.preparationItems[0].intendedUse = "large_batch";
  assert.equal(createCookingDraft(invalid, "now"), null);
});

test("accepts a saved draft paused at the preparation lifecycle question", () => {
  const paused = { ...validData, stage: "lifecycle" };
  assert.equal(createCookingDraft(paused, "2026-12-17T12:00:00.000Z").data.stage, "lifecycle");
});

test("preserves explicit preparation lifecycle choices and lifecycle stage", () => {
  const data = structuredClone(validData);
  data.stage = "lifecycle";
  data.preparationItems[0].intendedUse = "extended_use";
  const draft = createCookingDraft(data, "now");
  assert.equal(draft.data.preparationItems[0].intendedUse, "extended_use");
});

test("rejects unsupported preparation lifecycle values", () => {
  const data = structuredClone(validData);
  data.preparationItems[0].intendedUse = "safe_for_three_days";
  assert.equal(createCookingDraft(data, "now"), null);
});

test("preserves provenance for scaled ingredient amounts in local drafts", () => {
  const data = structuredClone(validData);
  data.ingredients[0].amountSource = "scaled_from_user_recipe";
  data.ingredients[0].previousAmount = "2";
  const draft = createCookingDraft(data, "now");
  assert.equal(draft.data.ingredients[0].amountSource, "scaled_from_user_recipe");
  assert.equal(draft.data.ingredients[0].previousAmount, "2");
});

test("rejects unsupported ingredient amount provenance", () => {
  const data = structuredClone(validData);
  data.ingredients[0].amountSource = "ai_recommended";
  assert.equal(createCookingDraft(data, "now"), null);
});

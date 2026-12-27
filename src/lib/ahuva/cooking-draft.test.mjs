import assert from "node:assert/strict";
import test from "node:test";
import { createCookingDraft, parseCookingDraft } from "./cooking-draft.mjs";

const validData = {
  meal: "Jollof rice and vegetable soup",
  stage: "workspace",
  preparationItems: [{ id: "prep-1", name: "Jollof rice" }],
  ingredients: [{ id: 123, preparationId: "prep-1", name: "Rice", amount: "3", unit: "cups", availability: "have" }],
  clarificationIndex: 0,
  ingredientDraft: "",
  selectedPreparationId: "prep-1",
  quantities: { "prep-1": "3 cups" },
  eatingAmounts: { "prep-1": "one plate" },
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

test("persists the amount the user expects to eat", () => {
  const draft = createCookingDraft(validData, "2026-12-19T12:00:00.000Z");
  assert.equal(parseCookingDraft(JSON.stringify(draft)).data.eatingAmounts["prep-1"], "one plate");
});

test("persists conversational quantity notes", () => {
  const data = structuredClone(validData);
  data.quantityContextByPreparation = { "prep-1": "A medium pot for four; I’ll eat one plate." };
  const draft = createCookingDraft(data, "2026-12-19T12:00:00.000Z");
  assert.equal(parseCookingDraft(JSON.stringify(draft)).data.quantityContextByPreparation["prep-1"], data.quantityContextByPreparation["prep-1"]);
});

test("accepts older saved drafts without conversational quantity notes", () => {
  const older = structuredClone(validData);
  const draft = createCookingDraft(older, "2026-12-19T12:00:00.000Z");
  assert.deepEqual(parseCookingDraft(JSON.stringify(draft)).data.quantityContextByPreparation, {});
});

test("accepts older saved drafts without eating amounts", () => {
  const older = structuredClone(validData);
  delete older.eatingAmounts;
  const draft = createCookingDraft(older, "2026-12-19T12:00:00.000Z");
  assert.deepEqual(parseCookingDraft(JSON.stringify(draft)).data.eatingAmounts, {});
});

test("removes obsolete intended-use metadata from restored preparations", () => {
  const legacy = structuredClone(validData);
  legacy.preparationItems[0].intendedUse = "extended_use";
  const draft = createCookingDraft(legacy, "2026-12-19T12:00:00.000Z");
  assert.deepEqual(parseCookingDraft(JSON.stringify(draft)).data.preparationItems[0], {
    id: "prep-1",
    name: "Jollof rice",
  });
});

test("does not accept the removed preparation-lifecycle stage", () => {
  const legacy = { ...validData, stage: "lifecycle" };
  assert.equal(createCookingDraft(legacy, "2026-12-19T12:00:00.000Z"), null);
});

test("rejects malformed eating-amount data", () => {
  const invalid = structuredClone(validData);
  invalid.eatingAmounts["prep-1"] = 42;
  assert.equal(createCookingDraft(invalid, "now"), null);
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

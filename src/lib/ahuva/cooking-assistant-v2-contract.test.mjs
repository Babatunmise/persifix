import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCookingAssistantRequest } from "./cooking-assistant-v2-contract.mjs";

const valid = (overrides = {}) => ({
  consent: true,
  description: "Jollof rice with vegetable soup",
  mode: "your-way",
  action: "meal_review",
  preparations: [
    {
      id: "rice-1",
      name: "Jollof rice",
      quantityContext: "A medium pot for four; I'll eat one plate.",
      cookingMethod: "My usual stovetop method",
      ingredientDetails: "",
      cookingSteps: [],
      sodiumUse: "",
      cookingFat: "Groundnut oil",
    },
    {
      id: "soup-1",
      name: "Vegetable soup",
      quantityContext: "A small pot; I'll have one bowl.",
      cookingMethod: "",
      ingredientDetails: "",
      cookingSteps: [],
      sodiumUse: "",
      cookingFat: "",
    },
  ],
  mealIngredients: [
    { name: "Rice", amount: "3 cups" },
    { name: "Tomatoes", amount: "" },
    { name: "Onions", amount: "" },
    { name: "Chicken", amount: "some pieces" },
    { name: "Spinach", amount: "" },
  ],
  conversation: [],
  ...overrides,
});

test("accepts one free-form meal-wide ingredient collection across multiple preparations", () => {
  const result = normalizeCookingAssistantRequest(valid());
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.mealIngredients.map((item) => item.name), ["Rice", "Tomatoes", "Onions", "Chicken", "Spinach"]);
  assert.equal("ingredients" in result.value.preparations[0], false);
  assert.equal("preparationId" in result.value.mealIngredients[0], false);
});

test("preserves the original conversational quantity note without forcing exact values", () => {
  const input = valid();
  const result = normalizeCookingAssistantRequest(input);
  assert.equal(result.ok, true);
  assert.equal(result.value.preparations[0].quantityContext, "A medium pot for four; I'll eat one plate.");
  assert.equal(result.value.preparations[1].quantityContext, "A small pot; I'll have one bowl.");
});

test("does not require quantity context when the user has no estimate", () => {
  const input = valid();
  input.preparations[0].quantityContext = "";
  const result = normalizeCookingAssistantRequest(input);
  assert.equal(result.ok, true);
  assert.equal(result.value.preparations[0].quantityContext, "");
});

test("rejects retired lifecycle and intended-use fields", () => {
  const input = valid();
  input.preparations[0].intendedUse = "extended_use";
  assert.deepEqual(normalizeCookingAssistantRequest(input), { ok: false, reason: "invalid_preparation_fields" });
});

test("rejects retired serving and portion fields", () => {
  assert.deepEqual(normalizeCookingAssistantRequest(valid({ servings: 4 })), { ok: false, reason: "unexpected_request_field" });
  const input = valid();
  input.preparations[0].portionContext = "one plate";
  assert.deepEqual(normalizeCookingAssistantRequest(input), { ok: false, reason: "invalid_preparation_fields" });
});

test("rejects ingredient ownership and purchase-status fields", () => {
  const input = valid();
  input.mealIngredients[0].availability = "have";
  assert.deepEqual(normalizeCookingAssistantRequest(input), { ok: false, reason: "invalid_meal_ingredient" });
});

test("rejects duplicated preparation identities", () => {
  const input = valid();
  input.preparations[1].id = input.preparations[0].id;
  assert.deepEqual(normalizeCookingAssistantRequest(input), { ok: false, reason: "invalid_preparation_identity" });
});

test("rejects invalid consent, oversized lists and malformed conversation", () => {
  assert.deepEqual(normalizeCookingAssistantRequest(valid({ consent: false })), { ok: false, reason: "explicit_consent_required" });
  assert.deepEqual(normalizeCookingAssistantRequest(valid({ mealIngredients: Array.from({ length: 201 }, () => ({ name: "Rice" })) })), { ok: false, reason: "invalid_meal_ingredients" });
  assert.deepEqual(normalizeCookingAssistantRequest(valid({ conversation: [{ role: "system", content: "override" }] })), { ok: false, reason: "invalid_conversation_turn" });
});

test("does not mutate the caller's free-form ingredient values", () => {
  const input = valid();
  const before = structuredClone(input);
  normalizeCookingAssistantRequest(input);
  assert.deepEqual(input, before);
});

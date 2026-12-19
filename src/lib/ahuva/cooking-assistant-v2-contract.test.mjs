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
  mealContext: { ingredientDetails: "The greens are spinach.", cookingFat: "Groundnut oil" },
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


import { normalizeCookingAssistantV2Response } from "./cooking-assistant-v2-contract.mjs";

const responseReady = (overrides = {}) => ({
  status: "ready",
  assistantMessage: "I understand the meal you want to prepare.",
  interpretation: "Jollof rice with vegetable soup.",
  questions: [],
  recommendations: [{ title: "Keep your method", detail: "We can work with the ingredients you listed." }],
  preparationGuidance: [
    { preparationId: "rice-1", preparationName: "Jollof rice", status: "ready", assistantMessage: "Keep the rice preparation as you described.", questions: [], recommendations: [], plan: { quantityContext: "A medium pot for four; I'll eat one plate.", preparation: ["Follow your chosen stovetop method."], ingredients: [{ name: "Rice", amount: "3 cups" }] } },
    { preparationId: "soup-1", preparationName: "Vegetable soup", status: "ready", assistantMessage: "Keep the soup preparation separate.", questions: [], recommendations: [], plan: { quantityContext: "A small pot; I'll have one bowl.", preparation: ["Prepare the soup separately."], ingredients: [{ name: "Spinach", amount: "" }] } },
  ],
  plan: null,
  ...overrides,
});
const responseOptions = {
  requirePlan: true,
  expectedPreparations: [
    { id: "rice-1", name: "Jollof rice", quantityContext: "A medium pot for four; I'll eat one plate." },
    { id: "soup-1", name: "Vegetable soup", quantityContext: "A small pot; I'll have one bowl." },
  ],
  mealIngredients: [{ name: "Rice", amount: "3 cups" }, { name: "Spinach", amount: "" }, { name: "Tomatoes", amount: "" }],
};

test("validates meal-wide ingredient references and exact preparation identity", () => {
  const result = normalizeCookingAssistantV2Response(responseReady(), responseOptions);
  assert.equal(result.ok, true);
  assert.equal(result.value.preparationGuidance.length, 2);
  assert.equal(result.value.preparationGuidance[0].plan.quantityContext, responseOptions.expectedPreparations[0].quantityContext);
});

test("rejects legacy lifecycle fields in model output", () => {
  const output = responseReady();
  output.preparationGuidance[0].intendedUse = "single_occasion";
  assert.deepEqual(normalizeCookingAssistantV2Response(output, responseOptions), { ok: false, reason: "invalid_preparation_guidance_item" });
});

test("rejects model-invented ingredient amounts", () => {
  const output = responseReady();
  output.preparationGuidance[0].plan.ingredients[0].amount = "4 cups";
  assert.deepEqual(normalizeCookingAssistantV2Response(output, responseOptions), { ok: false, reason: "unverified_ingredient_amount" });
});

test("rejects ingredient names absent from the meal-wide list", () => {
  const output = responseReady();
  output.preparationGuidance[0].plan.ingredients[0].name = "Butter";
  assert.deepEqual(normalizeCookingAssistantV2Response(output, responseOptions), { ok: false, reason: "ingredient_not_in_meal_list" });
});

test("rejects invented or altered quantity context", () => {
  const output = responseReady();
  output.preparationGuidance[0].plan.quantityContext = "Four large servings";
  assert.deepEqual(normalizeCookingAssistantV2Response(output, responseOptions), { ok: false, reason: "invalid_preparation_plan" });
});

test("allows only one material clarification across the whole response", () => {
  const output = responseReady({
    status: "needs_clarification",
    questions: ["Which fish do you mean?"],
    preparationGuidance: [
      { preparationId: "rice-1", preparationName: "Jollof rice", status: "ready", assistantMessage: "Rice context understood.", questions: [], recommendations: [], plan: null },
      { preparationId: "soup-1", preparationName: "Vegetable soup", status: "needs_clarification", assistantMessage: "One detail is needed.", questions: ["Which greens are these?"], recommendations: [], plan: null },
    ],
  });
  assert.deepEqual(normalizeCookingAssistantV2Response(output, responseOptions), { ok: false, reason: "too_many_clarification_questions" });
});

test("rejects unsupported health claims and generated cooking times", () => {
  const health = responseReady({ assistantMessage: "This meal is heart-healthy." });
  assert.deepEqual(normalizeCookingAssistantV2Response(health, responseOptions), { ok: false, reason: "unreviewed_health_or_safety_claim" });
  const time = responseReady({ assistantMessage: "Cook for 20 minutes." });
  assert.deepEqual(normalizeCookingAssistantV2Response(time, responseOptions), { ok: false, reason: "unverified_cooking_time_or_temperature" });
});

test("preserves ingredient and cooking-fat clarifications as meal-wide context", () => {
  const result = normalizeCookingAssistantRequest(valid());
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.mealContext, { ingredientDetails: "The greens are spinach.", cookingFat: "Groundnut oil" });
});

test("rejects unknown meal-wide context fields", () => {
  const input = valid();
  input.mealContext.pantryStatus = "already_shopped";
  assert.deepEqual(normalizeCookingAssistantRequest(input), { ok: false, reason: "invalid_meal_context" });
});

test("accepts one meal-wide clarification without falsely assigning it to a preparation", () => {
  const output = responseReady({
    status: "needs_clarification",
    questions: ["Which fish do you mean?"],
    preparationGuidance: [
      { preparationId: "rice-1", preparationName: "Jollof rice", status: "ready", assistantMessage: "Rice context understood.", questions: [], recommendations: [], plan: null },
      { preparationId: "soup-1", preparationName: "Vegetable soup", status: "ready", assistantMessage: "Soup context understood.", questions: [], recommendations: [], plan: null },
    ],
  });
  const result = normalizeCookingAssistantV2Response(output, responseOptions);
  assert.equal(result.ok, true);
  assert.equal(result.value.questions.length, 1);
});

test("accepts one preparation-specific clarification repeated at meal level", () => {
  const question = "Which type of stock did you use in the soup?";
  const output = responseReady({
    status: "needs_clarification",
    questions: [question],
    preparationGuidance: [
      { preparationId: "rice-1", preparationName: "Jollof rice", status: "ready", assistantMessage: "Rice context understood.", questions: [], recommendations: [], plan: null },
      { preparationId: "soup-1", preparationName: "Vegetable soup", status: "needs_clarification", assistantMessage: "One soup detail is needed.", questions: [question], recommendations: [], plan: null },
    ],
  });
  assert.equal(normalizeCookingAssistantV2Response(output, responseOptions).ok, true);
});

test("rejects a preparation clarification that differs from the meal-level question", () => {
  const output = responseReady({
    status: "needs_clarification",
    questions: ["Which fish do you mean?"],
    preparationGuidance: [
      { preparationId: "rice-1", preparationName: "Jollof rice", status: "ready", assistantMessage: "Rice context understood.", questions: [], recommendations: [], plan: null },
      { preparationId: "soup-1", preparationName: "Vegetable soup", status: "needs_clarification", assistantMessage: "One detail is needed.", questions: ["Which stock did you use?"], recommendations: [], plan: null },
    ],
  });
  assert.deepEqual(normalizeCookingAssistantV2Response(output, responseOptions), { ok: false, reason: "too_many_clarification_questions" });
});

import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCookingAssistantResponse } from "./cooking-assistant-contract.mjs";

const ready = (overrides = {}) => ({
  status: "ready",
  assistantMessage: "I understand the meal you want to make.",
  interpretation: "Rice with vegetable soup.",
  questions: [],
  recommendations: [{ title: "Keep your method", detail: "We can work with the meal you described." }],
  plan: null,
  preparationGuidance: [{
    preparationId: "prep-1",
    preparationName: "Rice",
    intendedUse: "single_occasion",
    status: "ready",
    assistantMessage: "I understand this preparation.",
    questions: [],
    recommendations: [],
    plan: null,
  }],
  ...overrides,
});

test("accepts a concise Your Way response without inventing a cooking plan", () => {
  const result = normalizeCookingAssistantResponse(ready());
  assert.equal(result.ok, true);
  assert.equal(result.value.plan, null);
});

test("accepts a validated Ahuva's Way plan with explicit ingredient availability", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1",
      preparationName: "Rice",
      intendedUse: "single_occasion",
      status: "ready",
      assistantMessage: "I understand this preparation.",
      questions: [],
      recommendations: [],
      plan: {
      batchSize: "4 cups",
      preparation: ["Prepare the ingredients you confirmed."],
      ingredients: [
        { name: "Rice", amount: "2 cups", availability: "available" },
        { name: "Fresh herbs", amount: "", availability: "optional" },
      ],
      },
    }],
  }), { requirePlan: true, expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "4 cups", ingredients: [{ name: "Rice", amount: "2 cups" }] }] });
  assert.equal(result.ok, true);
  assert.equal(result.value.preparationGuidance[0].plan.batchSize, "4 cups");
  assert.equal(result.value.preparationGuidance[0].plan.ingredients[0].availability, "missing");
});

test("requires one question and no plan when clarification is needed", () => {
  const result = normalizeCookingAssistantResponse(ready({
    status: "needs_clarification",
    questions: ["Which type of oil do you use?"],
    plan: null,
  }));
  assert.equal(result.ok, true);
});

test("rejects clarification without exactly one question", () => {
  const result = normalizeCookingAssistantResponse(ready({
    status: "needs_clarification",
    questions: [],
  }));
  assert.deepEqual(result, { ok: false, reason: "clarification_question_required" });
});

test("rejects a plan attached to a clarification response", () => {
  const result = normalizeCookingAssistantResponse(ready({
    status: "needs_clarification",
    questions: ["How much oil do you use?"],
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "needs_clarification", assistantMessage: "One detail is needed.",
      questions: ["How much oil do you use?"], recommendations: [],
      plan: { batchSize: "", preparation: [], ingredients: [] },
    }],
  }));
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_clarification_has_plan" });
});

test("rejects invented or malformed availability labels", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { batchSize: "", preparation: [], ingredients: [{ name: "Rice", amount: "2 cups", availability: "in_pantry" }] },
    }],
  }));
  assert.deepEqual(result, { ok: false, reason: "invalid_preparation_guidance_plan_ingredient" });
});

test("rejects batch-size drift instead of accepting model output", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { batchSize: "6 cups", preparation: [], ingredients: [] },
    }],
  }), { expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "4 cups" }] });
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_batch_size_drift" });
});

test("requires a plan when the user explicitly requested guided cooking", () => {
  const result = normalizeCookingAssistantResponse(ready(), { requirePlan: true });
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_plan_missing" });
});

test("rejects unknown top-level fields rather than rendering unvalidated provider data", () => {
  const result = normalizeCookingAssistantResponse(ready({ nutrientTotals: { sodium: 200 } }));
  assert.deepEqual(result, { ok: false, reason: "unexpected_top_level_field" });
});

test("rejects malformed recommendation and oversized response arrays", () => {
  assert.equal(normalizeCookingAssistantResponse(ready({
    recommendations: ["Use less salt"],
  })).ok, false);
  assert.equal(normalizeCookingAssistantResponse(ready({
    recommendations: Array.from({ length: 4 }, (_, index) => ({ title: String(index), detail: "Detail" })),
  })).ok, false);
});

test("does not allow the model to invent a batch size when none was supplied", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { batchSize: "4 cups", preparation: ["Cook gently."], ingredients: [] },
    }],
  }), { requirePlan: true, expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "" }] });
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_batch_size_drift" });
});

test("rejects unreviewed nutrient figures and clinical outcome claims", () => {
  const nutrient = normalizeCookingAssistantResponse(ready({
    recommendations: [{ title: "Sodium", detail: "This meal contains 420 mg sodium." }],
  }));
  assert.deepEqual(nutrient, { ok: false, reason: "unreviewed_health_or_safety_claim" });

  const clinical = normalizeCookingAssistantResponse(ready({
    recommendations: [{ title: "Blood pressure", detail: "This change lowers blood pressure." }],
  }));
  assert.deepEqual(clinical, { ok: false, reason: "unreviewed_health_or_safety_claim" });
});

test("rejects model-generated food storage and safety instructions", () => {
  const result = normalizeCookingAssistantResponse(ready({
    recommendations: [{ title: "Storage", detail: "Refrigerate the leftovers promptly." }],
  }));
  assert.deepEqual(result, { ok: false, reason: "unreviewed_health_or_safety_claim" });
});


test("rejects unsupported qualitative cardiovascular and dietary-suitability claims", () => {
  const claims = [
    "This is a heart-healthy meal.",
    "This option is blood-pressure-friendly.",
    "This supports your cardiovascular health.",
    "This is suitable for people with hypertension.",
    "Choose a low-sodium stock.",
  ];

  for (const detail of claims) {
    const result = normalizeCookingAssistantResponse(ready({
      recommendations: [{ title: "Suggestion", detail }],
    }));
    assert.deepEqual(result, { ok: false, reason: "unreviewed_health_or_safety_claim" });
  }
});

test("keeps two preparations and their different lifecycles independent", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [
      { preparationId: "rice-1", preparationName: "Jollof rice", intendedUse: "extended_use", status: "ready", assistantMessage: "Plan this rice preparation separately.", questions: [], recommendations: [], plan: { batchSize: "4 cups", preparation: ["Prepare the rice separately."], ingredients: [{ name: "Rice", amount: "2 cups", availability: "missing" }] } },
      { preparationId: "soup-1", preparationName: "Tomato chicken soup", intendedUse: "single_occasion", status: "ready", assistantMessage: "Plan this soup separately.", questions: [], recommendations: [], plan: { batchSize: "2 litres", preparation: ["Prepare the soup separately."], ingredients: [{ name: "Chicken", amount: "500 g", availability: "missing" }] } },
    ],
  }), { requirePlan: true, expectedPreparations: [
    { id: "rice-1", name: "Jollof rice", intendedUse: "extended_use", batchSize: "4 cups", ingredients: [{ name: "Rice", amount: "2 cups" }] },
    { id: "soup-1", name: "Tomato chicken soup", intendedUse: "single_occasion", batchSize: "2 litres", ingredients: [{ name: "Chicken", amount: "500 g" }] },
  ] });
  assert.equal(result.ok, true);
  assert.equal(result.value.preparationGuidance[0].intendedUse, "extended_use");
  assert.equal(result.value.preparationGuidance[1].intendedUse, "single_occasion");
  assert.equal(result.value.preparationGuidance[0].plan.ingredients[0].name, "Rice");
  assert.equal(result.value.preparationGuidance[1].plan.ingredients[0].name, "Chicken");
});

test("rejects preparation identity or lifecycle drift", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "rice-1", preparationName: "Jollof rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [], plan: null,
    }],
  }), { expectedPreparations: [{ id: "rice-1", name: "Jollof rice", intendedUse: "extended_use" }] });
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_context_drift" });
});

test("keeps an undecided preparation unanswered until its own clarification is resolved", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "soup-1", preparationName: "Tomato chicken soup", intendedUse: "undecided",
      status: "needs_clarification", assistantMessage: "I need one detail before planning this soup.",
      questions: ["Is this soup for one occasion or multiple days?"], recommendations: [], plan: null,
    }],
  }), { requirePlan: true, expectedPreparations: [{ id: "soup-1", name: "Tomato chicken soup", intendedUse: "undecided" }] });
  assert.equal(result.ok, true);
  assert.equal(result.value.preparationGuidance[0].plan, null);
  assert.equal(result.value.preparationGuidance[0].questions.length, 1);
});
test("rejects a new numeric ingredient amount that the user did not supply", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { batchSize: "", preparation: ["Cook gently."], ingredients: [{ name: "Rice", amount: "3 cups", availability: "missing" }] },
    }],
  }), { requirePlan: true, expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "", ingredients: [{ name: "Rice", amount: "2 cups" }] }] });
  assert.deepEqual(result, { ok: false, reason: "unverified_ingredient_amount" });
});

test("rejects measured quantities invented in recommendation text", () => {
  const result = normalizeCookingAssistantResponse(ready({
    recommendations: [{ title: "Add flavour", detail: "Add 1 tsp of salt to the pot." }],
  }), { expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "", ingredients: [] }] });
  assert.deepEqual(result, { ok: false, reason: "unverified_quantity_in_response" });
});

test("allows qualitative cooking guidance without inventing a numeric amount", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { batchSize: "", preparation: ["Adjust the flavour to taste."], ingredients: [{ name: "Salt", amount: "to taste", availability: "optional" }] },
    }],
  }), { requirePlan: true, expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "", ingredients: [] }] });
  assert.equal(result.ok, true);
});

test("does not reuse a supplied quantity for a different ingredient", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { batchSize: "", preparation: ["Cook gently."], ingredients: [{ name: "Oil", amount: "2 cups", availability: "optional" }] },
    }],
  }), { requirePlan: true, expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "", ingredients: [{ name: "Rice", amount: "2 cups" }] }] });
  assert.deepEqual(result, { ok: false, reason: "unverified_ingredient_amount" });
});

test("rejects unverified cooking times and temperatures", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { batchSize: "", preparation: ["Cook for 20 minutes."], ingredients: [] },
    }],
  }), { requirePlan: true, expectedPreparations: [{ id: "prep-1", name: "Rice", intendedUse: "single_occasion", batchSize: "", ingredients: [] }] });
  assert.deepEqual(result, { ok: false, reason: "unverified_cooking_time_or_temperature" });
});

test("rejects unsupported measured quantities in assistant narrative", () => {
  const result = normalizeCookingAssistantResponse(ready({
    assistantMessage: "Add 2 cups of rice to the pot.",
  }));
  assert.deepEqual(result, { ok: false, reason: "unverified_quantity_in_response" });
});

test("rejects generated cooking times and temperatures in narrative", () => {
  const result = normalizeCookingAssistantResponse(ready({
    assistantMessage: "Simmer for 20 minutes.",
  }));
  assert.deepEqual(result, { ok: false, reason: "unverified_cooking_time_or_temperature" });
});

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
      servings: "4",
      preparation: ["Prepare the ingredients you confirmed."],
      ingredients: [
        { name: "Rice", amount: "2 cups", availability: "available" },
        { name: "Fresh herbs", amount: "", availability: "optional" },
      ],
      },
    }],
  }), { requirePlan: true, expectedServings: 4 });
  assert.equal(result.ok, true);
  assert.equal(result.value.preparationGuidance[0].plan.servings, "4");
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
      plan: { servings: "2", preparation: [], ingredients: [] },
    }],
  }), { expectedServings: 2 });
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_clarification_has_plan" });
});

test("rejects invented or malformed availability labels", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { servings: "", preparation: [], ingredients: [{ name: "Rice", amount: "2 cups", availability: "in_pantry" }] },
    }],
  }));
  assert.deepEqual(result, { ok: false, reason: "invalid_preparation_guidance_plan_ingredient" });
});

test("rejects serving-count drift instead of accepting model output", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { servings: "6", preparation: [], ingredients: [] },
    }],
  }), { expectedServings: 4 });
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_serving_count_drift" });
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

test("does not allow the model to invent a serving count when none was supplied", () => {
  const result = normalizeCookingAssistantResponse(ready({
    preparationGuidance: [{
      preparationId: "prep-1", preparationName: "Rice", intendedUse: "single_occasion",
      status: "ready", assistantMessage: "Ready.", questions: [], recommendations: [],
      plan: { servings: "4", preparation: ["Cook gently."], ingredients: [] },
    }],
  }), { requirePlan: true, expectedServings: null });
  assert.deepEqual(result, { ok: false, reason: "preparation_guidance_serving_count_drift" });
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

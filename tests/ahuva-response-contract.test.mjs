import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAhuvaResult, parseAhuvaResponseContent } from "../src/lib/ahuva-response-contract.mjs";

const base = {
  status: "ready",
  assistantMessage: "Suya fish and beef can stay the centre of this meal.",
  interpretation: "Suya-seasoned fish and beef for four.",
  questions: [],
  recommendations: [],
  plan: null,
  safetyNotes: [],
};

test("normalizes a complete Your way response without a cooking plan", () => {
  const result = normalizeAhuvaResult(base);
  assert.equal(result.ok, true);
  assert.equal(result.value.plan, null);
  assert.deepEqual(result.value.questions, []);
  assert.deepEqual(result.value.recommendations, []);
});

test("supplies safe defaults when optional response fields are omitted", () => {
  const result = normalizeAhuvaResult({
    status: "ready",
    assistantMessage: "I understand the meal you want to make.",
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.interpretation, "");
  assert.deepEqual(result.value.questions, []);
  assert.deepEqual(result.value.recommendations, []);
  assert.deepEqual(result.value.safetyNotes, []);
  assert.equal(result.value.plan, null);
});

test("normalizes an Ahuva's way plan and defaults unknown ingredient availability to missing", () => {
  const result = normalizeAhuvaResult({
    ...base,
    plan: {
      servings: 4,
      preparation: ["Season the fish and beef."],
      ingredients: [
        { name: "fish", amount: "as listed", availability: "available" },
        { name: "onion", amount: "1", availability: "unexpected-value" },
        { name: "pepper", availability: "optional" },
      ],
    },
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.plan.servings, "4");
  assert.deepEqual(result.value.plan.ingredients.map((item) => item.availability), [
    "available", "missing", "optional",
  ]);
  assert.equal(result.value.plan.ingredients[2].amount, "");
});

test("normalizes actionable recommendations with resource status, fallback and cooking timing", () => {
  const result = normalizeAhuvaResult({
    ...base,
    recommendations: [{
      kind: "cooking_process",
      title: "Pan-cook with less oil",
      detail: "Use a thin coating of the oil already listed and turn the chicken as it cooks.",
      resources: ["vegetable oil", "stovetop"],
      resourceStatus: "confirmed",
      fallback: "If the pan is unavailable, use another confirmed cooking method.",
      timing: "During cooking",
      quantity: "Use only enough to coat the pan lightly.",
      reason: "This can reduce added fat while retaining browning.",
    }],
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.recommendations[0].kind, "cooking_process");
  assert.equal(result.value.recommendations[0].resourceStatus, "confirmed");
  assert.deepEqual(result.value.recommendations[0].resources, ["vegetable oil", "stovetop"]);
  assert.match(result.value.recommendations[0].fallback, /If the pan/);
});

test("accepts a consolidated batch of meal-specific clarification questions", () => {
  const result = normalizeAhuvaResult({
    status: "needs_clarification",
    assistantMessage: "A few details will help me assess this meal.",
    questions: [
      "What exactly is the seasoning blend?",
      "Which Maggi product are you using?",
      "About how much oil goes into the pot?",
      "Is the chicken skin-on or skinless?",
    ],
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.questions.length, 4);
  assert.equal(result.value.plan, null);
});

test("rejects clarification without any questions", () => {
  const result = normalizeAhuvaResult({
    status: "needs_clarification",
    assistantMessage: "I need a few details before proceeding.",
  });
  assert.deepEqual(result, { ok: false, reason: "clarification_batch_required" });
});

test("rejects clarification batches containing more than five questions", () => {
  const result = normalizeAhuvaResult({
    status: "needs_clarification",
    assistantMessage: "I need a few details.",
    questions: ["One?", "Two?", "Three?", "Four?", "Five?", "Six?"],
  });
  assert.deepEqual(result, { ok: false, reason: "invalid_questions" });
});
test("rejects ready responses that contain clarification questions", () => {
  const result = normalizeAhuvaResult({
    ...base,
    questions: ["How would you like to cook it?"],
  });
  assert.deepEqual(result, { ok: false, reason: "ready_response_has_questions" });
});

test("rejects a clarification response that also supplies a full plan", () => {
  const result = normalizeAhuvaResult({
    status: "needs_clarification",
    assistantMessage: "One detail will help.",
    questions: ["Which cooking method do you prefer?"],
    plan: { preparation: [] },
  });
  assert.deepEqual(result, { ok: false, reason: "clarification_response_has_plan" });
});

test("rejects malformed required fields with a field-level reason", () => {
  const result = normalizeAhuvaResult({ ...base, assistantMessage: "" });
  assert.deepEqual(result, { ok: false, reason: "invalid_assistant_message" });
});

test("discards malformed optional recommendations but preserves the valid meal review", () => {
  const result = normalizeAhuvaResult({
    ...base,
    recommendations: [{ title: "Use less salt" }],
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.assistantMessage, base.assistantMessage);
  assert.deepEqual(result.value.recommendations, []);
});

test("discards a malformed recommendations container without exposing it", () => {
  const result = normalizeAhuvaResult({
    ...base,
    recommendations: "Try adding vegetables",
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.recommendations, []);
});

test("rejects excessive or malformed preparation steps", () => {
  const result = normalizeAhuvaResult({
    ...base,
    plan: { preparation: Array(9).fill("Cook carefully.") },
  });
  assert.deepEqual(result, { ok: false, reason: "invalid_plan_preparation" });
});

test("requires a guided plan when Ahuva's way is selected", () => {
  const result = normalizeAhuvaResult(base, { requirePlan: true });
  assert.deepEqual(result, { ok: false, reason: "guided_cooking_plan_missing" });
});

test("rejects an empty preparation list for guided cooking", () => {
  const result = normalizeAhuvaResult({
    ...base,
    plan: { servings: "4", preparation: [], ingredients: [] },
  }, { requirePlan: true });
  assert.deepEqual(result, { ok: false, reason: "invalid_plan_preparation" });
});

test("accepts a recovered guided plan with ordered preparation steps", () => {
  const result = normalizeAhuvaResult({
    ...base,
    plan: {
      servings: "4",
      preparation: ["Prepare the confirmed ingredients.", "Cook the meal using the user's stated method."],
      ingredients: [{ name: "rice", amount: "as provided", availability: "available" }],
    },
  }, { requirePlan: true });
  assert.equal(result.ok, true);
  assert.equal(result.value.plan.preparation.length, 2);
});

test("allows clarification before requiring a guided plan", () => {
  const result = normalizeAhuvaResult({
    status: "needs_clarification",
    assistantMessage: "One detail will help me guide the preparation.",
    questions: ["Would you prefer grilling or pan-cooking?"],
  }, { requirePlan: true });
  assert.equal(result.ok, true);
});


test("parses a plain JSON response", () => {
  assert.deepEqual(parseAhuvaResponseContent(JSON.stringify(base)), base);
});

test("parses JSON wrapped in a Markdown code fence", () => {
  assert.deepEqual(parseAhuvaResponseContent(`\`\`\`json\\n${JSON.stringify(base)}\\n\`\`\``), base);
});

test("extracts a valid JSON object after a short provider preamble", () => {
  assert.deepEqual(parseAhuvaResponseContent(`Here is the response:\\n${JSON.stringify(base)}`), base);
});

test("does not mistake braces inside JSON strings for object boundaries", () => {
  const value = { ...base, assistantMessage: "The sauce label says {reduced sodium}." };
  assert.deepEqual(parseAhuvaResponseContent(`\`\`\`json\\n${JSON.stringify(value)}\\n\`\`\``), value);
});

test("rejects incomplete, non-JSON and oversized provider content", () => {
  assert.equal(parseAhuvaResponseContent("I could not format that response."), null);
  assert.equal(parseAhuvaResponseContent('{"status":"ready"'), null);
  assert.equal(parseAhuvaResponseContent("x".repeat(8_001)), null);
});

import test from "node:test";
import assert from "node:assert/strict";
import { buildMealReviewPresentation } from "./meal-review-presentation.mjs";

const review = {
  understanding: "Rice and beans with pepper stew and eggs.",
  ingredients: [
    { name: "Beans", contribution: "Provide fibre and plant protein.", heartRelevance: "Fibre supports a heart-healthy eating pattern." },
    { name: "Eggs", contribution: "Provide protein.", heartRelevance: "Their overall contribution depends on the wider meal." },
  ],
  strengths: [{ title: "Fibre from beans", explanation: "Beans contribute dietary fibre." }],
  considerations: [{
    title: "Seasoning sodium",
    whyItMatters: "Stock seasoning can contribute sodium.",
    optionalAdjustment: "A lower-sodium seasoning or a little less could be considered.",
    reason: "This may reduce sodium while keeping the familiar flavour.",
  }],
  overall: {
    verdict: "Mixed picture",
    summary: "The ingredients bring together fibre, protein and energy, with seasoning as a possible sodium consideration.",
    confidenceNote: "Amounts and exact seasoning composition are not known.",
  },
};

test("builds the versioned four-section presentation contract", () => {
  const result = buildMealReviewPresentation(review);
  assert.equal(result.schemaVersion, 2);
  assert.equal(result.status, "ready");
  assert.equal(result.overview.verdict, "Mixed picture");
  assert.equal(result.ingredientCards.length, 2);
  assert.equal(result.biggerPicture.summary, review.overall.summary);
  assert.equal(result.opportunities.length, 1);
});

test("does not invent nutrient values or meal totals", () => {
  const result = buildMealReviewPresentation(review);
  assert.deepEqual(result.biggerPicture.evidence.nutrientReferences, []);
  assert.equal(result.biggerPicture.evidence.mealTotalsStatus, "not_calculated");
  assert.equal(result.biggerPicture.evidence.status, "qualitative_only");
});

test("keeps recommendations optional and preserves their explanation", () => {
  const result = buildMealReviewPresentation(review);
  assert.equal(result.opportunities[0].optionalAdjustment, review.considerations[0].optionalAdjustment);
  assert.equal(result.opportunities[0].reason, review.considerations[0].reason);
});

test("rejects an unvalidated or incomplete review", () => {
  assert.throws(() => buildMealReviewPresentation(null), TypeError);
  assert.throws(() => buildMealReviewPresentation({ ...review, ingredients: [] }), TypeError);
});

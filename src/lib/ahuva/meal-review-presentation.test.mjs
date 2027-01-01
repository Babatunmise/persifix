import test from "node:test";
import assert from "node:assert/strict";
import { buildMealReviewPresentation, attachIngredientReferenceEvidence } from "./meal-review-presentation.mjs";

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

test("attaches only high or moderate source-backed per-100 g references by ingredient ID", () => {
  const base = buildMealReviewPresentation(review);
  const evidence = {
    ingredients: [{
      id: "ingredient-0",
      name: "Beans, kidney, boiled",
      source: { name: "Canadian Nutrient File", version: "2026" },
      nutrientComposition: [
        { nutrientId: "protein", valuePer100gEdible: 8.7, unit: "g", confidenceClass: "high", valueType: "analytical" },
        { nutrientId: "sodium", valuePer100gEdible: 2, unit: "mg", confidenceClass: "limited", valueType: "analytical" },
        { nutrientId: "potassium", valuePer100gEdible: 300, unit: "mg", confidenceClass: "high", valueType: "assumed_zero" },
      ],
    }],
    unmatchedIngredients: [{ id: "ingredient-1", name: "Eggs" }],
  };
  const result = attachIngredientReferenceEvidence(base, evidence);
  assert.equal(result.ingredientCards[0].referenceValues.length, 1);
  assert.equal(result.ingredientCards[0].referenceValues[0].label, "Protein");
  assert.equal(result.ingredientCards[0].referenceValues[0].basis, "per 100 g edible portion");
  assert.equal(result.ingredientCards[1].referenceValues.length, 0);
  assert.equal(result.biggerPicture.evidence.status, "partial");
  assert.equal(result.biggerPicture.evidence.mealTotalsStatus, "not_calculated");
});

test("does not attach evidence to a card with a different ingredient ID", () => {
  const base = buildMealReviewPresentation(review);
  const result = attachIngredientReferenceEvidence(base, {
    ingredients: [{
      id: "not-the-same-ingredient",
      source: { name: "CNF", version: "2026" },
      nutrientComposition: [{ nutrientId: "protein", valuePer100gEdible: 5, unit: "g", confidenceClass: "high", valueType: "analytical" }],
    }],
    unmatchedIngredients: [],
  });
  assert.equal(result.ingredientCards[0].referenceValues.length, 0);
  assert.equal(result.biggerPicture.evidence.status, "qualitative_only");
});

test("builds nutrient reference groups without turning them into meal totals", () => {
  const base = buildMealReviewPresentation(review);
  const result = attachIngredientReferenceEvidence(base, {
    ingredients: [{
      id: "ingredient-0",
      name: "Beans, boiled",
      source: { name: "CNF", version: "2026" },
      nutrientComposition: [
        { nutrientId: "protein", valuePer100gEdible: 8.7, unit: "g", confidenceClass: "high", valueType: "analytical" },
        { nutrientId: "dietary_fibre", valuePer100gEdible: 6.4, unit: "g", confidenceClass: "high", valueType: "analytical" },
      ],
    }],
    unmatchedIngredients: [{ id: "ingredient-1", name: "Eggs" }],
  }, {
    status: "available",
    insights: [{
      id: "sodium-reference-context",
      title: "Sodium and blood pressure",
      body: "Sodium context.",
      nutrientId: "sodium",
      referenceValues: [{ ingredientName: "Beans, boiled", amount: 2, unit: "mg", confidenceClass: "high" }],
      sources: [{ organisation: "WHO", title: "Sodium reduction", url: "https://www.who.int/" }],
    }],
  });
  assert.equal(result.biggerPicture.evidence.compositionGroups.find((item) => item.id === "protein").references.length, 1);
  assert.equal(result.biggerPicture.evidence.compositionGroups.find((item) => item.id === "dietary_fibre").available, true);
  assert.ok(result.biggerPicture.evidence.unavailableNutrients.includes("Carbohydrate"));
  assert.equal(result.biggerPicture.evidence.mealTotalsStatus, "not_calculated");
  assert.equal(result.biggerPicture.evidence.insights[0].title, "Sodium and blood pressure");
});

test("shows CNF references with an explicit not-rated confidence label and carbohydrate coverage", () => {
  const base = buildMealReviewPresentation(review);
  const result = attachIngredientReferenceEvidence(base, {
    ingredients: [{
      id: "ingredient-0",
      name: "White rice, long-grain",
      source: {
        name: "Canadian Nutrient File",
        version: "2026",
        foodSourceDescription: "Food based on data from USDA: No changes",
      },
      nutrientComposition: [{
        nutrientId: "carbohydrate",
        valuePer100gEdible: 28.17,
        unit: "g",
        confidenceClass: "unrated",
        valueType: "external_reference",
      }],
    }],
    unmatchedIngredients: [{ id: "ingredient-1", name: "Eggs" }],
  });
  assert.equal(result.ingredientCards[0].referenceValues.length, 1);
  assert.equal(result.ingredientCards[0].referenceValues[0].confidence, "not rated");
  assert.match(result.ingredientCards[0].referenceValues[0].source, /Food based on data from USDA: No changes/);
  const carbohydrate = result.biggerPicture.evidence.compositionGroups.find((item) => item.id === "carbohydrate");
  assert.equal(carbohydrate.available, true);
  assert.equal(carbohydrate.references[0].value, 28.17);
  assert.equal(result.biggerPicture.evidence.mealTotalsStatus, "not_calculated");
  assert.ok(!result.biggerPicture.evidence.unavailableNutrients.includes("Carbohydrate"));
});

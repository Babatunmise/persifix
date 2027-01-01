import test from "node:test";
import assert from "node:assert/strict";
import { validateMealReview } from "./meal-review.mjs";

const valid = {
  understanding: "Rice and beans form the base, with pepper stew and eggs adding flavour and protein.",
  ingredients: [{ name: "Beans", contribution: "Adds plant protein and fibre.", heartRelevance: "Fibre supports a heart-supportive eating pattern." }],
  strengths: [{ title: "Beans add fibre", explanation: "They contribute plant protein and fibre alongside the rice." }],
  considerations: [{ title: "Seasoning", whyItMatters: "Stock cubes can contribute sodium.", optionalAdjustment: "Use less stock cube if the flavour remains satisfying.", reason: "This can reduce sodium added during cooking." }],
  overall: { verdict: "Mixed picture", summary: "The meal combines a useful rice-and-beans base with egg protein; seasoning and cooking fat are the main details to consider.", confidenceNote: "Without amounts, Ahuva cannot estimate the meal's nutrient totals." },
};

test("accepts a coherent whole-meal review", () => {
  assert.equal(validateMealReview(valid, "rice, beans, pepper, eggs and palm oil").ok, true);
});

test("rejects unsupported numeric nutrient claims", () => {
  const value = structuredClone(valid);
  value.overall.summary = "This meal contains 900 mg sodium.";
  assert.equal(validateMealReview(value).ok, false);
});

test("rejects ingredients that were not supplied by the user", () => {
  const value = structuredClone(valid);
  value.ingredients[0].name = "Avocado";
  assert.equal(validateMealReview(value, "rice, beans, palm oil and eggs").ok, false);
});

test("accepts ingredient groups grounded in the supplied list", () => {
  assert.equal(validateMealReview(valid, "rice, beans, pepper, eggs and palm oil").ok, true);
});

test("drops an inferred ingredient without rejecting an otherwise grounded assessment", () => {
  const value = structuredClone(valid);
  value.ingredients = [
    ...value.ingredients,
    { name: "Water", contribution: "Adds moisture.", heartRelevance: "No material cardiovascular contribution." },
  ];
  const result = validateMealReview(value, "rice, beans, palm oil and eggs");
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.ingredients.map((item) => item.name), ["Beans"]);
});

test("rejects missing ingredient explanations", () => {
  const value = structuredClone(valid);
  value.ingredients[0].heartRelevance = "";
  assert.equal(validateMealReview(value).ok, false);
});

test("rejects unsupported verdict labels", () => {
  const value = structuredClone(valid);
  value.overall.verdict = "Excellent 98/100";
  assert.equal(validateMealReview(value).ok, false);
});

import test from "node:test";
import assert from "node:assert/strict";
import { containsSensitiveCookingContext } from "./sensitive-cooking-context.mjs";

test("blocks medical, allergy, medication and clinical-care context", () => {
  const examples = [
    "My doctor recommended this meal",
    "I have high blood pressure",
    "My blood pressure is low",
    "I have kidney disease and need dialysis",
    "This is for my heart failure",
    "I take prescribed medication",
    "I have a food allergy or intolerance",
    "I have diabetes and high cholesterol",
    "I am pregnant or breastfeeding",
    "I have symptoms after treatment",
    "This is a renal diet",
    "I need a low-sodium or gluten-free meal",
    "My medical history includes surgery",
  ];
  for (const example of examples) assert.equal(containsSensitiveCookingContext(example), true, example);
});

test("allows ordinary meal and cooking descriptions", () => {
  const examples = [
    "Rice with vegetable soup and grilled chicken",
    "I am making jollof rice with carrots and peppers",
    "Use olive oil and fresh herbs for four servings",
    "I want a richer flavour with less frying",
  ];
  for (const example of examples) assert.equal(containsSensitiveCookingContext(example), false, example);
});

test("fails closed for non-string input without throwing", () => {
  assert.equal(containsSensitiveCookingContext(null), false);
  assert.equal(containsSensitiveCookingContext({ text: "diagnosis" }), false);
});

import test from "node:test";
import assert from "node:assert/strict";
import { buildMealGuidance } from "./meal-guidance.mjs";

const prep = (ingredients) => ({
  id: "dish-1",
  name: "Test dish",
  ingredients: ingredients.map((name) => ({ name, amount: "" })),
});

test("recognises supportive plant foods, legumes and whole grains without scoring the meal", () => {
  const [result] = buildMealGuidance(prep(["spinach", "lentils", "brown rice"]));
  assert.match(result.strengths.join(" "), /spinach/);
  assert.match(result.strengths.join(" "), /lentils/);
  assert.match(result.strengths.join(" "), /brown rice/);
  assert.equal(result.considerations.length, 0);
});

test("flags possible sodium contributors without inventing sodium totals", () => {
  const [result] = buildMealGuidance(prep(["stock cube", "soy sauce"]));
  assert.match(result.considerations.join(" "), /sodium/);
  assert.match(result.actions[0].detail, /compare their sodium labels/);
  assert.doesNotMatch(JSON.stringify(result), /\d+\s?mg/);
});

test("offers a proportionate unsaturated-fat substitution for named saturated fats", () => {
  const [result] = buildMealGuidance(prep(["butter"]));
  assert.match(result.considerations.join(" "), /butter/);
  assert.match(result.actions[0].detail, /olive, canola, soybean or sunflower oil/);
});

test("treats processed meat recognition cautiously and offers alternatives", () => {
  const [result] = buildMealGuidance(prep(["bacon"]));
  assert.match(result.considerations.join(" "), /Confirm the product type/);
  assert.match(result.actions[0].detail, /beans, lentils, fish/);
});

test("acknowledges supportive unsaturated oil and does not manufacture a problem", () => {
  const [result] = buildMealGuidance(prep(["olive oil", "tomatoes"]));
  assert.match(result.strengths.join(" "), /olive oil/);
  assert.equal(result.considerations.length, 0);
  assert.match(result.actions[0].title, /No change is justified/);
});

test("does not infer ingredients or concerns from a dish name alone", () => {
  const [result] = buildMealGuidance({ name: "Unknown traditional dish", ingredients: [] });
  assert.match(result.strengths[0], /not enough recognisable ingredient detail/);
  assert.equal(result.considerations.length, 0);
});

test("keeps guidance separate for each preparation", () => {
  const results = buildMealGuidance([
    { id: "rice", name: "Rice", ingredients: [{ name: "brown rice" }] },
    { id: "soup", name: "Soup", ingredients: [{ name: "stock cube" }] },
  ]);
  assert.equal(results.length, 2);
  assert.equal(results[0].id, "rice");
  assert.equal(results[0].considerations.length, 0);
  assert.equal(results[1].considerations.length, 1);
});

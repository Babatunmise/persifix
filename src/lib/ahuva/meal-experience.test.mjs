import assert from "node:assert/strict";
import test from "node:test";
import { buildMealExperience } from "./meal-experience.mjs";

test("explains the whole rice, beans and pepper meal and offers proportionate improvements", () => {
  const result = buildMealExperience({
    mealDescription: "Rice and beans with black pepper stew and eggs",
    ingredientNames: ["rice", "beans", "green pepper", "palm oil", "eggs", "Maggi", "curry", "thyme", "garlic"],
  });
  assert.match(result.summary, /starchy staple, pulses, vegetables, eggs, palm oil, seasonings/i);
  assert.ok(result.strengths.some((item) => /beans/i.test(item)));
  assert.ok(result.considerations.some((item) => item.id === "sodium"));
  assert.ok(result.considerations.some((item) => item.id === "fat"));
  assert.equal(result.limitations.length, 3);
  assert.match(result.evidenceLabel, /not a verified nutrient calculation/i);
});

test("does not invent a complete interpretation when ingredient roles are unclear", () => {
  const result = buildMealExperience({ mealDescription: "A family recipe", ingredientNames: ["special sauce", "house blend"] });
  assert.match(result.summary, /could not confidently group/i);
  assert.equal(result.considerations.length, 1);
  assert.match(result.considerations[0].action, /vegetable/i);
});

test("does not claim nutrient totals from missing quantities", () => {
  const result = buildMealExperience({ ingredientNames: ["rice", "stock cube"] });
  assert.ok(result.limitations.some((item) => /not a calculation/i.test(item)));
  assert.ok(result.considerations[0].explanation.includes("cannot tell how much sodium"));
});

import assert from "node:assert/strict";
import test from "node:test";
import { buildIngredientClarificationContext } from "./clarification-context.mjs";

test("includes each clarification answer with its exact ingredient and question", () => {
  const result = buildIngredientClarificationContext({
    meal: "Rice and chicken soup",
    preparations: [{ name: "Rice" }, { name: "Chicken soup" }],
    ingredientDraft: "rice, chicken, oil, tomatoes",
    history: [
      { description: "oil", question: "Which oil?", answer: "Sunflower oil" },
      { description: "chicken", question: "Is the skin included?", answer: "I'm not sure" },
    ],
  });

  assert.match(result, /Meal: Rice and chicken soup/);
  assert.match(result, /Preparations Ahuva identified: Rice; Chicken soup/);
  assert.match(result, /Ingredients available: rice, chicken, oil, tomatoes/);
  assert.match(result, /Ingredient: oil\nQuestion: Which oil\?\nUser answer: Sunflower oil/);
  assert.match(result, /User answer: I'm not sure/);
  assert.match(result, /single consolidated clarification pass/);
  assert.match(result, /Any detail not answered remains unknown/);
});

test("handles missing clarification history without inventing answers", () => {
  const result = buildIngredientClarificationContext({
    meal: "Vegetable soup",
    preparations: ["Vegetable soup"],
    ingredientDraft: "carrots and onions",
    history: [],
  });

  assert.match(result, /Meal: Vegetable soup/);
  assert.match(result, /Ingredients available: carrots and onions/);
  assert.doesNotMatch(result, /User answer:/);
});

import assert from "node:assert/strict";
import test from "node:test";
import { parseMealIngredientList } from "./meal-ingredient-list.mjs";

test("parses a long comma-separated whole-meal ingredient list", () => {
  assert.deepEqual(parseMealIngredientList("rice, tomatoes, onions, chicken, oil, pepper"), [
    "rice", "tomatoes", "onions", "chicken", "oil", "pepper",
  ]);
});

test("accepts new lines, bullet points and semicolons", () => {
  assert.deepEqual(parseMealIngredientList("• rice\n- tomatoes\n* onions; chicken"), [
    "rice", "tomatoes", "onions", "chicken",
  ]);
});

test("does not require dish-name prefixes or preparation labels", () => {
  assert.deepEqual(parseMealIngredientList("Rice and chicken soup ingredients: rice, chicken, stock"), [
    "Rice and chicken soup ingredients: rice", "chicken", "stock",
  ]);
});

test("ignores empty entries and non-string values", () => {
  assert.deepEqual(parseMealIngredientList("rice,,, onions; ; oil\n"), ["rice", "onions", "oil"]);
  assert.deepEqual(parseMealIngredientList(null), []);
});

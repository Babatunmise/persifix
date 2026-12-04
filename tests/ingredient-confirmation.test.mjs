import test from "node:test";
import assert from "node:assert/strict";
import { extractConfirmedIngredientText, isIngredientConfirmed } from "../src/lib/ingredient-confirmation.mjs";

test("recognises every item in a comma-separated confirmed list", () => {
  const turns = [{ role: "user", content: "Jollof rice" }, { role: "user", content: "I have chicken, rice, onions and tomatoes." }];
  const list = extractConfirmedIngredientText("meal", "Jollof rice", turns);
  const all = turns.map((turn) => turn.content).join(" ");
  for (const item of ["chicken", "rice", "onions", "tomatoes"]) assert.equal(isIngredientConfirmed(item, list, all), true, item);
});

test("does not infer inventory from a meal description alone", () => {
  const turns = [{ role: "user", content: "Chicken curry with rice" }];
  const list = extractConfirmedIngredientText("meal", "Chicken curry with rice", turns);
  assert.equal(isIngredientConfirmed("chicken", list, "Chicken curry with rice"), false);
  assert.equal(isIngredientConfirmed("rice", list, "Chicken curry with rice"), false);
});

test("negative availability overrides a positive list", () => {
  const turns = [{ role: "user", content: "Chicken curry" }, { role: "user", content: "I have chicken, rice and onions, but I don't have tomatoes." }];
  const list = extractConfirmedIngredientText("meal", "Chicken curry", turns);
  const all = turns.map((turn) => turn.content).join(" ");
  for (const item of ["chicken", "rice", "onions"]) assert.equal(isIngredientConfirmed(item, list, all), true, item);
  assert.equal(isIngredientConfirmed("tomatoes", list, all), false);
});

test("seasoning mentions do not count as ingredient inventory", () => {
  const turns = [{ role: "user", content: "Rice" }, { role: "user", content: "I season with salt, stock cubes and curry powder." }];
  const list = extractConfirmedIngredientText("meal", "Rice", turns);
  const all = turns.map((turn) => turn.content).join(" ");
  assert.equal(isIngredientConfirmed("salt", list, all), false);
  assert.equal(isIngredientConfirmed("chicken", list, all), false);
});

test("ingredients-first entry treats the submitted list as explicitly available", () => {
  const list = extractConfirmedIngredientText("ingredients", "Chicken, rice, onions", [{ role: "user", content: "Chicken, rice, onions" }]);
  for (const item of ["chicken", "rice", "onions"]) assert.equal(isIngredientConfirmed(item, list, list), true, item);
  assert.equal(isIngredientConfirmed("tomatoes", list, list), false);
});

test("parses the structured inventory field with literal or real newline separators", async () => {
  const { extractStructuredConfirmedIngredients } = await import("../src/lib/ingredient-confirmation.mjs");
  const literal = "Meal: chicken stew\\nIngredients the user confirms having: I have chicken, rice, onions\\nSeasonings: salt, stock cubes";
  const real = "Meal: chicken stew\nIngredients the user confirms having: I have chicken, rice, onions\nSeasonings: salt, stock cubes";
  for (const details of [literal, real]) {
    const list = extractStructuredConfirmedIngredients(details);
    for (const item of ["chicken", "rice", "onions"]) assert.equal(isIngredientConfirmed(item, list, details), true, item);
    assert.equal(isIngredientConfirmed("salt", list, details), false);
  }
});

test("matches common singular and plural ingredient forms", () => {
  const list = "tomatoes, potatoes, berries";
  assert.equal(isIngredientConfirmed("tomato", list, list), true);
  assert.equal(isIngredientConfirmed("potato", list, list), true);
  assert.equal(isIngredientConfirmed("berry", list, list), true);
});


test("recognises ingredients explicitly confirmed in the opening message", () => {
  const turns = [{ role: "user", content: "I want to cook with what I have: chicken, rice, tomatoes and onions." }];
  const list = extractConfirmedIngredientText("meal", turns[0].content, turns);
  for (const item of ["chicken", "rice", "tomatoes", "onions"]) {
    assert.equal(isIngredientConfirmed(item, list, turns[0].content), true, item);
  }
});

test("does not treat a meal name as confirmed inventory in the opening message", () => {
  const turns = [{ role: "user", content: "I want chicken curry with rice." }];
  const list = extractConfirmedIngredientText("meal", turns[0].content, turns);
  assert.equal(isIngredientConfirmed("chicken", list, turns[0].content), false);
  assert.equal(isIngredientConfirmed("rice", list, turns[0].content), false);
});

import assert from "node:assert/strict";
import test from "node:test";
import { getIngredientClarifications, understandIngredient } from "./ingredient-understanding.mjs";

test("recognises common Nigerian and West African staples", () => {
  assert.equal(understandIngredient("parboiled rice").category, "Staple");
  assert.equal(understandIngredient("garri").category, "Staple");
  assert.equal(understandIngredient("pounded yam").category, "Staple");
});

test("recognises local vegetables and aromatics", () => {
  assert.equal(understandIngredient("ugu").category, "Vegetable & aromatic");
  assert.equal(understandIngredient("ata rodo").category, "Vegetable & aromatic");
  assert.equal(understandIngredient("waterleaf").category, "Vegetable & aromatic");
});

test("recognises common proteins, fats and seasonings", () => {
  assert.equal(understandIngredient("goat meat").category, "Protein");
  assert.equal(understandIngredient("red palm oil").category, "Cooking fat");
  assert.equal(understandIngredient("crayfish").category, "Seasoning & flavour");
});

test("normalises case, punctuation and whitespace for aliases", () => {
  assert.deepEqual(understandIngredient("  Fresh-TOMATOES "), {
    recognised: true,
    category: "Vegetable & aromatic",
    canonicalName: "fresh tomatoes",
  });
});

test("leaves unfamiliar or compound names unclassified without rejecting them", () => {
  assert.deepEqual(understandIngredient("my family spice mix"), {
    recognised: false,
    category: null,
    canonicalName: null,
  });
  assert.deepEqual(understandIngredient(""), {
    recognised: false,
    category: null,
    canonicalName: null,
  });
});

test("does not rewrite the entered ingredient or invent quantities", () => {
  const result = understandIngredient("Ata Rodo");
  assert.equal(result.canonicalName, "ata rodo");
  assert.equal("amount" in result, false);
  assert.equal("nutrients" in result, false);
});

test("asks focused questions for generic ingredient labels", () => {
  assert.deepEqual(
    getIngredientClarifications([
      { name: "fish" },
      { name: "stock" },
      { name: "fresh tomatoes" },
    ]),
    [
      { name: "fish", prompt: "Which fish are you using, and is it fresh, smoked, dried or stockfish?" },
      { name: "stock", prompt: "What kind of stock is it, and how is it prepared?" },
    ],
  );
});

test("clarifies broad ingredient groups without questioning specific ingredients", () => {
  assert.deepEqual(
    getIngredientClarifications([{ name: "vegetables" }, { name: "greens" }, { name: "spices" }, { name: "sauce" }]),
    [
      { name: "vegetables", prompt: "Which vegetables are you planning to use?" },
      { name: "greens", prompt: "Which leafy greens are you using?" },
      { name: "spices", prompt: "Which spices or seasoning blend do you mean?" },
      { name: "sauce", prompt: "What sauce are you using, and what is in it?" },
    ],
  );
});

test("does not repeat a clarification for duplicate generic ingredient names", () => {
  assert.equal(
    getIngredientClarifications([{ name: "fish" }, { name: "Fish" }]).length,
    1,
  );
});

test("does not ask unnecessary follow-ups for already specific ingredients", () => {
  assert.deepEqual(
    getIngredientClarifications([{ name: "mackerel" }, { name: "groundnut oil" }, { name: "ugu" }]),
    [],
  );
});

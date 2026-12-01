import assert from "node:assert/strict";
import test from "node:test";
import {
  hasGenericCookingFat,
  hasUnquantifiedSodiumSource,
} from "./clinical-clarification.mjs";

const preparation = (...ingredients) => ({ ingredients });

test("flags salt when no amount is supplied", () => {
  assert.equal(hasUnquantifiedSodiumSource(preparation({ name: "salt", amount: "" })), true);
});

test("flags stock cubes when no amount is supplied", () => {
  assert.equal(hasUnquantifiedSodiumSource(preparation({ name: "stock cube", amount: "" })), true);
});

test("does not ask again when the sodium source has an amount", () => {
  assert.equal(hasUnquantifiedSodiumSource(preparation({ name: "salt", amount: "a small pinch" })), false);
});

test("does not flag meals without a recognised sodium source", () => {
  assert.equal(hasUnquantifiedSodiumSource(preparation({ name: "tomatoes", amount: "" })), false);
});

test("asks which fat is used when the ingredient is only called oil", () => {
  assert.equal(hasGenericCookingFat(preparation({ name: "oil", amount: "" })), true);
  assert.equal(hasGenericCookingFat(preparation({ name: "vegetable oil", amount: "" })), true);
});

test("does not ask for the type when a named fat is already supplied", () => {
  assert.equal(hasGenericCookingFat(preparation({ name: "olive oil", amount: "" })), false);
  assert.equal(hasGenericCookingFat(preparation({ name: "butter", amount: "" })), false);
});


test("does not repeat sodium clarification after the user supplies context", () => {
  assert.equal(
    hasUnquantifiedSodiumSource({
      ingredients: [{ name: "stock cube", amount: "" }],
      sodiumUse: "one cube",
    }),
    false,
  );
});

test("does not repeat sodium clarification when the user does not know", () => {
  assert.equal(
    hasUnquantifiedSodiumSource({
      ingredients: [{ name: "salt", amount: "" }],
      sodiumUse: "I don't know",
    }),
    false,
  );
});

test("does not repeat cooking-fat clarification after the user names the fat", () => {
  assert.equal(
    hasGenericCookingFat({
      ingredients: [{ name: "oil", amount: "" }],
      cookingFat: "olive oil",
    }),
    false,
  );
});

test("still asks about generic cooking fat when no answer is supplied", () => {
  assert.equal(
    hasGenericCookingFat({
      ingredients: [{ name: "oil", amount: "" }],
      cookingFat: "",
    }),
    true,
  );
});

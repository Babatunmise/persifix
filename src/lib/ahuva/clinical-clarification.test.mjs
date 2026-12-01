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

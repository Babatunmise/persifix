import assert from "node:assert/strict";
import test from "node:test";
import { splitCookingQuantityContext } from "./cooking-quantity-context.mjs";

test("splits a conversational quantity note with a semicolon", () => {
  assert.deepEqual(splitCookingQuantityContext("A medium pot for four; I’ll eat one plate."), {
    batchSize: "A medium pot for four",
    eatingAmount: "one plate.",
  });
});

test("understands a natural sentence without a semicolon", () => {
  assert.deepEqual(splitCookingQuantityContext("I’m making six pieces and I’ll have two"), {
    batchSize: "I’m making six pieces and",
    eatingAmount: "two",
  });
});

test("keeps a preparation estimate when no eating amount is stated", () => {
  assert.deepEqual(splitCookingQuantityContext("About two cups of rice"), {
    batchSize: "About two cups of rice",
    eatingAmount: "",
  });
});

test("returns empty context for blank input", () => {
  assert.deepEqual(splitCookingQuantityContext("  "), { batchSize: "", eatingAmount: "" });
});

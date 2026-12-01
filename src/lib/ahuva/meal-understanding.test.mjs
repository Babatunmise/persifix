import assert from "node:assert/strict";
import test from "node:test";
import {
  identifyPreparations,
  splitPreparationName,
} from "./meal-understanding.js";

test("recognises a meal with comma-separated dishes and a clear final preparation", () => {
  assert.deepEqual(
    identifyPreparations("Jollof rice, vegetable soup and grilled chicken"),
    ["Jollof rice", "vegetable soup", "grilled chicken"],
  );
});

test("keeps compound dishes together", () => {
  assert.deepEqual(identifyPreparations("Rice and beans"), ["Rice and beans"]);
  assert.deepEqual(
    identifyPreparations("Macaroni and cheese"),
    ["Macaroni and cheese"],
  );
});

test("separates two clearly named cooking preparations", () => {
  assert.deepEqual(
    identifyPreparations("Grilled chicken and roasted vegetables"),
    ["Grilled chicken", "roasted vegetables"],
  );
});

test("supports semicolon and newline boundaries", () => {
  assert.deepEqual(
    identifyPreparations("Soup; rice\nSteamed fish"),
    ["Soup", "rice", "Steamed fish"],
  );
});

test("preserves ambiguous conjunctions for user review", () => {
  assert.deepEqual(
    identifyPreparations("Rice and beans and grilled chicken"),
    ["Rice and beans", "grilled chicken"],
  );
  assert.deepEqual(splitPreparationName("Rice and beans"), [
    "Rice",
    "beans",
  ]);
});

test("does not invent preparations from empty input", () => {
  assert.deepEqual(identifyPreparations("  ;, \n "), []);
  assert.equal(splitPreparationName("Rice and beans"), null);
});

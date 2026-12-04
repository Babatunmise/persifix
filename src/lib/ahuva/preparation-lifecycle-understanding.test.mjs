import assert from "node:assert/strict";
import test from "node:test";
import { identifyExplicitPreparationUse } from "./preparation-lifecycle-understanding.mjs";

test("recognises explicit one-occasion wording for the named preparation", () => {
  assert.equal(identifyExplicitPreparationUse("Rice for one meal, soup for several days", "Rice"), "single_occasion");
});

test("recognises explicit extended-use wording independently per preparation", () => {
  assert.equal(identifyExplicitPreparationUse("Rice for one meal, soup for several days", "soup"), "extended_use");
});

test("does not infer lifecycle from dish identity or quantity", () => {
  assert.equal(identifyExplicitPreparationUse("Rice and soup, enough for six people", "Rice"), null);
  assert.equal(identifyExplicitPreparationUse("A large pot of vegetable soup", "vegetable soup"), null);
});

test("does not classify when preparation identity is absent or repeated", () => {
  assert.equal(identifyExplicitPreparationUse("Rice for one meal and rice for several days", "rice"), null);
  assert.equal(identifyExplicitPreparationUse("Soup for several days", "stew"), null);
});

test("does not classify conflicting or vague wording", () => {
  assert.equal(identifyExplicitPreparationUse("Soup for one meal or several days", "Soup"), null);
  assert.equal(identifyExplicitPreparationUse("Soup for lunch", "Soup"), null);
});

test("recognises an explicit multi-day preparation duration", () => {
  assert.equal(identifyExplicitPreparationUse("Vegetable soup meal prep for the week", "Vegetable soup"), "extended_use");
});

import test from "node:test";
import assert from "node:assert/strict";
import { normalizeFoodSearchTerm, parseEdibleMassGrams } from "./nutrition-input.mjs";

test("parses explicit metric edible mass", () => {
  assert.equal(parseEdibleMassGrams("120 g"), 120);
  assert.equal(parseEdibleMassGrams("1.5 kg"), 1500);
  assert.equal(parseEdibleMassGrams("1000 mg"), 1);
});

test("parses explicit imperial edible mass", () => {
  assert.equal(parseEdibleMassGrams("4 oz"), 4 * 28.349523125);
  assert.equal(parseEdibleMassGrams("0.5 lb"), 0.5 * 453.59237);
});

test("does not infer volume, count, serving or ambiguous mass", () => {
  for (const value of ["1 cup", "2 tbsp", "1 piece", "1 serving", "a handful", "100", "-10 g", "0 g", "1000000 g"]) {
    assert.equal(parseEdibleMassGrams(value), null, value);
  }
});

test("food search term is normalised and pattern characters are neutralised", () => {
  assert.equal(normalizeFoodSearchTerm("  Banana%_\\ raw  "), "Banana raw");
  assert.equal(normalizeFoodSearchTerm(""), "");
});

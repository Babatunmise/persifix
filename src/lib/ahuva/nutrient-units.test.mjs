import assert from "node:assert/strict";
import test from "node:test";
import { normalizeNutrientValue } from "./nutrient-units.mjs";

test("normalises grams, milligrams and micrograms to milligrams", () => {
  assert.deepEqual(normalizeNutrientValue(1, "g", "mass"), { value: 1000, unit: "mg" });
  assert.deepEqual(normalizeNutrientValue(250, "mg", "mass"), { value: 250, unit: "mg" });
  assert.deepEqual(normalizeNutrientValue(500, "µg", "mass"), { value: 0.5, unit: "mg" });
  assert.deepEqual(normalizeNutrientValue(500, "mcg", "mass"), { value: 0.5, unit: "mg" });
});

test("normalises kilojoules to kilocalories using the defined conversion factor", () => {
  const converted = normalizeNutrientValue(418.4, "kJ", "energy");
  assert.equal(converted.unit, "kcal");
  assert.ok(Math.abs(converted.value - 100) < 1e-10);
  assert.deepEqual(normalizeNutrientValue(100, "kcal", "energy"), { value: 100, unit: "kcal" });
});

test("rejects volume units rather than converting volume to nutrient mass", () => {
  assert.equal(normalizeNutrientValue(10, "ml", "mass"), null);
  assert.equal(normalizeNutrientValue(1, "cup", "mass"), null);
});

test("rejects unknown dimensions and invalid numeric values", () => {
  assert.equal(normalizeNutrientValue(1, "mg", "volume"), null);
  assert.equal(normalizeNutrientValue(-1, "mg", "mass"), null);
  assert.equal(normalizeNutrientValue(Number.NaN, "mg", "mass"), null);
});

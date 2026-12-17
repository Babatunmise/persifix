import assert from "node:assert/strict";
import test from "node:test";
import { getBatchScaleFactor, scaleIngredientAmount } from "./quantity-guidance.mjs";

test("calculates a batch ratio only from positive numeric batch sizes", () => {
  assert.equal(getBatchScaleFactor("4", "6"), 1.5);
  assert.equal(getBatchScaleFactor("2", "1"), 0.5);
  assert.equal(getBatchScaleFactor("0", "2"), null);
  assert.equal(getBatchScaleFactor("pot", "2"), null);
  assert.equal(getBatchScaleFactor("2", ""), null);
});

test("scales decimal and fractional ingredient amounts", () => {
  assert.deepEqual(scaleIngredientAmount("2", 1.5), { supported: true, value: "3", reason: null });
  assert.deepEqual(scaleIngredientAmount("1/2", 2), { supported: true, value: "1", reason: null });
  assert.deepEqual(scaleIngredientAmount("1 1/2", 2), { supported: true, value: "3", reason: null });
});

test("preserves the user's unit suffix when scaling an amount", () => {
  assert.deepEqual(scaleIngredientAmount("1/2 cup", 2), { supported: true, value: "1 cup", reason: null });
  assert.deepEqual(scaleIngredientAmount("2 tbsp", 1.5), { supported: true, value: "3 tbsp", reason: null });
});

test("does not guess ranges, taste-based amounts or descriptive quantities", () => {
  for (const amount of ["to taste", "a handful", "1-2 cups", "1–2 cups", "1 to 2 cups", "one medium onion", ""]) {
    assert.deepEqual(scaleIngredientAmount(amount, 2), {
      supported: false,
      value: amount,
      reason: "non_numeric_amount",
    });
  }
});

test("rejects invalid scale factors without changing the source amount", () => {
  assert.deepEqual(scaleIngredientAmount("2 cups", 0), {
    supported: false,
    value: "2 cups",
    reason: "invalid_input",
  });
});

test("scales only when both batch descriptions use the same unit", () => {
  assert.equal(getBatchScaleFactor("4 cups", "6 cups"), 1.5);
  assert.equal(getBatchScaleFactor("2 medium pots", "3 medium pots"), 1.5);
  assert.equal(getBatchScaleFactor("4 cups", "6 tablespoons"), null);
  assert.equal(getBatchScaleFactor("4", "6 cups"), null);
});

test("does not derive batch ratios from ranges or approximate batch descriptions", () => {
  assert.equal(getBatchScaleFactor("1-2 cups", "4 cups"), null);
  assert.equal(getBatchScaleFactor("1 to 2 cups", "4 cups"), null);
  assert.equal(getBatchScaleFactor("about 4 cups", "6 cups"), null);
});

test("leaves seasonings, fats, sweeteners, liquids and unknown ingredients for manual judgement", () => {
  for (const category of ["Seasoning & flavour", "Cooking fat", "Sweetener", "Liquid", null]) {
    assert.deepEqual(scaleIngredientAmount("2", 2, category), {
      supported: false,
      value: "2",
      reason: "manual_adjustment",
    });
  }
  assert.deepEqual(scaleIngredientAmount("2", 2, "Staple"), {
    supported: true,
    value: "4",
    reason: null,
  });
});

test("scales liquids only when a source-verified recipe explicitly permits it", () => {
  assert.deepEqual(scaleIngredientAmount("700 ml", 1.5, "Liquid"), {
    supported: false,
    value: "700 ml",
    reason: "manual_adjustment",
  });
  assert.deepEqual(scaleIngredientAmount("700 ml", 1.5, "Liquid", { allowVerifiedLiquid: true }), {
    supported: true,
    value: "1050 ml",
    reason: null,
  });
});

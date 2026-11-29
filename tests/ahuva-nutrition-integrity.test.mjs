import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateMealNutrition,
  mapFdcFoundationFood,
  FDC_FOUNDATION_RELEASE,
} from "../src/lib/ahuva-nutrition-integrity.mjs";

// Synthetic-only fixtures shaped like USDA Foundation Foods records.
// These are not USDA observations and must never be displayed as real foods.
const syntheticFoods = [
  {
    id: "synthetic:grain-a",
    name: "Synthetic whole grain, dry",
    foodState: "dry",
    basis: "per_100g_edible_portion",
    source: {
      publisher: "Sanctos synthetic test fixture",
      dataset: "Synthetic fixture set",
      dataType: "synthetic",
      release: "fixture-1",
      recordId: "grain-a",
      licence: "internal-test-only",
    },
    nutrients: {
      legacyEnergyKcal: { value: 350, unit: "kcal" },
      energyAtwaterGeneralKcal: { value: 350, unit: "kcal" },
      energyAtwaterSpecificKcal: { value: 350, unit: "kcal" },
      proteinG: { value: 10, unit: "g" },
      carbohydrateG: { value: 70, unit: "g" },
      sugarsTotalG: { value: 2, unit: "g" },
      sugarsTotalNleaG: { value: 2, unit: "g" },
      fibreG: { value: 8, unit: "g" },
      totalFatG: { value: 3, unit: "g" },
      saturatedFatG: { value: 0.5, unit: "g" },
      sodiumMg: { value: 5, unit: "mg" },
      potassiumMg: { value: 300, unit: "mg" },
    },
  },
  {
    id: "synthetic:legume-b",
    name: "Synthetic legume, cooked",
    foodState: "cooked",
    basis: "per_100g_edible_portion",
    source: {
      publisher: "Sanctos synthetic test fixture",
      dataset: "Synthetic fixture set",
      dataType: "synthetic",
      release: "fixture-1",
      recordId: "legume-b",
      licence: "internal-test-only",
    },
    nutrients: {
      legacyEnergyKcal: { value: 120, unit: "kcal" },
      energyAtwaterGeneralKcal: { value: 120, unit: "kcal" },
      energyAtwaterSpecificKcal: { value: 120, unit: "kcal" },
      proteinG: { value: 7, unit: "g" },
      carbohydrateG: { value: 20, unit: "g" },
      sugarsTotalG: { value: 1, unit: "g" },
      sugarsTotalNleaG: { value: 1, unit: "g" },
      fibreG: { value: 6, unit: "g" },
      totalFatG: { value: 1, unit: "g" },
      saturatedFatG: { value: 0.2, unit: "g" },
      sodiumMg: { value: 2, unit: "mg" },
      potassiumMg: { value: 250, unit: "mg" },
    },
  },
];

test("maps a Foundation-shaped record and pins release provenance", () => {
  const mapped = mapFdcFoundationFood({
    fdcId: 999999,
    dataType: "Foundation",
    description: "Synthetic test food",
    foodNutrients: [
      { nutrient: { id: 1008, number: "208", name: "Energy", unitName: "kcal" }, amount: 123 },
      { nutrient: { id: 2047, number: "957", name: "Energy (Atwater General Factors)", unitName: "kcal" }, amount: 130 },
      { nutrient: { id: 1063, number: "269.3", name: "Sugars, Total", unitName: "g" }, amount: 4.5 },
      { nutrient: { id: 1003, name: "Protein", unitName: "g" }, amount: 4.5 },
      { nutrient: { id: 1093, name: "Sodium", unitName: "mg" }, amount: null },
    ],
  });

  assert.equal(mapped.ok, true);
  assert.equal(mapped.food.source.release, FDC_FOUNDATION_RELEASE);
  assert.equal(mapped.food.source.sourceVersion, "16.0");
  assert.equal(mapped.food.source.recordId, "999999");
  assert.equal(mapped.food.nutrients.legacyEnergyKcal.value, 123);
  assert.equal(mapped.food.nutrients.energyAtwaterGeneralKcal.value, 130);
  assert.equal(mapped.food.nutrients.sugarsTotalG.value, 4.5);
  assert.equal(mapped.food.nutrients.sodiumMg.value, null);
  assert.equal(mapped.food.nutrients.sodiumMg.missingness, "not_reported");
});

test("rejects non-Foundation data types", () => {
  const result = mapFdcFoundationFood({
    fdcId: 123,
    dataType: "Branded",
    description: "Synthetic",
    foodNutrients: [],
  });
  assert.deepEqual(result, { ok: false, reason: "unsupported_fdc_data_type" });
});

test("calculates deterministic per-serving totals from edible grams", () => {
  const result = calculateMealNutrition({
    foods: syntheticFoods,
    ingredients: [
      { foodId: "synthetic:grain-a", edibleGrams: 100, foodState: "dry" },
      { foodId: "synthetic:legume-b", edibleGrams: 200, foodState: "cooked" },
    ],
    servings: 2,
    datasetRelease: "fixture-1",
  });

  assert.equal(result.ok, true);
  assert.equal(result.status, "complete");
  assert.equal(result.totals.energyAtwaterGeneralKcal.value, 590);
  assert.equal(result.totals.energyAtwaterGeneralKcal.perServingValue, 295);
  assert.equal(result.totals.proteinG.value, 24);
  assert.equal(result.totals.sodiumMg.value, 9);
});

test("keeps missing nutrient observations incomplete instead of treating them as zero", () => {
  const foods = structuredClone(syntheticFoods);
  foods[1].nutrients.potassiumMg = {
    value: null,
    unit: "mg",
    missingness: "not_analysed",
  };

  const result = calculateMealNutrition({
    foods,
    ingredients: [
      { foodId: "synthetic:grain-a", edibleGrams: 100 },
      { foodId: "synthetic:legume-b", edibleGrams: 100 },
    ],
    servings: 2,
    datasetRelease: "fixture-1",
  });

  assert.equal(result.ok, true);
  assert.equal(result.status, "partial");
  assert.equal(result.totals.potassiumMg.status, "incomplete");
  assert.equal(result.totals.potassiumMg.value, null);
  assert.equal(result.totals.potassiumMg.knownSubtotal, 300);
  assert.deepEqual(result.totals.potassiumMg.missingFoodIds, ["synthetic:legume-b"]);
});

test("preserves a reported zero as a real observation", () => {
  const foods = structuredClone(syntheticFoods);
  foods[0].nutrients.sodiumMg.value = 0;
  const result = calculateMealNutrition({
    foods: [foods[0]],
    ingredients: [{ foodId: "synthetic:grain-a", edibleGrams: 50 }],
    servings: 1,
    datasetRelease: "fixture-1",
  });
  assert.equal(result.totals.sodiumMg.status, "complete");
  assert.equal(result.totals.sodiumMg.value, 0);
});

test("rejects raw/cooked food-state mismatches", () => {
  const result = calculateMealNutrition({
    foods: syntheticFoods,
    ingredients: [{ foodId: "synthetic:legume-b", edibleGrams: 100, foodState: "dry" }],
    servings: 1,
    datasetRelease: "fixture-1",
  });
  assert.deepEqual(result, {
    ok: false,
    reason: "food_state_mismatch",
    foodId: "synthetic:legume-b",
  });
});

test("rejects household units and unknown mass conversions", () => {
  const result = calculateMealNutrition({
    foods: syntheticFoods,
    ingredients: [{ foodId: "synthetic:grain-a", quantity: 1, unit: "cup" }],
    servings: 1,
    datasetRelease: "fixture-1",
  });
  assert.deepEqual(result, {
    ok: false,
    reason: "edible_grams_required",
    foodId: "synthetic:grain-a",
  });
});

test("requires a pinned dataset release and valid servings", () => {
  const common = {
    foods: syntheticFoods,
    ingredients: [{ foodId: "synthetic:grain-a", edibleGrams: 50 }],
  };
  assert.equal(calculateMealNutrition({ ...common, servings: 0, datasetRelease: "fixture-1" }).reason, "invalid_servings");
  assert.equal(calculateMealNutrition({ ...common, servings: 1 }).reason, "missing_dataset_release");
});


test("does not interpret an unqualified source zero as a confirmed zero", () => {
  const mapped = mapFdcFoundationFood({
    fdcId: 999998,
    dataType: "Foundation",
    description: "Synthetic zero-semantics test",
    foodNutrients: [
      { nutrient: { id: 1093, name: "Sodium", unitName: "mg" }, amount: 0 },
    ],
  });
  const sodium = mapped.food.nutrients.sodiumMg;
  assert.equal(sodium.value, null);
  assert.equal(sodium.rawValue, 0);
  assert.equal(sodium.missingness, "zero_semantics_unverified");
});

test("preserves a zero with LOQ as below-quantification, not as zero", () => {
  const mapped = mapFdcFoundationFood({
    fdcId: 999997,
    dataType: "Foundation",
    description: "Synthetic LOQ test",
    foodNutrients: [
      { nutrient: { id: 1093, name: "Sodium", unitName: "mg" }, amount: 0, loq: 0.03 },
    ],
  });
  const sodium = mapped.food.nutrients.sodiumMg;
  assert.equal(sodium.value, null);
  assert.equal(sodium.rawValue, 0);
  assert.equal(sodium.loq, 0.03);
  assert.equal(sodium.missingness, "below_quantification");
});

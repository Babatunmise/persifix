import assert from "node:assert/strict";
import test from "node:test";
import { adaptCnfNutrientAmount, adaptFoodCompositionRecord, mapCnfNutrientSource, validateFoodCompositionSource } from "./food-composition-adapter.mjs";
import { calculateMealNutrients } from "./pot-math.mjs";

const source = {
  id: "approved-source",
  name: "Approved test source",
  version: "2026.1",
  license: "CC0 1.0",
  attribution: "Test attribution",
  commercialUseApproved: true,
  coverageRegions: ["Global test fixture"],
};

const catalogIdentity = {
  id: "ingredient-oats",
  type: "ingredient",
  canonicalName: "Oats",
  origin: "catalog",
  sourceRef: {
    sourceId: source.id,
    recordId: "oats-123",
    version: source.version,
  },
};

const nutrients = [{
  nutrientId: "sodium",
  value: 2,
  unit: "mg",
  dimension: "mass",
  basis: "per_100g_edible",
  valueType: "analytical",
}];

function adapt(overrides = {}) {
  return adaptFoodCompositionRecord({
    source,
    sourceRecordId: "oats-123",
    sourceFoodName: "Oats, rolled, dry",
    sourceLanguage: "en",
    sourceRegion: "Global test fixture",
    foodIdentity: catalogIdentity,
    preparationState: "raw",
    nutrients,
    ...overrides,
  });
}

test("validates a source manifest with commercial rights and traceable attribution", () => {
  assert.deepEqual(validateFoodCompositionSource(source), { valid: true, issues: [] });
});

test("adapts an explicitly mapped catalogue ingredient and preserves source provenance", () => {
  const result = adapt();
  assert.equal(result.status, "adapted");
  assert.equal(result.record.foodId, "ingredient-oats");
  assert.equal(result.record.sourceFoodId, "oats-123");
  assert.equal(result.record.sourceFoodName, "Oats, rolled, dry");
  assert.equal(result.record.sourceLanguage, "en");
  assert.equal(result.record.sourceRegion, "Global test fixture");
  assert.equal(result.record.source.license, "CC0 1.0");
});

test("blocks source adaptation when commercial reuse is not approved", () => {
  const result = adapt({
    source: { ...source, commercialUseApproved: false },
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("source_commercial_use_not_approved"));
});

test("blocks a catalogue identity mapped to a different source record or version", () => {
  const wrongRecord = adapt({ sourceRecordId: "other-record" });
  assert.equal(wrongRecord.status, "blocked");
  assert.ok(wrongRecord.issues.includes("catalog_identity_record_mismatch"));

  const wrongVersion = adapt({
    source: { ...source, version: "2027.1" },
  });
  assert.equal(wrongVersion.status, "blocked");
  assert.ok(wrongVersion.issues.includes("catalog_identity_version_mismatch"));
});

test("blocks dishes from being adapted as generic ingredient composition records", () => {
  const result = adapt({
    foodIdentity: {
      id: "dish-oats",
      type: "dish",
      canonicalName: "Oat porridge",
      origin: "user_entered",
    },
  });
  assert.equal(result.status, "blocked");
  assert.ok(result.issues.includes("food_composition_identity_must_be_ingredient"));
});

test("accepts a user-entered ingredient only when it is explicitly mapped to a licensed source record", () => {
  const result = adapt({
    foodIdentity: {
      id: "ingredient-oats-user",
      type: "ingredient",
      canonicalName: "Rolled oats",
      origin: "user_entered",
    },
  });
  assert.equal(result.status, "adapted");
  assert.equal(result.record.foodId, "ingredient-oats-user");
  assert.equal(result.record.sourceFoodId, "oats-123");
});

test("blocks invalid source coverage metadata and missing source language", () => {
  const invalidCoverage = validateFoodCompositionSource({
    ...source,
    coverageRegions: "worldwide",
  });
  assert.equal(invalidCoverage.valid, false);
  assert.ok(invalidCoverage.issues.includes("source_coverage_regions_invalid"));

  const missingLanguage = adapt({ sourceLanguage: "" });
  assert.equal(missingLanguage.status, "blocked");
  assert.ok(missingLanguage.issues.includes("source_language_required"));
});

test("adapted food records flow into Pot Math with source traceability intact", () => {
  const adapted = adapt();
  assert.equal(adapted.status, "adapted");

  const result = calculateMealNutrients({
    ingredientUses: [{
      id: "oats-use",
      foodRecord: adapted.record,
      edibleMassGrams: 50,
      preparationState: "raw",
    }],
    nutrientIds: ["sodium"],
  });

  assert.equal(result.status, "complete");
  assert.equal(result.nutrients[0].total, 1);
  assert.equal(result.nutrients[0].contributions[0].sourceFoodId, "oats-123");
  assert.equal(result.nutrients[0].contributions[0].sourceFoodName, "Oats, rolled, dry");
});

test("maps all published CNF nutrient source classifications without guessing unknown types", () => {
  assert.equal(mapCnfNutrientSource("Analytical"), "analytical");
  assert.equal(mapCnfNutrientSource("Imputed"), "imputed");
  assert.equal(mapCnfNutrientSource("Calculated"), "calculated");
  assert.equal(mapCnfNutrientSource("Assumed as zero"), "assumed_zero");
  assert.equal(mapCnfNutrientSource("Calculated from a recipe"), "calculated_from_recipe");
  assert.equal(mapCnfNutrientSource("Provisional"), "provisional");
  assert.equal(mapCnfNutrientSource("Unknown"), null);
});

test("adapts a joined CNF 2026 nutrient row with source and quality metadata", () => {
  const result = adaptCnfNutrientAmount({
    Food_Code: "7215",
    Nutrient_Code: "306",
    Nutrient_Amount: "120",
    STD_Error: "2.5",
    Observations: "8",
    Nutrient_Source_Code: "0",
    Nutrient_Source_Description_EN: "Analytical",
    Nutrient_Unit: "mg",
    Nutrient_Last_Updated_Date: "2026-05-08",
  });
  assert.equal(result.status, "adapted");
  assert.deepEqual(result.nutrient, {
    nutrientId: "306",
    value: 120,
    unit: "mg",
    dimension: "mass",
    basis: "per_100g_edible",
    valueType: "analytical",
    sourceCode: 0,
    sourceDescription: "Analytical",
    observations: 8,
    standardError: 2.5,
    lastUpdatedAt: "2026-05-08",
  });
});

test("does not convert missing CNF nutrient values to zero", () => {
  const result = adaptCnfNutrientAmount({
    Nutrient_Code: "306",
    Nutrient_Amount: "",
    Nutrient_Source_Code: "0",
    Nutrient_Source_Description_EN: "Analytical",
    Nutrient_Unit: "mg",
    Nutrient_Last_Updated_Date: "2026-05-08",
  });
  assert.deepEqual(result, { status: "blocked", issue: "cnf_nutrient_amount_invalid" });
});

test("blocks unknown CNF source classifications and unsupported units", () => {
  const base = {
    Nutrient_Code: "306",
    Nutrient_Amount: "120",
    STD_Error: "",
    Observations: "",
    Nutrient_Source_Code: "0",
    Nutrient_Unit: "mg",
    Nutrient_Last_Updated_Date: "2026-05-08",
  };
  assert.deepEqual(
    adaptCnfNutrientAmount({ ...base, Nutrient_Source_Description_EN: "Unreviewed" }),
    { status: "blocked", issue: "cnf_nutrient_source_type_unknown" },
  );
  assert.deepEqual(
    adaptCnfNutrientAmount({ ...base, Nutrient_Source_Description_EN: "Analytical", Nutrient_Unit: "IU" }),
    { status: "blocked", issue: "cnf_nutrient_unit_unsupported" },
  );
});

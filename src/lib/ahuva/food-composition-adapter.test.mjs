import assert from "node:assert/strict";
import test from "node:test";
import { adaptCnfNutrientAmount, adaptFoodCompositionRecord, mapCnfNutrientSource, validateFoodCompositionSource } from "./food-composition-adapter.mjs";
import { isValidIsoDate, validateFoodCompositionRecord } from "./food-composition.mjs";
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

test("maps all 21 published CNF nutrient source descriptions without guessing unknown types", () => {
  const cases = [
    ["Nutrient analyzed in a Canadian government lab", "analytical"],
    ["Nutrient analyzed in Canadian product (non-government lab). Documentation complete.", "analytical"],
    ["Nutrient imputed from a similar USDA food", "imputed"],
    ["Nutrient value imputed from data other than USDA", "imputed"],
    ["Nutrient calculated from USDA data", "calculated"],
    ["Nutrient calculated from data other than USDA", "calculated"],
    ["Calculated from analytical Canadian data", "calculated"],
    ["Calculated field", "calculated"],
    ["Nutrient value is an assumed zero", "assumed_zero"],
    ["Calculated using a recipe", "calculated_from_recipe"],
    ["Provisional data", "provisional"],
    ["No change from USDA", "external_reference"],
    ["Nutrient from the label declaration", "label_declared"],
    ["Nutrient from canadian industry. Documentation incomplete.", "industry_unverified"],
    ["Nutrient value of food created for the Nutrition Canada Survey", "survey_legacy"],
    ["Calculated from literature for surveys only", "survey_legacy"],
    ["Nutrient levels changed to meet the canadian regulations", "regulatory_adjusted"],
    ["Nutrient derived from scientific literature", "literature_derived"],
    ["Danish Food Composition Databank (revision 5.0) Danish Institute for Food and Veterinary Research (revision 5)", "external_reference"],
    ["Fineli. Finnish food composition database. National Public Health Institute.", "external_reference"],
    ["International database", "external_reference"],
  ];
  for (const [description, expected] of cases) {
    assert.equal(mapCnfNutrientSource(description), expected, description);
  }
  assert.equal(mapCnfNutrientSource("Unreviewed source"), null);
});

test("normalizes repeated whitespace and case in published CNF source descriptions", () => {
  assert.equal(
    mapCnfNutrientSource("  NUTRIENT   analyzed in a Canadian government lab  "),
    "analytical",
  );
});


test("validates real calendar dates for nutrient provenance", () => {
  assert.equal(isValidIsoDate("2024-02-29"), true);
  assert.equal(isValidIsoDate("2026-02-28"), true);
  assert.equal(isValidIsoDate("2026-02-29"), false);
  assert.equal(isValidIsoDate("2026-02-31"), false);
  assert.equal(isValidIsoDate("2026-13-01"), false);
  assert.equal(isValidIsoDate("2026-2-01"), false);
});

test("blocks CNF nutrient rows with impossible source update dates", () => {
  const result = adaptCnfNutrientAmount({
    Nutrient_Code: 100,
    Nutrient_Amount: 20,
    Nutrient_Source_Code: 1,
    Observations: 3,
    STD_Error: 0.5,
    Nutrient_Unit: "mg",
    Nutrient_Source_Description_EN: "Nutrient analyzed in a Canadian government lab",
    Nutrient_Last_Updated_Date: "2026-02-31",
  });
  assert.deepEqual(result, { status: "blocked", issue: "cnf_nutrient_update_date_invalid" });
});

test("rejects impossible nutrient update dates in canonical food records", () => {
  const record = {
    foodId: "food-date-test",
    foodName: "Date test food",
    preparationState: "raw",
    source: {
      id: "source-date-test",
      name: "Date test source",
      version: "1",
      license: "Test",
      attribution: "Test",
      commercialUseApproved: true,
    },
    nutrients: [{
      nutrientId: "sodium",
      value: 1,
      unit: "mg",
      dimension: "mass",
      basis: "per_100g_edible",
      valueType: "analytical",
      lastUpdatedAt: "2026-02-31",
    }],
  };
  const validation = validateFoodCompositionRecord(record);
  assert.equal(validation.valid, false);
  assert.ok(validation.issues.includes("nutrient_last_updated_date_invalid"));
});

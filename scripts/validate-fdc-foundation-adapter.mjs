import fs from "node:fs";
import { mapFdcFoundationFood, INITIAL_NUTRIENTS } from "../src/lib/ahuva-nutrition-integrity.mjs";

const file = process.argv[2];
if (!file) throw new Error("Usage: node validate-fdc-foundation-adapter.mjs <foundation-json>");
const raw = JSON.parse(fs.readFileSync(file, "utf8"));
const records = Array.isArray(raw) ? raw : raw.FoundationFoods ?? raw.foundationFoods ?? raw.foods;
if (!Array.isArray(records)) throw new Error("Unrecognised Foundation Foods JSON root");

const summary = {
  release: "2026-10-29 / Version 16.0",
  sourceRecords: records.length,
  mappedRecords: 0,
  mappingFailures: [],
  mappedNutrientObservations: Object.fromEntries(INITIAL_NUTRIENTS.map(n => [n.key, 0])),
  unresolvedZeroObservations: 0,
  belowQuantificationObservations: 0,
  invalidSourceValueObservations: 0,
  invalidSourceValueExamples: [],
  unresolvedZeroExamples: [],
  positiveObservations: 0,
  missingObservations: 0,
  sampleRecords: []
};

for (const rawFood of records) {
  const mapped = mapFdcFoundationFood(rawFood);
  if (!mapped.ok) {
    summary.mappingFailures.push({ fdcId: rawFood.fdcId ?? null, reason: mapped.reason });
    continue;
  }
  summary.mappedRecords++;
  const mappedNutrients = mapped.food.nutrients;
  for (const nutrient of INITIAL_NUTRIENTS) {
    const observation = mappedNutrients[nutrient.key];
    if (!observation) continue;
    summary.mappedNutrientObservations[nutrient.key]++;
    if (observation.missingness === "zero_semantics_unverified") {
      summary.unresolvedZeroObservations++;
      if (summary.unresolvedZeroExamples.length < 20) summary.unresolvedZeroExamples.push({
        fdcId: rawFood.fdcId, food: rawFood.description, nutrientKey: nutrient.key,
        sourceNutrientId: observation.sourceNutrientId, rawValue: observation.rawValue
      });
    } else if (observation.missingness === "below_quantification") summary.belowQuantificationObservations++;
    else if (observation.missingness === "invalid_source_value") {
      summary.invalidSourceValueObservations++;
      if (summary.invalidSourceValueExamples.length < 20) summary.invalidSourceValueExamples.push({
        fdcId: rawFood.fdcId, food: rawFood.description, nutrientKey: nutrient.key,
        sourceNutrientId: observation.sourceNutrientId, rawValue: observation.rawValue,
        sourceNutrientName: observation.sourceNutrientName
      });
    }
    else if (observation.missingness === "not_reported") summary.missingObservations++;
    else if (typeof observation.value === "number") summary.positiveObservations++;
  }
  if (summary.sampleRecords.length < 12 && /(chickpea|rice|oat|tomato|spinach|chicken|lentil|potato|olive oil)/i.test(rawFood.description ?? "")) {
    summary.sampleRecords.push({
      fdcId: rawFood.fdcId,
      description: rawFood.description,
      mappedNutrients: mapped.food.nutrients
    });
  }
}

if (summary.mappingFailures.length > 0) {
  throw new Error(`Adapter rejected ${summary.mappingFailures.length} of ${records.length} Foundation records: ${JSON.stringify(summary.mappingFailures.slice(0, 5))}`);
}
if (summary.mappedRecords !== records.length) {
  throw new Error(`Mapped ${summary.mappedRecords} of ${records.length} records`);
}
if (summary.mappedNutrientObservations.energyAtwaterGeneralKcal === 0) {
  throw new Error("No Atwater general energy observations mapped");
}
if (summary.mappedNutrientObservations.sugarsTotalG === 0) {
  throw new Error("No total-sugars observations mapped");
}

fs.writeFileSync("fdc-foundation-adapter-validation.json", JSON.stringify(summary, null, 2) + "\n");
console.log(JSON.stringify({
  sourceRecords: summary.sourceRecords,
  mappedRecords: summary.mappedRecords,
  mappedNutrientObservations: summary.mappedNutrientObservations,
  unresolvedZeroObservations: summary.unresolvedZeroObservations,
  belowQuantificationObservations: summary.belowQuantificationObservations,
  invalidSourceValueObservations: summary.invalidSourceValueObservations,
  invalidSourceValueExamples: summary.invalidSourceValueExamples,
  unresolvedZeroExamples: summary.unresolvedZeroExamples,
  positiveObservations: summary.positiveObservations,
  missingObservations: summary.missingObservations
}, null, 2));

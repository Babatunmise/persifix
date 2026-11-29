import fs from "node:fs";

const file = process.argv[2];
if (!file) throw new Error("Usage: node audit-fdc-foundation.mjs <foundation-json>");
const raw = JSON.parse(fs.readFileSync(file, "utf8"));
const records = Array.isArray(raw) ? raw
  : raw.FoundationFoods ?? raw.foundationFoods ?? raw.foods ?? null;
if (!Array.isArray(records)) {
  throw new Error(`Unrecognised Foundation Foods JSON root keys: ${Object.keys(raw).join(", ")}`);
}

const targetNutrients = [
  [1008, "legacy_energy_1008_kcal"], [2047, "energy_atwater_general_kcal"],
  [2048, "energy_atwater_specific_kcal"], [1003, "protein_g"], [1005, "carbohydrate_g"],
  [2000, "sugars_total_nlea_g"], [1063, "sugars_total_alt_g"],
  [1079, "fibre_g"], [1004, "total_fat_g"],
  [1258, "saturated_fat_g"], [1093, "sodium_mg"], [1092, "potassium_mg"]
];
const totals = Object.fromEntries(targetNutrients.map(([id, key]) => [key, {
  recordsWithValue: 0, recordsMissing: 0, recordsWithMultipleObservations: 0,
  sampleValues: 0, numericZeroValues: 0, belowLoqValues: 0, loqAnnotatedValues: 0,
  sampleCountObservations: 0, standardErrorObservations: 0,
  minMaxMedianObservations: 0, derivationCodes: {}, units: {}
}]));
const dataTypes = {};
const foodStates = {};
const nutrientIdFrequency = new Map();
const nutrientFoods = new Map();
const portionStats = { foodsWithPortions: 0, portionRows: 0, rowsWithGramWeight: 0 };
const examples = [];
const schemaKeys = { food: new Set(), nutrientObservation: new Set(), nutrientDefinition: new Set(), foodPortion: new Set(), derivation: new Set() };
let recordsWithNutrients = 0;
let recordsWithSampleMetadata = 0;
let recordsWithDerivationMetadata = 0;

for (const food of records) {
  Object.keys(food).forEach(key => schemaKeys.food.add(key));
  dataTypes[food.dataType ?? "missing"] = (dataTypes[food.dataType ?? "missing"] ?? 0) + 1;
  const desc = String(food.description ?? "").toLowerCase();
  const state = /cooked|boiled|steamed|roasted|baked|fried|raw|dry|dried|canned/.exec(desc)?.[0] ?? "unspecified";
  foodStates[state] = (foodStates[state] ?? 0) + 1;
  const nutrients = Array.isArray(food.foodNutrients) ? food.foodNutrients : [];
  if (nutrients.length) recordsWithNutrients++;
  if (nutrients.some(n => n.dataPoints != null || n.min != null || n.max != null || n.median != null)) recordsWithSampleMetadata++;
  if (nutrients.some(n => n.foodNutrientDerivation || n.derivationCode || n.derivationDescription)) recordsWithDerivationMetadata++;

  const byId = new Map();
  for (const item of nutrients) {
    Object.keys(item).forEach(key => schemaKeys.nutrientObservation.add(key));
    if (item.nutrient && typeof item.nutrient === "object") Object.keys(item.nutrient).forEach(key => schemaKeys.nutrientDefinition.add(key));
    if (item.foodNutrientDerivation && typeof item.foodNutrientDerivation === "object") Object.keys(item.foodNutrientDerivation).forEach(key => schemaKeys.derivation.add(key));
    const id = item.nutrient?.id ?? item.nutrientId;
    if (id != null) {
      const numericId = Number(id);
      if (!byId.has(numericId)) byId.set(numericId, []);
      byId.get(numericId).push(item);
      const existing = nutrientIdFrequency.get(numericId) ?? {
        id: numericId, number: item.nutrient?.number ?? null,
        name: item.nutrient?.name ?? null, unit: item.nutrient?.unitName ?? null,
        observations: 0, foods: 0
      };
      existing.observations++;
      nutrientIdFrequency.set(numericId, existing);
      if (!nutrientFoods.has(numericId)) nutrientFoods.set(numericId, new Set());
      nutrientFoods.get(numericId).add(food.fdcId);
    }
  }
  for (const id of byId.keys()) {
    const entry = nutrientIdFrequency.get(id);
    if (entry) entry.foods++;
  }
  for (const [id, key] of targetNutrients) {
    const observations = byId.get(id) ?? [];
    const valid = observations.filter(n => typeof n.amount === "number" && Number.isFinite(n.amount));
    const metric = totals[key];
    if (valid.length) metric.recordsWithValue++;
    else metric.recordsMissing++;
    if (observations.length > 1) metric.recordsWithMultipleObservations++;
    metric.sampleValues += valid.length;
    metric.numericZeroValues += valid.filter(n => n.amount === 0 && !(typeof n.loq === "number" && n.loq > 0)).length;
    metric.belowLoqValues += valid.filter(n => n.amount === 0 && typeof n.loq === "number" && n.loq > 0).length;
    metric.loqAnnotatedValues += observations.filter(n => typeof n.loq === "number" && n.loq > 0).length;
    metric.sampleCountObservations += observations.filter(n => typeof n.dataPoints === "number").length;
    metric.standardErrorObservations += observations.filter(n => typeof n.standardError === "number").length;
    metric.minMaxMedianObservations += observations.filter(n => n.min != null || n.max != null || n.median != null).length;
    for (const n of observations) {
      const code = n.foodNutrientDerivation?.code ?? n.derivationCode ?? "not-specified";
      metric.derivationCodes[code] = (metric.derivationCodes[code] ?? 0) + 1;
      const unit = n.nutrient?.unitName ?? "not-specified";
      metric.units[unit] = (metric.units[unit] ?? 0) + 1;
    }
  }

  const portions = Array.isArray(food.foodPortions) ? food.foodPortions : [];
  portions.forEach(portion => Object.keys(portion).forEach(key => schemaKeys.foodPortion.add(key)));
  if (portions.length) portionStats.foodsWithPortions++;
  portionStats.portionRows += portions.length;
  portionStats.rowsWithGramWeight += portions.filter(p => typeof p.gramWeight === "number" && p.gramWeight > 0).length;

  if (examples.length < 12 && /(chickpea|rice|oat|tomato|spinach|chicken|lentil|potato|olive oil)/i.test(food.description ?? "")) {
    examples.push({
      fdcId: food.fdcId, description: food.description, dataType: food.dataType,
      foodCategory: food.foodCategory?.description ?? null,
      nutrientCount: nutrients.length,
      targetNutrients: Object.fromEntries(targetNutrients.map(([id, key]) => [
        key, (byId.get(id) ?? []).map(n => ({
          amount: n.amount ?? null, unit: n.nutrient?.unitName ?? null,
          dataPoints: n.dataPoints ?? null,
          min: n.min ?? null, max: n.max ?? null, median: n.median ?? null,
          standardError: n.standardError ?? null, loq: n.loq ?? null,
          derivation: n.foodNutrientDerivation?.code ?? n.derivationCode ?? null
        }))
      ])),
      foodPortions: portions.slice(0, 5).map(p => ({
        amount: p.amount ?? null, modifier: p.modifier ?? null,
        gramWeight: p.gramWeight ?? null,
        measureUnit: p.measureUnit?.name ?? p.measureUnit?.abbreviation ?? null
      }))
    });
  }
}

const pct = n => records.length ? Number((100 * n / records.length).toFixed(2)) : 0;
const foodSet = id => nutrientFoods.get(id) ?? new Set();
const energyGeneral = foodSet(2047);
const energySpecific = foodSet(2048);
const energyLegacy = foodSet(1008);
const energyAnyAtwater = new Set([...energyGeneral, ...energySpecific]);
const energyBothAtwater = [...energyGeneral].filter(id => energySpecific.has(id)).length;
const sugarTotal = foodSet(1063);
const sugarNlea = foodSet(2000);
const report = {
  audit: "USDA FoodData Central Foundation Foods",
  release: "2026-10-29 / Version 16.0",
  recordCount: records.length,
  dataTypeCounts: dataTypes,
  descriptiveStateCounts: foodStates,
  nutrientCoverage: Object.fromEntries(Object.entries(totals).map(([key, v]) => [key, {
    ...v, coveragePercent: pct(v.recordsWithValue), missingPercent: pct(v.recordsMissing)
  }])),
  nutrientIdCatalogue: [...nutrientIdFrequency.values()].sort((a, b) => a.id - b.id),
  energyCoverageSummary: {
    legacy1008Foods: energyLegacy.size,
    atwaterGeneral2047Foods: energyGeneral.size,
    atwaterSpecific2048Foods: energySpecific.size,
    foodsWithEitherAtwaterValue: energyAnyAtwater.size,
    foodsWithBothAtwaterValues: energyBothAtwater,
    foodsWithNoAtwaterValue: records.length - energyAnyAtwater.size,
    legacy1008Percent: pct(energyLegacy.size),
    eitherAtwaterPercent: pct(energyAnyAtwater.size)
  },
  sugarCoverageSummary: {
    sugarsTotal1063Foods: sugarTotal.size,
    totalSugarsNlea2000Foods: sugarNlea.size,
    foodsWithEitherSugarDefinition: new Set([...sugarTotal, ...sugarNlea]).size,
    foodsWithBothSugarDefinitions: [...sugarTotal].filter(id => sugarNlea.has(id)).length
  },
  metadataCoverage: {
    recordsWithNutrients, recordsWithSampleMetadata, recordsWithDerivationMetadata,
    sampleMetadataPercent: pct(recordsWithSampleMetadata),
    derivationMetadataPercent: pct(recordsWithDerivationMetadata)
  },
  foodPortions: {
    ...portionStats,
    foodsWithPortionsPercent: pct(portionStats.foodsWithPortions),
    gramWeightRowsPercent: portionStats.portionRows
      ? Number((100 * portionStats.rowsWithGramWeight / portionStats.portionRows).toFixed(2)) : 0
  },
  observedSchemaKeys: Object.fromEntries(Object.entries(schemaKeys).map(([key, values]) => [key, [...values].sort()])),
  representativeRecords: examples,
  limitations: [
    "Description-based food-state counts are exploratory labels, not validated classifications.",
    "Nutrient coverage is record-level presence only; it does not establish analytical quality, food identity match, clinical suitability, or regional coverage.",
    "LOQ-annotated zero values are counted separately from numeric zeros without LOQ; neither should be interpreted clinically without preserving its source semantics.",
    "The downloaded food-level JSON may not expose all underlying subsample results; API-only nutrient analysis details and linked sample tables require separate schema review.",
    "Sample-level metadata fields are reported only where present in the downloaded JSON; inspect schema and derivation semantics before ingestion.",
    "No household conversion, cooking yield/retention, resolver, or meal-level calculation is validated by this audit."
  ]
};
fs.writeFileSync("fdc-foundation-audit-report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({
  recordCount: report.recordCount,
  nutrientCoverage: Object.fromEntries(Object.entries(report.nutrientCoverage).map(([k, v]) => [k, v.coveragePercent])),
  metadataCoverage: report.metadataCoverage,
  foodPortions: report.foodPortions,
  observedSchemaKeys: report.observedSchemaKeys,
  nutrientIdCatalogue: report.nutrientIdCatalogue,
  energyCoverageSummary: report.energyCoverageSummary,
  sugarCoverageSummary: report.sugarCoverageSummary
}, null, 2));

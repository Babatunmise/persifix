import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseCsvRecords, prepareCnf2026Import } from "../../src/lib/ahuva/cnf-csv-import.mjs";

const [archiveRoot, mappingPath, sqlOutputPath, reportOutputPath, archiveSha256 = "not-provided"] = process.argv.slice(2);
if (!archiveRoot || !mappingPath || !sqlOutputPath || !reportOutputPath) {
  throw new Error("usage: node import-cnf-staging.mjs <archive-dir> <mapping-json> <seed.sql> <report.json> [archive-sha256]");
}

async function findFile(root, wanted) {
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      const found = await findFile(full, wanted);
      if (found) return found;
    } else if (entry.name.toLowerCase().replace(/[^a-z]/g, "") === wanted) {
      return full;
    }
  }
  return null;
}

async function readTable(root, filenameKey, requiredHeaders) {
  const file = await findFile(root, filenameKey);
  if (!file) throw new Error("cnf_archive_file_missing:" + filenameKey);
  return parseCsvRecords(await readFile(file, "utf8"), requiredHeaders);
}

function sqlText(value) {
  if (value === null || value === undefined) return "NULL";
  return "'" + String(value).replace(/'/g, "''") + "'";
}

function sqlNumber(value) {
  if (value === null || value === undefined) return "NULL";
  if (!Number.isFinite(value)) throw new Error("non_finite_sql_number");
  return String(value);
}

const mappingFile = JSON.parse(await readFile(mappingPath, "utf8"));
if (mappingFile.dataset !== "Canadian Nutrient File" || mappingFile.version !== "2026" || mappingFile.sourceId !== "health-canada-cnf") {
  throw new Error("mapping_dataset_manifest_mismatch");
}
const mappings = mappingFile.foods;
const foodRows = await readTable(archiveRoot, "foodnamecsv", [
  "Food_Code", "Food_Description_EN", "Food_Source_Code",
]);
for (const [foodCode, mapping] of Object.entries(mappings)) {
  const sourceFood = foodRows.find((row) => row.Food_Code === foodCode);
  if (!sourceFood) throw new Error("mapped_cnf_food_code_missing:" + foodCode);
  if (sourceFood.Food_Description_EN !== mapping.mappingNote) {
    throw new Error("mapping_description_mismatch:" + foodCode + ":" + sourceFood.Food_Description_EN);
  }
}

const nutrientRows = await readTable(archiveRoot, "nutrientamountcsv", [
  "Food_Code", "Nutrient_Code", "Nutrient_Amount", "STD_Error",
  "Observations", "Nutrient_Source_Code", "Nutrient_Last_Updated_Date",
]);
const nutrientNameRows = await readTable(archiveRoot, "nutrientnamecsv", [
  "Nutrient_Code", "Nutrient_Unit", "Nutrient_Name_EN",
]);
const nutrientSourceRows = await readTable(archiveRoot, "nutrientsourcecsv", [
  "Nutrient_Source_Code", "Nutrient_Source_Description_EN",
]);
const foodSourceRows = await readTable(archiveRoot, "foodsourcecsv", [
  "Food_Source_Code", "Food_Source_Description_EN",
]);

const sourceManifest = {
  id: "health-canada-cnf",
  name: "Canadian Nutrient File",
  version: "2026",
  license: "Health Canada CNF 2026 copyright guidelines",
  attribution: "Canadian Nutrient File, Health Canada, 2026.",
  commercialUseApproved: true,
};

const result = prepareCnf2026Import({
  foodRows,
  nutrientRows,
  nutrientNameRows,
  nutrientSourceRows,
  foodSourceRows,
  verifiedMappings: mappings,
  sourceManifest,
});

if (result.records.length !== Object.keys(mappings).length) {
  throw new Error("cnf_staging_mapping_count_mismatch: expected "
    + Object.keys(mappings).length + ", prepared " + result.records.length
    + "; rejected=" + JSON.stringify(result.rejected.slice(0, 20)));
}

const sql = ["BEGIN;"];
for (const record of result.records) {
  sql.push(
    "INSERT INTO public.ahuva_foods ("
    + "id, canonical_name, source_id, source_record_id, source_food_name, "
    + "source_language, source_food_source_description, region_code, "
    + "preparation_state, record_status"
    + ") VALUES ("
    + [
      sqlText(record.foodId),
      sqlText(record.foodName),
      sqlText(record.source.id),
      sqlText(record.sourceFoodId),
      sqlText(record.sourceFoodName),
      sqlText(record.sourceLanguage),
      sqlText(record.sourceFoodSourceDescription),
      sqlText("CA"),
      sqlText(record.preparationState),
      sqlText("verified"),
    ].join(", ")
    + ") ON CONFLICT (source_id, source_record_id, preparation_state) DO UPDATE SET "
    + "id = EXCLUDED.id, canonical_name = EXCLUDED.canonical_name, "
    + "source_food_name = EXCLUDED.source_food_name, "
    + "source_language = EXCLUDED.source_language, "
    + "source_food_source_description = EXCLUDED.source_food_source_description, "
    + "region_code = EXCLUDED.region_code, record_status = EXCLUDED.record_status;"
  );

  for (const nutrient of record.nutrients) {
    sql.push(
      "INSERT INTO public.ahuva_food_nutrition ("
      + "food_id, nutrient_id, source_id, source_record_id, preparation_state, "
      + "availability, value, unit, source_unit, basis_quantity, basis_unit, "
      + "value_type, confidence_class, source_code, source_description, "
      + "observations, standard_error, last_updated_at"
      + ") VALUES ("
      + [
        sqlText(record.foodId),
        sqlText("nutrient:" + nutrient.nutrientId),
        sqlText(record.source.id),
        sqlText(record.sourceFoodId),
        sqlText(record.preparationState),
        sqlText("known"),
        sqlNumber(nutrient.value),
        sqlText(nutrient.unit),
        sqlText(nutrient.sourceUnit),
        "100",
        sqlText("g"),
        sqlText(nutrient.valueType),
        sqlText(nutrient.confidenceClass),
        sqlText(nutrient.sourceCode),
        sqlText(nutrient.sourceDescription),
        sqlNumber(nutrient.observations),
        sqlNumber(nutrient.standardError),
        sqlText(nutrient.lastUpdatedAt),
      ].join(", ")
      + ") ON CONFLICT (food_id, nutrient_id, source_id, preparation_state) DO UPDATE SET "
      + "availability = EXCLUDED.availability, value = EXCLUDED.value, "
      + "unit = EXCLUDED.unit, source_unit = EXCLUDED.source_unit, "
      + "value_type = EXCLUDED.value_type, confidence_class = EXCLUDED.confidence_class, "
      + "source_code = EXCLUDED.source_code, source_description = EXCLUDED.source_description, "
      + "observations = EXCLUDED.observations, standard_error = EXCLUDED.standard_error, "
      + "last_updated_at = EXCLUDED.last_updated_at;"
    );
  }
}
sql.push(
  "UPDATE public.ahuva_nutrition_sources SET import_status = 'completed', imported_at = now(), updated_at = now() "
  + "WHERE id = 'health-canada-cnf' AND review_status = 'approved' "
  + "AND commercial_use_approved AND permitted_storage AND permitted_redistribution;"
);
sql.push("COMMIT;");

const rejectedByReason = {};
for (const rejected of result.rejected) {
  rejectedByReason[rejected.reason] = (rejectedByReason[rejected.reason] ?? 0) + 1;
}
const report = {
  generatedAt: new Date().toISOString(),
  dataset: "Canadian Nutrient File 2026",
  archiveSha256,
  mappingSet: mappingFile.reviewStatus,
  mappedFoodCount: Object.keys(mappings).length,
  preparedFoodCount: result.records.length,
  nutrientObservationCount: result.records.reduce((sum, record) => sum + record.nutrients.length, 0),
  rejectedNutrientRows: result.rejected.length,
  rejectedByReason,
  foods: result.records.map((record) => ({
    sourceRecordId: record.sourceFoodId,
    sourceFoodName: record.sourceFoodName,
    canonicalName: record.foodName,
    preparationState: record.preparationState,
    sourceFoodSourceDescription: record.sourceFoodSourceDescription,
    nutrientCount: record.nutrients.length,
    nutrientCodes: record.nutrients.map((nutrient) => nutrient.nutrientId),
  })),
  rejectedExamples: result.rejected.slice(0, 50),
  safeguards: [
    "This seed is for the isolated GitHub Actions PostgreSQL test database only.",
    "No Production database credentials or connections are used.",
    "Nutrient values are copied as published; only unit labels are mapped to equivalent canonical symbols, with the original label retained.",
    "All reference values remain per 100 g edible portion.",
    "A mapping is accepted only when its source Food_Code and exact published English description match the reviewed mapping file.",
  ],
};

await writeFile(sqlOutputPath, sql.join("\n") + "\n", "utf8");
await writeFile(reportOutputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
process.stdout.write(
  "Prepared " + report.preparedFoodCount + " CNF food records and "
  + report.nutrientObservationCount + " nutrient observations for isolated staging. "
  + "Rejected nutrient rows: " + report.rejectedNutrientRows + ".\n"
);

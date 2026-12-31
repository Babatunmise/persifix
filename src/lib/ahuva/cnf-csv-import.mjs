import { adaptCnfNutrientAmount, adaptFoodCompositionRecord, validateFoodCompositionSource } from "./food-composition-adapter.mjs";

const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);
const SUPPORTED_NUTRIENT_CODES = new Set(["203", "204", "205", "208", "291", "306", "307", "606"]);

function key(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

/**
 * Parse a UTF-8 CSV string using RFC 4180 quoting rules.
 * Values are preserved as text; callers decide how to validate each field.
 */
export function parseCsvRecords(input, requiredHeaders = []) {
  if (typeof input !== "string") throw new TypeError("csv_text_required");
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"' && field.length === 0) {
      quoted = true;
    } else if (char === '"') {
      throw new Error("csv_unexpected_quote_at_position:" + i);
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      row.push(field);
      field = "";
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      if (char === "\r" && text[i + 1] === "\n") i += 1;
    } else {
      field += char;
    }
  }

  if (quoted) throw new Error("csv_unclosed_quoted_field");
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((value) => value.length > 0)) rows.push(row);
  }
  if (!rows.length) throw new Error("csv_header_required");

  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => !header)) throw new Error("csv_blank_header");
  if (new Set(headers).size !== headers.length) throw new Error("csv_duplicate_header");

  const missing = requiredHeaders.filter((header) => !headers.includes(header));
  if (missing.length) throw new Error("csv_required_headers_missing:" + missing.join(","));

  const records = [];
  for (let i = 1; i < rows.length; i += 1) {
    if (rows[i].length !== headers.length) {
      throw new Error("csv_column_count_mismatch_at_row:" + (i + 1));
    }
    records.push(Object.fromEntries(headers.map((header, index) => [header, rows[i][index]])));
  }
  return records;
}

/**
 * Prepare verified CNF 2026 food records from its official relational files.
 * No food identity or preparation state is inferred: each imported food needs
 * an explicit, reviewed mapping keyed by the official Food_Code.
 *
 * This function prepares records only. It does not write to a database.
 */
export function prepareCnf2026Import({
  foodRows,
  nutrientRows,
  nutrientNameRows,
  nutrientSourceRows,
  foodSourceRows = [],
  verifiedMappings,
  sourceManifest,
}) {
  const sourceValidation = validateFoodCompositionSource(sourceManifest);
  if (!sourceValidation.valid || sourceManifest?.commercialUseApproved !== true) {
    return {
      records: [],
      rejected: [{ reason: "source_manifest_not_approved", issues: sourceValidation.issues }],
    };
  }

  const foods = new Map((foodRows ?? []).map((row) => [key(row.Food_Code), row]));
  const nutrientNames = new Map((nutrientNameRows ?? []).map((row) => [key(row.Nutrient_Code), row]));
  const nutrientSources = new Map((nutrientSourceRows ?? []).map((row) => [key(row.Nutrient_Source_Code), row]));
  const foodSources = new Map((foodSourceRows ?? []).map((row) => [key(row.Food_Source_Code), row]));
  const mappings = verifiedMappings instanceof Map
    ? verifiedMappings
    : new Map(Object.entries(verifiedMappings ?? {}));
  const groupedNutrients = new Map();

  for (const row of nutrientRows ?? []) {
    const foodCode = key(row.Food_Code);
    if (!foods.has(foodCode) || !SUPPORTED_NUTRIENT_CODES.has(key(row.Nutrient_Code))) continue;
    const current = groupedNutrients.get(foodCode) ?? [];
    current.push(row);
    groupedNutrients.set(foodCode, current);
  }

  const records = [];
  const rejected = [];

  for (const [foodCode, mapping] of mappings.entries()) {
    const food = foods.get(key(foodCode));
    if (!food) {
      rejected.push({ foodCode: key(foodCode), reason: "mapped_food_code_not_found" });
      continue;
    }
    if (
      mapping?.verified !== true ||
      typeof mapping.canonicalName !== "string" ||
      !mapping.canonicalName.trim() ||
      !PREPARATION_STATES.has(mapping.preparationState)
    ) {
      rejected.push({ foodCode: key(foodCode), reason: "explicit_verified_food_mapping_required" });
      continue;
    }

    const foodSource = foodSources.get(key(food.Food_Source_Code));
    if (!foodSource || !key(foodSource.Food_Source_Description_EN)) {
      rejected.push({ foodCode: key(foodCode), reason: "cnf_food_source_join_missing" });
      continue;
    }

    const rows = groupedNutrients.get(key(foodCode)) ?? [];
    const seen = new Set();
    const nutrients = [];
    let duplicateNutrientCode = false;

    for (const row of rows) {
      const nutrientCode = key(row.Nutrient_Code);
      if (seen.has(nutrientCode)) {
        duplicateNutrientCode = true;
        rejected.push({ foodCode: key(foodCode), nutrientCode, reason: "duplicate_food_nutrient_code" });
        continue;
      }
      seen.add(nutrientCode);

      const nutrientName = nutrientNames.get(nutrientCode);
      const nutrientSource = nutrientSources.get(key(row.Nutrient_Source_Code));
      if (!nutrientName || !nutrientSource) {
        rejected.push({ foodCode: key(foodCode), nutrientCode, reason: "cnf_relational_join_missing" });
        continue;
      }

      const adapted = adaptCnfNutrientAmount({
        ...row,
        Nutrient_Unit: nutrientName.Nutrient_Unit,
        Nutrient_Source_Description_EN: nutrientSource.Nutrient_Source_Description_EN,
      });
      if (adapted.status !== "adapted") {
        rejected.push({
          foodCode: key(foodCode),
          nutrientCode,
          reason: adapted.issue,
        });
        continue;
      }
      // Keep sourceUnit exactly as published by Health Canada; unit is the
      // equivalent canonical symbol used by Ahuva. Nutrient values are untouched.
      nutrients.push(adapted.nutrient);
    }

    if (duplicateNutrientCode) {
      rejected.push({ foodCode: key(foodCode), reason: "food_record_blocked_by_duplicate_nutrient_code" });
      continue;
    }
    if (!nutrients.length) {
      rejected.push({ foodCode: key(foodCode), reason: "no_supported_verified_nutrient_observations" });
      continue;
    }
    const sourceRecordId = key(food.Food_Code);
    const preparationState = mapping.preparationState;
    const identity = {
      id: "health-canada-cnf:" + sourceRecordId + ":" + preparationState,
      type: "ingredient",
      canonicalName: mapping.canonicalName.trim(),
      origin: "catalog",
      sourceRef: {
        sourceId: sourceManifest.id,
        recordId: sourceRecordId,
        version: sourceManifest.version,
      },
    };

    const adaptedRecord = adaptFoodCompositionRecord({
      source: sourceManifest,
      sourceRecordId,
      sourceFoodName: key(food.Food_Description_EN),
      sourceLanguage: "en",
      ...(foodSource?.Food_Source_Description_EN
        ? { sourceFoodSourceDescription: key(foodSource.Food_Source_Description_EN) }
        : {}),
      foodIdentity: identity,
      preparationState,
      nutrients,
    });

    if (adaptedRecord.status !== "adapted") {
      rejected.push({
        foodCode: sourceRecordId,
        reason: "food_record_validation_failed",
        issues: adaptedRecord.issues,
      });
      continue;
    }
    records.push(adaptedRecord.record);
  }

  return { records, rejected };
}

/**
 * Parse the five CNF 2026 relational CSV files using the official field names,
 * then prepare records through the same reviewed mapping and provenance gates.
 */
export function prepareCnf2026CsvImport({
  foodNameCsv,
  nutrientAmountCsv,
  nutrientNameCsv,
  nutrientSourceCsv,
  foodSourceCsv,
  verifiedMappings,
  sourceManifest,
}) {
  const foodRows = parseCsvRecords(foodNameCsv, [
    "Food_Code", "Food_Description_EN", "Food_Source_Code",
  ]);
  const nutrientRows = parseCsvRecords(nutrientAmountCsv, [
    "Food_Code", "Nutrient_Code", "Nutrient_Amount", "STD_Error",
    "Observations", "Nutrient_Source_Code", "Nutrient_Last_Updated_Date",
  ]);
  const nutrientNameRows = parseCsvRecords(nutrientNameCsv, [
    "Nutrient_Code", "Nutrient_Unit", "Nutrient_Name_EN",
  ]);
  const nutrientSourceRows = parseCsvRecords(nutrientSourceCsv, [
    "Nutrient_Source_Code", "Nutrient_Source_Description_EN",
  ]);
  const foodSourceRows = parseCsvRecords(foodSourceCsv, [
    "Food_Source_Code", "Food_Source_Description_EN",
  ]);

  return prepareCnf2026Import({
    foodRows,
    nutrientRows,
    nutrientNameRows,
    nutrientSourceRows,
    foodSourceRows,
    verifiedMappings,
    sourceManifest,
  });
}

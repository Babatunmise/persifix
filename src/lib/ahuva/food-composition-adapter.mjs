import { isValidIsoDate, validateFoodCompositionRecord } from "./food-composition.mjs";
import { validateFoodIdentity } from "./food-identity.mjs";

const CNF_NUTRIENT_SOURCE_TYPES = new Map([
  ["nutrient analyzed in a canadian government lab", "analytical"],
  ["nutrient analyzed in canadian product (non-government lab). documentation complete.", "analytical"],
  ["nutrient imputed from a similar usda food", "imputed"],
  ["nutrient value imputed from data other than usda", "imputed"],
  ["nutrient calculated from usda data", "calculated"],
  ["nutrient calculated from data other than usda", "calculated"],
  ["calculated from analytical canadian data", "calculated"],
  ["calculated field", "calculated"],
  ["nutrient value is an assumed zero", "assumed_zero"],
  ["calculated using a recipe", "calculated_from_recipe"],
  ["provisional data", "provisional"],
  ["no change from usda", "external_reference"],
  ["nutrient from the label declaration", "label_declared"],
  ["nutrient from canadian industry. documentation incomplete.", "industry_unverified"],
  ["nutrient value of food created for the nutrition canada survey", "survey_legacy"],
  ["calculated from literature for surveys only", "survey_legacy"],
  ["nutrient levels changed to meet the canadian regulations", "regulatory_adjusted"],
  ["nutrient derived from scientific literature", "literature_derived"],
  ["danish food composition databank (revision 5.0) danish institute for food and veterinary research (revision 5)", "external_reference"],
  ["fineli. finnish food composition database. national public health institute.", "external_reference"],
  ["international database", "external_reference"],
]);

/**
 * Map the published CNF 2026 nutrient-source description to Ahuva's
 * canonical provenance type. Unknown source descriptions are rejected.
 */
export function mapCnfNutrientSource(description) {
  if (typeof description !== "string") return null;
  const normalized = description.trim().toLocaleLowerCase().replace(/\s+/g, " ");
  return CNF_NUTRIENT_SOURCE_TYPES.get(normalized) ?? null;
}

function parseOptionalNumber(value, integer = false) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value.trim()) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed < 0 || (integer && !Number.isInteger(parsed))) return Number.NaN;
  return parsed;
}

/**
 * Adapt one joined CNF 2026 Nutrient Amount row into Ahuva's nutrient record.
 * Food, nutrient-name and nutrient-source tables must be joined by their
 * published codes before this function is called.
 */
export function adaptCnfNutrientAmount(row) {
  if (!row || typeof row !== "object") return { status: "blocked", issue: "cnf_nutrient_row_required" };

  const nutrientId = row.Nutrient_Code === undefined || row.Nutrient_Code === null
    ? ""
    : String(row.Nutrient_Code).trim();
  const value = parseOptionalNumber(row.Nutrient_Amount);
  const sourceCode = parseOptionalNumber(row.Nutrient_Source_Code, true);
  const observations = parseOptionalNumber(row.Observations, true);
  const standardError = parseOptionalNumber(row.STD_Error);
  const unit = typeof row.Nutrient_Unit === "string" ? row.Nutrient_Unit.trim() : "";
  const sourceDescription = typeof row.Nutrient_Source_Description_EN === "string"
    ? row.Nutrient_Source_Description_EN.trim()
    : "";
  const valueType = mapCnfNutrientSource(sourceDescription);
  // CNF 2026 does not publish a confidence-class field. Keep that absence
  // explicit instead of inventing a high/moderate rating.
  const confidenceClass = typeof row.Confidence_Class === "string" && row.Confidence_Class.trim()
    ? row.Confidence_Class.trim().toLocaleLowerCase()
    : "unrated";
  const lastUpdatedAt = typeof row.Nutrient_Last_Updated_Date === "string"
    ? row.Nutrient_Last_Updated_Date.trim()
    : "";

  if (!nutrientId) return { status: "blocked", issue: "cnf_nutrient_code_required" };
  if (Number.isNaN(value) || value === null) return { status: "blocked", issue: "cnf_nutrient_amount_invalid" };
  if (Number.isNaN(sourceCode) || sourceCode === null) return { status: "blocked", issue: "cnf_nutrient_source_code_invalid" };
  if (Number.isNaN(observations) || Number.isNaN(standardError)) {
    return { status: "blocked", issue: "cnf_nutrient_quality_metadata_invalid" };
  }
  if (!valueType) return { status: "blocked", issue: "cnf_nutrient_source_type_unknown" };
  if (confidenceClass && !["high", "moderate", "limited", "unrated"].includes(confidenceClass)) {
    return { status: "blocked", issue: "cnf_nutrient_confidence_class_invalid" };
  }
  if (!isValidIsoDate(lastUpdatedAt)) {
    return { status: "blocked", issue: "cnf_nutrient_update_date_invalid" };
  }

  // CNF publishes unit labels ("Gram", "Milligram", "kilocalorie"), while
  // Ahuva stores standard unit symbols. Preserve the source label separately;
  // the numeric nutrient value is never converted or rounded.
  const normalizedUnit = unit.toLocaleLowerCase();
  const canonicalUnit = new Map([
    ["gram", "g"], ["g", "g"],
    ["milligram", "mg"], ["mg", "mg"],
    ["microgram", "µg"], ["ug", "µg"], ["mcg", "µg"], ["µg", "µg"],
    ["kilocalorie", "kcal"], ["kcal", "kcal"],
    ["kilojoule", "kJ"], ["kj", "kJ"],
  ]).get(normalizedUnit);
  const dimension = ["g", "mg", "µg"].includes(canonicalUnit)
    ? "mass"
    : ["kcal", "kJ"].includes(canonicalUnit)
      ? "energy"
      : null;
  if (!dimension) return { status: "blocked", issue: "cnf_nutrient_unit_unsupported" };

  return {
    status: "adapted",
    nutrient: {
      nutrientId,
      value,
      unit: canonicalUnit,
      sourceUnit: unit,
      dimension,
      basis: "per_100g_edible",
      valueType,
      ...(confidenceClass ? { confidenceClass } : {}),
      sourceCode,
      sourceDescription,
      observations,
      standardError,
      lastUpdatedAt,
    },
  };
}

/**
 * Validate a food-composition source manifest. A source can be described
 * before approval, but adaptation is blocked until commercial reuse is true.
 *
 * @param {object} source
 * @returns {{valid: boolean, issues: string[]}}
 */
export function validateFoodCompositionSource(source) {
  const issues = [];
  if (!source || typeof source !== "object") {
    return { valid: false, issues: ["food_composition_source_required"] };
  }
  for (const field of ["id", "name", "version", "license", "attribution"]) {
    if (typeof source[field] !== "string" || !source[field].trim()) {
      issues.push(`source_${field}_required`);
    }
  }
  if (typeof source.commercialUseApproved !== "boolean") {
    issues.push("source_commercial_use_status_required");
  }
  if (source.coverageRegions !== undefined && (
    !Array.isArray(source.coverageRegions) ||
    source.coverageRegions.some((region) => typeof region !== "string" || !region.trim())
  )) {
    issues.push("source_coverage_regions_invalid");
  }
  return { valid: issues.length === 0, issues };
}

/**
 * Adapt an explicitly mapped source record into Ahuva's canonical
 * food-composition contract. This function does not fetch, import, infer,
 * merge, or approve source data.
 *
 * @param {{
 *   source: object,
 *   sourceRecordId: string,
 *   sourceFoodName: string,
 *   sourceLanguage: string,
 *   sourceRegion?: string,
 *   foodIdentity: object,
 *   preparationState: "raw"|"cooked"|"processed"|"prepared",
 *   nutrients: Array<object>
 * }} input
 * @returns {{status: "adapted", record: object}|{status: "blocked", issues: string[]}}
 */
export function adaptFoodCompositionRecord({
  source,
  sourceRecordId,
  sourceFoodName,
  sourceLanguage,
  sourceRegion,
  sourceFoodSourceDescription,
  foodIdentity,
  preparationState,
  nutrients,
}) {
  const issues = [];
  const sourceValidation = validateFoodCompositionSource(source);
  const identityValidation = validateFoodIdentity(foodIdentity);
  issues.push(...sourceValidation.issues, ...identityValidation.issues);

  if (source?.commercialUseApproved !== true) {
    issues.push("source_commercial_use_not_approved");
  }
  if (typeof sourceRecordId !== "string" || !sourceRecordId.trim()) {
    issues.push("source_record_id_required");
  }
  if (typeof sourceFoodName !== "string" || !sourceFoodName.trim()) {
    issues.push("source_food_name_required");
  }
  if (typeof sourceLanguage !== "string" || !sourceLanguage.trim()) {
    issues.push("source_language_required");
  }
  if (sourceRegion !== undefined && (typeof sourceRegion !== "string" || !sourceRegion.trim())) {
    issues.push("source_region_invalid");
  }
  if (sourceFoodSourceDescription !== undefined && (
    typeof sourceFoodSourceDescription !== "string" || !sourceFoodSourceDescription.trim()
  )) {
    issues.push("source_food_source_description_invalid");
  }
  if (foodIdentity?.type !== "ingredient") {
    issues.push("food_composition_identity_must_be_ingredient");
  }

  if (foodIdentity?.origin === "catalog" && sourceRecordId) {
    if (foodIdentity.sourceRef?.sourceId !== source?.id) {
      issues.push("catalog_identity_source_mismatch");
    }
    if (foodIdentity.sourceRef?.recordId !== sourceRecordId) {
      issues.push("catalog_identity_record_mismatch");
    }
    if (foodIdentity.sourceRef?.version !== source?.version) {
      issues.push("catalog_identity_version_mismatch");
    }
  }

  if (issues.length > 0) {
    return { status: "blocked", issues: [...new Set(issues)] };
  }

  const record = {
    foodId: foodIdentity.id,
    foodName: foodIdentity.canonicalName,
    sourceFoodId: sourceRecordId,
    sourceFoodName,
    sourceLanguage,
    ...(sourceRegion ? { sourceRegion } : {}),
    ...(sourceFoodSourceDescription ? { sourceFoodSourceDescription } : {}),
    preparationState,
    source: {
      id: source.id,
      name: source.name,
      version: source.version,
      license: source.license,
      attribution: source.attribution,
      commercialUseApproved: source.commercialUseApproved,
    },
    nutrients,
  };

  const recordValidation = validateFoodCompositionRecord(record);
  if (!recordValidation.valid) {
    return { status: "blocked", issues: recordValidation.issues };
  }

  return { status: "adapted", record };
}

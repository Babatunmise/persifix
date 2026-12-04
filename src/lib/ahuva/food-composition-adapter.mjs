import { validateFoodCompositionRecord } from "./food-composition.mjs";
import { validateFoodIdentity } from "./food-identity.mjs";

const CNF_NUTRIENT_SOURCE_TYPES = new Map([
  ["analytical", "analytical"],
  ["imputed", "imputed"],
  ["calculated", "calculated"],
  ["assumed as zero", "assumed_zero"],
  ["calculated from a recipe", "calculated_from_recipe"],
  ["provisional", "provisional"],
]);

/**
 * Map the published CNF 2026 nutrient-source description to Ahuva's
 * canonical provenance type. Unknown source descriptions are rejected.
 */
export function mapCnfNutrientSource(description) {
  if (typeof description !== "string") return null;
  return CNF_NUTRIENT_SOURCE_TYPES.get(description.trim().toLocaleLowerCase()) ?? null;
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

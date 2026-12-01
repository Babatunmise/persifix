const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);
const VALUE_TYPES = new Set(["analytical", "calculated", "estimated"]);
const NUTRIENT_DIMENSIONS = new Set(["mass", "energy"]);

/**
 * Validate a source-attributed food-composition record.
 * This is a data contract only; it does not import or approve any dataset.
 *
 * @param {object} record
 * @returns {{valid: boolean, issues: string[]}}
 */
export function validateFoodCompositionRecord(record) {
  const issues = [];

  if (!record || typeof record !== "object") {
    return { valid: false, issues: ["food_record_required"] };
  }
  if (typeof record.foodId !== "string" || !record.foodId.trim()) issues.push("food_id_required");
  if (typeof record.foodName !== "string" || !record.foodName.trim()) issues.push("food_name_required");
  if (!PREPARATION_STATES.has(record.preparationState)) issues.push("explicit_preparation_state_required");

  const source = record.source;
  if (!source || typeof source !== "object") {
    issues.push("source_provenance_required");
  } else {
    for (const field of ["id", "name", "version", "license", "attribution"]) {
      if (typeof source[field] !== "string" || !source[field].trim()) {
        issues.push(`source_${field}_required`);
      }
    }
    if (typeof source.commercialUseApproved !== "boolean") {
      issues.push("commercial_use_status_required");
    }
  }

  if (!Array.isArray(record.nutrients) || record.nutrients.length === 0) {
    issues.push("nutrient_records_required");
  } else {
    const seenNutrients = new Set();
    for (const nutrient of record.nutrients) {
      if (!nutrient || typeof nutrient !== "object") {
        issues.push("invalid_nutrient_record");
        continue;
      }
      if (typeof nutrient.nutrientId !== "string" || !nutrient.nutrientId.trim()) {
        issues.push("nutrient_id_required");
      } else if (seenNutrients.has(nutrient.nutrientId)) {
        issues.push(`duplicate_nutrient_id:${nutrient.nutrientId}`);
      } else {
        seenNutrients.add(nutrient.nutrientId);
      }
      if (!Number.isFinite(nutrient.value) || nutrient.value < 0) {
        issues.push("nutrient_value_must_be_non_negative_finite_number");
      }
      if (typeof nutrient.unit !== "string" || !nutrient.unit.trim()) issues.push("nutrient_unit_required");
      if (!NUTRIENT_DIMENSIONS.has(nutrient.dimension)) issues.push("nutrient_dimension_invalid");
      if (nutrient.basis !== "per_100g_edible") issues.push("nutrient_basis_must_be_per_100g_edible");
      if (!VALUE_TYPES.has(nutrient.valueType)) issues.push("nutrient_value_type_invalid");
    }
  }

  return { valid: issues.length === 0, issues };
}

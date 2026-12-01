import { validateFoodIdentity } from "./food-identity.mjs";

const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);

/**
 * Validate an explicit, user-confirmed link from an ingredient identity to
 * one source-backed food-composition record. This module never searches,
 * fuzzy-matches, ranks, or silently substitutes food records.
 *
 * @param {{
 *   foodIdentity: object,
 *   foodRecord: object,
 *   preparationState: string,
 *   userConfirmed: boolean
 * }} input
 * @returns {{status: "matched", match: object}|{status: "blocked", issues: string[]}}
 */
export function validateFoodRecordMatch({
  foodIdentity,
  foodRecord,
  preparationState,
  userConfirmed,
}) {
  const issues = [];
  const identityValidation = validateFoodIdentity(foodIdentity);
  issues.push(...identityValidation.issues);

  if (foodIdentity?.type !== "ingredient") {
    issues.push("food_record_match_requires_ingredient_identity");
  }
  if (!foodRecord || typeof foodRecord !== "object") {
    issues.push("food_record_required");
  } else {
    for (const field of ["foodId", "foodName", "sourceFoodId"]) {
      if (typeof foodRecord[field] !== "string" || !foodRecord[field].trim()) {
        issues.push(`food_record_${field}_required`);
      }
    }
    if (foodRecord.preparationState !== preparationState) {
      issues.push("food_record_preparation_state_mismatch");
    }
    const source = foodRecord.source;
    if (!source || typeof source !== "object") {
      issues.push("food_record_source_required");
    } else {
      for (const field of ["id", "version", "license", "attribution"]) {
        if (typeof source[field] !== "string" || !source[field].trim()) {
          issues.push(`food_record_source_${field}_required`);
        }
      }
      if (source.commercialUseApproved !== true) {
        issues.push("food_record_source_commercial_use_not_approved");
      }
    }
  }

  if (!PREPARATION_STATES.has(preparationState)) {
    issues.push("explicit_ingredient_preparation_state_required");
  }
  if (userConfirmed !== true) {
    issues.push("food_record_match_requires_user_confirmation");
  }

  if (foodIdentity?.origin === "catalog" && foodRecord?.source) {
    if (foodIdentity.sourceRef?.sourceId !== foodRecord.source.id) {
      issues.push("catalog_identity_source_mismatch");
    }
    if (foodIdentity.sourceRef?.recordId !== foodRecord.sourceFoodId) {
      issues.push("catalog_identity_record_mismatch");
    }
    if (foodIdentity.sourceRef?.version !== foodRecord.source.version) {
      issues.push("catalog_identity_version_mismatch");
    }
  }

  if (issues.length > 0) {
    return { status: "blocked", issues: [...new Set(issues)] };
  }

  return {
    status: "matched",
    match: {
      ingredientIdentityId: foodIdentity.id,
      foodId: foodRecord.foodId,
      sourceFoodId: foodRecord.sourceFoodId,
      foodName: foodRecord.foodName,
      preparationState,
      sourceId: foodRecord.source.id,
      sourceVersion: foodRecord.source.version,
      sourceLicense: foodRecord.source.license,
      sourceAttribution: foodRecord.source.attribution,
      userConfirmed: true,
    },
  };
}

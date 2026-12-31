const IDENTITY_TYPES = new Set(["ingredient", "dish"]);
const IDENTITY_ORIGINS = new Set(["user_entered", "catalog"]);
const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);

export function isValidPreparationState(value) {
  return PREPARATION_STATES.has(value);
}
const INGREDIENT_USE_STATES = new Set(["suggested", "selected", "used"]);

/**
 * Validate a food identity without forcing a single language, cuisine, or region.
 * User-entered identities do not require a third-party catalogue source.
 *
 * @param {object} identity
 * @returns {{valid: boolean, issues: string[]}}
 */
export function validateFoodIdentity(identity) {
  const issues = [];
  if (!identity || typeof identity !== "object") {
    return { valid: false, issues: ["food_identity_required"] };
  }

  if (typeof identity.id !== "string" || !identity.id.trim()) issues.push("food_identity_id_required");
  if (!IDENTITY_TYPES.has(identity.type)) issues.push("food_identity_type_invalid");
  if (typeof identity.canonicalName !== "string" || !identity.canonicalName.trim()) {
    issues.push("food_identity_name_required");
  }
  if (!IDENTITY_ORIGINS.has(identity.origin)) issues.push("food_identity_origin_invalid");

  if (identity.origin === "catalog") {
    if (!identity.sourceRef || typeof identity.sourceRef !== "object") {
      issues.push("catalog_source_reference_required");
    } else {
      for (const field of ["sourceId", "recordId", "version"]) {
        if (typeof identity.sourceRef[field] !== "string" || !identity.sourceRef[field].trim()) {
          issues.push(`catalog_source_${field}_required`);
        }
      }
    }
  }

  if (identity.names !== undefined) {
    if (!Array.isArray(identity.names)) {
      issues.push("localized_names_must_be_an_array");
    } else {
      for (const localizedName of identity.names) {
        if (!localizedName || typeof localizedName.name !== "string" || !localizedName.name.trim()) {
          issues.push("localized_name_required");
        }
        if (!localizedName || typeof localizedName.language !== "string" || !localizedName.language.trim()) {
          issues.push("localized_name_language_required");
        }
      }
    }
  }

  if (identity.variant !== undefined && identity.variant !== null) {
    if (typeof identity.variant.baseFoodId !== "string" || !identity.variant.baseFoodId.trim()) {
      issues.push("variant_base_food_id_required");
    }
    if (typeof identity.variant.descriptor !== "string" || !identity.variant.descriptor.trim()) {
      issues.push("variant_descriptor_required");
    }
  }

  return { valid: issues.length === 0, issues };
}

/**
 * A preparation is a distinct instance of a dish, not a synonym for the dish.
 * @param {object} preparation
 * @returns {{valid: boolean, issues: string[]}}
 */
export function validatePreparation(preparation) {
  const issues = [];
  if (!preparation || typeof preparation !== "object") {
    return { valid: false, issues: ["preparation_required"] };
  }
  for (const field of ["id", "dishId", "name"]) {
    if (typeof preparation[field] !== "string" || !preparation[field].trim()) {
      issues.push(`preparation_${field}_required`);
    }
  }
  if (!isValidPreparationState(preparation.preparationState)) {
    issues.push("explicit_preparation_state_required");
  }
  return { valid: issues.length === 0, issues };
}

/**
 * Link an ingredient identity to one preparation while preserving whether it
 * was merely suggested, selected by the user, or confirmed as used.
 * "Used" means used in preparation, not consumed by the user.
 *
 * @param {object} ingredientUse
 * @returns {{valid: boolean, issues: string[]}}
 */
export function validateIngredientUse(ingredientUse) {
  const issues = [];
  if (!ingredientUse || typeof ingredientUse !== "object") {
    return { valid: false, issues: ["ingredient_use_required"] };
  }
  for (const field of ["id", "ingredientId", "preparationId"]) {
    if (typeof ingredientUse[field] !== "string" || !ingredientUse[field].trim()) {
      issues.push(`ingredient_use_${field}_required`);
    }
  }
  if (!INGREDIENT_USE_STATES.has(ingredientUse.state)) {
    issues.push("ingredient_use_state_invalid");
  }
  if (ingredientUse.preparationState !== undefined && !isValidPreparationState(ingredientUse.preparationState)) {
    issues.push("ingredient_use_preparation_state_invalid");
  }
  if (ingredientUse.amount !== undefined && ingredientUse.amount !== null) {
    if (!Number.isFinite(ingredientUse.amount.value) || ingredientUse.amount.value <= 0) {
      issues.push("ingredient_use_amount_must_be_positive_finite_number");
    }
    if (typeof ingredientUse.amount.unit !== "string" || !ingredientUse.amount.unit.trim()) {
      issues.push("ingredient_use_amount_unit_required");
    }
  }
  return { valid: issues.length === 0, issues };
}

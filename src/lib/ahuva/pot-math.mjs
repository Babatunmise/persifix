import { validateFoodCompositionRecord } from "./food-composition.mjs";
import { normalizeNutrientValue } from "./nutrient-units.mjs";

const VALID_PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);

function blocked(reason, details = []) {
  return { status: "blocked", reason, details, nutrients: [] };
}

/**
 * Deterministic nutrient arithmetic over explicitly identified, source-backed
 * food records and known edible masses. This module does not identify foods,
 * infer quantities, convert volume to mass, or generate clinical guidance.
 *
 * @param {{
 *   ingredientUses: Array<{
 *     id: string,
 *     edibleMassGrams: number,
 *     preparationState: "raw"|"cooked"|"processed"|"prepared",
 *     foodRecord: object
 *   }>,
 *   nutrientIds: string[]
 * }} input
 */
export function calculateMealNutrients({ ingredientUses, nutrientIds }) {
  if (!Array.isArray(ingredientUses) || ingredientUses.length === 0) {
    return blocked("no_ingredient_uses");
  }
  if (!Array.isArray(nutrientIds) || nutrientIds.length === 0) {
    return blocked("no_nutrients_requested");
  }
  if (new Set(nutrientIds).size !== nutrientIds.length || nutrientIds.some((id) => typeof id !== "string" || !id.trim())) {
    return blocked("invalid_nutrient_selection");
  }

  const seenUseIds = new Set();
  const validationIssues = [];

  for (const use of ingredientUses) {
    if (!use || typeof use.id !== "string" || !use.id.trim() || seenUseIds.has(use.id)) {
      validationIssues.push({ ingredientUseId: use?.id ?? null, issue: "invalid_or_duplicate_ingredient_use_id" });
      continue;
    }
    seenUseIds.add(use.id);

    if (!Number.isFinite(use.edibleMassGrams) || use.edibleMassGrams <= 0) {
      validationIssues.push({ ingredientUseId: use.id, issue: "edible_mass_must_be_positive_grams" });
    }
    if (!VALID_PREPARATION_STATES.has(use.preparationState)) {
      validationIssues.push({ ingredientUseId: use.id, issue: "explicit_preparation_state_required" });
    }

    const validation = validateFoodCompositionRecord(use.foodRecord);
    if (!validation.valid) {
      validationIssues.push(...validation.issues.map((issue) => ({ ingredientUseId: use.id, issue })));
      continue;
    }
    if (use.foodRecord.source.commercialUseApproved !== true) {
      validationIssues.push({ ingredientUseId: use.id, issue: "source_commercial_use_not_approved" });
    }
    if (use.foodRecord.preparationState !== use.preparationState) {
      validationIssues.push({ ingredientUseId: use.id, issue: "food_preparation_state_mismatch" });
    }
  }

  if (validationIssues.length > 0) {
    return blocked("ingredient_or_source_validation_failed", validationIssues);
  }

  const nutrients = nutrientIds.map((nutrientId) => {
    const contributions = [];
    const missingIngredientUseIds = [];
    const unsupportedUnitIngredientUseIds = [];
    const dimensions = new Set();
    const units = new Set();
    const valueTypes = new Set();
    const qualityReviewIngredientUseIds = [];

    for (const use of ingredientUses) {
      const nutrient = use.foodRecord.nutrients.find((item) => item.nutrientId === nutrientId);
      if (!nutrient) {
        missingIngredientUseIds.push(use.id);
        continue;
      }

      const normalized = normalizeNutrientValue(nutrient.value, nutrient.unit, nutrient.dimension);
      if (!normalized) {
        unsupportedUnitIngredientUseIds.push(use.id);
        continue;
      }

      dimensions.add(nutrient.dimension);
      units.add(normalized.unit);
      valueTypes.add(nutrient.valueType);
      if (["assumed_zero", "provisional", "industry_unverified", "survey_legacy"].includes(nutrient.valueType) ||
          ["limited", "unrated"].includes(nutrient.confidenceClass)) {
        qualityReviewIngredientUseIds.push(use.id);
      }
      contributions.push({
        ingredientUseId: use.id,
        foodId: use.foodRecord.foodId,
        sourceFoodId: use.foodRecord.sourceFoodId ?? null,
        sourceFoodName: use.foodRecord.sourceFoodName ?? null,
        sourceLanguage: use.foodRecord.sourceLanguage ?? null,
        sourceRegion: use.foodRecord.sourceRegion ?? null,
        sourceId: use.foodRecord.source.id,
        sourceVersion: use.foodRecord.source.version,
        sourceLicense: use.foodRecord.source.license,
        sourceValuePer100gEdible: nutrient.value,
        sourceUnit: nutrient.unit,
        valuePer100gEdible: normalized.value,
        edibleMassGrams: use.edibleMassGrams,
        amount: (normalized.value * use.edibleMassGrams) / 100,
        dimension: nutrient.dimension,
        unit: normalized.unit,
        valueType: nutrient.valueType,
        confidenceClass: nutrient.confidenceClass ?? null,
        sourceCode: nutrient.sourceCode ?? null,
        sourceDescription: nutrient.sourceDescription ?? null,
        observations: nutrient.observations ?? null,
        standardError: nutrient.standardError ?? null,
        lastUpdatedAt: nutrient.lastUpdatedAt ?? null,
      });
    }

    if (unsupportedUnitIngredientUseIds.length > 0 || dimensions.size > 1 || units.size > 1) {
      return {
        nutrientId,
        status: "incomplete",
        total: null,
        unit: null,
        knownSubtotal: null,
        missingIngredientUseIds,
        unsupportedUnitIngredientUseIds,
        issue: "unsupported_or_incompatible_nutrient_unit",
        contributions,
      };
    }

    if (qualityReviewIngredientUseIds.length > 0) {
      return {
        nutrientId,
        status: "incomplete",
        total: null,
        unit: units.size === 1 ? [...units][0] : null,
        knownSubtotal: null,
        qualityReviewIngredientUseIds,
        valueTypes: [...valueTypes],
        issue: "nutrient_source_quality_requires_review",
        contributions,
      };
    }

    const unit = units.size === 1 ? [...units][0] : null;
    const knownSubtotal = contributions.reduce((sum, item) => sum + item.amount, 0);

    if (missingIngredientUseIds.length > 0) {
      return {
        nutrientId,
        status: "incomplete",
        total: null,
        unit,
        knownSubtotal: contributions.length > 0 ? knownSubtotal : null,
        knownSubtotalIsPartial: true,
        missingIngredientUseIds,
        issue: "nutrient_missing_for_one_or_more_ingredients",
        contributions,
      };
    }

    return {
      nutrientId,
      status: "complete",
      total: knownSubtotal,
      unit,
      valueTypes: [...valueTypes],
      quality: valueTypes.size === 1 && valueTypes.has("analytical")
        ? "analytical"
        : valueTypes.has("external_reference")
          ? "external_reference"
          : [...valueTypes].some((type) => ["imputed", "calculated", "calculated_from_recipe", "estimated", "label_declared", "regulatory_adjusted", "literature_derived"].includes(type))
            ? "derived_or_estimated"
            : "mixed",
      contributions,
    };
  });

  return {
    status: nutrients.every((item) => item.status === "complete") ? "complete" : "incomplete",
    calculation: "sum(value_per_100g_edible * edible_mass_grams / 100)",
    massBasis: "edible_grams",
    nutrients,
  };
}

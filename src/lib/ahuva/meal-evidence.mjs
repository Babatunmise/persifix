import { validateFoodCompositionRecord } from "./food-composition.mjs";

const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);
const QUANTITY_SOURCES = new Set(["user_entered", "food_portion_conversion", "unknown"]);

function issue(code, ingredientId = null) {
  return { code, ingredientId };
}

/**
 * Build a presentation-safe, source-backed evidence envelope.
 * This module does not create health interpretations or fill missing values.
 *
 * @param {{
 *   mealDescription: string,
 *   preparations?: string[],
 *   ingredientUses: Array<{
 *     id: string,
 *     foodRecord: object,
 *     preparationState: string,
 *     edibleMassGrams: number | null,
 *     quantitySource: "user_entered" | "food_portion_conversion" | "unknown",
 *     portionLabel?: string,
 *     quantityConfidenceClass?: string,
 *     userConfirmedPortion?: boolean
 *   }>,
 *   nutrientCalculation: {
 *     status: "complete" | "incomplete" | "blocked",
 *     nutrients?: Array<{
 *       nutrientId: string,
 *       status: string,
 *       total?: number | null,
 *       unit?: string | null,
 *       issue?: string,
 *       contributions?: Array<Record<string, unknown>>
 *     }>
 *   },
 *   unmatchedIngredients?: Array<{ id: string, name: string, reason?: string }>
 * }} input
 */
export function buildMealEvidence({
  mealDescription,
  preparations = [],
  ingredientUses,
  nutrientCalculation,
  unmatchedIngredients = [],
}) {
  if (typeof mealDescription !== "string" || !mealDescription.trim() || mealDescription.length > 1200) {
    return { status: "blocked", issues: [issue("meal_description_required_or_invalid")] };
  }
  if (!Array.isArray(preparations) || preparations.length > 8 || preparations.some(
    (item) => typeof item !== "string" || !item.trim() || item.length > 160,
  )) {
    return { status: "blocked", issues: [issue("preparation_list_invalid")] };
  }
  if (!Array.isArray(ingredientUses) || ingredientUses.length < 1 || ingredientUses.length > 40) {
    return { status: "blocked", issues: [issue("ingredient_uses_required_or_invalid")] };
  }
  if (!nutrientCalculation || !["complete", "incomplete", "blocked"].includes(nutrientCalculation.status)) {
    return { status: "blocked", issues: [issue("nutrient_calculation_required")] };
  }
  if (!Array.isArray(unmatchedIngredients) || unmatchedIngredients.length > 40 || unmatchedIngredients.some(
    (item) => !item || typeof item.id !== "string" || !item.id.trim() || typeof item.name !== "string" || !item.name.trim(),
  )) {
    return { status: "blocked", issues: [issue("unmatched_ingredient_list_invalid")] };
  }

  const ids = new Set();
  const ingredients = [];
  const limitations = [];
  const issues = [];

  for (const use of ingredientUses) {
    if (!use || typeof use.id !== "string" || !use.id.trim() || ids.has(use.id)) {
      issues.push(issue("ingredient_use_id_invalid_or_duplicate", use?.id ?? null));
      continue;
    }
    ids.add(use.id);

    const food = use.foodRecord;
    const validation = validateFoodCompositionRecord(food);
    if (!validation.valid) {
      issues.push(...validation.issues.map((code) => issue(code, use.id)));
      continue;
    }
    if (food.source.commercialUseApproved !== true) {
      issues.push(issue("food_source_not_approved_for_commercial_use", use.id));
      continue;
    }
    if (!PREPARATION_STATES.has(use.preparationState) || use.preparationState !== food.preparationState) {
      issues.push(issue("preparation_state_mismatch", use.id));
      continue;
    }

    const quantitySource = use.quantitySource ?? "unknown";
    if (!QUANTITY_SOURCES.has(quantitySource)) {
      issues.push(issue("quantity_source_invalid", use.id));
      continue;
    }
    const hasMass = Number.isFinite(use.edibleMassGrams) && use.edibleMassGrams > 0;
    if (quantitySource === "unknown" && hasMass) {
      issues.push(issue("unknown_quantity_cannot_include_mass", use.id));
      continue;
    }
    if (quantitySource !== "unknown" && !hasMass) {
      issues.push(issue("known_quantity_requires_positive_edible_mass", use.id));
      continue;
    }

    if (!hasMass) limitations.push({
      code: "ingredient_quantity_unknown",
      ingredientId: use.id,
      message: "Ingredient quantity is not confirmed; it is excluded from meal-total calculations.",
    });

    ingredients.push({
      id: use.id,
      name: food.foodName,
      foodIdentity: {
        id: food.foodId,
        sourceFoodId: food.sourceFoodId ?? null,
        preparationState: food.preparationState,
      },
      quantity: hasMass
        ? {
            status: "known",
            edibleMassGrams: use.edibleMassGrams,
            source: quantitySource,
            ...(typeof use.portionLabel === "string" ? { portionLabel: use.portionLabel } : {}),
            ...(typeof use.quantityConfidenceClass === "string" ? { confidenceClass: use.quantityConfidenceClass } : {}),
            ...(use.userConfirmedPortion === true ? { userConfirmedPortion: true } : {}),
          }
        : { status: "unknown", edibleMassGrams: null, source: "unknown" },
      source: {
        id: food.source.id,
        name: food.source.name,
        version: food.source.version,
        license: food.source.license,
        attribution: food.source.attribution,
        foodSourceDescription: food.sourceFoodSourceDescription ?? null,
      },
      nutrientComposition: food.nutrients.map((nutrient) => ({
        nutrientId: nutrient.nutrientId,
        valuePer100gEdible: nutrient.value,
        unit: nutrient.unit,
        dimension: nutrient.dimension,
        valueType: nutrient.valueType,
        confidenceClass: nutrient.confidenceClass ?? null,
        sourceCode: nutrient.sourceCode ?? null,
        sourceDescription: nutrient.sourceDescription ?? null,
      })),
    });
  }

  if (issues.length) return { status: "blocked", issues };
  if (nutrientCalculation.status === "blocked") {
    limitations.push({ code: "meal_nutrient_calculation_blocked", message: "Meal totals are unavailable." });
  }
  for (const item of unmatchedIngredients) {
    limitations.push({
      code: "ingredient_food_match_unavailable",
      ingredientId: item.id,
      message: "No verified food-composition match is available for this ingredient; it is excluded from calculated totals.",
    });
  }

  const nutrientTotals = Array.isArray(nutrientCalculation.nutrients)
    ? nutrientCalculation.nutrients.map((nutrient) => {
        const contributions = Array.isArray(nutrient.contributions)
          ? nutrient.contributions
              .filter((item) => Number.isFinite(item.amount) && item.amount >= 0)
              .map((item) => ({
                ingredientUseId: item.ingredientUseId,
                ingredientName: ingredients.find((ingredient) => ingredient.id === item.ingredientUseId)?.name ?? null,
                amount: item.amount,
                unit: item.unit ?? nutrient.unit ?? null,
                valueType: item.valueType ?? null,
                confidenceClass: item.confidenceClass ?? null,
                sourceId: item.sourceId ?? null,
                sourceVersion: item.sourceVersion ?? null,
                sourceLicense: item.sourceLicense ?? null,
                sourceCode: item.sourceCode ?? null,
                sourceDescription: item.sourceDescription ?? null,
              }))
          : [];
        if (nutrient.status !== "complete" || !Number.isFinite(nutrient.total)) {
          limitations.push({
            code: nutrient.issue ?? "nutrient_total_incomplete",
            nutrientId: nutrient.nutrientId,
            message: "A complete meal total is unavailable for this nutrient.",
          });
          return {
            nutrientId: nutrient.nutrientId,
            status: "incomplete",
            total: null,
            unit: nutrient.unit ?? null,
            issue: nutrient.issue ?? "nutrient_total_incomplete",
            contributionsStatus: "partial",
            contributions,
          };
        }
        return {
          nutrientId: nutrient.nutrientId,
          status: "complete",
          total: nutrient.total,
          unit: nutrient.unit,
          contributionsStatus: "complete",
          contributions,
        };
      })
    : [];

  const hasUnknownQuantity = ingredients.some((item) => item.quantity.status === "unknown");
  const hasUnmatchedIngredients = unmatchedIngredients.length > 0;
  if (hasUnknownQuantity || hasUnmatchedIngredients) {
    for (let index = 0; index < nutrientTotals.length; index += 1) {
      if (nutrientTotals[index].status === "complete") {
        nutrientTotals[index] = {
          ...nutrientTotals[index],
          status: "incomplete",
          total: null,
          issue: hasUnknownQuantity ? "ingredient_quantity_unknown" : "ingredient_food_match_unavailable",
          contributionsStatus: "partial",
        };
        limitations.push({
          code: hasUnknownQuantity ? "ingredient_quantity_unknown" : "ingredient_food_match_unavailable",
          nutrientId: nutrientTotals[index].nutrientId,
          message: hasUnknownQuantity
            ? "A complete meal total cannot be calculated while an ingredient quantity is unknown."
            : "A complete meal total cannot be calculated while an ingredient has no verified food match.",
        });
      }
    }
  }
  const totalsComplete = nutrientCalculation.status === "complete" &&
    nutrientTotals.every((item) => item.status === "complete") &&
    !hasUnknownQuantity &&
    !hasUnmatchedIngredients;

  return {
    status: totalsComplete ? "complete" : "incomplete",
    schemaVersion: 1,
    mealDescription: mealDescription.trim(),
    preparations: [...preparations],
    ingredients,
    unmatchedIngredients: unmatchedIngredients.map((item) => ({ id: item.id, name: item.name, reason: item.reason ?? "no_verified_food_match" })),
    nutrientTotals,
    limitations,
    interpretation: null,
    note: "This evidence contains source-backed composition and deterministic totals only; it does not contain a diagnosis, treatment recommendation or personalised nutrient target.",
  };
}

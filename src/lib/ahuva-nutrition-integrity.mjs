/**
 * Ahuva nutrition-integrity spike.
 *
 * Pure, deterministic calculations over versioned food-composition records.
 * This module deliberately accepts edible grams only: household volume
 * conversions, cooking yields, retention factors and nutrient inference are
 * outside this spike and must not be guessed.
 */

export const FDC_FOUNDATION_RELEASE = "2026-10-29";
export const FDC_FOUNDATION_VERSION = "16.0";
export const FDC_FOUNDATION_DATA_TYPE = "Foundation";

export const INITIAL_NUTRIENTS = Object.freeze([
  { id: 1008, key: "legacyEnergyKcal", name: "Energy (legacy)", unit: "kcal" },
  { id: 2047, key: "energyAtwaterGeneralKcal", name: "Energy (Atwater general factors)", unit: "kcal" },
  { id: 2048, key: "energyAtwaterSpecificKcal", name: "Energy (Atwater specific factors)", unit: "kcal" },
  { id: 1003, key: "proteinG", name: "Protein", unit: "g" },
  { id: 1005, key: "carbohydrateG", name: "Carbohydrate by difference", unit: "g" },
  { id: 1063, key: "sugarsTotalG", name: "Sugars, total", unit: "g" },
  { id: 2000, key: "sugarsTotalNleaG", name: "Total sugars (NLEA)", unit: "g" },
  { id: 1079, key: "fibreG", name: "Dietary fibre", unit: "g" },
  { id: 1004, key: "totalFatG", name: "Total fat", unit: "g" },
  { id: 1258, key: "saturatedFatG", name: "Saturated fat", unit: "g" },
  { id: 1093, key: "sodiumMg", name: "Sodium", unit: "mg" },
  { id: 1092, key: "potassiumMg", name: "Potassium", unit: "mg" },
]);

const nutrientById = new Map(INITIAL_NUTRIENTS.map((item) => [item.id, item]));
const MISSING_STATES = new Set([
  "not_reported",
  "not_analysed",
  "below_detection",
  "below_quantification",
  "zero_semantics_unverified",
  "invalid_source_value",
  "not_applicable",
  "unknown",
]);

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isNonNegativeNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

function fail(reason, details = {}) {
  return { ok: false, reason, ...details };
}

/**
 * Maps one USDA Foundation Foods API/download-shaped record into the
 * source-neutral spike model. The caller must supply the pinned release
 * metadata; this function does not fetch data or make network requests.
 */
export function mapFdcFoundationFood(rawFood, { release = FDC_FOUNDATION_RELEASE } = {}) {
  if (!isRecord(rawFood) || !Number.isInteger(rawFood.fdcId) || rawFood.fdcId <= 0) {
    return fail("invalid_fdc_food");
  }
  if (rawFood.dataType && rawFood.dataType !== FDC_FOUNDATION_DATA_TYPE) {
    return fail("unsupported_fdc_data_type");
  }
  if (typeof rawFood.description !== "string" || !rawFood.description.trim()) {
    return fail("missing_food_description");
  }
  if (!Array.isArray(rawFood.foodNutrients)) {
    return fail("missing_food_nutrients");
  }

  const nutrients = {};
  for (const entry of rawFood.foodNutrients) {
    const nutrientId = entry?.nutrient?.id;
    const definition = nutrientById.get(nutrientId);
    if (!definition) continue;

    const amount = entry.amount;
    const loq = isNonNegativeNumber(entry.loq) && entry.loq > 0 ? entry.loq : null;
    const observationMetadata = {
      sourceNutrientId: nutrientId,
      sourceNutrientNumber: entry.nutrient.number ?? null,
      sourceNutrientName: entry.nutrient.name ?? null,
      derivationCode: entry.foodNutrientDerivation?.code ?? null,
      derivationDescription: entry.foodNutrientDerivation?.description ?? null,
      dataPoints: entry.dataPoints ?? null,
      min: entry.min ?? null,
      max: entry.max ?? null,
      median: entry.median ?? null,
      loq,
    };
    if (amount === null || amount === undefined) {
      nutrients[definition.key] = {
        value: null, unit: definition.unit, missingness: "not_reported",
        ...observationMetadata,
      };
      continue;
    }
    if (!isNonNegativeNumber(amount)) {
      nutrients[definition.key] = {
        value: null,
        rawValue: amount,
        unit: definition.unit,
        missingness: "invalid_source_value",
        ...observationMetadata,
      };
      continue;
    }
    const sourceUnit = String(entry.nutrient.unitName || "").toLowerCase();
    const expectedUnit = definition.unit.toLowerCase();
    const compatible =
      sourceUnit === expectedUnit ||
      (expectedUnit === "g" && sourceUnit === "g") ||
      (expectedUnit === "mg" && sourceUnit === "mg") ||
      (expectedUnit === "kcal" && sourceUnit === "kcal");
    if (!compatible) {
      return fail("unexpected_nutrient_unit", { nutrientId, sourceUnit, expectedUnit });
    }
    if (amount === 0) {
      nutrients[definition.key] = {
        value: null,
        rawValue: 0,
        unit: definition.unit,
        missingness: loq ? "below_quantification" : "zero_semantics_unverified",
        ...observationMetadata,
      };
      continue;
    }
    nutrients[definition.key] = {
      value: amount,
      rawValue: amount,
      unit: definition.unit,
      missingness: null,
      ...observationMetadata,
    };
  }

  return {
    ok: true,
    food: {
      id: `usda-fdc:${rawFood.fdcId}`,
      source: {
        publisher: "USDA Agricultural Research Service",
        dataset: "FoodData Central Foundation Foods",
        dataType: FDC_FOUNDATION_DATA_TYPE,
        release,
        sourceVersion: FDC_FOUNDATION_VERSION,
        recordId: String(rawFood.fdcId),
        licence: "CC0-1.0",
      },
      name: rawFood.description.trim(),
      foodState: rawFood.foodState || "unspecified",
      basis: "per_100g_edible_portion",
      nutrients,
    },
  };
}

/**
 * Calculates nutrient totals from ingredients whose edible mass is already
 * known in grams. Missing observations remain missing; they are never zero.
 * Each nutrient is complete only when every ingredient has a numeric value.
 */
export function calculateMealNutrition({ foods, ingredients, servings, datasetRelease }) {
  if (!Array.isArray(foods) || !Array.isArray(ingredients) || ingredients.length === 0) {
    return fail("invalid_meal_inputs");
  }
  if (!Number.isInteger(servings) || servings < 1 || servings > 100) {
    return fail("invalid_servings");
  }
  if (typeof datasetRelease !== "string" || !datasetRelease.trim()) {
    return fail("missing_dataset_release");
  }

  const foodIndex = new Map();
  for (const food of foods) {
    if (!isRecord(food) || typeof food.id !== "string" || !food.id || food.basis !== "per_100g_edible_portion") {
      return fail("invalid_food_record");
    }
    if (foodIndex.has(food.id)) return fail("duplicate_food_id", { foodId: food.id });
    foodIndex.set(food.id, food);
  }

  const resolvedIngredients = [];
  for (const ingredient of ingredients) {
    if (!isRecord(ingredient) || typeof ingredient.foodId !== "string") {
      return fail("invalid_ingredient");
    }
    if (!isNonNegativeNumber(ingredient.edibleGrams) || ingredient.edibleGrams <= 0) {
      return fail("edible_grams_required", { foodId: ingredient.foodId });
    }
    const food = foodIndex.get(ingredient.foodId);
    if (!food) return fail("food_record_not_found", { foodId: ingredient.foodId });
    if (ingredient.foodState && food.foodState !== ingredient.foodState) {
      return fail("food_state_mismatch", { foodId: ingredient.foodId });
    }
    resolvedIngredients.push({ ingredient, food });
  }

  const totals = {};
  for (const definition of INITIAL_NUTRIENTS) {
    let knownSubtotal = 0;
    let complete = true;
    const missingFoodIds = [];

    for (const { ingredient, food } of resolvedIngredients) {
      const observation = food.nutrients?.[definition.key];
      if (
        !observation ||
        !isNonNegativeNumber(observation.value) ||
        observation.unit !== definition.unit ||
        (observation.missingness && MISSING_STATES.has(observation.missingness))
      ) {
        complete = false;
        missingFoodIds.push(food.id);
        continue;
      }
      knownSubtotal += (observation.value * ingredient.edibleGrams) / 100;
    }

    const roundedSubtotal = Math.round((knownSubtotal + Number.EPSILON) * 100) / 100;
    totals[definition.key] = {
      unit: definition.unit,
      status: complete ? "complete" : "incomplete",
      value: complete ? roundedSubtotal : null,
      knownSubtotal: roundedSubtotal,
      missingFoodIds,
      perServingValue: complete
        ? Math.round(((knownSubtotal / servings) + Number.EPSILON) * 100) / 100
        : null,
    };
  }

  return {
    ok: true,
    status: Object.values(totals).every((item) => item.status === "complete")
      ? "complete"
      : "partial",
    servings,
    datasetRelease,
    calculationVersion: "ahuva-nutrition-spike-0.1.0",
    ingredientCount: resolvedIngredients.length,
    totals,
    provenance: resolvedIngredients.map(({ ingredient, food }) => ({
      foodId: food.id,
      source: food.source,
      edibleGrams: ingredient.edibleGrams,
      foodState: food.foodState,
    })),
    limitations: [
      "Only user-measured or otherwise validated edible grams are accepted.",
      "No household-volume conversion is performed.",
      "No cooking yield or nutrient-retention factor is applied.",
      "Missing nutrient observations remain incomplete, never zero.",
      "Source-reported zero values without LOQ metadata remain unresolved and are not calculated as true zero.",
      "Energy definitions (legacy, Atwater general, Atwater specific) remain separate and must not be added together.",
      "Sugar definitions remain separate and must not be silently conflated.",
      "This is a technical estimate, not a clinical assessment.",
    ],
  };
}

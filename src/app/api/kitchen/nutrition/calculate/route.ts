import { NextRequest } from "next/server";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
  safeString,
} from "@/lib/api-security";
import { calculateMealNutrients } from "@/lib/ahuva/pot-math.mjs";
import { validateFoodCompositionRecord } from "@/lib/ahuva/food-composition.mjs";

const INTERNAL_NUTRIENTS = ["307", "306", "204", "606", "291", "208", "203"];
type PreparationState = "raw" | "cooked" | "processed" | "prepared";
const PREPARATION_STATES = new Set<PreparationState>(["raw", "cooked", "processed", "prepared"]);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseEdibleMassGrams(value: string): number | null {
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*(g|gram|grams|kg|kilogram|kilograms|mg|milligram|milligrams)$/i);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = match[2].toLowerCase();
  const grams = unit === "kg" || unit.startsWith("kilogram")
    ? amount * 1000
    : unit === "mg" || unit.startsWith("milligram")
      ? amount / 1000
      : amount;
  return Number.isFinite(grams) && grams > 0 && grams <= 20000 ? grams : null;
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (auth instanceof Response) return auth;
  const rateLimit = await enforceRateLimit(auth.supabase, "kitchen");
  if (rateLimit) return rateLimit;

  const body = await readJsonBody(request, 24000);
  if (body instanceof Response) return body;
  if (!isRecord(body) || !Array.isArray(body.ingredientUses) || body.ingredientUses.length < 1 || body.ingredientUses.length > 40) {
    return jsonError("Add between one and forty ingredients before calculating nutrition.", 400);
  }

  const uses: Array<{ id: string; foodRecordId: string; edibleMassGrams: number; preparationState: PreparationState }> = [];
  const seenIds = new Set<string>();
  for (const item of body.ingredientUses) {
    if (!isRecord(item) || !safeString(item.id, 100) || !safeString(item.foodRecordId, 80) || !UUID_PATTERN.test(item.foodRecordId)) {
      return jsonError("Each ingredient needs a selected verified food record.", 400);
    }
    if (!safeString(item.amount, 80)) return jsonError("Enter an edible weight for every ingredient, for example 120 g.", 400);
    if (typeof item.preparationState !== "string" || !PREPARATION_STATES.has(item.preparationState)) {
      return jsonError("Choose how each ingredient is prepared before calculating nutrition.", 400);
    }
    const mass = parseEdibleMassGrams(item.amount);
    if (mass === null) {
      return jsonError("Use an explicit edible weight in grams, such as 120 g or 0.5 kg. Ahuva will not guess volume-to-mass conversions.", 400);
    }
    if (seenIds.has(item.id)) return jsonError("Ingredient identifiers must be unique.", 400);
    seenIds.add(item.id);
    uses.push({
      id: item.id.trim(),
      foodRecordId: item.foodRecordId,
      edibleMassGrams: mass,
      preparationState: item.preparationState as PreparationState,
    });
  }

  const { data: source, error: sourceError } = await auth.supabase
    .from("ahuva_nutrition_sources")
    .select("id,provider,dataset_name,dataset_version,licence_name,attribution_text,permitted_storage,permitted_redistribution,review_status,import_status,jurisdiction")
    .eq("provider", "Health Canada")
    .eq("dataset_name", "Canadian Nutrient File")
    .eq("dataset_version", "2026")
    .eq("review_status", "approved")
    .eq("import_status", "completed")
    .maybeSingle();

  if (sourceError || !source || source.permitted_storage !== true || source.permitted_redistribution !== true) {
    return jsonError("An approved nutrition source is not available for calculation.", 503);
  }

  const foodIds = [...new Set(uses.map((use) => use.foodRecordId))];
  const [{ data: foods, error: foodError }, { data: nutrientRows, error: nutrientError }, { data: nutrientDefinitions, error: definitionsError }] = await Promise.all([
    auth.supabase.from("ahuva_foods")
      .select("id,canonical_name,scientific_name,food_group,preparation_state,source_id,source_record_id,record_status")
      .in("id", foodIds)
      .eq("source_id", source.id)
      .eq("record_status", "verified"),
    auth.supabase.from("ahuva_food_nutrition")
      .select("food_id,nutrient_id,value,value_unit,preparation_state,source_quality_class,source_code,source_description,observations,standard_error,last_updated_at")
      .in("food_id", foodIds)
      .eq("source_id", source.id)
      .eq("availability", "known")
      .limit(1200),
    auth.supabase.from("ahuva_nutrients")
      .select("id,nutrient_code,nutrient_name,canonical_unit")
      .in("nutrient_code", INTERNAL_NUTRIENTS),
  ]);

  if (foodError || nutrientError || definitionsError || !foods || !nutrientRows || !nutrientDefinitions) {
    return jsonError("Verified nutrition records could not be loaded. Please try again.", 503);
  }

  const foodById = new Map(foods.map((food) => [food.id, food]));
  const nutrientRowsByFood = new Map<string, typeof nutrientRows>();
  for (const row of nutrientRows) {
    const current = nutrientRowsByFood.get(row.food_id) ?? [];
    current.push(row);
    nutrientRowsByFood.set(row.food_id, current);
  }

  const nutrientIdSet = new Set(nutrientDefinitions.map((item) => item.id));
  const nutrientNameById = new Map(nutrientDefinitions.map((item) => [item.id, {
    name: item.nutrient_name,
    code: item.nutrient_code,
  }]));
  const nutrientIds = nutrientDefinitions.map((item) => item.id);
  if (nutrientIds.length !== INTERNAL_NUTRIENTS.length) {
    return jsonError("The nutrition catalogue is incomplete. Calculations are unavailable.", 503);
  }

  const ingredientUses: Array<{ id: string; edibleMassGrams: number; preparationState: PreparationState; foodRecord: object }> = [];
  const matchedFoods = [];
  for (const use of uses) {
    const food = foodById.get(use.foodRecordId);
    if (!food || food.preparation_state !== use.preparationState) {
      return jsonError("A selected food record does not match its preparation state. Please select it again.", 422);
    }

    const foodNutrients = (nutrientRowsByFood.get(food.id) ?? [])
      .filter((row) => row.preparation_state === food.preparation_state && nutrientIdSet.has(row.nutrient_id))
      .map((row) => {
        const unit = String(row.value_unit ?? "").toLowerCase();
        return {
          nutrientId: row.nutrient_id,
          value: Number(row.value),
          unit: row.value_unit,
          dimension: unit === "kcal" || unit === "kj" ? "energy" : "mass",
          basis: "per_100g_edible",
          valueType: row.source_quality_class,
          sourceCode: row.source_code,
          sourceDescription: row.source_description,
          observations: row.observations,
          standardError: toNullableNumber(row.standard_error),
          lastUpdatedAt: row.last_updated_at,
        };
      });

    const foodRecord = {
      foodId: food.id,
      foodName: food.canonical_name,
      sourceFoodId: food.source_record_id,
      sourceFoodName: food.canonical_name,
      sourceLanguage: "en",
      sourceRegion: "CA",
      preparationState: food.preparation_state,
      source: {
        id: source.id,
        name: source.dataset_name,
        version: source.dataset_version,
        license: source.licence_name,
        attribution: source.attribution_text,
        commercialUseApproved: source.review_status === "approved" &&
          source.permitted_storage === true && source.permitted_redistribution === true,
      },
      nutrients: foodNutrients,
    };

    const validation = validateFoodCompositionRecord(foodRecord);
    if (!validation.valid) {
      return jsonError("A food record did not pass composition validation. No calculation was produced.", 422);
    }
    ingredientUses.push({
      id: use.id,
      edibleMassGrams: use.edibleMassGrams,
      preparationState: use.preparationState,
      foodRecord,
    });
    matchedFoods.push({
      ingredientId: use.id,
      canonicalName: food.canonical_name,
      preparationState: food.preparation_state,
      sourceRecordId: food.source_record_id,
    });
  }

  const calculation = calculateMealNutrients({ ingredientUses, nutrientIds }) as {
    status: string;
    calculation?: string;
    massBasis?: string;
    nutrients: Array<Record<string, unknown>>;
  };
  const servingsText = safeString(body.servings, 3) ? body.servings.trim() : "";
  const servingCount = /^\d{1,3}$/.test(servingsText) ? Number(servingsText) : null;
  const nutrientResults = calculation.nutrients.map((nutrient: Record<string, unknown>) => {
    const details = nutrientNameById.get(String(nutrient.nutrientId));
    const total = typeof nutrient.total === "number" ? nutrient.total : null;
    return {
      ...nutrient,
      nutrientName: details?.name ?? "Nutrient",
      nutrientCode: details?.code ?? null,
      perServing: servingCount && servingCount > 0 && total !== null ? total / servingCount : null,
    };
  });

  return Response.json({
    ok: true,
    assessment: {
      status: calculation.status,
      calculation: calculation.calculation ?? null,
      massBasis: calculation.massBasis ?? null,
      servings: servingCount && servingCount > 0 ? servingCount : null,
      nutrients: nutrientResults,
      matchedFoods,
      source: {
        name: source.dataset_name,
        version: source.dataset_version,
        attribution: source.attribution_text,
      },
    },
  });
}

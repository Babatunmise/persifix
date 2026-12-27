import { NextRequest } from "next/server";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
  safeString,
} from "@/lib/api-security";
import { buildMealEvidence } from "@/lib/ahuva/meal-evidence.mjs";
import { interpretMealEvidence } from "@/lib/ahuva/meal-interpretation-rules.mjs";
import { parseEdibleMassGrams } from "@/lib/ahuva/nutrition-input.mjs";
import { calculateMealNutrients } from "@/lib/ahuva/pot-math.mjs";

export const runtime = "nodejs";

const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);
const NUTRIENT_CODES = ["203", "204", "208", "291", "306", "307", "606"];
const NUTRIENT_ID_BY_CODE: Record<string, string> = {
  "203": "protein",
  "204": "total_fat",
  "208": "energy",
  "291": "dietary_fibre",
  "306": "potassium",
  "307": "sodium",
  "606": "saturated_fat",
};
const NUTRIENT_IDS = Object.values(NUTRIENT_ID_BY_CODE);

type PreparationState = "raw" | "cooked" | "processed" | "prepared";
type FoodRow = {
  id: string;
  canonical_name: string;
  preparation_state: PreparationState | null;
  source_id: string | null;
  source_record_id: string | null;
  record_status: string;
  region_code: string | null;
};
type SourceRow = {
  id: string;
  provider: string | null;
  dataset_name: string;
  dataset_version: string;
  jurisdiction: string | null;
  licence_name: string;
  attribution_text: string;
  permitted_storage: boolean;
  permitted_redistribution: boolean;
  review_status: string;
  import_status: string;
};
type NutrientDefinitionRow = { id: string; nutrient_code: string; nutrient_name: string };
type NutrientObservationRow = {
  food_id: string;
  nutrient_id: string;
  source_id: string;
  value: number | string | null;
  value_unit: string;
  basis_quantity: number;
  basis_unit: string;
  preparation_state: string | null;
  availability: string;
  method: string | null;
  confidence_class: string | null;
  source_code: string | null;
  source_description: string | null;
  source_quality_class: string;
  observations: number | null;
  standard_error: number | string | null;
  last_updated_at: string | null;
};
type NutrientObservationWithCode = NutrientObservationRow & { nutrientCode: string };

function validPreparation(value: unknown): value is PreparationState {
  return typeof value === "string" && PREPARATION_STATES.has(value);
}

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 32 * 1024);
  if (body instanceof Response) return body;
  if (
    !isRecord(body) ||
    !safeString(body.mealDescription, 1200) ||
    !Array.isArray(body.preparations) ||
    body.preparations.length > 8 ||
    !Array.isArray(body.ingredientUses) ||
    body.ingredientUses.length > 20 ||
    (body.unmatchedIngredients !== undefined && !Array.isArray(body.unmatchedIngredients))
  ) {
    return jsonError("Meal intelligence request is invalid.", 400);
  }

  const rawUnmatchedIngredients = Array.isArray(body.unmatchedIngredients) ? body.unmatchedIngredients : [];
  if (body.ingredientUses.length + rawUnmatchedIngredients.length < 1 || rawUnmatchedIngredients.length > 20) {
    return jsonError("Provide at least one matched or unmatched ingredient.", 400);
  }

  const preparations = body.preparations.filter(
    (item: unknown): item is string => typeof item === "string" && item.trim().length > 0 && item.length <= 160,
  );
  if (preparations.length !== body.preparations.length) {
    return jsonError("One or more preparation descriptions are invalid.", 400);
  }

  const seenIds = new Set<string>();
  const requestedUses: Array<{
    id: string;
    name: string;
    foodId: string;
    preparationState: PreparationState;
    quantity: string | null;
  }> = [];
  for (const raw of body.ingredientUses) {
    if (
      !isRecord(raw) ||
      !safeString(raw.id, 80) ||
      seenIds.has(raw.id) ||
      !safeString(raw.name, 120) ||
      !safeString(raw.foodId, 80) ||
      !validPreparation(raw.preparationState) ||
      (raw.quantity !== undefined && raw.quantity !== null &&
        (typeof raw.quantity !== "string" || raw.quantity.length > 40))
    ) {
      return jsonError("One or more confirmed ingredient matches are invalid.", 400);
    }
    seenIds.add(raw.id);
    requestedUses.push({
      id: raw.id.trim(),
      name: raw.name.trim(),
      foodId: raw.foodId.trim(),
      preparationState: raw.preparationState,
      quantity: typeof raw.quantity === "string" && raw.quantity.trim() ? raw.quantity.trim() : null,
    });
  }

  const unmatchedIngredients: Array<{ id: string; name: string; reason?: string }> = [];
  for (const raw of rawUnmatchedIngredients) {
    if (!isRecord(raw) || !safeString(raw.id, 80) || !safeString(raw.name, 120)) {
      return jsonError("One or more unmatched ingredient descriptions are invalid.", 400);
    }
    unmatchedIngredients.push({ id: raw.id.trim(), name: raw.name.trim(), reason: "no_verified_food_match" });
  }

  const usedIds = new Set(requestedUses.map((item) => item.id));
  if (unmatchedIngredients.some((item) => usedIds.has(item.id))) {
    return jsonError("An ingredient cannot be both matched and unmatched.", 400);
  }
  if (!requestedUses.length) {
    return Response.json({
      status: "incomplete",
      evidence: null,
      insights: null,
      unmatchedIngredients,
      message: "No ingredient has a verified food match yet. No nutrient values have been estimated.",
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const foodIds = [...new Set(requestedUses.map((item) => item.foodId))];
  const { data: foods, error: foodError } = await auth.supabase
    .from("ahuva_foods")
    .select("id,canonical_name,preparation_state,source_id,source_record_id,record_status,region_code")
    .in("id", foodIds)
    .eq("record_status", "verified")
    .not("preparation_state", "is", null);
  if (foodError) return jsonError("Verified food records are temporarily unavailable.", 503);

  const foodRows = (foods ?? []) as FoodRow[];
  const foodById = new Map<string, FoodRow>(foodRows.map((food) => [food.id, food]));
  const validUses = requestedUses.filter((item) => {
    const food = foodById.get(item.foodId);
    return food && food.preparation_state === item.preparationState && food.source_id && food.source_record_id;
  });
  const invalidUses = requestedUses.filter((item) => !validUses.some((valid) => valid.id === item.id));
  for (const item of invalidUses) {
    unmatchedIngredients.push({
      id: item.id,
      name: item.name,
      reason: "food_record_or_preparation_state_not_verified",
    });
  }
  if (!validUses.length) {
    return Response.json({
      status: "incomplete",
      evidence: null,
      insights: null,
      unmatchedIngredients,
      message: "No confirmed ingredient has a verified preparation-specific food record yet. No nutrient values have been estimated.",
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const sourceIds = [...new Set(validUses.map((item) => foodById.get(item.foodId)?.source_id).filter((id): id is string => Boolean(id)))];
  const { data: sources, error: sourceError } = await auth.supabase
    .from("ahuva_nutrition_sources")
    .select("id,provider,dataset_name,dataset_version,jurisdiction,licence_name,attribution_text,permitted_storage,permitted_redistribution,review_status,import_status")
    .in("id", sourceIds)
    .eq("review_status", "approved")
    .eq("permitted_storage", true)
    .eq("permitted_redistribution", true)
    .eq("import_status", "completed");
  if (sourceError) return jsonError("Food-source permissions could not be verified.", 503);
  const sourceRows = (sources ?? []) as SourceRow[];
  const sourceById = new Map<string, SourceRow>(sourceRows.map((source) => [source.id, source]));

  const approvedUses = validUses.filter((item) => {
    const food = foodById.get(item.foodId);
    const source = food?.source_id ? sourceById.get(food.source_id) : undefined;
    return Boolean(
      source &&
      source.dataset_name &&
      source.dataset_version &&
      source.licence_name &&
      source.attribution_text
    );
  });
  for (const item of validUses.filter((use) => !approvedUses.some((valid) => valid.id === use.id))) {
    unmatchedIngredients.push({ id: item.id, name: item.name, reason: "food_source_not_approved_for_use" });
  }
  if (!approvedUses.length) {
    return Response.json({
      status: "incomplete",
      evidence: null,
      insights: null,
      unmatchedIngredients,
      message: "The available food records do not have a source approved for commercial use. No nutrient values have been used.",
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const { data: definitions, error: definitionsError } = await auth.supabase
    .from("ahuva_nutrients")
    .select("id,nutrient_code,nutrient_name")
    .in("nutrient_code", NUTRIENT_CODES);
  if (definitionsError) return jsonError("Nutrition reference definitions are temporarily unavailable.", 503);
  const definitionRows = (definitions ?? []) as NutrientDefinitionRow[];
  const definitionById = new Map<string, NutrientDefinitionRow>(definitionRows.map((item) => [item.id, item]));

  const approvedFoodIds = [...new Set(approvedUses.map((item) => item.foodId))];
  const approvedSourceIds = [...new Set(approvedUses.map((item) => foodById.get(item.foodId)?.source_id).filter((id): id is string => Boolean(id)))];
  const { data: observations, error: observationsError } = await auth.supabase
    .from("ahuva_food_nutrition")
    .select("food_id,nutrient_id,source_id,value,value_unit,basis_quantity,basis_unit,preparation_state,availability,method,confidence_class,source_code,source_description,source_quality_class,observations,standard_error,last_updated_at")
    .in("food_id", approvedFoodIds)
    .in("source_id", approvedSourceIds)
    .eq("availability", "known")
    .not("value", "is", null)
    .eq("basis_quantity", 100)
    .eq("basis_unit", "g");
  if (observationsError) return jsonError("Food composition observations are temporarily unavailable.", 503);

  const observationRows = (observations ?? []) as NutrientObservationRow[];
  const observationsByFood = new Map<string, NutrientObservationWithCode[]>();
  for (const row of observationRows) {
    const food = foodById.get(row.food_id);
    if (!food || row.source_id !== food.source_id || row.preparation_state !== food.preparation_state) continue;
    const definition = definitionById.get(row.nutrient_id);
    if (!definition || !NUTRIENT_CODES.includes(definition.nutrient_code)) continue;
    const rows = observationsByFood.get(row.food_id) ?? [];
    rows.push({ ...row, nutrientCode: definition.nutrient_code });
    observationsByFood.set(row.food_id, rows);
  }

  const ingredientUses: Array<{
    id: string;
    foodRecord: Record<string, unknown>;
    preparationState: "raw" | "cooked" | "processed" | "prepared";
    edibleMassGrams: number | null;
    quantitySource: "user_entered" | "unknown";
  }> = [];
  const calculationUses: Array<{
    id: string;
    foodRecord: Record<string, unknown>;
    preparationState: "raw" | "cooked" | "processed" | "prepared";
    edibleMassGrams: number;
  }> = [];
  const quantityNotes: Array<{ ingredientId: string; note: string }> = [];
  for (const item of approvedUses) {
    const food = foodById.get(item.foodId);
    const source = food?.source_id ? sourceById.get(food.source_id) : undefined;
    if (!food || !source) {
      unmatchedIngredients.push({ id: item.id, name: item.name, reason: "food_source_unavailable" });
      continue;
    }
    const nutrientRows = observationsByFood.get(food.id) ?? [];
    const nutrients = nutrientRows.map((row) => ({
      nutrientId: NUTRIENT_ID_BY_CODE[row.nutrientCode],
      value: row.value === null ? Number.NaN : Number(row.value),
      unit: row.value_unit,
      dimension: ["kcal", "kj"].includes(String(row.value_unit).toLowerCase()) ? "energy" : "mass",
      basis: "per_100g_edible",
      valueType: row.source_quality_class,
      ...(typeof row.confidence_class === "string" ? { confidenceClass: row.confidence_class } : {}),
      ...(row.source_code !== null ? { sourceCode: row.source_code } : {}),
      ...(typeof row.source_description === "string" && row.source_description.trim()
        ? { sourceDescription: row.source_description }
        : {}),
      ...(Number.isInteger(row.observations) ? { observations: row.observations } : {}),
      ...(row.standard_error !== null && Number.isFinite(Number(row.standard_error))
        ? { standardError: Number(row.standard_error) }
        : {}),
      ...(typeof row.last_updated_at === "string" && row.last_updated_at.trim()
        ? { lastUpdatedAt: row.last_updated_at }
        : {}),
    })).filter((nutrient) => Number.isFinite(nutrient.value));

    if (!nutrients.length) {
      unmatchedIngredients.push({ id: item.id, name: item.name, reason: "no_usable_nutrient_observations" });
      continue;
    }

    const foodRecord = {
      foodId: food.id,
      sourceFoodId: food.source_record_id,
      foodName: food.canonical_name,
      preparationState: food.preparation_state,
      source: {
        id: source.id,
        name: source.dataset_name,
        version: source.dataset_version,
        license: source.licence_name,
        attribution: source.attribution_text,
        commercialUseApproved: source.review_status === "approved" &&
          source.permitted_storage === true &&
          source.permitted_redistribution === true &&
          source.import_status === "completed",
      },
      nutrients,
    };

    const edibleMassGrams = item.quantity ? parseEdibleMassGrams(item.quantity) : null;
    const quantitySource = edibleMassGrams ? "user_entered" : "unknown";
    if (item.quantity && !edibleMassGrams) {
      quantityNotes.push({
        ingredientId: item.id,
        note: "No verified food-specific conversion is available for this quantity. It is not converted to grams.",
      });
    }

    ingredientUses.push({
      id: item.id,
      foodRecord,
      preparationState: item.preparationState,
      edibleMassGrams,
      quantitySource,
    });
    if (edibleMassGrams) {
      calculationUses.push({
        id: item.id,
        foodRecord,
        preparationState: item.preparationState,
        edibleMassGrams,
      });
    }
  }

  if (!ingredientUses.length) {
    return Response.json({
      status: "incomplete",
      evidence: null,
      insights: null,
      unmatchedIngredients,
      quantityNotes,
      message: "No matched ingredient currently has usable source-backed nutrient observations.",
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const nutrientCalculation = calculationUses.length
    ? calculateMealNutrients({ ingredientUses: calculationUses, nutrientIds: NUTRIENT_IDS }) as {
        status: "complete" | "incomplete" | "blocked";
        nutrients?: Array<{
          nutrientId: string;
          status: string;
          total?: number | null;
          unit?: string | null;
          issue?: string;
          contributions?: Array<Record<string, unknown>>;
        }>;
      }
    : { status: "blocked" as const, nutrients: [], issue: "no_confirmed_ingredient_quantities" };

  const evidence = buildMealEvidence({
    mealDescription: body.mealDescription.trim(),
    preparations,
    ingredientUses,
    nutrientCalculation,
    unmatchedIngredients,
  });
  if (evidence.status === "blocked") {
    return jsonError("Meal evidence could not be validated.", 422);
  }

  const insights = interpretMealEvidence(evidence);
  return Response.json({
    status: evidence.status,
    evidence,
    insights,
    quantityNotes,
  }, { headers: { "Cache-Control": "no-store" } });
}

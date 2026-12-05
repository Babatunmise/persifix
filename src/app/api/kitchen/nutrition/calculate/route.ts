import { NextRequest } from "next/server";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
} from "@/lib/api-security";
import { calculateMealNutrients } from "@/lib/ahuva/pot-math.mjs";
import { parseEdibleMassGrams } from "@/lib/ahuva/nutrition-input.mjs";

export const runtime = "nodejs";

type PreparationState = "raw" | "cooked" | "processed" | "prepared";
const PREPARATION_STATES = new Set<string>(["raw", "cooked", "processed", "prepared"]);
const NUTRIENT_CODES = ["307", "306", "291", "606", "204", "208", "203"];
const BLOCKED_QUALITY_CLASSES = new Set(["assumed_zero", "provisional", "industry_unverified", "survey_legacy"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 48 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || !Array.isArray(body.ingredientUses) || body.ingredientUses.length < 1 || body.ingredientUses.length > 40) {
    return jsonError("Add between 1 and 40 ingredients before calculating nutrition.", 400);
  }

  let servings: number | null = null;
  if (body.servings !== undefined && body.servings !== null && body.servings !== "") {
    const parsed = typeof body.servings === "string" && /^\d+$/.test(body.servings.trim())
      ? Number(body.servings.trim())
      : Number.NaN;
    if (Number.isFinite(parsed) && Number.isInteger(parsed) && parsed >= 1 && parsed <= 20) servings = parsed;
  }

  const seenUseIds = new Set<string>();
  const requestedUses: Array<{ id: string; foodRecordId: string; preparationState: PreparationState; edibleMassGrams: number }> = [];
  for (const raw of body.ingredientUses) {
    if (!isRecord(raw) || typeof raw.id !== "string" || raw.id.trim().length === 0 || raw.id.length > 80 || seenUseIds.has(raw.id)) {
      return jsonError("One or more ingredient references are invalid.", 400);
    }
    seenUseIds.add(raw.id);
    if (typeof raw.foodRecordId !== "string" || !UUID.test(raw.foodRecordId)) {
      return jsonError("Select a verified food record for every ingredient.", 400);
    }
    if (typeof raw.preparationState !== "string" || !PREPARATION_STATES.has(raw.preparationState as PreparationState)) {
      return jsonError("Choose the preparation state for every ingredient.", 400);
    }
    if (typeof raw.amount !== "string" || raw.amount.length > 80) {
      return jsonError("Enter an explicit edible weight for every ingredient.", 400);
    }
    const edibleMassGrams = parseEdibleMassGrams(raw.amount);
    if (edibleMassGrams === null) {
      return jsonError("Enter an edible weight such as 120 g, 4 oz or 0.5 lb. Cups, spoons, pieces and servings are not converted without a verified food-specific portion.", 400);
    }
    requestedUses.push({ id: raw.id, foodRecordId: raw.foodRecordId, preparationState: raw.preparationState as PreparationState, edibleMassGrams });
  }

  const foodIds = [...new Set(requestedUses.map((use) => use.foodRecordId))];
  const { data: foods, error: foodError } = await auth.supabase
    .from("ahuva_foods")
    .select("id,canonical_name,preparation_state,source_id,source_record_id,record_status")
    .in("id", foodIds)
    .eq("record_status", "verified");
  if (foodError) return jsonError("Verified food records are temporarily unavailable.", 503);
  const foodById = new Map((foods ?? []).map((food: any) => [food.id, food]));
  if (foodById.size !== foodIds.length) return jsonError("A selected food record is no longer available for calculation.", 409);

  for (const use of requestedUses) {
    const food: any = foodById.get(use.foodRecordId);
    if (!food || !food.source_id || !food.source_record_id || food.preparation_state !== use.preparationState) {
      return jsonError("The selected food record does not match the confirmed preparation state.", 409);
    }
  }

  const sourceIds = [...new Set((foods ?? []).map((food: any) => food.source_id).filter((id: unknown): id is string => typeof id === "string"))];
  const { data: sources, error: sourceError } = await auth.supabase
    .from("ahuva_nutrition_sources")
    .select("id,dataset_name,dataset_version,licence_name,attribution_text,permitted_storage,permitted_redistribution,review_status,import_status")
    .in("id", sourceIds)
    .eq("review_status", "approved")
    .eq("permitted_storage", true)
    .eq("permitted_redistribution", true)
    .eq("import_status", "completed");
  if (sourceError) return jsonError("Food-source approval could not be verified.", 503);
  const sourceById = new Map((sources ?? []).map((source: any) => [source.id, source]));
  if (sourceById.size !== sourceIds.length) return jsonError("A selected food source is not approved for this calculation.", 409);

  const { data: nutrientDefinitions, error: definitionError } = await auth.supabase
    .from("ahuva_nutrients")
    .select("id,nutrient_code,nutrient_name")
    .in("nutrient_code", NUTRIENT_CODES);
  if (definitionError || !nutrientDefinitions?.length) return jsonError("The nutrition reference catalogue is temporarily unavailable.", 503);

  const preparationStates = [...new Set(requestedUses.map((use) => use.preparationState))];
  const { data: compositionRows, error: compositionError } = await auth.supabase
    .from("ahuva_food_nutrition")
    .select("food_id,nutrient_id,source_id,value,value_unit,basis_quantity,basis_unit,preparation_state,availability,source_code,source_description,source_quality_class,observations,standard_error,last_updated_at")
    .in("food_id", foodIds)
    .in("source_id", sourceIds)
    .in("preparation_state", preparationStates)
    .eq("availability", "known");
  if (compositionError) return jsonError("Source-backed nutrient values are temporarily unavailable.", 503);

  const nutrientById = new Map((nutrientDefinitions ?? []).map((item: any) => [item.id, item]));
  const rowsByFood = new Map<string, any[]>();
  for (const row of compositionRows ?? []) {
    const foodForRow: any = foodById.get(row.food_id);
    if (!foodForRow || row.source_id !== foodForRow.source_id || row.preparation_state !== foodForRow.preparation_state) continue;
    if (BLOCKED_QUALITY_CLASSES.has(row.source_quality_class)) continue;
    if (Number(row.basis_quantity) !== 100 || row.basis_unit !== "g" || row.value === null || !Number.isFinite(Number(row.value)) || Number(row.value) < 0) continue;
    const definition: any = nutrientById.get(row.nutrient_id);
    if (!definition || !NUTRIENT_CODES.includes(definition.nutrient_code)) continue;
    const current = rowsByFood.get(row.food_id) ?? [];
    current.push({
      nutrientId: row.nutrient_id,
      value: Number(row.value),
      unit: row.value_unit,
      dimension: definition.nutrient_code === "208" ? "energy" : "mass",
      basis: "per_100g_edible",
      valueType: row.source_quality_class,
      ...(typeof row.source_code === "string" ? { sourceCode: row.source_code } : {}),
      ...(typeof row.source_description === "string" ? { sourceDescription: row.source_description } : {}),
      ...(Number.isInteger(Number(row.observations)) && row.observations !== null ? { observations: Number(row.observations) } : {}),
      ...(row.standard_error !== null && Number.isFinite(Number(row.standard_error)) ? { standardError: Number(row.standard_error) } : {}),
      ...(typeof row.last_updated_at === "string" ? { lastUpdatedAt: row.last_updated_at } : {}),
    });
    rowsByFood.set(row.food_id, current);
  }

  const ingredientUses = requestedUses.map((use) => {
    const food: any = foodById.get(use.foodRecordId);
    const source: any = sourceById.get(food.source_id);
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
        commercialUseApproved: source.review_status === "approved" && source.permitted_storage === true && source.permitted_redistribution === true,
      },
      nutrients: rowsByFood.get(food.id) ?? [],
    };
    return { id: use.id, edibleMassGrams: use.edibleMassGrams, preparationState: use.preparationState, foodRecord };
  });

  const result = calculateMealNutrients({
    ingredientUses,
    nutrientIds: nutrientDefinitions.map((item: any) => item.id),
  });

  const sourceList = [...sourceById.values()] as any[];
  const sourceSummary = sourceList.length === 1
    ? { name: sourceList[0].dataset_name, version: sourceList[0].dataset_version, attribution: sourceList[0].attribution_text }
    : {
        name: "Multiple approved sources",
        version: sourceList.map((source) => source.dataset_version).join(", "),
        attribution: sourceList.map((source) => source.attribution_text).filter(Boolean).join(" "),
      };

  const nutrients = result.nutrients.map((item: any) => {
    const definition: any = nutrientById.get(item.nutrientId);
    return {
      nutrientName: definition?.nutrient_name ?? item.nutrientId,
      total: item.total,
      unit: item.unit,
      perServing: item.status === "complete" && item.total !== null && servings ? item.total / servings : null,
      status: item.status,
      ...(item.issue ? { issue: item.issue } : {}),
    };
  });

  return Response.json({
    assessment: {
      status: result.status,
      servings,
      source: sourceSummary,
      nutrients,
      matchedFoods: requestedUses.map((use) => {
        const food: any = foodById.get(use.foodRecordId);
        return { ingredientId: use.id, canonicalName: food.canonical_name, preparationState: food.preparation_state };
      }),
    },
  }, { headers: { "Cache-Control": "no-store" } });
}

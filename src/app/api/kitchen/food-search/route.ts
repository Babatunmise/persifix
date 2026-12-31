import { NextRequest } from "next/server";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
  safeString,
} from "@/lib/api-security";
import { rankFoodCandidates } from "@/lib/ahuva/food-candidate-ranking.mjs";

export const runtime = "nodejs";

const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);
const NUTRIENT_CODES = ["203", "204", "205", "208", "291", "306", "307", "606"];
const STOP_WORDS = new Set([
  "and", "with", "of", "the", "fresh", "chopped", "sliced", "diced",
  "raw", "uncooked", "dry", "dried", "cooked", "boiled", "fried", "grilled",
  "roasted", "steamed", "baked", "stewed", "braised", "processed", "prepared",
]);

type FoodRow = {
  id: string;
  canonical_name: string;
  preparation_state: string | null;
  source_id: string | null;
  source_record_id: string | null;
  record_status: string;
  region_code: string | null;
};
type ApprovedFoodRow = FoodRow & {
  preparation_state: string;
  source_id: string;
  source_record_id: string;
};
type SourceRow = {
  id: string;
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
type ObservationRow = {
  food_id: string;
  nutrient_id: string;
  source_id: string;
  preparation_state: string | null;
  availability: string;
  basis_quantity: number;
  basis_unit: string;
  confidence_class: string | null;
};

function searchTokens(query: { name: string }) {
  const tokens = query.name.normalize("NFKC").toLocaleLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  const normalized = tokens.map((token) =>
    token.length > 3 && token.endsWith("ies") ? token.slice(0, -3) + "y" :
    token.length > 3 && token.endsWith("s") && !token.endsWith("ss") && !token.endsWith("us") ? token.slice(0, -1) : token
  );
  return [...new Set(normalized.filter((token) => !STOP_WORDS.has(token)))].slice(0, 12);
}

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 24 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || !Array.isArray(body.queries) || body.queries.length < 1 || body.queries.length > 20) {
    return jsonError("Submit between 1 and 20 ingredient names.", 400);
  }

  const seenIds = new Set<string>();
  const queries: Array<{ id: string; name: string; preparationState?: string }> = [];
  for (const raw of body.queries) {
    if (
      !isRecord(raw) ||
      !safeString(raw.id, 80) ||
      seenIds.has(raw.id) ||
      !safeString(raw.name, 120) ||
      (raw.preparationState !== undefined && raw.preparationState !== null &&
        (typeof raw.preparationState !== "string" || !PREPARATION_STATES.has(raw.preparationState)))
    ) {
      return jsonError("One or more ingredient search requests are invalid.", 400);
    }
    seenIds.add(raw.id);
    queries.push({
      id: raw.id.trim(),
      name: raw.name.trim(),
      ...(typeof raw.preparationState === "string" ? { preparationState: raw.preparationState } : {}),
    });
  }

  if (!queries.some((query) => searchTokens(query).length)) {
    return jsonError("Enter ingredient names using words or food names.", 400);
  }

  // Retrieve records per ingredient, requiring every meaningful query token.
  // A single OR search across all ingredients lets common words such as "oil"
  // consume the global row limit and hide otherwise valid matches.
  const foodSearches = await Promise.all(queries.map(async (query) => {
    const tokens = searchTokens(query);
    if (!tokens.length) return { data: [], error: null };
    let request = auth.supabase
      .from("ahuva_foods")
      .select("id,canonical_name,preparation_state,source_id,source_record_id,record_status,region_code")
      .eq("record_status", "verified")
      .not("preparation_state", "is", null);
    for (const token of tokens) request = request.ilike("canonical_name", "%" + token + "%");
    return request.limit(250);
  }));

  if (foodSearches.some((result) => result.error)) {
    return jsonError("Verified food search is temporarily unavailable.", 503);
  }
  const foodRows = [...new Map(
    foodSearches.flatMap((result) => (result.data ?? []) as FoodRow[]).map((food) => [food.id, food]),
  ).values()];
  if (!foodRows.length) {
    return Response.json({
      results: queries.map((query) => ({
        ingredientId: query.id,
        query: query.name,
        status: "not_found",
        candidates: [],
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const sourceIds = [...new Set(foodRows.map((food) => food.source_id).filter((id): id is string => typeof id === "string"))];
  if (!sourceIds.length) return jsonError("Approved food sources are temporarily unavailable.", 503);

  const { data: sources, error: sourceError } = await auth.supabase
    .from("ahuva_nutrition_sources")
    .select("id,provider,dataset_name,dataset_version,jurisdiction,licence_name,attribution_text,permitted_storage,permitted_redistribution,review_status,import_status")
    .in("id", sourceIds)
    .eq("review_status", "approved")
    .eq("permitted_storage", true)
    .eq("permitted_redistribution", true)
    .eq("import_status", "completed");
  if (sourceError) return jsonError("Food-source permissions could not be verified.", 503);

  const sourceRows = ((sources ?? []) as SourceRow[]).filter((source) =>
    Boolean(
      source.dataset_name?.trim() &&
      source.dataset_version?.trim() &&
      source.licence_name?.trim() &&
      source.attribution_text?.trim()
    ),
  );
  const sourceById = new Map<string, SourceRow>(sourceRows.map((source) => [source.id, source]));
  const approvedFoods = foodRows.filter((food): food is ApprovedFoodRow =>
    Boolean(
      food.source_id &&
      food.source_record_id &&
      sourceById.has(food.source_id) &&
      food.preparation_state &&
      PREPARATION_STATES.has(food.preparation_state)
    ),
  );
  if (!approvedFoods.length) {
    return Response.json({
      results: queries.map((query) => ({
        ingredientId: query.id,
        query: query.name,
        status: "not_found",
        candidates: [],
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const foodIds = approvedFoods.map((food) => food.id);
  const { data: definitions, error: definitionsError } = await auth.supabase
    .from("ahuva_nutrients")
    .select("id,nutrient_code,nutrient_name")
    .in("nutrient_code", NUTRIENT_CODES);
  if (definitionsError) return jsonError("Nutrition reference definitions are temporarily unavailable.", 503);
  const definitionRows = (definitions ?? []) as NutrientDefinitionRow[];
  const definitionById = new Map<string, NutrientDefinitionRow>(definitionRows.map((item) => [item.id, item]));

  const { data: observations, error: observationsError } = await auth.supabase
    .from("ahuva_food_nutrition")
    .select("food_id,nutrient_id,source_id,preparation_state,availability,basis_quantity,basis_unit,confidence_class")
    .in("food_id", foodIds)
    .in("source_id", sourceIds)
    .eq("availability", "known")
    .not("value", "is", null)
    .eq("basis_quantity", 100)
    .eq("basis_unit", "g");
  if (observationsError) return jsonError("Food composition availability is temporarily unavailable.", 503);

  const observationRows = (observations ?? []) as ObservationRow[];
  const observationSummary = new Map<string, { codes: Set<string>; confidence: Set<string> }>();
  for (const row of observationRows) {
    const food = approvedFoods.find((item) => item.id === row.food_id);
    if (!food || row.source_id !== food.source_id || row.preparation_state !== food.preparation_state) continue;
    const definition = definitionById.get(row.nutrient_id);
    if (!definition) continue;
    const current = observationSummary.get(row.food_id) ?? { codes: new Set<string>(), confidence: new Set<string>() };
    current.codes.add(definition.nutrient_code);
    if (typeof row.confidence_class === "string") current.confidence.add(row.confidence_class);
    observationSummary.set(row.food_id, current);
  }

  const candidates = approvedFoods.flatMap((food) => {
    const source = food.source_id ? sourceById.get(food.source_id) : undefined;
    if (!source) return [];
    const summary = observationSummary.get(food.id);
    return [{
      id: food.id,
      canonicalName: food.canonical_name,
      preparationState: food.preparation_state,
      sourceId: source.id,
      sourceRecordId: food.source_record_id,
      sourceName: source.dataset_name,
      sourceVersion: source.dataset_version,
      sourceJurisdiction: source.jurisdiction,
      sourceLicense: source.licence_name,
      sourceAttribution: source.attribution_text,
      nutrientCount: summary?.codes.size ?? 0,
      availableNutrients: [...(summary?.codes ?? [])],
      confidenceClasses: [...(summary?.confidence ?? [])],
    }];
  });

  const candidatesWithData = candidates.filter((candidate) => candidate.nutrientCount > 0);
  const results = queries.map((query) => {
    const scoped = query.preparationState
      ? candidatesWithData.filter((candidate) => candidate.preparationState === query.preparationState)
      : candidatesWithData;
    const ranked = rankFoodCandidates(query.name, scoped, 6, { preparationState: query.preparationState });
    return {
      ingredientId: query.id,
      query: query.name,
      status: ranked.status,
      autoMatched: ranked.autoMatched ?? false,
      candidates: ranked.candidates,
      requiresUserConfirmation: ranked.requiresUserConfirmation ?? false,
    };
  });

  return Response.json(
    { results },
    { headers: { "Cache-Control": "no-store" } },
  );
}
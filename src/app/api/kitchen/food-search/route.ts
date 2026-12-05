import { NextRequest } from "next/server";
import { authenticateRequest, enforceRateLimit, jsonError, safeString } from "@/lib/api-security";

const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (auth instanceof Response) return auth;
  const rateLimit = await enforceRateLimit(auth.supabase, "kitchen");
  if (rateLimit) return rateLimit;

  const rawQuery = request.nextUrl.searchParams.get("name");
  if (!safeString(rawQuery, 120)) return jsonError("Enter an ingredient name to search.", 400);
  const query = rawQuery.replace(/[\\%_]/g, " ").replace(/\s+/g, " ").trim();
  if (query.length < 2) return jsonError("Enter at least two characters.", 400);

  const requestedState = request.nextUrl.searchParams.get("preparationState");
  if (requestedState && !PREPARATION_STATES.has(requestedState)) {
    return jsonError("Choose a valid preparation state.", 400);
  }

  const { data: source, error: sourceError } = await auth.supabase
    .from("ahuva_nutrition_sources")
    .select("id,dataset_name,dataset_version,review_status,import_status")
    .eq("provider", "Health Canada")
    .eq("dataset_name", "Canadian Nutrient File")
    .eq("dataset_version", "2026")
    .eq("review_status", "approved")
    .eq("import_status", "completed")
    .maybeSingle();

  if (sourceError || !source) return jsonError("Verified food references are temporarily unavailable.", 503);

  let foodQuery = auth.supabase
    .from("ahuva_foods")
    .select("id,canonical_name,preparation_state,food_group,source_record_id")
    .eq("source_id", source.id)
    .eq("record_status", "verified")
    .not("preparation_state", "is", null)
    .ilike("canonical_name", `%${query}%`)
    .order("canonical_name", { ascending: true })
    .limit(10);

  if (requestedState) foodQuery = foodQuery.eq("preparation_state", requestedState);
  const { data, error } = await foodQuery;
  if (error) return jsonError("Food references could not be searched. Please try again.", 503);

  return Response.json({
    candidates: (data ?? []).map((food) => ({
      id: food.id,
      canonicalName: food.canonical_name,
      preparationState: food.preparation_state,
      foodGroup: food.food_group,
      sourceRecordId: food.source_record_id,
    })),
    source: { name: source.dataset_name, version: source.dataset_version },
    matching: "candidate_search_only_user_must_select_exact_record",
  });
}

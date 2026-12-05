import { NextRequest } from "next/server";
import {
  authenticateRequest,
  enforceRateLimit,
  jsonError,
} from "@/lib/api-security";
import { normalizeFoodSearchTerm } from "@/lib/ahuva/nutrition-input.mjs";

export const runtime = "nodejs";

const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const name = normalizeFoodSearchTerm(req.nextUrl.searchParams.get("name") ?? "");
  const preparationState = req.nextUrl.searchParams.get("preparationState") ?? "";
  if (name.length < 2) return jsonError("Enter at least two letters to search verified food records.", 400);
  if (!PREPARATION_STATES.has(preparationState)) {
    return jsonError("Choose a supported preparation state before searching.", 400);
  }

  const { data: foods, error: foodError } = await auth.supabase
    .from("ahuva_foods")
    .select("id,canonical_name,preparation_state,food_group,source_id,source_record_id")
    .eq("record_status", "verified")
    .eq("preparation_state", preparationState)
    .ilike("canonical_name", `%${name}%`)
    .limit(30);

  if (foodError) return jsonError("Verified food records are temporarily unavailable.", 503);
  if (!foods?.length) return Response.json({ candidates: [] }, { headers: { "Cache-Control": "no-store" } });

  const sourceIds = [...new Set(foods.map((food: any) => food.source_id).filter((id: unknown): id is string => typeof id === "string"))];
  if (!sourceIds.length) return Response.json({ candidates: [] }, { headers: { "Cache-Control": "no-store" } });

  const { data: sources, error: sourceError } = await auth.supabase
    .from("ahuva_nutrition_sources")
    .select("id,review_status,permitted_storage,permitted_redistribution,import_status")
    .in("id", sourceIds)
    .eq("review_status", "approved")
    .eq("permitted_storage", true)
    .eq("permitted_redistribution", true)
    .eq("import_status", "completed");

  if (sourceError) return jsonError("Food-source approval could not be verified.", 503);
  const approvedSourceIds = new Set((sources ?? []).map((source: any) => source.id));
  const candidates = foods
    .filter((food: any) => approvedSourceIds.has(food.source_id) && typeof food.source_record_id === "string" && food.source_record_id.length > 0)
    .map((food: any) => ({
      id: food.id,
      canonicalName: food.canonical_name,
      preparationState: food.preparation_state,
      foodGroup: food.food_group ?? null,
      sourceRecordId: food.source_record_id,
    }))
    .sort((a: any, b: any) => {
      const aExact = a.canonicalName.toLocaleLowerCase() === name.toLocaleLowerCase() ? 0 : 1;
      const bExact = b.canonicalName.toLocaleLowerCase() === name.toLocaleLowerCase() ? 0 : 1;
      return aExact - bExact || a.canonicalName.localeCompare(b.canonicalName);
    })
    .slice(0, 12);

  return Response.json({ candidates }, { headers: { "Cache-Control": "no-store" } });
}

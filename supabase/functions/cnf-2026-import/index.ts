import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const EXPECTED_ARCHIVE_SHA256 = "f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd";
const EXPECTED_WORKFLOW_REF = "Babatunmise/persifix/.github/workflows/ahuva-cnf-import.yml@refs/heads/feat/ahuva-kitchen-studio-completion";
const OIDC_JWKS = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
const INTERNAL_NUTRIENTS = new Set(["307", "306", "204", "606", "291", "208", "203"]);
const BLOCKED_QUALITY = new Set(["assumed_zero", "provisional", "industry_unverified", "survey_legacy"]);
const ALLOWED_QUALITY = new Set(["analytical", "imputed", "calculated", "calculated_from_recipe", "external_reference", "label_declared", "regulatory_adjusted", "literature_derived"]);
const CONFIDENCE: Record<string, string> = {
  analytical: "high", external_reference: "moderate", calculated: "moderate",
  regulatory_adjusted: "moderate", label_declared: "limited", imputed: "limited",
  literature_derived: "limited", calculated_from_recipe: "limited",
};
const clean = (value: unknown) => String(value ?? "").trim();
const uuidFor = (suffix: string) => `6f6b7f8a-3e0c-5f50-8a7d-${suffix.padStart(12, "0").slice(-12)}`;

async function authorizeGitHubWorkflow(req: Request) {
  const header = req.headers.get("authorization") ?? "";
  const token = header.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw new Error("github_oidc_token_required");
  const { payload } = await jwtVerify(token, OIDC_JWKS, {
    issuer: "https://token.actions.githubusercontent.com",
    audience: "sanctos-cnf-import",
  });
  if (
    payload.repository !== "Babatunmise/persifix" ||
    payload.ref !== "refs/heads/feat/ahuva-kitchen-studio-completion" ||
    payload.workflow_ref !== EXPECTED_WORKFLOW_REF ||
    !["push", "workflow_dispatch"].includes(String(payload.event_name))
  ) {
    throw new Error("github_workflow_not_authorized");
  }
}

function validPreparation(value: unknown) {
  return value === null || ["raw", "cooked", "processed", "prepared"].includes(String(value));
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "method_not_allowed" }, { status: 405 });
  try {
    await authorizeGitHubWorkflow(req);
    const body = await req.json();
    const stage = clean(body?.stage);
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("supabase_service_environment_missing");
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: source, error: sourceError } = await admin.from("ahuva_nutrition_sources")
      .select("id,review_status,import_status,import_sha256")
      .eq("provider", "Health Canada").eq("dataset_name", "Canadian Nutrient File").eq("dataset_version", "2026").single();
    if (sourceError || !source) throw new Error("cnf_source_record_missing");
    if (source.review_status !== "approved") throw new Error("cnf_source_not_approved");

    if (stage === "start") {
      if (body.archiveSha256 !== EXPECTED_ARCHIVE_SHA256) throw new Error("cnf_archive_hash_not_profiled");
      if (source.import_status === "completed" && source.import_sha256 === EXPECTED_ARCHIVE_SHA256) {
        return Response.json({ ok: true, alreadyImported: true });
      }
      const { error } = await admin.from("ahuva_nutrition_sources").update({
        import_status: "running", imported_food_count: 0, imported_nutrient_count: 0,
        import_sha256: EXPECTED_ARCHIVE_SHA256, imported_at: null, import_error_code: null,
      }).eq("id", source.id);
      if (error) throw new Error("cnf_import_start_failed");
      return Response.json({ ok: true, stage: "started" });
    }

    if (source.import_status !== "running") throw new Error("cnf_import_not_running");

    if (stage === "foods") {
      if (!Array.isArray(body.rows) || body.rows.length < 1 || body.rows.length > 500) {
        return Response.json({ error: "invalid_food_batch_size" }, { status: 400 });
      }
      const rows = body.rows.map((row: any) => {
        const foodCode = clean(row.foodCode);
        const name = clean(row.canonicalName);
        if (!/^\d+$/.test(foodCode) || !name || name.length > 400 || !validPreparation(row.preparationState)) {
          throw new Error("invalid_cnf_food_record");
        }
        return {
          id: uuidFor(foodCode),
          canonical_name: name,
          scientific_name: clean(row.scientificName) || null,
          food_group: clean(row.foodGroup) || null,
          region_code: null,
          preparation_state: row.preparationState,
          source_id: source.id,
          source_record_id: foodCode,
          record_status: "verified",
        };
      });
      const { error } = await admin.from("ahuva_foods").upsert(rows, { onConflict: "id" });
      if (error) throw new Error("cnf_food_batch_write_failed");
      return Response.json({ ok: true, stage, count: rows.length });
    }

    if (stage === "nutrients") {
      if (!Array.isArray(body.rows) || body.rows.length < 1 || body.rows.length > 500) {
        return Response.json({ error: "invalid_nutrient_batch_size" }, { status: 400 });
      }
      const { data: nutrientRows, error: nutrientError } = await admin.from("ahuva_nutrients")
        .select("id,nutrient_code").in("nutrient_code", Array.from(INTERNAL_NUTRIENTS));
      if (nutrientError || !nutrientRows?.length) throw new Error("ahuva_nutrient_catalog_missing");
      const nutrientIds = new Map(nutrientRows.map((row) => [row.nutrient_code, row.id]));
      const rows = body.rows.map((row: any) => {
        const foodCode = clean(row.foodCode);
        const internalCode = clean(row.internalNutrientCode);
        const qualityClass = clean(row.qualityClass);
        const unit = clean(row.unit);
        const value = Number(row.value);
        const sourceCode = clean(row.sourceCode);
        const sourceDescription = clean(row.sourceDescription);
        if (
          !/^\d+$/.test(foodCode) || !INTERNAL_NUTRIENTS.has(internalCode) ||
          !ALLOWED_QUALITY.has(qualityClass) || BLOCKED_QUALITY.has(qualityClass) ||
          !Number.isFinite(value) || value < 0 ||
          !["g", "mg", "ug", "µg", "mcg", "kcal", "kj"].includes(unit.toLowerCase()) ||
          !/^\d+$/.test(sourceCode) || !sourceDescription ||
          !validPreparation(row.preparationState)
        ) throw new Error("invalid_cnf_nutrient_record:" + JSON.stringify({ foodCode, internalCode, qualityClass, value, unit, sourceCode, sourceDescription, preparationState: row.preparationState }));
        const nutrientId = nutrientIds.get(internalCode);
        if (!nutrientId) throw new Error("cnf_nutrient_mapping_missing");
        const lastUpdatedAt = typeof row.lastUpdatedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.lastUpdatedAt)
          ? row.lastUpdatedAt : null;
        const observations = row.observations === null || row.observations === undefined ? null : Number(row.observations);
        const standardError = row.standardError === null || row.standardError === undefined ? null : Number(row.standardError);
        if (observations !== null && (!Number.isInteger(observations) || observations < 0)) throw new Error("invalid_cnf_observations");
        if (standardError !== null && (!Number.isFinite(standardError) || standardError < 0)) throw new Error("invalid_cnf_standard_error");
        return {
          id: uuidFor(`${foodCode.padStart(8, "0")}${internalCode.padStart(4, "0")}`),
          food_id: uuidFor(foodCode),
          nutrient_id: nutrientId,
          source_id: source.id,
          value,
          value_unit: unit,
          basis_quantity: 100,
          basis_unit: "g",
          preparation_state: row.preparationState,
          availability: "known",
          method: sourceDescription,
          confidence_class: CONFIDENCE[qualityClass] ?? "unrated",
          source_record_id: foodCode,
          source_code: sourceCode,
          source_nutrient_code: clean(row.sourceNutrientCode),
          source_description: sourceDescription,
          source_quality_class: qualityClass,
          observations,
          standard_error: standardError,
          last_updated_at: lastUpdatedAt,
        };
      });
      const { error } = await admin.from("ahuva_food_nutrition").upsert(rows, { onConflict: "id" });
      if (error) throw new Error("cnf_nutrient_batch_write_failed");
      return Response.json({ ok: true, stage, count: rows.length });
    }

    if (stage === "finish") {
      const [foods, nutrients] = await Promise.all([
        admin.from("ahuva_foods").select("id", { count: "exact", head: true }).eq("source_id", source.id),
        admin.from("ahuva_food_nutrition").select("id", { count: "exact", head: true }).eq("source_id", source.id),
      ]);
      if (foods.error || nutrients.error) throw new Error("cnf_import_count_failed");
      const foodCount = foods.count ?? 0;
      const nutrientCount = nutrients.count ?? 0;
      if (foodCount < 1 || nutrientCount < 1) throw new Error("cnf_import_empty");
      const { error } = await admin.from("ahuva_nutrition_sources").update({
        import_status: "completed", imported_food_count: foodCount,
        imported_nutrient_count: nutrientCount, import_sha256: EXPECTED_ARCHIVE_SHA256,
        imported_at: new Date().toISOString(), import_error_code: null,
      }).eq("id", source.id);
      if (error) throw new Error("cnf_import_finish_failed");
      return Response.json({ ok: true, stage, importedFoodRecords: foodCount, importedNutrientRecords: nutrientCount });
    }

    if (stage === "fail") {
      const code = clean(body.errorCode).replace(/[^a-z0-9_]/gi, "").slice(0, 80) || "cnf_import_failed";
      await admin.from("ahuva_nutrition_sources").update({ import_status: "failed", import_error_code: code }).eq("id", source.id);
      return Response.json({ ok: true, stage: "failed" });
    }

    return Response.json({ error: "unknown_import_stage" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "cnf_import_failed";
    const status = message.startsWith("github_") ? 401 : 400;
    return Response.json({ error: message }, { status });
  }
});

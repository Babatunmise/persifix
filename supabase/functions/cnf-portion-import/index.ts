import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const EXPECTED_ARCHIVE_SHA256 = "f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd";
const EXPECTED_REPOSITORY = "Babatunmise/persifix";
const EXPECTED_REF = "refs/heads/feature/ahuva-intelligence-experience-v1";
const EXPECTED_WORKFLOW_REF = "Babatunmise/persifix/.github/workflows/ahuva-cnf-portions-import.yml@refs/heads/feature/ahuva-intelligence-experience-v1";
const OIDC_AUDIENCE = "sanctos-cnf-portions-import";
const OIDC_JWKS = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
const METHOD = "cnf_user_defined_measure_weight";
const ALLOWED_UNITS = new Set([
  "cup_metric", "cup_us", "tbsp_metric", "tbsp_us", "tsp_metric", "tsp_us",
  "ml", "l", "piece", "each",
]);

const clean = (value: unknown) => String(value ?? "").trim();
const positive = (value: unknown) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
};
const validDate = (value: unknown) => {
  const text = clean(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : null;
};

async function authorizeWorkflow(req: Request) {
  const header = req.headers.get("authorization") ?? "";
  const token = header.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw new Error("github_oidc_token_required");
  const { payload } = await jwtVerify(token, OIDC_JWKS, {
    issuer: "https://token.actions.githubusercontent.com",
    audience: OIDC_AUDIENCE,
  });
  if (
    payload.repository !== EXPECTED_REPOSITORY ||
    payload.ref !== EXPECTED_REF ||
    payload.workflow_ref !== EXPECTED_WORKFLOW_REF ||
    payload.event_name !== "workflow_dispatch"
  ) {
    throw new Error("github_workflow_not_authorized");
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "method_not_allowed" }, { status: 405 });
  try {
    await authorizeWorkflow(req);
    if (Deno.env.get("CNF_PORTION_IMPORT_ENABLED") !== "true") {
      return Response.json({ error: "portion_import_disabled" }, { status: 403 });
    }

    const body = await req.json();
    if (body?.stage !== "portions" || body?.confirmImport !== "yes" ||
      body?.archiveSha256 !== EXPECTED_ARCHIVE_SHA256) {
      return Response.json({ error: "portion_import_request_not_approved" }, { status: 400 });
    }
    if (!Array.isArray(body.rows) || body.rows.length < 1 || body.rows.length > 500) {
      return Response.json({ error: "invalid_portion_batch_size" }, { status: 400 });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("supabase_service_environment_missing");
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: source, error: sourceError } = await admin.from("ahuva_nutrition_sources")
      .select("id,review_status,import_status,import_sha256,permitted_storage,permitted_redistribution,licence_name,licence_url,attribution_text,imported_portion_count")
      .eq("provider", "Health Canada")
      .eq("dataset_name", "Canadian Nutrient File")
      .eq("dataset_version", "2026")
      .single();
    if (sourceError || !source) throw new Error("cnf_source_record_missing");
    if (
      source.review_status !== "approved" ||
      source.import_status !== "completed" ||
      source.import_sha256 !== EXPECTED_ARCHIVE_SHA256 ||
      source.permitted_storage !== true ||
      source.permitted_redistribution !== true ||
      !clean(source.licence_name).includes("Open Government Licence") ||
      !clean(source.licence_url).startsWith("https://open.canada.ca/en/open-government-licence-canada") ||
      !clean(source.attribution_text)
    ) {
      throw new Error("cnf_source_not_approved_for_portion_import");
    }

    const inputRows = body.rows as Record<string, unknown>[];
    const foodCodes = [...new Set(inputRows.map((row) => clean(row.foodCode)))];
    const unitCodes = [...new Set(inputRows.map((row) => clean(row.unitCode)))];
    if (foodCodes.some((code) => !/^\d+$/.test(code))) throw new Error("invalid_food_code");
    if (unitCodes.some((code) => !ALLOWED_UNITS.has(code))) throw new Error("unsupported_portion_unit");

    const [foodsResult, unitsResult] = await Promise.all([
      admin.from("ahuva_foods")
        .select("id,source_id,source_record_id")
        .eq("source_id", source.id)
        .in("source_record_id", foodCodes),
      admin.from("ahuva_unit_definitions")
        .select("unit_code")
        .in("unit_code", unitCodes),
    ]);
    if (foodsResult.error || !foodsResult.data) throw new Error("cnf_food_lookup_failed");
    if (unitsResult.error || !unitsResult.data) throw new Error("portion_unit_lookup_failed");

    const foodByCode = new Map(foodsResult.data.map((food) => [food.source_record_id, food]));
    const knownUnits = new Set(unitsResult.data.map((unit) => unit.unit_code));
    if (unitCodes.some((code) => !knownUnits.has(code))) throw new Error("portion_unit_definition_missing");

    const seen = new Set<string>();
    const rows = inputRows.map((row) => {
      const foodCode = clean(row.foodCode);
      const measureCode = clean(row.measureCode);
      const sourceRecordId = clean(row.sourceRecordId);
      const portionLabel = clean(row.portionLabel);
      const quantity = positive(row.quantity);
      const massGrams = positive(row.massGrams);
      const unitCode = clean(row.unitCode);
      const confidenceClass = clean(row.confidenceClass);
      const method = clean(row.method);
      const expectedSourceRecordId = `${foodCode}:${measureCode}`;
      const food = foodByCode.get(foodCode);

      if (
        !/^\d+$/.test(measureCode) ||
        clean(row.measureTypeDescription).toLocaleLowerCase() !== "user-defined" ||
        sourceRecordId !== expectedSourceRecordId ||
        !portionLabel || portionLabel.length > 160 ||
        quantity === null || massGrams === null ||
        !ALLOWED_UNITS.has(unitCode) ||
        confidenceClass !== "moderate" ||
        method !== METHOD ||
        !food || food.source_id !== source.id
      ) {
        throw new Error("invalid_cnf_portion_record");
      }
      if (seen.has(sourceRecordId)) throw new Error("duplicate_cnf_portion_record");
      seen.add(sourceRecordId);

      return {
        food_id: food.id,
        source_id: source.id,
        portion_label: portionLabel,
        quantity,
        unit_code: unitCode,
        mass_g: massGrams,
        method: METHOD,
        confidence_class: "moderate",
        source_record_id: sourceRecordId,
        source_updated_at: validDate(row.sourceUpdatedAt),
      };
    });

    const sourceRecordIds = rows.map((row) => row.source_record_id);
    const { data: existingRows, error: existingError } = await admin.from("ahuva_food_portions")
      .select("source_record_id,portion_label,quantity,unit_code,mass_g,method,confidence_class,source_updated_at")
      .eq("source_id", source.id)
      .in("source_record_id", sourceRecordIds);
    if (existingError || !existingRows) throw new Error("cnf_portion_existing_lookup_failed");

    const existingByRecord = new Map(existingRows.map((row) => [row.source_record_id, row]));
    const rowsToInsert = rows.filter((row) => {
      const existing = existingByRecord.get(row.source_record_id);
      if (!existing) return true;
      const identical =
        existing.portion_label === row.portion_label &&
        Number(existing.quantity) === row.quantity &&
        existing.unit_code === row.unit_code &&
        Number(existing.mass_g) === row.mass_g &&
        existing.method === row.method &&
        existing.confidence_class === row.confidence_class &&
        (existing.source_updated_at ?? null) === (row.source_updated_at ?? null);
      if (!identical) throw new Error("cnf_portion_existing_record_conflict");
      return false;
    });

    if (rowsToInsert.length) {
      const { error: writeError } = await admin.from("ahuva_food_portions").insert(rowsToInsert);
      if (writeError) throw new Error("cnf_portion_batch_write_failed");
    }

    const { count: totalSourcePortions, error: countError } = await admin.from("ahuva_food_portions")
      .select("id", { count: "exact", head: true })
      .eq("source_id", source.id);
    if (countError || totalSourcePortions === null) throw new Error("cnf_portion_count_lookup_failed");

    const { error: trackingError } = await admin.from("ahuva_nutrition_sources")
      .update({ imported_portion_count: totalSourcePortions })
      .eq("id", source.id);
    if (trackingError) throw new Error("cnf_portion_count_tracking_failed");

    return Response.json({
      ok: true,
      stage: "portions",
      count: rowsToInsert.length,
      skippedExisting: rows.length - rowsToInsert.length,
      totalSourcePortions,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "cnf_portion_import_failed";
    const status = message.startsWith("github_") ? 401 : message === "portion_import_disabled" ? 403 : 400;
    return Response.json({ error: message }, { status });
  }
});

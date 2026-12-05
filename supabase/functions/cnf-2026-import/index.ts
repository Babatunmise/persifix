import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { Unzip, UnzipInflate, strFromU8 } from "npm:fflate@0.8.2";
import { parse } from "npm:csv-parse@5.6.0/sync";

const DATA_URL = "https://open.canada.ca/data/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource/019f2a90-e3a9-489d-b6e1-f74f4ba1d006/download/cnf_fcen_all-files-data_2026.zip";
const EXPECTED_SHA256 = "f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd";
const TOKEN_SHA256 = "0d13546220ce225eafeb8df5f1fde6962cabcdd07ae26da5aab9e173a1686180";
const BLOCKED_SOURCE_CLASSES = new Set(["assumed_zero", "provisional", "industry_unverified", "survey_legacy"]);
const SOURCE_CLASSES: Record<string, string> = {
  "nutrient analyzed in a canadian government lab": "analytical",
  "nutrient analyzed in canadian product (non-government lab). documentation complete.": "analytical",
  "nutrient imputed from a similar usda food": "imputed",
  "nutrient value imputed from data other than usda": "imputed",
  "nutrient calculated from usda data": "calculated",
  "nutrient calculated from data other than usda": "calculated",
  "calculated from analytical canadian data": "calculated",
  "calculated field": "calculated",
  "nutrient value is an assumed zero": "assumed_zero",
  "calculated using a recipe": "calculated_from_recipe",
  "provisional data": "provisional",
  "no change from usda": "external_reference",
  "nutrient from the label declaration": "label_declared",
  "nutrient from canadian industry. documentation incomplete.": "industry_unverified",
  "nutrient value of food created for the nutrition canada survey": "survey_legacy",
  "calculated from literature for surveys only": "survey_legacy",
  "nutrient levels changed to meet the canadian regulations": "regulatory_adjusted",
  "nutrient derived from scientific literature": "literature_derived",
  "danish food composition databank (revision 5.0) danish institute for food and veterinary research (revision 5)": "external_reference",
  "fineli. finnish food composition database. national public health institute.": "external_reference",
  "international database": "external_reference",
};
const INTERNAL_NUTRIENT_BY_TAG: Record<string, string> = {
  NA: "307", K: "306", FAT: "204", FASAT: "606", FIBTG: "291",
  ENERC_KCAL: "208", ENERC: "208", ENERC_KJ: "208", PROCNT: "203",
};
const SOURCE_RANK: Record<string, number> = {
  analytical: 1, external_reference: 2, calculated: 3, regulatory_adjusted: 4,
  label_declared: 5, imputed: 6, literature_derived: 7, calculated_from_recipe: 8,
};
const CONFIDENCE: Record<string, string> = {
  analytical: "high", external_reference: "moderate", calculated: "moderate",
  regulatory_adjusted: "moderate", label_declared: "limited", imputed: "limited",
  literature_derived: "limited", calculated_from_recipe: "limited",
};
const clean = (value: unknown) => String(value ?? "").trim();
const normalized = (value: unknown) => clean(value).toLowerCase().replace(/\s+/g, " ");
const uuidFor = (suffix: string) => `6f6b7f8a-3e0c-5f50-8a7d-${suffix.padStart(12, "0").slice(-12)}`;
const parseCsv = (bytes: Uint8Array) => parse(strFromU8(bytes), {
  columns: true, bom: true, skip_empty_lines: true, trim: true,
}) as Record<string, string>[];

function inferPreparationState(description: string): "raw" | "cooked" | "processed" | "prepared" | null {
  const value = description.toLowerCase();
  const states = [
    /\braw\b/.test(value),
    /\b(cooked|boiled|baked|roasted|fried|steamed|grilled|broiled|poached|microwaved|stewed|simmered)\b/.test(value),
    /\b(canned|dried|frozen|pickled|smoked|fermented|dehydrated|powdered|salted|preserved)\b/.test(value),
    /\b(prepared|ready[- ]to[- ]eat|mashed|pureed)\b/.test(value),
  ];
  if (states.filter(Boolean).length !== 1) return null;
  if (states[0]) return "raw";
  if (states[1]) return "cooked";
  if (states[2]) return "processed";
  return "prepared";
}

function chunks<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

async function upsertBatches(client: ReturnType<typeof createClient>, table: string, rows: Record<string, unknown>[]) {
  const batches = chunks(rows, 400);
  for (let i = 0; i < batches.length; i += 3) {
    const group = batches.slice(i, i + 3);
    const results = await Promise.all(group.map((batch) => client.from(table).upsert(batch, { onConflict: "id" })));
    const failed = results.find((result: any) => result.error);
    if (failed?.error) throw new Error(`${table}_upsert_failed`);
  }
}

async function hashHex(bytes: Uint8Array): Promise<string> {
  const safeBuffer = bytes.slice().buffer as ArrayBuffer;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", safeBuffer));
  return Array.from(digest, (value) => value.toString(16).padStart(2, "0")).join("");
}

class StreamingCsvRows {
  private decoder = new TextDecoder("utf-8");
  private header: string[] | null = null;
  private row: string[] = [];
  private field = "";
  private inQuotes = false;
  private afterQuote = false;
  private skipLf = false;
  private firstText = true;
  constructor(private onRow: (row: Record<string, string>) => void) {}

  push(chunk: Uint8Array, final = false) {
    let text = this.decoder.decode(chunk, { stream: !final });
    if (this.firstText) {
      this.firstText = false;
      if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    }
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (this.skipLf) {
        this.skipLf = false;
        if (char === "\n") continue;
      }
      if (this.inQuotes && !this.afterQuote) {
        if (char === '"') this.afterQuote = true;
        else this.field += char;
        continue;
      }
      if (this.afterQuote) {
        if (char === '"') {
          this.field += '"';
          this.afterQuote = false;
          continue;
        }
        this.inQuotes = false;
        this.afterQuote = false;
      }
      if (char === '"' && this.field.length === 0) {
        this.inQuotes = true;
      } else if (char === ",") {
        this.row.push(this.field);
        this.field = "";
      } else if (char === "\r") {
        this.row.push(this.field);
        this.field = "";
        this.finishRow();
        this.skipLf = true;
      } else if (char === "\n") {
        this.row.push(this.field);
        this.field = "";
        this.finishRow();
      } else {
        this.field += char;
      }
    }
    if (final) {
      if (this.inQuotes && !this.afterQuote) throw new Error("cnf_csv_unclosed_quote");
      this.inQuotes = false;
      this.afterQuote = false;
      if (this.field.length > 0 || this.row.length > 0) {
        this.row.push(this.field);
        this.field = "";
        this.finishRow();
      }
      if (!this.header) throw new Error("cnf_csv_header_missing");
    }
  }

  private finishRow() {
    if (!this.header) {
      this.header = this.row.map((value) => value.trim());
    } else if (this.row.some((value) => value.length > 0)) {
      const record: Record<string, string> = {};
      this.header.forEach((name, index) => { record[name] = this.row[index] ?? ""; });
      this.onRow(record);
    }
    this.row = [];
  }
}

async function downloadAndExtract() {
  const response = await fetch(DATA_URL, {
    headers: { "User-Agent": "Sanctos-CNF-2026-Importer/1.0" },
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok || !response.body) throw new Error("cnf_download_failed");

  const archiveChunks: Uint8Array[] = [];
  const smallChunks: Record<string, Uint8Array[]> = {};
  const smallFiles: Record<string, Uint8Array> = {};
  const requiredSmallFiles = new Set(["Food_Name.csv", "Nutrient_Name.csv", "Nutrient_Source.csv", "CNF_Food_Group.csv"]);
  let streamError: Error | null = null;
  const unzipper = new Unzip();
  unzipper.register(UnzipInflate);
  unzipper.onfile = (file: any) => {
    const name = file.name.split("/").pop() ?? file.name;
    if (!requiredSmallFiles.has(name)) return;
    smallChunks[name] = [];
    file.ondata = (error: Error | null, chunk: Uint8Array, final: boolean) => {
      if (error) { streamError = error; return; }
      smallChunks[name].push(chunk);
      if (final) {
        const parts = smallChunks[name];
        const total = parts.reduce((sum, part) => sum + part.length, 0);
        const joined = new Uint8Array(total);
        let offset = 0;
        for (const part of parts) { joined.set(part, offset); offset += part.length; }
        smallFiles[name] = joined;
        delete smallChunks[name];
      }
    };
    file.start();
  };

  const reader = response.body.getReader();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) {
      archiveChunks.push(value);
      unzipper.push(value);
      if (streamError) throw streamError;
    }
  }
  unzipper.push(new Uint8Array(), true);
  if (streamError) throw streamError;
  const totalArchiveBytes = archiveChunks.reduce((sum, part) => sum + part.length, 0);
  const archive = new Uint8Array(totalArchiveBytes);
  let archiveOffset = 0;
  for (const part of archiveChunks) { archive.set(part, archiveOffset); archiveOffset += part.length; }
  const archiveHash = await hashHex(archive);
  if (archiveHash !== EXPECTED_SHA256) throw new Error("cnf_archive_hash_mismatch");
  for (const name of requiredSmallFiles) {
    if (!smallFiles[name]) throw new Error(`cnf_required_file_missing_${name}`);
  }
  return { archiveHash, smallFiles, archiveChunks };
}

let selectedByFoodAndNutrient = new Map<string, {
  foodCode: string; internalCode: string; nutrientCode: string; amount: number; unit: string;
  sourceCode: string; sourceDescription: string; qualityClass: string;
  observations: number | null; standardError: number | null; lastUpdatedAt: string | null;
}>();
let nutrientByCode = new Map<string, { unit: string; tag: string }>();
let allowedTags = new Set<string>();
let sourceByCode = new Map<string, string>();
let foodByCode = new Map<string, {
  id: string; canonical_name: string; scientific_name: string | null; food_group: string | null;
  region_code: null; preparation_state: string | null; source_id: string; source_record_id: string;
  record_status: "verified";
}>();
let nutrientIdsByCode = new Map<string, string>();

function processNutrientAmountRow(row: Record<string, string>) {
  const foodCode = clean(row.Food_Code);
  if (!foodByCode.has(foodCode)) return;
  const nutrientCode = clean(row.Nutrient_Code);
  const nutrient = nutrientByCode.get(nutrientCode);
  if (!nutrient) return;
  if (!allowedTags.has(nutrient.tag)) return;
  const internalCode = INTERNAL_NUTRIENT_BY_TAG[nutrient.tag];
  if (!internalCode) return;
  const sourceCode = clean(row.Nutrient_Source_Code);
  const sourceDescription = sourceByCode.get(sourceCode) ?? "";
  const qualityClass = SOURCE_CLASSES[normalized(sourceDescription)];
  if (!qualityClass || BLOCKED_SOURCE_CLASSES.has(qualityClass)) return;
  const rawAmount = clean(row.Nutrient_Amount);
  if (!rawAmount) return;
  const amount = Number(rawAmount);
  if (!Number.isFinite(amount) || amount < 0) return;
  const key = `${foodCode}:${internalCode}`;
  const candidate = {
    foodCode, internalCode, nutrientCode, amount, unit: nutrient.unit,
    sourceCode, sourceDescription, qualityClass,
    observations: Number.isFinite(Number(row.Observations)) && clean(row.Observations) ? Number(row.Observations) : null,
    standardError: Number.isFinite(Number(row.STD_Error)) && clean(row.STD_Error) ? Number(row.STD_Error) : null,
    lastUpdatedAt: /^\d{4}-\d{2}-\d{2}/.test(clean(row.Nutrient_Last_Updated_Date))
      ? clean(row.Nutrient_Last_Updated_Date).slice(0, 10) : null,
  };
  const previous = selectedByFoodAndNutrient.get(key);
  if (!previous || (SOURCE_RANK[qualityClass] ?? 99) < (SOURCE_RANK[previous.qualityClass] ?? 99)) {
    selectedByFoodAndNutrient.set(key, candidate);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "method_not_allowed" }, { status: 405 });
  try {
    const body = await req.json();
    const token = clean(body?.token);
    if (!token || await hashHex(new TextEncoder().encode(token)) !== TOKEN_SHA256) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("supabase_service_environment_missing");
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: source, error: sourceError } = await admin.from("ahuva_nutrition_sources")
      .select("id,review_status,import_status")
      .eq("provider", "Health Canada").eq("dataset_name", "Canadian Nutrient File").eq("dataset_version", "2026").single();
    if (sourceError || !source) throw new Error("cnf_source_record_missing");
    if (source.review_status !== "approved") throw new Error("cnf_source_not_approved");
    if (source.import_status === "completed") return Response.json({ ok: true, alreadyImported: true });

    await admin.from("ahuva_nutrition_sources").update({ import_status: "running", import_error_code: null }).eq("id", source.id);
    try {
      const { archiveHash, smallFiles, archiveChunks } = await downloadAndExtract();
      const nutrientDefinitions = parseCsv(smallFiles["Nutrient_Name.csv"]);
      const sourceDefinitions = parseCsv(smallFiles["Nutrient_Source.csv"]);
      const foodGroups = parseCsv(smallFiles["CNF_Food_Group.csv"]);
      const foodRows = parseCsv(smallFiles["Food_Name.csv"]);
      nutrientByCode = new Map(nutrientDefinitions.map((row) => [clean(row.Nutrient_Code), {
        unit: clean(row.Nutrient_Unit), tag: clean(row.Tagname).toUpperCase(),
      }]));
      sourceByCode = new Map(sourceDefinitions.map((row) => [clean(row.Nutrient_Source_Code), clean(row.Nutrient_Source_Description_EN)]));
      const groupByCode = new Map(foodGroups.map((row) => [clean(row.CNF_Food_Group_Code), clean(row.CNF_Food_Group_Description_EN)]));
      const hasEnergyKcal = Array.from(nutrientByCode.values()).some((row) => row.tag === "ENERC_KCAL");
      allowedTags = new Set(["NA", "K", "FAT", "FASAT", "FIBTG", "PROCNT", ...(hasEnergyKcal ? ["ENERC_KCAL"] : ["ENERC", "ENERC_KJ"])]);
      const internalCodes = Array.from(new Set(Array.from(allowedTags).map((tag) => INTERNAL_NUTRIENT_BY_TAG[tag]).filter(Boolean)));
      const { data: nutrientIds, error: nutrientError } = await admin.from("ahuva_nutrients")
        .select("id,nutrient_code").in("nutrient_code", internalCodes);
      if (nutrientError || !nutrientIds?.length) throw new Error("ahuva_nutrient_catalog_missing");
      nutrientIdsByCode = new Map(nutrientIds.map((row) => [row.nutrient_code, row.id]));

      foodByCode = new Map();
      const foodPayload = foodRows.map((row) => {
        const code = clean(row.Food_Code);
        const name = clean(row.Food_Description_EN);
        if (!code || !name) return null;
        const record = {
          id: uuidFor(code), canonical_name: name,
          scientific_name: clean(row.Scientific_Name) || null,
          food_group: groupByCode.get(clean(row.CNF_Food_Group_Code)) ?? null,
          region_code: null, preparation_state: inferPreparationState(name),
          source_id: source.id, source_record_id: code, record_status: "verified" as const,
        };
        foodByCode.set(code, record);
        return record;
      }).filter((row): row is NonNullable<typeof row> => row !== null);
      selectedByFoodAndNutrient = new Map();

      // Stream only the large nutrient table after the small lookup tables are ready.
      const amountParser = new StreamingCsvRows(processNutrientAmountRow);
      let amountFileSeen = false;
      let amountStreamError: Error | null = null;
      const amountUnzipper = new Unzip();
      amountUnzipper.register(UnzipInflate);
      amountUnzipper.onfile = (file: any) => {
        if ((file.name.split("/").pop() ?? file.name) !== "Nutrient_Amount.csv") return;
        amountFileSeen = true;
        file.ondata = (error: Error | null, chunk: Uint8Array, final: boolean) => {
          if (error) { amountStreamError = error; return; }
          try { amountParser.push(chunk, final); } catch (parseError) {
            amountStreamError = parseError instanceof Error ? parseError : new Error("cnf_csv_parse_failed");
          }
        };
        file.start();
      };
      for (const part of archiveChunks) {
        amountUnzipper.push(part);
        if (amountStreamError) throw amountStreamError;
      }
      amountUnzipper.push(new Uint8Array(), true);
      if (amountStreamError) throw amountStreamError;
      if (!amountFileSeen) throw new Error("cnf_nutrient_amount_file_missing");

      const nutritionPayload = Array.from(selectedByFoodAndNutrient.values()).map((row) => {
        const food = foodByCode.get(row.foodCode)!;
        const nutrientId = nutrientIdsByCode.get(row.internalCode);
        if (!nutrientId) return null;
        return {
          id: uuidFor(`${row.foodCode.padStart(8, "0")}${row.internalCode.padStart(4, "0")}`),
          food_id: food.id, nutrient_id: nutrientId, source_id: source.id,
          value: row.amount, value_unit: row.unit, basis_quantity: 100, basis_unit: "g",
          preparation_state: food.preparation_state, availability: "known",
          method: row.sourceDescription, confidence_class: CONFIDENCE[row.qualityClass] ?? "unrated",
          source_record_id: row.foodCode, source_code: row.sourceCode,
          source_nutrient_code: row.nutrientCode, source_description: row.sourceDescription,
          source_quality_class: row.qualityClass, observations: row.observations,
          standard_error: row.standardError, last_updated_at: row.lastUpdatedAt,
        };
      }).filter((row): row is NonNullable<typeof row> => row !== null);

      await upsertBatches(admin, "ahuva_foods", foodPayload as unknown as Record<string, unknown>[]);
      await upsertBatches(admin, "ahuva_food_nutrition", nutritionPayload as unknown as Record<string, unknown>[]);
      const { error: finishError } = await admin.from("ahuva_nutrition_sources").update({
        import_status: "completed", imported_food_count: foodPayload.length,
        imported_nutrient_count: nutritionPayload.length, import_sha256: EXPECTED_SHA256,
        imported_at: new Date().toISOString(), import_error_code: null,
      }).eq("id", source.id);
      if (finishError) throw new Error("cnf_import_status_update_failed");
      return Response.json({
        ok: true, dataset: "Canadian Nutrient File 2026", archiveSha256: EXPECTED_SHA256,
        importedFoodRecords: foodPayload.length, importedNutrientRecords: nutritionPayload.length,
        blockedSourceClassesExcluded: Array.from(BLOCKED_SOURCE_CLASSES),
        sourceMatching: "exact canonical names only; no aliases imported",
        preparationState: "only explicit source-description states classified; ambiguous states remain null",
      });
    } catch (importError) {
      const code = importError instanceof Error ? importError.message.slice(0, 80) : "cnf_import_failed";
      await admin.from("ahuva_nutrition_sources").update({ import_status: "failed", import_error_code: code }).eq("id", source.id);
      throw importError;
    }
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "cnf_import_failed" }, { status: 500 });
  }
});

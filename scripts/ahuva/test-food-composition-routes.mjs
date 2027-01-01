import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const appUrl = process.env.AHUVA_APP_URL ?? "http://127.0.0.1:3000";

if (!supabaseUrl || !anonKey) {
  throw new Error("local_supabase_url_and_anon_key_required");
}

const supabase = createClient(supabaseUrl, anonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const { data: authData, error: authError } = await supabase.auth.signInAnonymously();
if (authError || !authData.session?.access_token) {
  throw new Error("local_anonymous_sign_in_failed:" + (authError?.message ?? "session_missing"));
}
const accessToken = authData.session.access_token;

// Diagnose the shared rate-limit RPC independently before exercising routes.
// This reports the PostgREST/PostgreSQL error rather than the route's generic 503.
const { data: rateLimitData, error: rateLimitError } = await supabase.rpc("consume_api_rate_limit", {
  p_endpoint: "kitchen",
  p_limit: 12,
  p_window_seconds: 60,
}).maybeSingle();
if (rateLimitError || !rateLimitData) {
  throw new Error("local_rate_limit_rpc_failed:" + JSON.stringify({
    code: rateLimitError?.code ?? null,
    message: rateLimitError?.message ?? null,
    details: rateLimitError?.details ?? null,
    hint: rateLimitError?.hint ?? null,
  }));
}

async function post(path, body) {
  const response = await fetch(new URL(path, appUrl), {
    method: "POST",
    headers: {
      authorization: "Bearer " + accessToken,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(path + "_failed_" + response.status + ":" + JSON.stringify(payload));
  }
  return payload;
}

const search = await post("/api/kitchen/food-search", {
  queries: [
    { id: "white-rice-cooked", name: "white rice cooked", preparationState: "cooked" },
    { id: "ambiguous-rice", name: "rice" },
    { id: "table-salt", name: "table salt" },
  ],
});

assert.ok(Array.isArray(search.results));
const riceCooked = search.results.find((item) => item.ingredientId === "white-rice-cooked");
const riceAmbiguous = search.results.find((item) => item.ingredientId === "ambiguous-rice");
const salt = search.results.find((item) => item.ingredientId === "table-salt");

assert.equal(riceCooked?.autoMatched, true, "explicit white cooked rice should resolve to one source record");
assert.equal(riceCooked.candidates[0].id, "health-canada-cnf:4523:cooked");
assert.equal(riceCooked.candidates[0].nutrientCount, 8);
assert.ok(riceCooked.candidates[0].confidenceClasses.includes("unrated"));
assert.equal(riceAmbiguous?.autoMatched, false, "generic rice must remain ambiguous across varieties and preparation states");
assert.ok(riceAmbiguous.candidates.length >= 4);
assert.equal(salt?.autoMatched, true, "the unique table-salt record may be matched without a preparation hint");
assert.equal(salt.candidates[0].id, "health-canada-cnf:214:processed");

const intelligence = await post("/api/kitchen/meal-intelligence", {
  mealDescription: "White rice with table salt",
  preparations: ["Rice cooked", "Salt added"],
  ingredientUses: [
    {
      id: "rice",
      name: "White rice",
      foodId: "health-canada-cnf:4523:cooked",
      preparationState: "cooked",
      quantity: null,
    },
    {
      id: "salt",
      name: "Table salt",
      foodId: "health-canada-cnf:214:processed",
      preparationState: "processed",
      quantity: null,
    },
  ],
  unmatchedIngredients: [],
});

assert.equal(intelligence.status, "incomplete", "no quantities must not produce complete meal totals");
assert.ok(intelligence.evidence);
assert.equal(intelligence.evidence.ingredients.length, 2);
assert.equal(intelligence.evidence.nutrientTotals.length, 0, "no quantities means no calculated meal totals");

const riceEvidence = intelligence.evidence.ingredients.find((item) => item.id === "rice");
const saltEvidence = intelligence.evidence.ingredients.find((item) => item.id === "salt");
assert.equal(riceEvidence.quantity.status, "unknown");
assert.equal(riceEvidence.source.foodSourceDescription, "Food based on data from USDA: some nutrients analyzed in the Canadian product");
assert.ok(riceEvidence.nutrientComposition.some((item) =>
  item.nutrientId === "carbohydrate" && item.confidenceClass === "unrated"
));
assert.ok(riceEvidence.nutrientComposition.some((item) => item.nutrientId === "protein"));
assert.ok(saltEvidence.nutrientComposition.some((item) =>
  item.nutrientId === "sodium" && item.confidenceClass === "unrated"
));
assert.ok(intelligence.evidence.limitations.some((item) => item.code === "ingredient_quantity_unknown"));

process.stdout.write(
  "Local Supabase HTTP integration passed: anonymous auth, food search, ambiguity safeguards, "
  + "eight nutrient references, source provenance, unrated confidence and no-quantity meal totals.\n"
);

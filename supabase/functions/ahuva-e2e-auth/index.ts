import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const EXPECTED_WORKFLOW_REF = "Babatunmise/persifix/.github/workflows/ahuva-preview-e2e.yml@refs/heads/feat/ahuva-kitchen-studio-completion";
const OIDC_JWKS = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Explicit allowlist of user-owned Ahuva tables verified against the Gate B schema.
// Auth-user deletion cascades to these rows; verify that the cascade completed.
const AHUVA_USER_TABLES = [
  "ahuva_completed_meals",
  "ahuva_consent_events",
  "ahuva_cooking_feedback",
  "ahuva_cooking_sessions",
  "ahuva_deletion_requests",
  "ahuva_grocery_items",
  "ahuva_nutrition_calculation_items",
  "ahuva_nutrition_calculations",
  "ahuva_pantry_items",
  "ahuva_saved_recipes",
  "ahuva_session_constraints",
  "ahuva_session_context",
  "ahuva_session_ingredients",
  "ahuva_session_mutations",
  "ahuva_session_steps",
  "ahuva_session_timers",
  "ahuva_session_tombstones",
  "ahuva_user_constraints",
  "ahuva_user_preference_items",
  "ahuva_user_preferences",
] as const;

async function verifyNoAhuvaRows(admin: ReturnType<typeof createClient>, userId: string) {
  for (const table of AHUVA_USER_TABLES) {
    const { count, error } = await admin
      .from(table)
      .select("user_id", { count: "exact", head: true })
      .eq("user_id", userId);
    if (error) throw new Error("e2e_cleanup_verification_failed");
    if (count !== 0) throw new Error("e2e_cleanup_incomplete");
  }
}

async function deleteSyntheticUser(admin: ReturnType<typeof createClient>, userId: string) {
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw new Error("e2e_user_cleanup_failed");
  await verifyNoAhuvaRows(admin, userId);
}

async function authorizeWorkflow(req: Request) {
  const token = (req.headers.get("authorization") ?? "").match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw new Error("github_oidc_token_required");
  const { payload } = await jwtVerify(token, OIDC_JWKS, {
    issuer: "https://token.actions.githubusercontent.com",
    audience: "sanctos-ahuva-e2e",
  });
  if (
    payload.repository !== "Babatunmise/persifix" ||
    payload.ref !== "refs/heads/feat/ahuva-kitchen-studio-completion" ||
    payload.workflow_ref !== EXPECTED_WORKFLOW_REF ||
    payload.event_name !== "workflow_dispatch"
  ) throw new Error("github_workflow_not_authorized");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "method_not_allowed" }, { status: 405 });
  try {
    await authorizeWorkflow(req);
    const body = await req.json();
    const stage = String(body?.stage ?? "");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("supabase_admin_environment_missing");
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    if (stage === "create") {
      if (!anonKey) throw new Error("supabase_anon_environment_missing");
      const email = "ahuva-e2e-" + crypto.randomUUID() + "@example.invalid";
      const password = crypto.randomUUID() + "Aa1!";
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { ahuva_e2e: true },
      });
      if (createError || !created.user) throw new Error("e2e_user_creation_failed");

      const publicClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: signedIn, error: signInError } = await publicClient.auth.signInWithPassword({ email, password });
      if (signInError || !signedIn.session?.access_token) {
        await deleteSyntheticUser(admin, created.user.id);
        throw new Error("e2e_user_signin_failed");
      }
      return Response.json({
        ok: true,
        userId: created.user.id,
        accessToken: signedIn.session.access_token,
        expiresIn: signedIn.session.expires_in,
      });
    }

    if (stage === "cleanup") {
      const userId = String(body?.userId ?? "");
      if (!UUID.test(userId)) throw new Error("invalid_e2e_user_id");
      const { data, error } = await admin.auth.admin.getUserById(userId);
      if (error || !data.user) {
        await verifyNoAhuvaRows(admin, userId);
        return Response.json({ ok: true, alreadyRemoved: true, verifiedNoAhuvaRows: true });
      }
      if (
        data.user.user_metadata?.ahuva_e2e !== true ||
        !String(data.user.email ?? "").endsWith("@example.invalid")
      ) throw new Error("refusing_to_delete_non_test_user");
      await deleteSyntheticUser(admin, userId);
      return Response.json({ ok: true, removed: true, verifiedNoAhuvaRows: true });
    }

    return Response.json({ error: "unknown_stage" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "e2e_auth_failed";
    const status = message.startsWith("github_") ? 401 : 400;
    return Response.json({ error: message }, { status });
  }
});

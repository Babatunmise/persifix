import { NextRequest } from "next/server";
import { containsSensitiveCookingContext } from "@/lib/ahuva/sensitive-cooking-context.mjs";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
  safeString,
} from "@/lib/api-security";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;
  const recipeId = req.nextUrl.searchParams.get("recipeId");
  if (recipeId !== null) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(recipeId)) {
      return jsonError("Invalid saved meal identifier.", 400);
    }
    const { data: savedRecipe, error: recipeError } = await auth.supabase
      .from("ahuva_saved_recipes")
      .select("id,title,recipe_snapshot,updated_at")
      .eq("id", recipeId)
      .eq("user_id", auth.user.id)
      .is("archived_at", null)
      .maybeSingle();
    if (recipeError) return jsonError("This saved meal is temporarily unavailable.", 503);
    if (!savedRecipe) return jsonError("This saved meal could not be found.", 404);
    return Response.json({ savedRecipe }, { headers: { "Cache-Control": "no-store" } });
  }

  const { data: session, error } = await auth.supabase
    .from("ahuva_cooking_sessions")
    .select("id,revision,task_brief,meal_name,servings,active_screen,plan_snapshot,last_activity_at")
    .eq("user_id", auth.user.id)
    .is("deleted_at", null)
    .order("last_activity_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) return jsonError("Your saved Cooking session is temporarily unavailable.", 503);
  if (!session) return Response.json({ session: null, context: null });

  const { data: context, error: contextError } = await auth.supabase
    .from("ahuva_session_context")
    .select("context_payload")
    .eq("session_id", session.id)
    .eq("user_id", auth.user.id)
    .gt("expires_at", new Date().toISOString())
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (contextError) return jsonError("Your saved Cooking context is temporarily unavailable.", 503);
  return Response.json({ session, context: context?.context_payload ?? {} });
}

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 96 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body)) return jsonError("Invalid Cooking session payload.", 400);
  const planSnapshot = body.planSnapshot;
  const contextPayload = body.contextPayload ?? {};
  if (!isRecord(planSnapshot) || !isRecord(contextPayload)) return jsonError("Cooking session data is incomplete.", 400);
  if (!safeString(body.mealDescription, 1200)) return jsonError("A meal description is required to save this session.", 400);
  if (containsSensitiveCookingContext(body.mealDescription) || containsSensitiveCookingContext(JSON.stringify(planSnapshot))) {
    return jsonError("For privacy, do not save medical, allergy, medication or dietary-restriction details in a Cooking session.", 400);
  }

  const sessionId = body.sessionId === null || body.sessionId === undefined ? null : body.sessionId;
  if (sessionId !== null && (typeof sessionId !== "string" || !/^[0-9a-f-]{36}$/i.test(sessionId))) {
    return jsonError("Invalid Cooking session identifier.", 400);
  }
  const expectedRevision = body.expectedRevision === null || body.expectedRevision === undefined ? null : body.expectedRevision;
  if (expectedRevision !== null && (typeof expectedRevision !== "number" || !Number.isInteger(expectedRevision) || expectedRevision < 1)) {
    return jsonError("Invalid Cooking session revision.", 400);
  }
  const servings = body.servings === null || body.servings === undefined || body.servings === "" ? null : body.servings;
  if (servings !== null && (typeof servings !== "number" || !Number.isInteger(servings) || servings < 1 || servings > 20)) {
    return jsonError("Serving count must be between 1 and 20.", 400);
  }
  const activeScreen = body.activeScreen;
  if (!["home", "conversation", "plan", "pot_math", "plate_prep", "cook", "complete"].includes(String(activeScreen))) {
    return jsonError("Invalid Cooking screen.", 400);
  }

  const saveRecipe = body.saveRecipe === true;
  const recipeTitle = saveRecipe ? (typeof body.recipeTitle === "string" ? body.recipeTitle.trim() : "") : null;
  if (saveRecipe && (!recipeTitle || recipeTitle.length > 120)) return jsonError("A saved meal needs a title of 1 to 120 characters.", 400);

  const { data, error } = await auth.supabase.rpc("ahuva_save_cooking_session", {
    p_session_id: sessionId,
    p_expected_revision: expectedRevision,
    p_task_brief: body.mealDescription.trim(),
    p_meal_name: typeof body.mealName === "string" ? body.mealName.slice(0, 160) : null,
    p_servings: servings,
    p_active_screen: activeScreen,
    p_plan_snapshot: planSnapshot,
    p_context_payload: contextPayload,
    p_save_recipe: saveRecipe,
    p_recipe_title: recipeTitle,
  });
  if (error || !isRecord(data)) {
    const conflict = error?.code === "40001";
    return jsonError(conflict ? "This Cooking session changed elsewhere. Reload it before saving again." : "Ahuva could not save this Cooking session. Your current work is still on this screen.", conflict ? 409 : 503);
  }
  return Response.json({ ok: true, ...data });
}

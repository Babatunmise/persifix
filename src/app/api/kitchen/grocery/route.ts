import { NextRequest } from "next/server";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
  safeString,
} from "@/lib/api-security";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const { data, error } = await auth.supabase
    .from("ahuva_grocery_items")
    .select("id,display_name,quantity,unit_code,is_purchased,pantry_item_id,purchased_at,created_at,updated_at")
    .eq("user_id", auth.user.id)
    .order("is_purchased", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) return jsonError("Your grocery list is temporarily unavailable.", 503);
  return Response.json({ items: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 8 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || !safeString(body.displayName, 120)) return jsonError("Enter an ingredient to add to your list.", 400);

  const quantity = body.quantity === null || body.quantity === undefined || body.quantity === "" ? null : body.quantity;
  if (quantity !== null && (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0 || quantity > 100000)) {
    return jsonError("Enter a valid positive quantity.", 400);
  }
  const unitCode = body.unitCode === null || body.unitCode === undefined || body.unitCode === "" ? null : body.unitCode;
  if (unitCode !== null && (typeof unitCode !== "string" || unitCode.length > 24)) return jsonError("Choose a valid unit.", 400);
  if (quantity !== null && unitCode === null) return jsonError("Choose a unit for the quantity.", 400);

  const { data, error } = await auth.supabase
    .from("ahuva_grocery_items")
    .insert({
      user_id: auth.user.id,
      display_name: body.displayName.trim(),
      quantity,
      unit_code: unitCode,
    })
    .select("id")
    .single();

  if (error || !data?.id) return jsonError("This ingredient could not be added to your grocery list.", 503);
  return Response.json({ ok: true, itemId: data.id });
}

export async function PATCH(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 2 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || typeof body.itemId !== "string" || !UUID.test(body.itemId)) {
    return jsonError("Choose a valid grocery item.", 400);
  }

  const { data, error } = await auth.supabase.rpc("ahuva_complete_grocery_item", { p_item_id: body.itemId });
  if (error || typeof data !== "string") return jsonError("The item could not be marked purchased and added to your Pantry.", 503);
  return Response.json({ ok: true, pantryItemId: data });
}

export async function DELETE(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 2 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || typeof body.itemId !== "string" || !UUID.test(body.itemId)) {
    return jsonError("Choose a valid grocery item.", 400);
  }

  const { data, error } = await auth.supabase
    .from("ahuva_grocery_items")
    .delete()
    .eq("id", body.itemId)
    .eq("user_id", auth.user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) return jsonError("This grocery item could not be removed.", 404);
  return Response.json({ ok: true });
}

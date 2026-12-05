import { NextRequest } from "next/server";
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
  const { data, error } = await auth.supabase
    .from("ahuva_pantry_items")
    .select("id,display_name,quantity,unit_code,storage_location,expires_on,created_at,updated_at")
    .eq("user_id", auth.user.id)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (error) return jsonError("Your Pantry is temporarily unavailable.", 503);
  return Response.json({ items: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;
  const body = await readJsonBody(req, 8 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || !safeString(body.displayName, 120)) return jsonError("Enter an ingredient name.", 400);

  const quantity = body.quantity === null || body.quantity === undefined || body.quantity === "" ? null : body.quantity;
  if (quantity !== null && (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0 || quantity > 100000)) {
    return jsonError("Enter a valid positive quantity.", 400);
  }
  const unitCode = body.unitCode === null || body.unitCode === undefined || body.unitCode === "" ? null : body.unitCode;
  if (unitCode !== null && (typeof unitCode !== "string" || unitCode.length > 24)) return jsonError("Choose a valid unit.", 400);
  if (quantity !== null && unitCode === null) return jsonError("Choose a unit for the quantity.", 400);
  const itemId = body.itemId === null || body.itemId === undefined ? null : body.itemId;
  if (itemId !== null && (typeof itemId !== "string" || !/^[0-9a-f-]{36}$/i.test(itemId))) return jsonError("Invalid Pantry item.", 400);
  const storageLocation = body.storageLocation === null || body.storageLocation === undefined ? null : body.storageLocation;
  if (storageLocation !== null && (typeof storageLocation !== "string" || storageLocation.length > 80)) return jsonError("Storage location is too long.", 400);
  const expiresOn = body.expiresOn === null || body.expiresOn === undefined || body.expiresOn === "" ? null : body.expiresOn;
  if (expiresOn !== null && (typeof expiresOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(expiresOn))) return jsonError("Enter a valid expiry date.", 400);

  const { data, error } = await auth.supabase.rpc("ahuva_upsert_pantry_item", {
    p_item_id: itemId,
    p_display_name: body.displayName.trim(),
    p_quantity: quantity,
    p_unit_code: unitCode,
    p_storage_location: storageLocation,
    p_expires_on: expiresOn,
  });
  if (error || typeof data !== "string") return jsonError("Ahuva could not save this Pantry item.", 503);
  return Response.json({ ok: true, itemId: data });
}

export async function DELETE(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const body = await readJsonBody(req, 2 * 1024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || typeof body.itemId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.itemId)) {
    return jsonError("Choose a valid Pantry item.", 400);
  }
  const { data, error } = await auth.supabase.rpc("ahuva_delete_pantry_item", { p_item_id: body.itemId });
  if (error) return jsonError("Ahuva could not remove this Pantry item.", 503);
  return Response.json({ ok: data === true });
}

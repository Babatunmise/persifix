import { NextRequest } from "next/server";
import { authenticateRequest, isRecord, jsonError, readJsonBody } from "@/lib/api-security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;

  const founderIds = (process.env.AHUVA_FOUNDER_USER_IDS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (!founderIds.includes(auth.user.id)) return jsonError("Not found.", 404);

  const body = await readJsonBody(req, 1_024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || typeof body.requestId !== "string"
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId)) {
    return jsonError("A valid deletion request ID is required.", 400);
  }

  const rpcSecret = process.env.AHUVA_ASSESSMENT_WRITE_SECRET;
  if (!rpcSecret) return jsonError("Deletion fulfilment is not configured.", 503);

  const { data, error } = await auth.supabase.rpc("fulfill_ahuva_data_deletion_request", {
    p_rpc_secret: rpcSecret,
    p_request_id: body.requestId,
  });
  if (error) {
    console.error("[ahuva-owner-deletion] Fulfilment failed", { code: error.code || "unknown" });
    return jsonError("The deletion request could not be fulfilled.", 503);
  }
  if (data !== true) return jsonError("This request is no longer pending.", 409);

  return Response.json({ fulfilled: true }, { headers: { "Cache-Control": "no-store" } });
}

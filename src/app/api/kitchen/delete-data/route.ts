import { NextRequest } from "next/server";
import { authenticateRequest, isRecord, jsonError, readJsonBody } from "@/lib/api-security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;

  const body = await readJsonBody(req, 1_024);
  if (body instanceof Response) return body;
  if (!isRecord(body) || body.confirm !== true) {
    return jsonError("Confirm the data-deletion request to continue.", 400);
  }

  const { error } = await auth.supabase
    .from("ahuva_data_deletion_requests")
    .insert({ user_id: auth.user.id, status: "pending" });

  if (error?.code === "23505") {
    return Response.json({ submitted: true, alreadyPending: true }, { headers: { "Cache-Control": "no-store" } });
  }
  if (error) {
    console.error("[ahuva-delete-data] Request could not be recorded", { code: error.code || "unknown" });
    return jsonError("Your deletion request could not be recorded. Please try again.", 503);
  }

  return Response.json({ submitted: true, alreadyPending: false }, { headers: { "Cache-Control": "no-store" } });
}

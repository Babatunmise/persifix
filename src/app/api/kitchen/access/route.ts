import { NextRequest } from "next/server";
import { authenticateRequest, jsonError } from "@/lib/api-security";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  const { data, error } = await auth.supabase.rpc("get_ahuva_assessment_access");
  if (error || !data || typeof data !== "object") {
    return jsonError("Ahuva access could not be checked right now. Please try again.", 503);
  }
  return Response.json({ allowed: true, reason: "public_access" }, {
    headers: { "Cache-Control": "no-store" },
  });
}

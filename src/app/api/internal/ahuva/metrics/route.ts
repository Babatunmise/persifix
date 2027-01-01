import { NextRequest } from "next/server";
import { authenticateRequest, jsonError } from "@/lib/api-security";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;

  const founderIds = (process.env.AHUVA_FOUNDER_USER_IDS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (!founderIds.includes(auth.user.id)) return jsonError("Not found.", 404);

  const rpcSecret = process.env.AHUVA_ASSESSMENT_WRITE_SECRET;
  if (!rpcSecret) return jsonError("Private metrics are not configured.", 503);

  const { data, error } = await auth.supabase.rpc("get_ahuva_private_generation_count", {
    p_rpc_secret: rpcSecret,
  });
  if (error || data === null || data === undefined) {
    console.error("[ahuva-owner-metrics] Private metric unavailable", { code: error?.code || "unknown" });
    return jsonError("The private metric is temporarily unavailable.", 503);
  }

  return Response.json({ successfulMealGenerations: Number(data) }, {
    headers: { "Cache-Control": "no-store" },
  });
}

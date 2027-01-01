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

  const [countResult, requestsResult] = await Promise.all([
    auth.supabase.rpc("get_ahuva_private_generation_count", { p_rpc_secret: rpcSecret }),
    auth.supabase.rpc("list_ahuva_pending_deletion_requests", { p_rpc_secret: rpcSecret }),
  ]);
  if (countResult.error || countResult.data === null || countResult.data === undefined || requestsResult.error) {
    console.error("[ahuva-owner-metrics] Private metrics unavailable", {
      countCode: countResult.error?.code || null,
      requestsCode: requestsResult.error?.code || null,
    });
    return jsonError("Private metrics are temporarily unavailable.", 503);
  }

  return Response.json({
    successfulMealGenerations: Number(countResult.data),
    pendingDeletionRequests: Array.isArray(requestsResult.data)
      ? requestsResult.data.map((item) => ({
          id: item.request_id,
          requestedAt: item.requested_at,
        }))
      : [],
  }, { headers: { "Cache-Control": "no-store" } });
}

import { NextRequest } from "next/server";
import { authenticateRequest, enforceRateLimit, jsonError } from "@/lib/api-security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  if (auth.user.is_anonymous) return jsonError("Create your account before subscribing.", 403);
  if (!auth.user.email_confirmed_at || !auth.user.email) return jsonError("Verify your email before subscribing.", 403);

  const { data: access, error: accessError } = await auth.supabase.rpc("get_ahuva_assessment_access");
  if (accessError) return jsonError("Subscription status could not be checked. Please try again.", 503);
  if (access?.reason === "subscription_active") return Response.json({ alreadyActive: true });

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const planCode = process.env.PAYSTACK_PLAN_CODE;
  const rpcSecret = process.env.AHUVA_PAYMENT_WEBHOOK_SECRET;
  if (!secretKey || !planCode || !rpcSecret) {
    return jsonError("Subscription checkout is being configured. Please try again shortly.", 503);
  }

  const rateLimit = await enforceRateLimit(auth.supabase, "paystack");
  if (rateLimit) return rateLimit;

  let payload: { status?: boolean; data?: { authorization_url?: string; reference?: string } };
  try {
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + secretKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: auth.user.email,
        plan: planCode,
        callback_url: new URL("/subscribe/complete", req.url).toString(),
        metadata: { user_id: auth.user.id, product: "ahuva", billing: "monthly" },
      }),
      cache: "no-store",
    });
    payload = await response.json();
    if (!response.ok || payload.status !== true || !payload.data?.authorization_url || !payload.data.reference) {
      return jsonError("Payment checkout could not be started. Please try again.", 502);
    }
  } catch {
    return jsonError("Payment checkout could not be reached. Please try again.", 502);
  }

  const { error: saveError } = await auth.supabase.rpc("record_ahuva_paystack_checkout", {
    p_rpc_secret: rpcSecret,
    p_user_id: auth.user.id,
    p_reference: payload.data.reference,
    p_plan_code: planCode,
  });
  if (saveError) return jsonError("Checkout could not be linked to your account. Please try again.", 503);

  return Response.json({ authorizationUrl: payload.data.authorization_url, reference: payload.data.reference }, {
    headers: { "Cache-Control": "no-store" },
  });
}

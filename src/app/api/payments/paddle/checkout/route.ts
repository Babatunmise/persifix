import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { authenticateRequest, enforceRateLimit, jsonError } from "@/lib/api-security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  if (auth.user.is_anonymous || !auth.user.email_confirmed_at || !auth.user.email) {
    return jsonError("A verified account is required before subscribing.", 403);
  }

  const { data: access, error: accessError } = await auth.supabase.rpc("get_ahuva_assessment_access");
  if (accessError) return jsonError("Subscription status could not be checked. Please try again.", 503);
  if (access?.reason === "subscription_active") return Response.json({ alreadyActive: true });

  const signingSecret = process.env.AHUVA_PADDLE_CHECKOUT_SIGNING_SECRET;
  const priceId = process.env.NEXT_PUBLIC_PADDLE_PRICE_ID;
  if (!signingSecret || !priceId || !priceId.startsWith("pri_")) {
    return jsonError("Paddle sandbox checkout is not configured.", 503);
  }

  const rateLimit = await enforceRateLimit(auth.supabase, "paystack");
  if (rateLimit) return rateLimit;

  const issuedAt = Math.floor(Date.now() / 1000);
  const checkoutToken = createHmac("sha256", signingSecret)
    .update(auth.user.id + ":" + issuedAt)
    .digest("hex");

  return Response.json({
    alreadyActive: false,
    priceId,
    customerEmail: auth.user.email,
    customData: {
      user_id: auth.user.id,
      issued_at: issuedAt,
      checkout_token: checkoutToken,
    },
  }, { headers: { "Cache-Control": "no-store" } });
}

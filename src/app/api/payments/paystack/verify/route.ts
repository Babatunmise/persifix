import { NextRequest } from "next/server";
import { authenticateRequest, jsonError } from "@/lib/api-security";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;
  if (auth.user.is_anonymous || !auth.user.email_confirmed_at) return jsonError("A verified account is required.", 403);

  const reference = req.nextUrl.searchParams.get("reference");
  if (!reference || reference.length > 120) return jsonError("A valid payment reference is required.", 400);
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const rpcSecret = process.env.AHUVA_PAYMENT_WEBHOOK_SECRET;
  if (!secretKey || !rpcSecret) return jsonError("Payment verification is not configured.", 503);

  let payload: { status?: boolean; data?: Record<string, unknown> };
  try {
    const response = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
      headers: { Authorization: "Bearer " + secretKey },
      cache: "no-store",
    });
    payload = await response.json();
    if (!response.ok || payload.status !== true || !payload.data) return jsonError("Payment could not be verified yet.", 502);
  } catch {
    return jsonError("Payment verification could not be reached. Please try again.", 502);
  }

  const data = payload.data;
  const metadata = data.metadata as Record<string, unknown> | undefined;
  if (
    data.reference !== reference ||
    data.status !== "success" ||
    String(data.currency).toUpperCase() !== "USD" ||
    Number(data.amount) < 500 ||
    metadata?.user_id !== auth.user.id
  ) {
    return Response.json({ active: false, message: "Payment has not yet been confirmed for this account." }, { status: 202 });
  }

  const { data: applied, error: applyError } = await auth.supabase.rpc("apply_ahuva_paystack_event", {
    p_rpc_secret: rpcSecret,
    p_event: { event: "charge.success", data },
  });
  if (applyError || applied !== true) return jsonError("Payment is confirmed but account activation is still processing.", 503);

  const { data: access, error: accessError } = await auth.supabase.rpc("get_ahuva_assessment_access");
  if (accessError || access?.reason !== "subscription_active") {
    return Response.json({ active: false, message: "Payment is confirmed. Subscription activation is still processing." }, { status: 202 });
  }
  return Response.json({ active: true });
}

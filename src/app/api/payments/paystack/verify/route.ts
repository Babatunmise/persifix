import { createClient } from "@supabase/supabase-js";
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

  // The database function is deliberately executable by anon only and requires
  // the private RPC secret. Do not forward the customer's authenticated JWT here.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return jsonError("Payment verification is not configured.", 503);

  const paymentClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: applied, error: applyError } = await paymentClient.rpc("apply_ahuva_paystack_event", {
    p_rpc_secret: rpcSecret,
    p_event: { event: "charge.success", data },
  });
  if (applyError || applied !== true) return jsonError("Payment is confirmed but account activation is still processing.", 503);

  // Continue with the authenticated client for user-scoped access checks.
  const { data: access, error: accessError } = await auth.supabase.rpc("get_ahuva_assessment_access");
  if (accessError || access?.reason !== "subscription_active") {
    return Response.json({ active: false, message: "Payment is confirmed. Subscription activation is still processing." }, { status: 202 });
  }
  return Response.json({ active: true });
}

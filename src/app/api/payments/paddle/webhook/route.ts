import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

function verifyPaddleSignature(rawBody: string, header: string, secret: string): boolean {
  let timestamp = "";
  const signatures: string[] = [];

  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    const value = rest.join("=");
    if (key === "ts") timestamp = value;
    if (key === "h1" && /^[a-f0-9]{64}$/i.test(value)) signatures.push(value);
  }

  if (!/^[0-9]+$/.test(timestamp) || signatures.length === 0) return false;
  const timestampNumber = Number(timestamp);
  if (!Number.isSafeInteger(timestampNumber) || Math.abs(Math.floor(Date.now() / 1000) - timestampNumber) > 300) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(timestamp + ":" + rawBody)
    .digest();
  return signatures.some((signature) => {
    const supplied = Buffer.from(signature, "hex");
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET;
  const rpcSecret = process.env.AHUVA_PADDLE_WEBHOOK_RPC_SECRET;
  const checkoutSigningSecret = process.env.AHUVA_PADDLE_CHECKOUT_SIGNING_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const expectedPriceId = process.env.NEXT_PUBLIC_PADDLE_PRICE_ID;

  if (!webhookSecret || !rpcSecret || !checkoutSigningSecret || !supabaseUrl || !anonKey || !expectedPriceId) {
    return Response.json({ error: "Paddle webhook is not configured." }, { status: 503 });
  }

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, "utf8") > 512_000) return new Response("Invalid webhook.", { status: 400 });

  const signature = req.headers.get("paddle-signature") || "";
  if (!verifyPaddleSignature(rawBody, signature, webhookSecret)) {
    return new Response("Invalid signature.", { status: 401 });
  }

  let event: unknown;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response("Invalid payload.", { status: 400 });
  }
  if (!isRecord(event) || !isRecord(event.data)) return new Response("Invalid payload.", { status: 400 });

  const supportedEvents = new Set([
    "subscription.created",
    "subscription.activated",
    "subscription.updated",
    "subscription.canceled",
    "subscription.past_due",
    "subscription.paused",
  ]);
  if (typeof event.event_type !== "string" || !supportedEvents.has(event.event_type)) {
    return Response.json({ received: true });
  }

  const data = event.data;
  const customData = isRecord(data.custom_data) ? data.custom_data : null;
  const userId = customData?.user_id;
  const issuedAt = Number(customData?.issued_at);
  const checkoutToken = customData?.checkout_token;
  const now = Math.floor(Date.now() / 1000);

  if (
    typeof userId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId) ||
    !Number.isSafeInteger(issuedAt) ||
    issuedAt > now + 300 ||
    now - issuedAt > 86_400 ||
    typeof checkoutToken !== "string" ||
    !/^[a-f0-9]{64}$/i.test(checkoutToken)
  ) {
    return new Response("Invalid checkout association.", { status: 400 });
  }

  const expectedCheckoutToken = createHmac("sha256", checkoutSigningSecret)
    .update(userId + ":" + issuedAt)
    .digest();
  const suppliedCheckoutToken = Buffer.from(checkoutToken, "hex");
  if (!timingSafeEqual(expectedCheckoutToken, suppliedCheckoutToken)) {
    return new Response("Invalid checkout association.", { status: 400 });
  }

  const items = Array.isArray(data.items) ? data.items : [];
  const hasExpectedPrice = items.some((item) =>
    isRecord(item) && isRecord(item.price) && item.price.id === expectedPriceId
  );
  const billingCycle = isRecord(data.billing_cycle) ? data.billing_cycle : null;
  if (
    !hasExpectedPrice ||
    data.currency_code !== "USD" ||
    billingCycle?.interval !== "month" ||
    billingCycle?.frequency !== 1
  ) {
    return new Response("Unexpected subscription price.", { status: 400 });
  }

  const supabase = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: applied, error } = await supabase.rpc("apply_ahuva_paddle_subscription_event", {
    p_rpc_secret: rpcSecret,
    p_event: event,
  });

  if (error || applied !== true) {
    console.error("[paddle-webhook] Subscription event could not be applied", { hasError: Boolean(error) });
    return new Response("Event processing failed.", { status: 503 });
  }

  return Response.json({ received: true });
}

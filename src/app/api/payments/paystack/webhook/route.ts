import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

function matchesHexSignature(expectedHex: string, suppliedHex: string): boolean {
  if (!/^[a-f0-9]{128}$/i.test(suppliedHex)) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const supplied = Buffer.from(suppliedHex, "hex");
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

function verifyCurrentPaystackSignature(rawBody: Buffer, header: string, signingSecret: string): boolean {
  let timestamp: number | null = null;
  const signatures: string[] = [];

  for (const part of header.split(",")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;

    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();

    if (key === "t") {
      if (timestamp !== null || !/^[0-9]+$/.test(value)) return false;
      timestamp = Number(value);
    } else if (key === "v1") {
      const colon = value.indexOf(":");
      if (colon > 0) signatures.push(value.slice(colon + 1));
    }
  }

  if (
    timestamp === null ||
    !Number.isSafeInteger(timestamp) ||
    Math.abs(Math.floor(Date.now() / 1000) - timestamp) > 300 ||
    signatures.length === 0
  ) {
    return false;
  }

  const expected = createHmac("sha512", signingSecret)
    .update(String(timestamp) + ".")
    .update(rawBody)
    .digest("hex");

  return signatures.some((signature) => matchesHexSignature(expected, signature));
}

function verifyLegacyPaystackSignature(rawBody: Buffer, header: string, secretKey: string): boolean {
  if (!/^[a-f0-9]{128}$/i.test(header)) return false;
  const expected = createHmac("sha512", secretKey).update(rawBody).digest("hex");
  return matchesHexSignature(expected, header);
}

export async function POST(req: NextRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const rpcSecret = process.env.AHUVA_PAYMENT_WEBHOOK_SECRET;
  const signingSecret = process.env.PAYSTACK_WEBHOOK_SIGNING_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!secretKey || !rpcSecret || !url || !anonKey) {
    return Response.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const rawBody = Buffer.from(await req.arrayBuffer());
  if (rawBody.byteLength > 512_000) return new Response("Invalid webhook.", { status: 400 });

  const currentSignature = req.headers.get("paystack-signature");
  if (currentSignature) {
    if (!signingSecret) {
      return Response.json({ error: "Webhook signing secret is not configured." }, { status: 503 });
    }
    if (!verifyCurrentPaystackSignature(rawBody, currentSignature, signingSecret)) {
      return new Response("Invalid signature.", { status: 401 });
    }
  } else {
    const legacySignature = req.headers.get("x-paystack-signature") || "";
    if (!verifyLegacyPaystackSignature(rawBody, legacySignature, secretKey)) {
      return new Response("Invalid signature.", { status: 401 });
    }
  }

  let event: unknown;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return new Response("Invalid payload.", { status: 400 });
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: applied, error } = await supabase.rpc("apply_ahuva_paystack_event", {
    p_rpc_secret: rpcSecret,
    p_event: event,
  });

  // The database function returns false when an event cannot yet be associated
  // with a subscription. A non-2xx response lets Paystack retry instead of
  // acknowledging an event that was not applied.
  if (error || applied !== true) {
    console.error("[paystack-webhook] Event processing failed", { hasError: Boolean(error) });
    return new Response("Event processing failed.", { status: 503 });
  }

  return Response.json({ received: true });
}

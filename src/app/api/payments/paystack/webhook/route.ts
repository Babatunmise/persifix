import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const rpcSecret = process.env.AHUVA_PAYMENT_WEBHOOK_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!secretKey || !rpcSecret || !url || !anonKey) {
    return Response.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const signature = req.headers.get("x-paystack-signature") || "";
  const rawBody = await req.text();
  if (!signature || rawBody.length > 512_000) return new Response("Invalid webhook.", { status: 400 });

  const expected = createHmac("sha512", secretKey).update(rawBody).digest("hex");
  const suppliedBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  if (suppliedBuffer.length !== expectedBuffer.length || !timingSafeEqual(suppliedBuffer, expectedBuffer)) {
    return new Response("Invalid signature.", { status: 401 });
  }

  let event: unknown;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response("Invalid payload.", { status: 400 });
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error } = await supabase.rpc("apply_ahuva_paystack_event", {
    p_rpc_secret: rpcSecret,
    p_event: event,
  });
  if (error) return new Response("Event processing failed.", { status: 500 });
  return Response.json({ received: true });
}

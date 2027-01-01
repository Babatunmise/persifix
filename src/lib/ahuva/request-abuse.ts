import { createHash } from "node:crypto";
import { isIP } from "node:net";
import type { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function enforceAhuvaIpRateLimit(
  req: NextRequest,
  supabase: SupabaseClient,
  rpcSecret: string,
): Promise<Response | null> {
  // Vercel supplies the platform-observed client address. The raw address is
  // never persisted; only a SHA-256 digest is kept for a short rate-limit window.
  const forwarded = req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-forwarded-for");
  const candidates = forwarded?.split(",").map((value) => value.trim()).filter((value) => isIP(value)) ?? [];
  const ip = candidates.at(-1);

  // Local integration tests may not have a platform proxy header.
  if (!ip && process.env.NODE_ENV !== "production") return null;
  if (!ip) return Response.json({ error: "Request protection is temporarily unavailable." }, { status: 503 });

  const ipHash = createHash("sha256").update(ip).digest("hex");
  const { data, error } = await supabase.rpc("consume_ahuva_ip_rate_limit", {
    p_rpc_secret: rpcSecret,
    p_ip_hash: ipHash,
  });
  const result = Array.isArray(data) ? data[0] : data;
  if (error || !result || typeof result.allowed !== "boolean") {
    return Response.json({ error: "Request protection is temporarily unavailable." }, { status: 503 });
  }
  if (!result.allowed) {
    return Response.json({ error: "Too many requests. Please try again shortly." }, {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, result.retry_after_seconds ?? 60)) },
    });
  }
  return null;
}

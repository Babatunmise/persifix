import { createHash } from "node:crypto";
import { isIP } from "node:net";

export function trustedClientIp(headers) {
  const forwarded = headers.get("x-vercel-forwarded-for") || headers.get("x-forwarded-for");
  const candidates = forwarded?.split(",").map((value) => value.trim()).filter((value) => isIP(value)) ?? [];
  return candidates.length ? candidates[candidates.length - 1] : null;
}

export function hashClientIp(ip) {
  return createHash("sha256").update(ip).digest("hex");
}

export async function enforceAhuvaIpRateLimit(req, supabase, rpcSecret) {
  const ip = trustedClientIp(req.headers);
  if (!ip && process.env.NODE_ENV !== "production") return null;
  if (!ip) return Response.json({ error: "Request protection is temporarily unavailable." }, { status: 503 });

  const { data, error } = await supabase.rpc("consume_ahuva_ip_rate_limit", {
    p_rpc_secret: rpcSecret,
    p_ip_hash: hashClientIp(ip),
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

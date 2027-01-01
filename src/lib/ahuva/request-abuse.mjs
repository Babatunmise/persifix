import { createHmac } from "node:crypto";
import { isIP } from "node:net";

export function trustedClientIp(headers) {
  const forwarded = headers.get("x-vercel-forwarded-for") || headers.get("x-forwarded-for");
  const candidates = forwarded?.split(",").map((value) => value.trim()).filter((value) => isIP(value)) ?? [];
  return candidates[0] ?? null;
}

export function hashClientIp(ip, secret) {
  return createHmac("sha256", secret).update(ip).digest("hex");
}

export async function enforceAhuvaIpRateLimit(req, supabase, rpcSecret) {
  const ip = trustedClientIp(req.headers);
  if (!ip && process.env.NODE_ENV !== "production") return null;
  if (!ip) return Response.json({ error: "Request protection is temporarily unavailable." }, { status: 503 });

  const { data: ipData, error: ipError } = await supabase.rpc("consume_ahuva_ip_rate_limit", {
    p_rpc_secret: rpcSecret,
    p_ip_hash: hashClientIp(ip, rpcSecret),
  });
  const ipResult = Array.isArray(ipData) ? ipData[0] : ipData;
  if (ipError || !ipResult || typeof ipResult.allowed !== "boolean") {
    return Response.json({ error: "Request protection is temporarily unavailable." }, { status: 503 });
  }
  if (!ipResult.allowed) {
    return Response.json({ error: "Too many requests. Please try again shortly." }, {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, ipResult.retry_after_seconds ?? 60)) },
    });
  }

  const { data: globalData, error: globalError } = await supabase.rpc("consume_ahuva_global_rate_limit", {
    p_rpc_secret: rpcSecret,
  });
  const globalResult = Array.isArray(globalData) ? globalData[0] : globalData;
  if (globalError || !globalResult || typeof globalResult.allowed !== "boolean") {
    return Response.json({ error: "Request protection is temporarily unavailable." }, { status: 503 });
  }
  if (!globalResult.allowed) {
    return Response.json({ error: "Ahuva is handling unusually high demand. Please try again shortly." }, {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, globalResult.retry_after_seconds ?? 60)) },
    });
  }
  return null;
}

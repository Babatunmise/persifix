import test from "node:test";
import assert from "node:assert/strict";
import { trustedClientIp, hashClientIp, enforceAhuvaIpRateLimit } from "./request-abuse.mjs";

test("uses the platform-forwarded client IP and validates it", () => {
  const headers = new Headers({ "x-vercel-forwarded-for": "198.51.100.7, 203.0.113.4" });
  assert.equal(trustedClientIp(headers), "198.51.100.7");
});

test("rejects malformed forwarded addresses", () => {
  const headers = new Headers({ "x-forwarded-for": "not-an-ip, also-not-an-ip" });
  assert.equal(trustedClientIp(headers), null);
});

test("hashes IP addresses without retaining the raw value", () => {
  const first = hashClientIp("203.0.113.4");
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.equal(first, hashClientIp("203.0.113.4"));
  assert.notEqual(first, hashClientIp("203.0.113.5"));
});

test("returns a 429 response when the IP request window is exhausted", async () => {
  const req = { headers: new Headers({ "x-vercel-forwarded-for": "203.0.113.4" }) };
  const supabase = { rpc: async () => ({ data: [{ allowed: false, retry_after_seconds: 23 }], error: null }) };
  const response = await enforceAhuvaIpRateLimit(req, supabase, "server-secret");
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "23");
});

test("fails closed when production has no platform client IP", async () => {
  const original = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    const req = { headers: new Headers() };
    const response = await enforceAhuvaIpRateLimit(req, { rpc: async () => ({}) }, "server-secret");
    assert.equal(response.status, 503);
  } finally {
    if (original === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = original;
  }
});

test("returns no response when the server-side limiter allows the request", async () => {
  const req = { headers: new Headers({ "x-vercel-forwarded-for": "203.0.113.4" }) };
  const supabase = { rpc: async (_name, args) => {
    assert.match(args.p_ip_hash, /^[a-f0-9]{64}$/);
    assert.equal(args.p_rpc_secret, "server-secret");
    return { data: [{ allowed: true, retry_after_seconds: 0 }], error: null };
  } };
  assert.equal(await enforceAhuvaIpRateLimit(req, supabase, "server-secret"), null);
});

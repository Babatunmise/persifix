import test from "node:test";
import assert from "node:assert/strict";
import { trustedClientIp, hashClientIp, enforceAhuvaIpRateLimit } from "./request-abuse.mjs";

test("uses the first validated platform-forwarded client IP", () => {
  const headers = new Headers({ "x-vercel-forwarded-for": "198.51.100.7, 203.0.113.4" });
  assert.equal(trustedClientIp(headers), "198.51.100.7");
});

test("rejects malformed forwarded addresses", () => {
  const headers = new Headers({ "x-forwarded-for": "not-an-ip, also-not-an-ip" });
  assert.equal(trustedClientIp(headers), null);
});

test("HMACs IP addresses with the server secret", () => {
  const first = hashClientIp("203.0.113.4", "secret-one");
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.equal(first, hashClientIp("203.0.113.4", "secret-one"));
  assert.notEqual(first, hashClientIp("203.0.113.4", "secret-two"));
  assert.notEqual(first, hashClientIp("203.0.113.5", "secret-one"));
});

test("returns 429 when the IP request window is exhausted", async () => {
  const req = { headers: new Headers({ "x-vercel-forwarded-for": "203.0.113.4" }) };
  const supabase = { rpc: async (name) => ({
    data: [{ allowed: false, retry_after_seconds: 23 }],
    error: null,
  }) };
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

test("enforces both per-IP and global limits", async () => {
  const req = { headers: new Headers({ "x-vercel-forwarded-for": "203.0.113.4" }) };
  const calls = [];
  const supabase = { rpc: async (name, args) => {
    calls.push(name);
    if (name === "consume_ahuva_ip_rate_limit") {
      assert.match(args.p_ip_hash, /^[a-f0-9]{64}$/);
      assert.equal(args.p_rpc_secret, "server-secret");
    }
    return { data: [{ allowed: true, retry_after_seconds: 0 }], error: null };
  } };
  assert.equal(await enforceAhuvaIpRateLimit(req, supabase, "server-secret"), null);
  assert.deepEqual(calls, ["consume_ahuva_ip_rate_limit", "consume_ahuva_global_rate_limit"]);
});

test("returns 429 when the global request window is exhausted", async () => {
  const req = { headers: new Headers({ "x-vercel-forwarded-for": "203.0.113.4" }) };
  const supabase = { rpc: async (name) => ({
    data: [{ allowed: name === "consume_ahuva_ip_rate_limit", retry_after_seconds: 17 }],
    error: null,
  }) };
  const response = await enforceAhuvaIpRateLimit(req, supabase, "server-secret");
  assert.equal(response.status, 429);
  assert.match(await response.text(), /unusually high demand/);
});

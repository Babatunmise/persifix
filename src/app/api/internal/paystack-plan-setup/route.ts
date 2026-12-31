import { timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const expectedToken = process.env.PAYSTACK_PLAN_SETUP_TOKEN;
  const suppliedToken = req.nextUrl.searchParams.get("token") || "";
  if (!expectedToken || suppliedToken.length !== expectedToken.length) {
    return new Response("Not found.", { status: 404 });
  }
  if (!timingSafeEqual(Buffer.from(suppliedToken), Buffer.from(expectedToken))) {
    return new Response("Not found.", { status: 404 });
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) return Response.json({ error: "Paystack key is not configured." }, { status: 503 });

  const headers = { Authorization: "Bearer " + secretKey };
  const existingResponse = await fetch("https://api.paystack.co/plan?perPage=100&page=1", {
    headers, cache: "no-store",
  });
  const existing = await existingResponse.json() as {
    status?: boolean;
    data?: Array<{ name?: string; amount?: number; interval?: string; currency?: string; plan_code?: string }>;
  };
  if (!existingResponse.ok || existing.status !== true) {
    return Response.json({ error: "Could not verify existing plans." }, { status: 502 });
  }

  const match = existing.data?.find(p =>
    p.name === "Sanctos Monthly" && p.amount === 500 && p.interval === "monthly" &&
    String(p.currency).toUpperCase() === "USD" && !!p.plan_code
  );
  if (match) {
    return Response.json({ created: false, planCode: match.plan_code, amount: match.amount, currency: match.currency, interval: match.interval }, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const createdResponse = await fetch("https://api.paystack.co/plan", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Sanctos Monthly",
      description: "Sanctos monthly subscription",
      amount: 500,
      interval: "monthly",
      currency: "USD",
      send_invoices: true,
      send_sms: false,
    }),
    cache: "no-store",
  });
  const created = await createdResponse.json() as {
    status?: boolean;
    data?: { plan_code?: string; amount?: number; currency?: string; interval?: string };
    message?: string;
  };
  if (!createdResponse.ok || created.status !== true || !created.data?.plan_code ||
      created.data.amount !== 500 || String(created.data.currency).toUpperCase() !== "USD" ||
      created.data.interval !== "monthly") {
    return Response.json({ error: "Paystack did not confirm the requested USD plan.", message: created.message }, { status: 502 });
  }

  return Response.json({ created: true, planCode: created.data.plan_code, amount: created.data.amount, currency: created.data.currency, interval: created.data.interval }, {
    headers: { "Cache-Control": "no-store" },
  });
}

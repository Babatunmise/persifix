import type { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

export function trustedClientIp(headers: Headers): string | null;
export function hashClientIp(ip: string, secret: string): string;
export function enforceAhuvaIpRateLimit(
  req: NextRequest,
  supabase: SupabaseClient,
  rpcSecret: string,
): Promise<Response | null>;

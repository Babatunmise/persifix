import { NextRequest } from "next/server";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
  safeString,
} from "@/lib/api-security";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;

  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 8_192);
  if (body instanceof Response) return body;
  if (!isRecord(body) ||
      (body.slot !== "front" && body.slot !== "label") ||
      !safeString(body.contentType, 40) ||
      !Number.isInteger(body.sizeBytes) ||
      (body.sizeBytes as number) < 1 ||
      (body.sizeBytes as number) > MAX_IMAGE_BYTES ||
      !safeString(body.consentVersion, 80)) {
    return jsonError("Invalid snack image upload request", 400);
  }

  // Both gates must be explicitly enabled by the product owner. The consent
  // version must match the exact approved disclosure configured server-side.
  if (process.env.SANCTOS_EXTERNAL_AI_APPROVED !== "true" ||
      process.env.SANCTOS_SNACK_IMAGE_AI_APPROVED !== "true" ||
      !process.env.SANCTOS_SNACK_IMAGE_CONSENT_VERSION ||
      body.consentVersion !== process.env.SANCTOS_SNACK_IMAGE_CONSENT_VERSION) {
    return jsonError("Snack image processing is not yet approved for use.", 503);
  }

  const contentType = body.contentType as string;
  if (!ALLOWED_TYPES.has(contentType)) {
    return jsonError("Use a JPEG, PNG or WebP image.", 415);
  }

  const bucket = process.env.SANCTOS_SNACK_IMAGE_BUCKET;
  if (!bucket || !/^[a-z0-9][a-z0-9_-]{1,62}$/.test(bucket)) {
    return jsonError("Snack image storage is not configured.", 503);
  }

  const extension = EXTENSIONS[contentType];
  const path = `${auth.user.id}/${crypto.randomUUID()}/${body.slot}.${extension}`;
  const { data, error } = await auth.supabase.storage
    .from(bucket)
    .createSignedUploadUrl(path, { upsert: false });

  if (error || !data?.token || !data?.path) {
    return jsonError("Secure image upload is temporarily unavailable.", 503);
  }

  return Response.json({
    path: data.path,
    token: data.token,
    contentType,
    maxBytes: MAX_IMAGE_BYTES,
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}

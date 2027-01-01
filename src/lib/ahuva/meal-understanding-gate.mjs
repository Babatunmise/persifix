export function isAhuvaMealUnderstandingEnabled(env = {}) {
  if (env.SANCTOS_EXTERNAL_AI_APPROVED !== "true") return false;

  if (env.VERCEL_ENV === "preview") {
    return env.SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED === "true";
  }

  if (env.VERCEL_ENV === "production") {
    return env.SANCTOS_AHUVA_COOKING_AI_PRODUCTION_APPROVED === "true";
  }

  return false;
}

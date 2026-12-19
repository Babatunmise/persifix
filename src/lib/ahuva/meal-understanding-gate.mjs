export function isAhuvaMealUnderstandingEnabled(env = {}) {
  return env.VERCEL_ENV === "preview" &&
    env.SANCTOS_EXTERNAL_AI_APPROVED === "true" &&
    env.SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED === "true";
}

/**
 * The cooking assistant may call an external provider only in an explicitly
 * approved Preview with both the global external-AI gate and the feature gate open.
 * @param {Record<string, string | undefined> | null | undefined} env
 */
export function isAhuvaCookingAssistEnabled(env) {
  return env?.VERCEL_ENV === "preview" &&
    env?.SANCTOS_EXTERNAL_AI_APPROVED === "true" &&
    env?.SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED === "true";
}

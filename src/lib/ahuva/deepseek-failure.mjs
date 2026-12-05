export type DeepSeekFailureCategory =
  | "authentication"
  | "billing"
  | "rate_limit"
  | "content_review"
  | "provider_unavailable"
  | "provider_rejected";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Classifies provider failures without retaining or exposing request content. */
export function classifyDeepSeekFailure(status: number, payload: unknown): DeepSeekFailureCategory {
  const error = isRecord(payload) && isRecord(payload.error) ? payload.error : null;
  const code = typeof error?.code === "string" ? error.code.toLowerCase() : "";
  const message = typeof error?.message === "string" ? error.message.toLowerCase() : "";
  const detail = code + " " + message;

  if (status === 401 || status === 403) return "authentication";
  if (status === 402 || /insufficient[_ ]balance|payment required|balance too low/.test(detail)) return "billing";
  if (status === 429) return "rate_limit";
  if (status === 400 && /content[_ ]exists[_ ]risk|content exists risk/.test(detail)) return "content_review";
  if (status >= 500) return "provider_unavailable";
  return "provider_rejected";
}

export function deepSeekFailureMessage(category: DeepSeekFailureCategory): string {
  switch (category) {
    case "authentication":
      return "Ahuva's AI connection needs attention. Please try again later.";
    case "billing":
    case "provider_unavailable":
      return "Ahuva's understanding service is temporarily unavailable. Your meal details are still here.";
    case "rate_limit":
      return "Ahuva is busy right now. Please try again in a moment.";
    case "content_review":
      return "Ahuva couldn't process that wording. Try entering only the dish names, without personal or health details.";
    default:
      return "Ahuva couldn't process this meal just now. Please try again.";
  }
}

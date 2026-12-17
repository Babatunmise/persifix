/** @typedef {"authentication"|"billing"|"rate_limit"|"content_review"|"provider_unavailable"|"provider_rejected"} DeepSeekFailureCategory */

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Classifies provider failures without retaining or exposing request content. */
export function classifyDeepSeekFailure(status, payload) {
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

/**
 * Converts the provider's free-text error into a fixed diagnostic enum.
 * Never return, store, or log the provider message itself: it may echo user input.
 */
export function classifyDeepSeekProviderMessage(value) {
  if (typeof value !== "string") return "unclassified_provider_rejection";
  const message = value.toLowerCase();

  if (/model.{0,40}(not found|does not exist|unsupported|not supported|not available)|unknown model/.test(message)) {
    return "unsupported_model";
  }
  if (/response[_ ]format|json[_ ]object|json mode/.test(message)) {
    return "response_format_rejected";
  }
  if (/safety[_ ]check|safety check/.test(message)) {
    return "safety_parameter_rejected";
  }
  if (/user[_ ]id|user id/.test(message)) {
    return "user_id_rejected";
  }
  if (/context length|maximum context|too many tokens|token limit/.test(message)) {
    return "context_length_exceeded";
  }
  if (/invalid[_ ](parameter|field|argument)|unknown parameter|unrecognized.{0,20}parameter|extra fields not permitted/.test(message)) {
    return "invalid_parameter";
  }
  if (/content[_ ]exists[_ ]risk|content exists risk/.test(message)) {
    return "content_review";
  }
  return "unclassified_provider_rejection";
}

/** @param {DeepSeekFailureCategory} category */
export function deepSeekFailureMessage(category) {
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

/**
 * Return only short, allowlisted provider diagnostic identifiers.
 * Provider message text and arbitrary values must never enter application logs.
 * @param {unknown} value
 */
export function safeProviderDiagnosticField(value) {
  if (typeof value !== "string") return "unavailable";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 64 || !/^[a-zA-Z0-9_.:-]+$/.test(trimmed)) {
    return "unavailable";
  }
  return trimmed;
}

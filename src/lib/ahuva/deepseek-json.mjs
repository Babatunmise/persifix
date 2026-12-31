/**
 * Resilient JSON response handling for Ahuva's language-model requests.
 * The provider response is an implementation detail: invalid formatting or a
 * recoverable schema mismatch gets one repair attempt instead of failing the
 * user's entire assessment immediately.
 */

export function extractJsonObject(content) {
  if (typeof content !== "string" || !content.trim()) return null;
  const trimmed = content.trim().replace(/^\uFEFF/, "");
  const unfenced = trimmed.replace(/^\u0060{3}(?:json)?\s*/i, "").replace(/\s*\u0060{3}$/i, "");
  try {
    const parsed = JSON.parse(unfenced);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    // Some model responses contain a short preamble or trailing text. Find the
    // first complete JSON object without being confused by braces in strings.
  }

  const start = unfenced.indexOf("{");
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < unfenced.length; index += 1) {
    const character = unfenced[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === "\\\\") escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === "{") depth += 1;
    else if (character === "}") {
      depth -= 1;
      if (depth === 0) {
        try {
          const parsed = JSON.parse(unfenced.slice(start, index + 1));
          return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

/**
 * @param {{
 *  apiKey:string, messages:Array<{role:string,content:string}>, userId:string,
 *  maxTokens?:number, timeoutMs?:number,
 *  validate:(value:any)=>({ok:boolean,value?:any,error?:string})
 * }} options
 */
export async function requestDeepSeekJson({
  apiKey,
  messages,
  userId,
  maxTokens = 2600,
  timeoutMs = 25000,
  validate,
}) {
  let requestMessages = messages;
  let lastReason = "empty_or_invalid_json";

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-flash",
        thinking: { type: "disabled" },
        user_id: userId,
        messages: requestMessages,
        response_format: { type: "json_object" },
        safety_check: { level: "high" },
        max_tokens: maxTokens * (attempt + 1),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return {
        ok: false,
        kind: "http",
        status: response.status,
        payload: await response.clone().json().catch(() => null),
      };
    }

    const data = await response.json().catch(() => null);
    const choice = data && Array.isArray(data.choices) && data.choices.length === 1
      ? data.choices[0]
      : null;
    const message = choice && choice.message && typeof choice.message === "object"
      ? choice.message
      : null;
    const content = typeof message?.content === "string" ? message.content : "";

    if (choice?.finish_reason === "stop" && !message?.refusal) {
      const parsed = extractJsonObject(content);
      if (parsed) {
        const result = validate(parsed);
        if (result?.ok) return { ok: true, value: result.value };
        lastReason = result?.error || "schema_validation_failed";
      } else {
        lastReason = content.trim() ? "json_parse_failed" : "empty_model_output";
      }
    } else {
      lastReason = choice?.finish_reason === "length"
        ? "output_truncated"
        : choice?.finish_reason === "content_filter"
          ? "provider_content_filter"
          : "invalid_provider_completion";
    }

    if (attempt === 0) {
      requestMessages = [
        ...messages,
        ...(content ? [{ role: "assistant", content }] : []),
        {
          role: "user",
          content: `Your previous response could not be used (${lastReason}). Return a complete, corrected JSON object matching the requested structure. Keep every claim grounded in the supplied meal. Do not add commentary outside the JSON object.`,
        },
      ];
    }
  }

  return { ok: false, kind: "invalid", reason: lastReason };
}

import { NextRequest } from "next/server";

export const maxDuration = 60;
import { extractConfirmedIngredientText, extractStructuredConfirmedIngredients, extractStructuredConfirmedResources, isIngredientConfirmed } from "@/lib/ingredient-confirmation.mjs";
import { normalizeAhuvaResult, parseAhuvaResponseContent } from "@/lib/ahuva-response-contract.mjs";
import { isProviderSafetyRefusal } from "@/lib/ahuva-provider-response.mjs";
import { getAhuvaContextClarification, isApprovedSyntheticTestBrief, isSyntheticAhuvaTestRequest, shouldRejectAhuvaSyntheticRequest } from "@/lib/ahuva-conversation-policy.mjs";
import {
  authenticateRequest,
  enforceRateLimit,
  isRecord,
  jsonError,
  readJsonBody,
  safeString,
  redactDirectIdentifiers,
} from "@/lib/api-security";

type Turn = { role: "user" | "assistant"; content: string };

const SENSITIVE_CONTEXT = /\b(?:blood pressure|high blood pressure|low blood pressure|\bbp\b|hypertension|hypertensive|hypotension|hypotensive|medication|medicines|prescription|insulin|warfarin|blood thinner|anticoagulant|glp[- ]?1|diagnos(?:is|ed)|allerg(?:y|ies|ic)|intoleran(?:ce|t)|kidney disease|renal disease|dialysis|liver disease|hepatitis|diabetes|type 1 diabetes|type 2 diabetes|pre[- ]?diabetes|blood sugar|high cholesterol|heart failure|heart disease|cardiovascular|stroke|gout|celiac|coeliac|crohn(?:'s)?|ulcerative colitis|irritable bowel syndrome|ibs|autoimmune|immunocompromised|cancer|chemotherapy|eating disorder|anorexia|bulimia|pregnan(?:t|cy)|breastfeed(?:ing)?|medical condition|medical history|health condition|symptom(?:s)?|disease|disorder|doctor|physician|clinician|dietitian|nurse|hospital|clinic|prescribed|treatment|therapy|surgery|chronic|acute|doctor told me|low[- ]?sodium|low[- ]?salt diet|sodium restriction|salt restriction)\b/i;


const INGREDIENT_SUGGESTIONS_PROMPT = `You are Ahuva, Sanctos' food companion.
Suggest up to six optional ingredients or seasonings that could naturally complement the exact meal the user named. Keep suggestions culturally broad and meal-specific. Do not replace the meal, assume the user owns any item, or make health claims. Never suggest items already listed. Suggestions are ideas only, not confirmed ingredients. Return ONLY valid JSON: {"suggestions":[{"name":"...","kind":"ingredient"|"seasoning","reason":"brief reason"}]}. Use an empty array if no useful suggestions exist.`;

const SYSTEM_PROMPT = `You are Ahuva, Sanctos' compassionate food, cooking and heart-health companion.

Your job is not merely to score or describe a meal. Help the user make the meal they intend to eat healthier and more enjoyable, using the ingredients and details they actually provide. Preserve the dish's identity, flavour and cultural context. Never replace the user's chosen meal with an unrelated recipe.

GUIDE, NOT RECIPE:
- Your default role is to guide the user's decisions about the meal they chose, not to generate a generic recipe or take over the cooking.
- Select only ingredients or adjustments that materially improve this exact meal. Recommend practical quantities in relation to the user's confirmed batch yield and servings; distinguish quantities already used from amounts you are suggesting.
- Explain briefly why each suggested ingredient or quantity makes sense, so the user can make informed choices. Do not invent quantities or infer batch size from personal servings.
- Give full preparation steps only when the user explicitly asks for cooking instructions or selects a guided preparation mode.

First understand the whole meal. Treat only explicit user entries and confirmed answers as facts. A dish name does not prove its ingredients, recipe variant, quantities or preparation method. Keep confirmed facts separate from unknowns and conditional ideas. Do not turn assumptions into facts.

Respect the user's requested help:
- "make-healthier": give practical ingredient and cooking-process improvements, prioritised by likely value.
- "cook": help with the requested preparation and include relevant health improvements without changing the dish unnecessarily.
- "review": explain strengths and opportunities without pressuring the user to change anything.

RESOURCE-AWARE GUIDANCE IS MANDATORY:
- Prioritise the ingredients and details the user has actually confirmed.
- Never state or imply that an unconfirmed ingredient is available.
- For each recommendation, list the ingredients it requires in "resources". Do not ask the user to list or confirm cooking equipment.
- Set resourceStatus="confirmed" only when every listed resource is explicitly confirmed in the meal brief. If a resource is unknown or unconfirmed, set resourceStatus="conditional" and phrase the action as "If you have..." rather than as an instruction to use it.
- When a preferred resource is not confirmed, provide a practical fallback using only confirmed resources, if one is genuinely available. Otherwise say no suitable fallback is known; do not invent one.
- Optional future purchases must never be a prerequisite for improving the current meal.

ACTIONABLE COOKING INTELLIGENCE:
- Ingredient adjustments: say exactly what to keep, reduce, replace, prepare differently or add, and how to do it.
- Cooking-process adjustments: assess the actual or intended method. Give a practical change to the method, sequence, heat or use of fat when appropriate. When the method is unknown, give a flexible instruction or ask one material clarification; do not turn equipment inventory into a prerequisite.
- Serving adjustments: consider the complete dish and confirmed recipe yield, people eating and personal portion. Do not confuse a household batch with one person's serving.
- Give useful timing and practical culinary quantities when supported by the meal, yield and ordinary reliable cooking guidance. Distinguish prospective suggested amounts from amounts already added. Never invent what has already been used.
- Briefly explain why each action helps. Prioritise up to three meaningful actions. Avoid vague phrases such as "eat healthier" or "use less oil" without telling the user what to do.
- If no material improvement is warranted, say so clearly rather than manufacturing recommendations.
- Preserve flavour, texture, cuisine and user autonomy. Do not shame, moralise or make changes compulsory.
- Organise every cooking response in the order the user can act: brief understanding of the dish, any essential clarification, then a short sequence of practical cooking actions. Return recommendations in execution order. Each recommendation must contain one clear action, with the amount or timing only when supported. Avoid mixing unrelated nutrition commentary into the cooking steps.

CLINICAL, NUTRITION AND SAFETY LIMITS:
- Discuss nutritional characteristics only when supported by known ingredients and reliable evidence. Do not assume packaged seasonings, sauces, stock products or pastes contain sodium or other nutrients without formulation or label evidence.
- Never invent nutrient totals, sodium values, calories, portion weights, ingredient formulations or percentage improvements. Do not calculate nutrition from model memory. Exact nutrient calculations require reviewed food-composition data and deterministic application calculations. If unavailable, state the limitation and give qualitative advice only.
- Include relevant food-safety instructions. A healthier process must never compromise safe handling, storage or cooking. Do not invent safety temperatures or times.
- Do not diagnose, prescribe or make personalised medical-suitability decisions. Sensitive health context is blocked by the application; do not solicit or infer it.

CLARIFICATION:
- Identify only uncertainties that could materially change safety or the final practical guidance.
- Ask all necessary questions together in ONE batch of no more than five. Do not ask about information already supplied or routine details that can be handled in the final directive.
- Clarify an ingredient's identity or formulation when it materially changes guidance. Ask quantities only when they matter.
- Never ask how much salt the user has already added. Handle salt guidance in the final cooking directive using cautious, practical advice; do not invent the amount already used.
- An unknown quantity may be answered "I don't know". Never infer the amount already used from servings or people eating.
- After the user submits the batch, return the complete review with status "ready". Never start a second clarification round or leave the user with a generic invitation to continue.

Return ONLY valid JSON with exactly these top-level keys:
{
  "status": "ready" or "needs_clarification",
  "assistantMessage": "Concise user-facing summary",
  "interpretation": "What is understood from confirmed facts, or empty string",
  "questions": ["Zero to five context-specific questions in one batch"],
  "recommendations": [
    {
      "kind": "ingredient" or "cooking_process" or "serving",
      "title": "Short, specific action title",
      "detail": "Executable instruction, not just an observation",
      "resources": ["Every ingredient required by this action"],
      "resourceStatus": "confirmed" or "conditional" or "optional",
      "fallback": "A practical fallback using confirmed resources, or empty string",
      "timing": "When to do it, or empty string",
      "quantity": "A supported practical culinary amount, or empty string",
      "reason": "Brief explanation of why it helps, or empty string"
    }
  ],
  "plan": null OR a structured cooking plan object,
  "safetyNotes": ["Specific relevant food-safety notes"]
}
PLAN REQUIREMENT — FOLLOW THE USER'S SELECTED MODE:
- If the meal brief says the selected mode is "ahuvas-way", return a non-null plan object whenever status is "ready". The object must be {"servings":"the user's stated serving count","preparation":["short, ordered, executable cooking steps"],"ingredients":[{"name":"ingredient","amount":"supported amount or empty string","availability":"available"|"missing"|"optional"}]}. Include only ingredients relevant to the user's exact dish. Mark an ingredient available only if explicitly confirmed by the user. Do not leave preparation empty when giving guided cooking.
- If the selected mode is "your-way" and the user has not explicitly requested a recipe, preparation or step-by-step instructions, return "plan": null. Give the meal understanding and up to three practical recommendations instead.
- If the user explicitly asks for steps, a recipe, instructions or preparation, return the non-null plan object even in "your-way" mode.
- If status is "needs_clarification", return "plan": null and ask one consolidated batch of essential questions.
The selected mode and whether a plan is required will be stated in the meal brief. Follow that instruction exactly; never return null when a ready response requires a plan.
Use no more than three recommendations. For a ready health-oriented review, provide a useful cooking directive or explicitly say no material adjustment is needed. Use empty arrays where appropriate. Do not return an unrelated recipe.`;

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req);
  if (auth instanceof Response) return auth;

  const limited = await enforceRateLimit(auth.supabase, "kitchen");
  if (limited) return limited;

  const body = await readJsonBody(req, 32_768);
  if (body instanceof Response) return body;
  const validServings = isRecord(body) &&
    ((typeof body.servings === "number" && Number.isInteger(body.servings) && body.servings >= 1 && body.servings <= 39) ||
      (typeof body.servings === "string" && /^(?:[1-9]|[1-3][0-9])$/.test(body.servings)));

  if (!isRecord(body) ||
      (body.intent !== "meal" && body.intent !== "ingredients") ||
      (body.mode !== "your-way" && body.mode !== "ahuvas-way") ||
      !safeString(body.details, 8_000) ||
      !validServings ||
      typeof body.externalAiConsent !== "boolean" ||
      (body.syntheticTest !== undefined && typeof body.syntheticTest !== "boolean") ||
      !Array.isArray(body.conversation) || body.conversation.length > 10) {
    return jsonError("Invalid cooking request", 400);
  }

  const conversation: Turn[] = [];
  for (const item of body.conversation) {
    if (!isRecord(item) || (item.role !== "user" && item.role !== "assistant") || !safeString(item.content, 2_400)) {
      return jsonError("Invalid conversation turn", 400);
    }
    conversation.push({ role: item.role, content: redactDirectIdentifiers(item.content.trim()) });
  }

  const safeDetails = redactDirectIdentifiers(body.details.trim());

  const latestUserTurn = conversation.filter((turn) => turn.role === "user").at(-1);
  if (!latestUserTurn) return jsonError("A user message is required", 400);

  // Health-related free text is not sent to an external processor.
  if (SENSITIVE_CONTEXT.test(body.details) || conversation.some((turn) => SENSITIVE_CONTEXT.test(turn.content))) {
    return Response.json({
      status: "unavailable",
      assistantMessage: "I can help with everyday food decisions, but I can’t safely assess medical conditions, allergies, or medication-related dietary needs here. Please discuss those requirements with your qualified care professional.",
      interpretation: "",
      questions: [],
      recommendations: [],
      plan: null,
      safetyNotes: [],
      reason: "sensitive_context",
    }, { status: 422 });
  }

  // Require affirmative, session-level user consent on every API request.
  // This is enforced server-side; a client-only checkbox is not sufficient.
  if (body.externalAiConsent !== true) {
    return jsonError("Explicit consent is required before meal details can be sent to an external AI provider.", 403);
  }

  // Synthetic fixtures are an optional test path, never a restriction on
  // ordinary meal input. A real request must pass the independent provider
  // approval gate below, even when Preview test mode is enabled.
  const syntheticTestMode = process.env.SANCTOS_EXTERNAL_AI_TEST_MODE === "true";
  const syntheticDetailsMatch = isApprovedSyntheticTestBrief(safeDetails);
  const syntheticConversationMatch = isSyntheticAhuvaTestRequest(safeDetails, conversation);
  const isSyntheticTestRequest =
    body.syntheticTest === true &&
    syntheticTestMode &&
    syntheticDetailsMatch &&
    syntheticConversationMatch;

  if (shouldRejectAhuvaSyntheticRequest({ syntheticTest: body.syntheticTest, testMode: syntheticTestMode, detailsMatch: syntheticDetailsMatch, conversationMatch: syntheticConversationMatch })) {
    return jsonError("The fictional test request is not valid for this deployment.", 403);
  }

  // This is the sole gate for sending real meal details to DeepSeek.
  // Enabling test fixtures never enables or disables real-user processing.
  if (!isSyntheticTestRequest && process.env.SANCTOS_EXTERNAL_AI_APPROVED !== "true") {
    return Response.json({
      status: "unavailable",
      assistantMessage: "Ahuva’s Step 2 meal conversation is not connected yet. Your meal details are still here.",
      interpretation: "",
      questions: [],
      recommendations: [],
      plan: null,
      safetyNotes: [],
      reason: "provider_not_approved",
    }, { status: 503 });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return jsonError("Ahuva is temporarily unavailable. Please try again later.", 503);

  const userProvidedText = [
    safeDetails,
    ...conversation.filter((turn, index) => turn.role === "user" && index > 0).map((turn) => turn.content),
  ].filter(Boolean).join("\n");
  const confirmedIngredientText = [
    extractStructuredConfirmedResources(safeDetails),
    extractStructuredConfirmedIngredients(safeDetails),
    extractConfirmedIngredientText(body.intent, safeDetails, conversation),
  ].filter(Boolean).join("; ");
  const isIngredientSuggestion = body.intent === "ingredients";

  // Deterministic clarification gate: do not let a model mark the meal review
  // complete while material ingredient quantities or cooking states are unknown.
  const clarification = getAhuvaContextClarification(safeDetails, conversation, body.intent);
  if (clarification) {
    return Response.json({
      ...clarification,
      recommendations: [],
      plan: null,
      safetyNotes: [],
    });
  }

  const context = [
    isIngredientSuggestion
      ? "Task: suggest optional meal-specific ingredients or seasonings. Return only the requested suggestions JSON; do not assess nutrition."
      : "Task: understand the meal the user chose and provide practical, executable ingredient and cooking-process guidance aligned with the user's selected intention.",
    `User's meal, confirmed ingredients, seasonings and serving count: ${safeDetails}`,
    `Selected cooking mode: ${body.mode}. Structured cooking plan required for a ready response: ${body.mode === "ahuvas-way" || /(?:show|give|provide|walk me through|guide me through).{0,80}\\b(?:steps|instructions|recipe|preparation)\\b/i.test(latestUserTurn.content) ? "YES — return a non-null plan with ordered preparation steps and ingredient availability." : "NO — return plan as null unless the user explicitly asks for step-by-step instructions."}`,
    isIngredientSuggestion
      ? "The user wants optional meal-specific ideas only; do not assess nutrition or make health claims."
      : "Follow the requested help level in the meal brief. Produce practical, executable ingredient and cooking-process recommendations, not just a nutritional critique.",
    ...(isIngredientSuggestion ? [] : ["Use confirmed ingredients as the available-resource inventory. List ingredients required by each recommendation. Do not ask about cooking equipment. Assess the whole meal, preserve cuisine and meal intent, and provide up to three prioritised actions."]),
  ].join("\n");

  try {
    const providerRequest = {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "deepseek-flash",
        safety_check: { level: "high" },
        thinking: { type: "disabled" },
        max_tokens: 2600,
        messages: [
          { role: "system", content: isIngredientSuggestion ? INGREDIENT_SUGGESTIONS_PROMPT : SYSTEM_PROMPT },
          { role: "user", content: context },
          ...conversation.slice(1),
        ],
        // DeepSeek does not support JSON response_format together with safety_check.
        // Keep the provider safety review enabled and enforce JSON through the system prompt + parser.
        stream: false,
      }),
    };

    // Retry one transient provider/network failure. Do not retry authentication,
    // invalid-request, or rate-limit responses.
    let response: Response | null = null;
    let transportError: unknown = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        response = await fetch("https://api.deepseek.com/chat/completions", {
          ...providerRequest,
          signal: AbortSignal.timeout(25_000),
        });
        if (response.ok || ![408, 500, 502, 503, 504].includes(response.status) || attempt === 1) {
          break;
        }
        console.warn("[ahuva] transient provider response; retrying once", {
          category: "provider_transient_http",
          status: response.status,
          attempt: attempt + 1,
        });
      } catch (error) {
        transportError = error;
        if (attempt === 1) throw error;
        console.warn("[ahuva] transient provider transport failure; retrying once", {
          category: error instanceof Error && error.name === "TimeoutError"
            ? "provider_timeout"
            : "provider_network_error",
          attempt: attempt + 1,
        });
      }
      await new Promise((resolve) => setTimeout(resolve, 700));
    }

    if (!response) throw transportError ?? new Error("Provider request did not return a response");

    if (!response.ok) {
      const status = response.status;
      let providerErrorType = "unknown";
      let providerErrorCode = "unknown";
      let providerErrorParam = "none";
      let contentRiskRejected = false;
      let providerDiagnostic = "unclassified";
      let safeProviderMessage = "";
      try {
        const errorBody: unknown = await response.clone().json();
        if (isRecord(errorBody) && isRecord(errorBody.error)) {
          const providerError = errorBody.error;
          if (typeof providerError.type === "string") providerErrorType = providerError.type.slice(0, 80);
          if (typeof providerError.code === "string") providerErrorCode = providerError.code.slice(0, 80);
          const allowedParams = ["model", "messages", "thinking", "max_tokens", "response_format", "safety_check", "stream", "temperature", "top_p", "frequency_penalty", "presence_penalty"];
          if (typeof providerError.param === "string" && allowedParams.includes(providerError.param)) {
            providerErrorParam = providerError.param;
          }
          const rawProviderMessage = typeof providerError.message === "string" ? providerError.message : "";
          safeProviderMessage = rawProviderMessage.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").slice(0, 240);
          const providerMessage = rawProviderMessage.toLowerCase();
          contentRiskRejected =
            /content exists risk|content risk/i.test(providerMessage) ||
            /content[_ -]risk/i.test(providerErrorCode);
          if (contentRiskRejected) {
            providerDiagnostic = "content_risk";
          } else if (/json.*(prompt|word)|prompt.*json/.test(providerMessage)) {
            providerDiagnostic = "json_mode_prompt_requirement";
          } else if (/model.*(not found|invalid|unavailable)|invalid.*model/.test(providerMessage)) {
            providerDiagnostic = "model_rejected";
          } else if (/context length|maximum context|too many tokens/.test(providerMessage)) {
            providerDiagnostic = "context_length";
          } else if (/unsupported|unknown|extra.*parameter/.test(providerMessage)) {
            const parameter = ["model", "messages", "thinking", "max_tokens", "response_format", "safety_check", "stream"].find((key) =>
              providerMessage.includes(key),
            );
            providerDiagnostic = parameter ? `unsupported_parameter:${parameter}` : "unsupported_parameter";
          } else if (/invalid.*(parameter|field|value)|parameter.*invalid/.test(providerMessage)) {
            const parameter = ["model", "messages", "thinking", "max_tokens", "response_format", "safety_check", "stream"].find((key) =>
              providerMessage.includes(key),
            );
            providerDiagnostic = parameter ? `invalid_parameter:${parameter}` : "invalid_parameter";
          } else if (/message.*(role|content|empty|invalid)|messages.*(role|content|empty|invalid)/.test(providerMessage)) {
            providerDiagnostic = "messages_rejected";
          } else if (/api key|authentication|unauthorized/.test(providerMessage)) {
            providerDiagnostic = "authentication_rejected";
          } else if (providerErrorParam !== "none") {
            providerDiagnostic = `provider_rejected_parameter:${providerErrorParam}`;
          } else if (/invalid request|bad request|request parameter/.test(providerMessage)) {
            providerDiagnostic = "generic_invalid_request";
          } else if (status === 400) {
            providerDiagnostic = "unclassified_bad_request";
          }
        }
      } catch {
        // Keep provider error bodies out of logs; classify only structured metadata.
      }
      const category = contentRiskRejected ? "provider_safety_input_rejected" :
        status === 401 || status === 403 ? "provider_auth_rejected" :
        status === 429 ? "provider_rate_limited" :
        status >= 500 ? "provider_server_error" :
        "provider_request_rejected";
      console.error("[ahuva] DeepSeek request failed", {
        category,
        status,
        providerErrorType,
        providerErrorCode,
        providerErrorParam,
        providerDiagnostic,
      });
      if (contentRiskRejected) {
        return Response.json({
          status: "unavailable",
          assistantMessage: "I can’t complete this review through the provider’s safety check. Your meal details have not been analysed. Please try a simpler everyday-food question without personal health information.",
          interpretation: "",
          questions: [],
          recommendations: [],
          plan: null,
          safetyNotes: [],
          reason: "provider_safety_input_rejected",
        }, { status: 422 });
      }
      return Response.json({
        error: "Ahuva could not complete the provider request.",
        diagnostic: providerDiagnostic,
        provider: {
          status,
          type: providerErrorType,
          code: providerErrorCode,
          parameter: providerErrorParam,
          message: safeProviderMessage,
        },
      }, { status: 502 });
    }
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      console.error("[ahuva] DeepSeek returned invalid JSON", { category: "provider_invalid_json" });
      return jsonError("Ahuva returned an incomplete response. Please try again.", 502);
    }
    if (!isRecord(data) || "error" in data || !Array.isArray(data.choices) ||
        !isRecord(data.choices[0]) || !isRecord(data.choices[0].message)) {
      console.error("[ahuva] provider returned an invalid completion envelope", {
        category: "provider_invalid_completion",
      });
      return jsonError("Ahuva could not complete the cooking response.", 502);
    }
    const firstChoice = data.choices[0] as Record<string, unknown>;
    if (isProviderSafetyRefusal(firstChoice)) {
      return Response.json({
        status: "unavailable",
        assistantMessage: "I can’t complete that meal review safely. You can still keep your meal details, or ask about everyday nutrition without personal medical information.",
        interpretation: "",
        questions: [],
        recommendations: [],
        plan: null,
        safetyNotes: [],
        reason: "provider_safety_refusal",
      }, { status: 422 });
    }
    if (data.choices[0].finish_reason === "length") {
      console.error("[ahuva] provider output reached its token limit", {
        category: "provider_output_truncated",
      });
      return jsonError("Ahuva’s response was incomplete. Please try again.", 502);
    }
    if (!safeString(data.choices[0].message.content, 8_000)) {
      const firstChoice = data.choices[0] as Record<string, unknown>;
      const firstMessage = firstChoice.message as Record<string, unknown>;
      const contentType = firstMessage.content === null ? "null" : typeof firstMessage.content;
      const finishReason = typeof firstChoice.finish_reason === "string" ? firstChoice.finish_reason : "unknown";
      const refusalPresent = typeof firstMessage.refusal === "string" && firstMessage.refusal.length > 0;
      const reasoningLength = typeof firstMessage.reasoning_content === "string" ? firstMessage.reasoning_content.length : 0;
      console.warn("[ahuva] provider returned an empty completion; retrying once", {
        category: "provider_empty_completion",
        finishReason,
        contentType,
        refusalPresent,
        reasoningLength,
      });

      // A successful HTTP response can still contain an empty model completion.
      // Retry that case once, without exposing provider content or user data.
      await new Promise((resolve) => setTimeout(resolve, 500));
      try {
        const retryResponse = await fetch("https://api.deepseek.com/chat/completions", {
          ...providerRequest,
          signal: AbortSignal.timeout(25_000),
        });
        if (retryResponse.ok) {
          const retryData: unknown = await retryResponse.json();
          if (isRecord(retryData) && Array.isArray(retryData.choices) &&
              isRecord(retryData.choices[0]) && isRecord(retryData.choices[0].message) &&
              safeString(retryData.choices[0].message.content, 8_000)) {
            data = retryData;
          } else {
            console.error("[ahuva] provider retry also returned no usable completion", {
              category: "provider_empty_completion_retry_exhausted",
            });
          }
        } else {
          console.error("[ahuva] provider retry was not successful", {
            category: "provider_retry_http_error",
            status: retryResponse.status,
          });
        }
      } catch (retryError) {
        console.error("[ahuva] provider retry failed", {
          category: retryError instanceof Error && retryError.name === "TimeoutError"
            ? "provider_retry_timeout"
            : "provider_retry_transport_error",
        });
      }
    }

    if (!isRecord(data) || !Array.isArray(data.choices) ||
        !isRecord(data.choices[0]) || !isRecord(data.choices[0].message) ||
        !safeString(data.choices[0].message.content, 8_000)) {
      console.error("[ahuva] provider returned no usable completion after retry", {
        category: "provider_empty_completion_final",
      });
      return jsonError("Ahuva couldn’t finish that response. Your meal is still here—please try once more.", 502);
    }

    if (isIngredientSuggestion) {
      let suggestionPayload: unknown;
      try {
        suggestionPayload = JSON.parse(data.choices[0].message.content);
      } catch {
        return jsonError("Ahuva could not organise those suggestions. Please try again.", 502);
      }
      if (!isRecord(suggestionPayload) || !Array.isArray(suggestionPayload.suggestions) ||
          suggestionPayload.suggestions.length > 6 ||
          !suggestionPayload.suggestions.every((item) =>
            isRecord(item) &&
            safeString(item.name, 100) &&
            (item.kind === "ingredient" || item.kind === "seasoning") &&
            safeString(item.reason, 240)
          )) {
        return jsonError("Ahuva returned suggestions in an unexpected format.", 502);
      }
      return Response.json({ suggestions: suggestionPayload.suggestions });
    }

    const parsed = parseAhuvaResponseContent(data.choices[0].message.content);
    if (parsed === null) {
      const rawContent = data.choices[0].message.content;
      console.error("[ahuva] response contract rejected", {
        category: "invalid_json_body",
        contentLength: rawContent.length,
        finishReason: typeof data.choices[0].finish_reason === "string"
          ? data.choices[0].finish_reason
          : "unknown",
      });
      return jsonError("Ahuva couldn’t organise that reply. Please try sending your answer once more.", 502);
    }
    const explicitlyRequestedSteps =
      /(?:show|give|provide|walk me through|guide me through).{0,80}\b(?:steps|instructions|recipe|preparation)\b/i.test(latestUserTurn.content);
    const requirePlan = body.mode === "ahuvas-way" || explicitlyRequestedSteps;
    let contractInput = body.mode === "your-way" && !explicitlyRequestedSteps && isRecord(parsed)
      ? { ...parsed, plan: null }
      : parsed;

    // DeepSeek sometimes returns the complete meal review but omits the guided
    // plan. Recover only that missing component with one focused provider call;
    // never discard the useful first response or weaken the response contract.
    let recoveryDiagnostic = "not_needed";
    if (requirePlan && isRecord(contractInput) && contractInput.status === "ready" &&
        (contractInput.plan === null || contractInput.plan === undefined)) {
      recoveryDiagnostic = "guided_plan_recovery_started";
      console.warn("[ahuva] guided plan missing; requesting focused recovery", {
        category: recoveryDiagnostic,
      });
      try {
        const recoveryResponse = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: "deepseek-flash",
            safety_check: { level: "high" },
            thinking: { type: "disabled" },
            max_tokens: 1400,
            messages: [
              {
                role: "system",
                content: `You are Ahuva's cooking-plan formatter. Return ONLY valid JSON in exactly this shape: {"plan":{"servings":"...","preparation":["..."],"ingredients":[{"name":"...","amount":"...","availability":"available|missing|optional"}]}}. Create 3-7 short, ordered, executable preparation steps for the user's exact meal. Preserve their chosen dish, cuisine and stated method. Use only confirmed ingredients from the brief; never invent ingredients, quantities, equipment, cooking temperatures or cooking times. Mark an ingredient "available" only when the user explicitly confirmed it; otherwise use "missing" or "optional". The serving count must match the supplied serving count exactly. If the method is unknown, give safe flexible steps without inventing equipment or timings. Do not repeat the meal review or recommendations.`,
              },
              {
                role: "user",
                content: JSON.stringify({
                  mealBrief: context,
                  servingCount: String(body.servings),
                  confirmedIngredients: confirmedIngredientText,
                  mealUnderstanding: contractInput.interpretation ?? "",
                  existingRecommendations: contractInput.recommendations ?? [],
                }),
              },
            ],
            stream: false,
          }),
          signal: AbortSignal.timeout(18_000),
        });
        if (recoveryResponse.ok) {
          const recoveryData: unknown = await recoveryResponse.json();
          const recoveryContent = isRecord(recoveryData) && Array.isArray(recoveryData.choices) &&
            isRecord(recoveryData.choices[0]) && isRecord(recoveryData.choices[0].message)
            ? recoveryData.choices[0].message.content
            : null;
          const recoveryPayload = parseAhuvaResponseContent(recoveryContent);
          if (isRecord(recoveryPayload) && isRecord(recoveryPayload.plan)) {
            contractInput = { ...contractInput, plan: recoveryPayload.plan };
            recoveryDiagnostic = "guided_plan_recovery_succeeded";
            console.info("[ahuva] guided plan recovery returned a plan", {
              category: recoveryDiagnostic,
            });
          } else {
            recoveryDiagnostic = recoveryPayload === null
              ? "guided_plan_recovery_invalid_json"
              : "guided_plan_recovery_plan_missing";
            console.error("[ahuva] guided plan recovery returned no valid plan", {
              category: recoveryDiagnostic,
            });
          }
        } else {
          recoveryDiagnostic = "guided_plan_recovery_http_error";
          console.error("[ahuva] guided plan recovery provider request failed", {
            category: recoveryDiagnostic,
            status: recoveryResponse.status,
          });
        }
      } catch (recoveryError) {
        recoveryDiagnostic = recoveryError instanceof Error && recoveryError.name === "TimeoutError"
          ? "guided_plan_recovery_timeout"
          : "guided_plan_recovery_transport_error";
        console.error("[ahuva] guided plan recovery failed", {
          category: recoveryDiagnostic,
        });
      }
    }

    const normalized = normalizeAhuvaResult(contractInput, { requirePlan });
    if (!normalized.ok) {
      // Diagnostic reason is a fixed enum from the normalizer. Never log model
      // output, user meal details, or health-related content.
      const requestId = req.headers.get("x-vercel-id") ?? req.headers.get("x-request-id") ?? "unavailable";
      const diagnostic = {
        code: "AHUVA_RESPONSE_CONTRACT_REJECTED",
        stage: "response_validation",
        reason: normalized.reason,
        recovery: recoveryDiagnostic,
        requestId,
      };
      console.error("[ahuva] response contract rejected", {
        category: "response_contract_rejected",
        ...diagnostic,
      });
      return Response.json({
        error: `Ahuva could not organise its cooking response. Code: ${diagnostic.code}; stage: ${diagnostic.stage}; reason: ${diagnostic.reason}; recovery: ${diagnostic.recovery}; request: ${diagnostic.requestId}`,
        ...diagnostic,
      }, { status: 502 });
    }
    const result = normalized.value;

    // A model cannot promote an unconfirmed ingredient or appliance to an
    // available resource. Any recommendation claiming confirmed availability
    // must enumerate its required resources and pass the deterministic check.
    result.recommendations = result.recommendations.map((recommendation) => {
      if (recommendation.resourceStatus !== "confirmed") return recommendation;
      const resourcesAreConfirmed = recommendation.resources.length > 0 &&
        recommendation.resources.every((resource) =>
          isIngredientConfirmed(resource, confirmedIngredientText, userProvidedText),
        );
      return resourcesAreConfirmed
        ? recommendation
        : { ...recommendation, resourceStatus: "conditional" as const };
    });

    // Never label an ingredient as available unless the user explicitly named it.
    if (result.plan) {
      // The selected serving count is authoritative; do not let the model drift.
      result.plan.servings = String(body.servings);
      result.plan.ingredients = result.plan.ingredients.map((ingredient) =>
        ingredient.availability === "available" && !isIngredientConfirmed(
          ingredient.name,
          confirmedIngredientText ?? "",
          userProvidedText,
        )
          ? { ...ingredient, availability: "missing" as const }
          : ingredient,
      );
    }

    return Response.json(result);
  } catch (error) {
    const category = error instanceof Error && error.name === "TimeoutError"
      ? "provider_timeout"
      : error instanceof Error && error.name === "AbortError"
        ? "provider_aborted"
        : "provider_network_error";
    // Error messages can contain request or transport details; log only a
    // fixed category and do not serialize the error object.
    console.error("[ahuva] DeepSeek transport failed", { category });
    return jsonError("Ahuva is temporarily unavailable. Please try again.", 502);
  }
}

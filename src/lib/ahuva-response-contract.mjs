const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isTextArray = (value, maxItems, maxLength) =>
  Array.isArray(value) && value.length <= maxItems && value.every((item) => isText(item, maxLength));

/**
 * @typedef {{status: "ready" | "needs_clarification", assistantMessage: string, interpretation: string, questions: string[], recommendations: {kind: "ingredient" | "cooking_process" | "serving", title: string, detail: string, resources: string[], resourceStatus: "confirmed" | "conditional" | "optional", fallback: string, timing: string, quantity: string, reason: string}[], plan: null | {servings: string, preparation: string[], ingredients: {name: string, amount: string, availability: "available" | "missing" | "optional"}[]}, safetyNotes: string[]}} NormalizedAhuvaResult
 *
 * Converts a provider response into Ahuva's stable UI contract.
 * Essential fields fail closed. Malformed optional recommendations are discarded
 * as a group so formatting drift cannot erase an otherwise valid meal review.
 * The caller must still apply serving-count and confirmed-inventory safeguards.
 *
 * @param {unknown} value
 * @param {{requirePlan?: boolean}} [options]
 * @returns {{ok: true, value: NormalizedAhuvaResult} | {ok: false, reason: string}}
 */
export function normalizeAhuvaResult(value, options = {}) {
  if (!isRecord(value)) return { ok: false, reason: "root_not_object" };
  if (value.status !== "ready" && value.status !== "needs_clarification") {
    return { ok: false, reason: "invalid_status" };
  }
  if (!isText(value.assistantMessage, 1200)) {
    return { ok: false, reason: "invalid_assistant_message" };
  }

  const interpretation = value.interpretation === undefined ? "" : value.interpretation;
  if (typeof interpretation !== "string" || interpretation.length > 1200) {
    return { ok: false, reason: "invalid_interpretation" };
  }

  const questions = value.questions === undefined ? [] : value.questions;
  if (!isTextArray(questions, 5, 300)) return { ok: false, reason: "invalid_questions" };
  if (value.status === "needs_clarification" && (questions.length < 1 || questions.length > 5)) {
    return { ok: false, reason: "clarification_batch_required" };
  }

  const rawRecommendations = value.recommendations === undefined ? [] : value.recommendations;
  const recommendationsAreValid =
    Array.isArray(rawRecommendations) &&
    rawRecommendations.length <= 3 &&
    rawRecommendations.every((item) =>
      isRecord(item) && isText(item.title, 120) && isText(item.detail, 400)
    );
  const recommendations = recommendationsAreValid
    ? rawRecommendations.map((item) => {
        const kind = ["ingredient", "cooking_process", "serving"].includes(item.kind)
          ? item.kind
          : "ingredient";
        const rawResources = item.resources === undefined ? [] : item.resources;
        const resources = isTextArray(rawResources, 5, 100)
          ? rawResources.map((resource) => resource.trim())
          : [];
        const resourceStatus = ["confirmed", "conditional", "optional"].includes(item.resourceStatus)
          ? item.resourceStatus
          : "conditional";
        const optionalText = (key, max) =>
          item[key] === undefined || item[key] === null
            ? ""
            : typeof item[key] === "string" && item[key].length <= max
              ? item[key].trim()
              : "";
        return {
          kind,
          title: item.title.trim(),
          detail: item.detail.trim(),
          resources,
          resourceStatus,
          fallback: optionalText("fallback", 400),
          timing: optionalText("timing", 160),
          quantity: optionalText("quantity", 120),
          reason: optionalText("reason", 300),
        };
      })
    : [];

  const safetyNotes = value.safetyNotes === undefined ? [] : value.safetyNotes;
  if (!isTextArray(safetyNotes, 4, 400)) return { ok: false, reason: "invalid_safety_notes" };

  let plan = value.plan === undefined ? null : value.plan;
  if (plan !== null) {
    if (!isRecord(plan)) return { ok: false, reason: "invalid_plan" };

    const preparation = plan.preparation === undefined ? [] : plan.preparation;
    if (!isTextArray(preparation, 8, 500)) return { ok: false, reason: "invalid_plan_preparation" };

    const rawIngredients = plan.ingredients === undefined ? [] : plan.ingredients;
    if (!Array.isArray(rawIngredients) || rawIngredients.length > 30) {
      return { ok: false, reason: "invalid_plan_ingredients" };
    }
    const ingredients = [];
    for (const item of rawIngredients) {
      if (!isRecord(item) || !isText(item.name, 100)) {
        return { ok: false, reason: "invalid_plan_ingredient" };
      }
      if (item.amount !== undefined && (typeof item.amount !== "string" || item.amount.length > 60)) {
        return { ok: false, reason: "invalid_plan_ingredient_amount" };
      }
      const availability = ["available", "missing", "optional"].includes(item.availability)
        ? item.availability
        : "missing";
      ingredients.push({
        name: item.name.trim(),
        amount: typeof item.amount === "string" ? item.amount.trim() : "",
        availability,
      });
    }

    const servings = plan.servings === undefined || plan.servings === null
      ? ""
      : typeof plan.servings === "string" || typeof plan.servings === "number"
        ? String(plan.servings)
        : null;
    if (servings === null || servings.length > 20) {
      return { ok: false, reason: "invalid_plan_servings" };
    }
    plan = { servings, preparation: preparation.map((step) => step.trim()), ingredients };
  }

  if (value.status === "ready" && questions.length > 0) {
    return { ok: false, reason: "ready_response_has_questions" };
  }
  if (value.status === "needs_clarification" && plan !== null) {
    return { ok: false, reason: "clarification_response_has_plan" };
  }
  if (value.status === "ready" && options.requirePlan === true && plan === null) {
    return { ok: false, reason: "guided_cooking_plan_missing" };
  }
  if (value.status === "ready" && options.requirePlan === true && plan !== null && plan.preparation.length === 0) {
    return { ok: false, reason: "invalid_plan_preparation" };
  }

  return {
    ok: true,
    value: {
      status: value.status,
      assistantMessage: value.assistantMessage.trim(),
      interpretation: interpretation.trim(),
      questions: questions.map((question) => question.trim()),
      recommendations,
      plan,
      safetyNotes: safetyNotes.map((note) => note.trim()),
    },
  };
}

/**
 * Parse the JSON object returned by the language model.
 * Providers sometimes wrap an otherwise valid JSON response in Markdown
 * fences or a short preamble. Extract one balanced object without evaluating
 * or repairing its contents; the normal response contract remains authoritative.
 *
 * @param {unknown} content
 * @returns {unknown | null}
 */
export function parseAhuvaResponseContent(content) {
  if (typeof content !== "string" || content.trim().length === 0 || content.length > 8_000) {
    return null;
  }

  const text = content.trim();
  try {
    return JSON.parse(text);
  } catch {
    // Continue to a narrowly-scoped extraction for fenced or prefaced JSON.
  }

  const start = text.indexOf("{");
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, index + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

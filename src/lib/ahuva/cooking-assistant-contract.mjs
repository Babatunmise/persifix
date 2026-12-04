const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isTextArray = (value, maxItems, maxLength) =>
  Array.isArray(value) && value.length <= maxItems && value.every((item) => isText(item, maxLength));

const RESTRICTED_OUTPUT =
  /\b(?:lowers?|reduces?|treats?|prevents?|cures?|controls?)\s+(?:blood pressure|hypertension|cholesterol|heart disease|cardiovascular disease)\b
  |\b(?:heart[- ]healthy|blood[- ]pressure[- ]friendly|bp[- ]friendly|low[- ]sodium|low[- ]salt)\b
  |\b(?:supports?|improves?|benefits?|promotes?)\s+(?:your\s+)?(?:heart|cardiovascular)\s+health\b
  |\b(?:good|better|best|healthier|safe|suitable|beneficial)\s+for\s+(?:(?:people|someone|those)\s+with\s+)?(?:your\s+)?(?:blood pressure|hypertension|cholesterol|heart health|cardiovascular health)\b
  |\b\d+(?:\.\d+)?\s?(?:mg|mcg|µg|mmol|kcal)\b
  |\b(?:internal temperature|safe to eat|food safety|refrigerat(?:e|ion)|storage instructions|leftovers)\b/i;

const TOP_LEVEL_KEYS = new Set([
  "status",
  "assistantMessage",
  "interpretation",
  "questions",
  "recommendations",
  "plan",
]);

/**
 * Validate and normalise Ahuva's Cooking-assistance response.
 *
 * This is a presentation contract only. It does not establish ingredient
 * availability, confirm ingredient use, calculate nutrients, validate food
 * safety, or make clinical decisions. Those remain separate deterministic
 * product responsibilities.
 *
 * @param {unknown} value
 * @param {{requirePlan?: boolean, expectedServings?: string|number|null}} [options]
 * @returns {{ok: true, value: object}|{ok: false, reason: string}}
 */
export function normalizeCookingAssistantResponse(value, options = {}) {
  if (!isRecord(value)) return { ok: false, reason: "root_not_object" };

  if (Object.keys(value).some((key) => !TOP_LEVEL_KEYS.has(key))) {
    return { ok: false, reason: "unexpected_top_level_field" };
  }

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
  if (!isTextArray(questions, 1, 300)) return { ok: false, reason: "invalid_questions" };
  if (value.status === "needs_clarification" && questions.length !== 1) {
    return { ok: false, reason: "clarification_question_required" };
  }
  if (value.status === "ready" && questions.length !== 0) {
    return { ok: false, reason: "ready_response_has_questions" };
  }

  const rawRecommendations = value.recommendations === undefined ? [] : value.recommendations;
  if (!Array.isArray(rawRecommendations) || rawRecommendations.length > 3) {
    return { ok: false, reason: "invalid_recommendations" };
  }
  const recommendations = [];
  for (const item of rawRecommendations) {
    if (
      !isRecord(item) ||
      Object.keys(item).some((key) => !["title", "detail"].includes(key)) ||
      !isText(item.title, 120) ||
      !isText(item.detail, 400)
    ) {
      return { ok: false, reason: "invalid_recommendation_item" };
    }
    recommendations.push({ title: item.title.trim(), detail: item.detail.trim() });
  }

  let plan = value.plan === undefined ? null : value.plan;
  if (plan !== null) {
    if (!isRecord(plan) || Object.keys(plan).some((key) => !["servings", "preparation", "ingredients"].includes(key))) {
      return { ok: false, reason: "invalid_plan" };
    }

    const preparation = plan.preparation === undefined ? [] : plan.preparation;
    if (!isTextArray(preparation, 8, 500)) return { ok: false, reason: "invalid_plan_preparation" };

    const rawIngredients = plan.ingredients === undefined ? [] : plan.ingredients;
    if (!Array.isArray(rawIngredients) || rawIngredients.length > 30) {
      return { ok: false, reason: "invalid_plan_ingredients" };
    }
    const ingredients = [];
    for (const item of rawIngredients) {
      if (
        !isRecord(item) ||
        Object.keys(item).some((key) => !["name", "amount", "availability"].includes(key)) ||
        !isText(item.name, 100)
      ) {
        return { ok: false, reason: "invalid_plan_ingredient" };
      }
      if (item.amount !== undefined && (typeof item.amount !== "string" || item.amount.length > 60)) {
        return { ok: false, reason: "invalid_plan_ingredient_amount" };
      }
      if (!["available", "missing", "optional"].includes(item.availability)) {
        return { ok: false, reason: "invalid_plan_ingredient_availability" };
      }
      ingredients.push({
        name: item.name.trim(),
        amount: typeof item.amount === "string" ? item.amount.trim() : "",
        // Model output cannot establish pantry availability. The server may
        // promote a confirmed exact match after deterministic inventory checks.
        availability: item.availability === "available" ? "missing" : item.availability,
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

    const expected = options.expectedServings;
    const expectedText = expected === undefined || expected === null || expected === ""
      ? null
      : String(expected);
    if (expectedText !== null && servings !== expectedText) {
      return { ok: false, reason: "serving_count_drift" };
    }
    if (expectedText === null && servings !== "") {
      return { ok: false, reason: "serving_count_not_supplied" };
    }

    plan = {
      servings: expectedText ?? servings,
      preparation: preparation.map((step) => step.trim()),
      ingredients,
    };
  }

  const responseText = [
    value.assistantMessage,
    interpretation,
    ...questions,
    ...recommendations.flatMap((item) => [item.title, item.detail]),
    ...(plan ? [plan.servings, ...plan.preparation, ...plan.ingredients.flatMap((item) => [item.name, item.amount])] : []),
  ].join(" ");
  if (RESTRICTED_OUTPUT.test(responseText)) {
    return { ok: false, reason: "unreviewed_health_or_safety_claim" };
  }

  if (value.status === "needs_clarification" && plan !== null) {
    return { ok: false, reason: "clarification_response_has_plan" };
  }
  if (value.status === "ready" && options.requirePlan === true && plan === null) {
    return { ok: false, reason: "guided_cooking_plan_missing" };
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
    },
  };
}

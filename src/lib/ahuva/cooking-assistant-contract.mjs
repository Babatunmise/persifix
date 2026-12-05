const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isTextArray = (value, maxItems, maxLength) =>
  Array.isArray(value) && value.length <= maxItems && value.every((item) => isText(item, maxLength));

const RESTRICTED_OUTPUT = /\b(?:lowers?|reduces?|treats?|prevents?|cures?|controls?)\s+(?:blood pressure|hypertension|cholesterol|heart disease|cardiovascular disease)\b|\b(?:heart[- ]healthy|blood[- ]pressure[- ]friendly|bp[- ]friendly|low[- ]sodium|low[- ]salt)\b|\b(?:supports?|improves?|benefits?|promotes?)\s+(?:your\s+)?(?:heart|cardiovascular)\s+health\b|\b(?:good|better|best|healthier|safe|suitable|beneficial)\s+for\s+(?:(?:people|someone|those)\s+with\s+)?(?:your\s+)?(?:blood pressure|hypertension|cholesterol|heart health|cardiovascular health)\b|\b\d+(?:\.\d+)?\s?(?:mg|mcg|µg|mmol|kcal)\b|\b(?:internal temperature|safe to eat|food safety|refrigerat(?:e|ion)|storage instructions|leftovers)\b/i;

const TOP_LEVEL_KEYS = new Set([
  "status",
  "assistantMessage",
  "interpretation",
  "questions",
  "recommendations",
  "plan",
  "preparationGuidance",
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

  const preparationGuidance = value.preparationGuidance;
  const expectedPreparations = Array.isArray(options.expectedPreparations) ? options.expectedPreparations : null;
  if (!Array.isArray(preparationGuidance) || preparationGuidance.length < 1 || preparationGuidance.length > 8 || plan !== null) {
    return { ok: false, reason: "invalid_preparation_guidance" };
  }
  if (expectedPreparations && preparationGuidance.length !== expectedPreparations.length) {
    return { ok: false, reason: "preparation_guidance_count_mismatch" };
  }
  const seenPreparationIds = new Set();
  for (let index = 0; index < preparationGuidance.length; index += 1) {
    const item = preparationGuidance[index];
    const expectedItem = expectedPreparations?.[index];
    if (!isRecord(item) || !isText(item.preparationId, 100) || !isText(item.preparationName, 100) ||
        !["single_occasion", "extended_use", "undecided"].includes(item.intendedUse) ||
        !["ready", "needs_clarification"].includes(item.status) || !isText(item.assistantMessage, 600) ||
        seenPreparationIds.has(item.preparationId)) return { ok: false, reason: "invalid_preparation_guidance_item" };
    if (expectedItem && (item.preparationId !== expectedItem.id || item.preparationName.trim() !== expectedItem.name ||
        item.intendedUse !== (expectedItem.intendedUse ?? "undecided"))) {
      return { ok: false, reason: "preparation_guidance_context_drift" };
    }
    const itemQuestions = item.questions === undefined ? [] : item.questions;
    if (!isTextArray(itemQuestions, 1, 300) ||
        (item.status === "needs_clarification" && itemQuestions.length !== 1) ||
        (item.status === "ready" && itemQuestions.length !== 0)) {
      return { ok: false, reason: "invalid_preparation_guidance_questions" };
    }
    const itemRecommendations = item.recommendations === undefined ? [] : item.recommendations;
    if (!Array.isArray(itemRecommendations) || itemRecommendations.length > 3 || itemRecommendations.some((entry) =>
      !isRecord(entry) || !isText(entry.title, 120) || !isText(entry.detail, 400))) {
      return { ok: false, reason: "invalid_preparation_guidance_recommendations" };
    }
    if (item.status === "needs_clarification" && item.plan !== null) {
      return { ok: false, reason: "preparation_guidance_clarification_has_plan" };
    }
    if (item.plan !== null && item.plan !== undefined) {
      if (!isRecord(item.plan) || !isTextArray(item.plan.preparation, 8, 500) || !Array.isArray(item.plan.ingredients) || item.plan.ingredients.length > 30) {
        return { ok: false, reason: "invalid_preparation_guidance_plan" };
      }
      if (typeof item.plan.servings !== "string" || item.plan.servings !== (expectedServings ?? "")) {
        return { ok: false, reason: "preparation_guidance_serving_count_drift" };
      }
      if (item.plan.ingredients.some((ingredient) => !isRecord(ingredient) || !isText(ingredient.name, 100) ||
          (ingredient.amount !== undefined && typeof ingredient.amount !== "string") ||
          !["available", "missing", "optional"].includes(ingredient.availability))) {
        return { ok: false, reason: "invalid_preparation_guidance_plan_ingredient" };
      }
    } else if (item.status === "ready" && options.requirePlan === true) {
      return { ok: false, reason: "preparation_guidance_plan_missing" };
    }
    seenPreparationIds.add(item.preparationId);
  }
  if (expectedPreparations && expectedPreparations.some((item) => !seenPreparationIds.has(item.id))) {
    return { ok: false, reason: "preparation_guidance_missing_preparation" };
  }
  const responseText = [
    value.assistantMessage,
    interpretation,
    ...questions,
    ...recommendations.flatMap((item) => [item.title, item.detail]),
    ...(plan ? [plan.servings, ...plan.preparation, ...plan.ingredients.flatMap((item) => [item.name, item.amount])] : []),
    ...preparationGuidance.flatMap((item) => [item.assistantMessage, ...(item.questions ?? []), ...(item.recommendations ?? []).flatMap((entry) => [entry.title, entry.detail]), ...(item.plan ? [...item.plan.preparation, ...item.plan.ingredients.flatMap((entry) => [entry.name, entry.amount])] : [])]),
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
      preparationGuidance,
    },
  };
}

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isTextArray = (value, maxItems, maxLength) =>
  Array.isArray(value) && value.length <= maxItems && value.every((item) => isText(item, maxLength));

const RESTRICTED_OUTPUT = /\b(?:lowers?|reduces?|treats?|prevents?|cures?|controls?)\s+(?:blood pressure|hypertension|cholesterol|heart disease|cardiovascular disease)\b|\b(?:heart[- ]healthy|blood[- ]pressure[- ]friendly|bp[- ]friendly|low[- ]sodium|low[- ]salt)\b|\b(?:supports?|improves?|benefits?|promotes?)\s+(?:your\s+)?(?:heart|cardiovascular)\s+health\b|\b(?:good|better|best|healthier|safe|suitable|beneficial)\s+for\s+(?:(?:people|someone|those)\s+with\s+)?(?:your\s+)?(?:blood pressure|hypertension|cholesterol|heart health|cardiovascular health)\b|\b\d+(?:\.\d+)?\s?(?:mg|mcg|µg|mmol|kcal)\b|\b(?:internal temperature|safe to eat|food safety|refrigerat(?:e|ion)|storage instructions|leftovers)\b/i;

const MEASURED_QUANTITY = /\b(?:\d+(?:[.,]\d+)?(?:\/\d+)?|½|¼|¾|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half(?: a)?|quarter(?: a)?)\s*(?:kg|g|mg|ml|l|cups?|tablespoons?|tbsp|teaspoons?|tsp|pinches?|dashes?|handfuls?|cloves?|bulbs?|pieces?|cubes?|ladles?|splashes?)\b/gi;
const QUALITATIVE_AMOUNTS = new Set(["to taste", "as needed", "as desired", "adjust to taste", "optional"]);

function normalizeAmountText(value) {
  return String(value ?? "")
    .toLocaleLowerCase()
    .replace(/[½]/g, "1/2")
    .replace(/[¼]/g, "1/4")
    .replace(/[¾]/g, "3/4")
    .replace(/\s+/g, " ")
    .replace(/\bcups?\b/g, "cup")
    .replace(/\btablespoons?\b|\btbsp\b/g, "tbsp")
    .replace(/\bteaspoons?\b|\btsp\b/g, "tsp")
    .replace(/\bgrams?\b/g, "g")
    .replace(/\bkilograms?\b/g, "kg")
    .replace(/\bmillilit(?:er|re)s?\b/g, "ml")
    .replace(/\blit(?:er|re)s?\b/g, "l")
    .trim();
}

function extractMeasuredQuantities(value) {
  const matcher = new RegExp(MEASURED_QUANTITY.source, "gi");
  return [...String(value ?? "").matchAll(matcher)].map((match) => normalizeAmountText(match[0]));
}

function normalizeIngredientName(value) {
  return String(value ?? "").toLocaleLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, " ").trim();
}

function isUserSuppliedIngredientAmount(outputName, outputAmount, expectedIngredients) {
  const output = normalizeAmountText(outputAmount);
  if (!output || QUALITATIVE_AMOUNTS.has(output)) return true;
  if (!Array.isArray(expectedIngredients)) return false;
  const name = normalizeIngredientName(outputName);
  return expectedIngredients.some((ingredient) =>
    isRecord(ingredient) &&
    normalizeIngredientName(ingredient.name) === name &&
    normalizeAmountText(ingredient.amount) === output,
  );
}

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
 * @param {{requirePlan?: boolean, expectedBatchSize?: string|number|null, expectedPreparations?: Array<{id:string,name:string,intendedUse?:string|null,batchSize?:string|null,ingredients?:Array<{name:string,amount?:string}>}>}} [options]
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
    if (!isRecord(plan) || Object.keys(plan).some((key) => !["batchSize", "preparation", "ingredients"].includes(key))) {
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

    const batchSize = plan.batchSize === undefined || plan.batchSize === null
      ? ""
      : typeof plan.batchSize === "string" || typeof plan.batchSize === "number"
        ? String(plan.batchSize)
        : null;
    if (batchSize === null || batchSize.length > 20) {
      return { ok: false, reason: "invalid_plan_batch_size" };
    }

    const expected = options.expectedBatchSize;
    const expectedText = expected === undefined || expected === null || expected === ""
      ? null
      : String(expected);
    if (expectedText !== null && batchSize !== expectedText) {
      return { ok: false, reason: "batch_size_drift" };
    }
    if (expectedText === null && batchSize !== "") {
      return { ok: false, reason: "batch_size_not_supplied" };
    }

    plan = {
      batchSize: expectedText ?? batchSize,
      preparation: preparation.map((step) => step.trim()),
      ingredients,
    };
  }

  const rawPreparationGuidance = value.preparationGuidance;
  const expectedPreparations = Array.isArray(options.expectedPreparations) ? options.expectedPreparations : null;
  if (!Array.isArray(rawPreparationGuidance) || rawPreparationGuidance.length < 1 || rawPreparationGuidance.length > 8 || plan !== null) {
    return { ok: false, reason: "invalid_preparation_guidance" };
  }
  if (expectedPreparations && rawPreparationGuidance.length !== expectedPreparations.length) {
    return { ok: false, reason: "preparation_guidance_count_mismatch" };
  }
  const seenPreparationIds = new Set();
  const preparationGuidance = [];
  for (let index = 0; index < rawPreparationGuidance.length; index += 1) {
    const item = rawPreparationGuidance[index];
    const expectedItem = expectedPreparations?.[index];
    const expectedGuidanceBatchSize = expectedItem?.batchSize === undefined || expectedItem?.batchSize === null || expectedItem?.batchSize === "" ? "" : String(expectedItem.batchSize);
    if (!isRecord(item) || Object.keys(item).some((key) => !["preparationId", "preparationName", "intendedUse", "status", "assistantMessage", "interpretation", "questions", "recommendations", "plan"].includes(key)) ||
        !isText(item.preparationId, 100) || !isText(item.preparationName, 100) ||
        !["single_occasion", "extended_use", "undecided"].includes(item.intendedUse) ||
        !["ready", "needs_clarification"].includes(item.status) || !isText(item.assistantMessage, 600) ||
        seenPreparationIds.has(item.preparationId)) return { ok: false, reason: "invalid_preparation_guidance_item" };
    if (expectedItem && (item.preparationId !== expectedItem.id || item.preparationName.trim() !== expectedItem.name ||
        item.intendedUse !== (expectedItem.intendedUse ?? "undecided"))) {
      return { ok: false, reason: "preparation_guidance_context_drift" };
    }
    const itemInterpretation = item.interpretation === undefined ? "" : item.interpretation;
    if (typeof itemInterpretation !== "string" || itemInterpretation.length > 600) return { ok: false, reason: "invalid_preparation_guidance_interpretation" };
    const itemQuestions = item.questions === undefined ? [] : item.questions;
    if (!isTextArray(itemQuestions, 1, 300) ||
        (item.status === "needs_clarification" && itemQuestions.length !== 1) ||
        (item.status === "ready" && itemQuestions.length !== 0)) {
      return { ok: false, reason: "invalid_preparation_guidance_questions" };
    }
    const rawRecommendations = item.recommendations === undefined ? [] : item.recommendations;
    if (!Array.isArray(rawRecommendations) || rawRecommendations.length > 3) return { ok: false, reason: "invalid_preparation_guidance_recommendations" };
    const itemRecommendations = [];
    for (const entry of rawRecommendations) {
      if (!isRecord(entry) || Object.keys(entry).some((key) => !["title", "detail"].includes(key)) || !isText(entry.title, 120) || !isText(entry.detail, 400)) {
        return { ok: false, reason: "invalid_preparation_guidance_recommendation" };
      }
      itemRecommendations.push({ title: entry.title.trim(), detail: entry.detail.trim() });
    }
    let itemPlan = item.plan === undefined ? null : item.plan;
    if (item.status === "needs_clarification" && itemPlan !== null) return { ok: false, reason: "preparation_guidance_clarification_has_plan" };
    if (itemPlan !== null) {
      if (!isRecord(itemPlan) || Object.keys(itemPlan).some((key) => !["batchSize", "preparation", "ingredients"].includes(key)) ||
          !isTextArray(itemPlan.preparation, 8, 500) || !Array.isArray(itemPlan.ingredients) || itemPlan.ingredients.length > 30 ||
          typeof itemPlan.batchSize !== "string") {
        return { ok: false, reason: "invalid_preparation_guidance_plan" };
      }
      if (itemPlan.batchSize !== expectedGuidanceBatchSize) {
        return { ok: false, reason: "preparation_guidance_batch_size_drift" };
      }
      const itemIngredients = [];
      for (const ingredient of itemPlan.ingredients) {
        if (!isRecord(ingredient) || Object.keys(ingredient).some((key) => !["name", "amount", "availability"].includes(key)) ||
            !isText(ingredient.name, 100) || (ingredient.amount !== undefined && (typeof ingredient.amount !== "string" || ingredient.amount.length > 60)) ||
            !["available", "missing", "optional"].includes(ingredient.availability)) {
          return { ok: false, reason: "invalid_preparation_guidance_plan_ingredient" };
        }
        const outputAmount = typeof ingredient.amount === "string" ? ingredient.amount.trim() : "";
        if (!isUserSuppliedIngredientAmount(ingredient.name.trim(), outputAmount, expectedItem?.ingredients)) {
          return { ok: false, reason: "unverified_ingredient_amount" };
        }
        itemIngredients.push({ name: ingredient.name.trim(), amount: outputAmount,
          availability: ingredient.availability === "available" ? "missing" : ingredient.availability });
      }
      itemPlan = { batchSize: itemPlan.batchSize, preparation: itemPlan.preparation.map((step) => step.trim()), ingredients: itemIngredients };
    } else if (item.status === "ready" && options.requirePlan === true) {
      return { ok: false, reason: "preparation_guidance_plan_missing" };
    }
    seenPreparationIds.add(item.preparationId);
    preparationGuidance.push({
      preparationId: item.preparationId, preparationName: item.preparationName.trim(), intendedUse: item.intendedUse,
      status: item.status, assistantMessage: item.assistantMessage.trim(), interpretation: itemInterpretation.trim(),
      questions: itemQuestions.map((question) => question.trim()), recommendations: itemRecommendations, plan: itemPlan,
    });
  }
  if (expectedPreparations && expectedPreparations.some((item) => !seenPreparationIds.has(item.id))) {
    return { ok: false, reason: "preparation_guidance_missing_preparation" };
  }
  const responseText = [
    value.assistantMessage,
    interpretation,
    ...questions,
    ...recommendations.flatMap((item) => [item.title, item.detail]),
    ...(plan ? [plan.batchSize, ...plan.preparation, ...plan.ingredients.flatMap((item) => [item.name, item.amount])] : []),
    ...preparationGuidance.flatMap((item) => [item.assistantMessage, item.interpretation, ...item.questions, ...item.recommendations.flatMap((entry) => [entry.title, entry.detail]), ...(item.plan ? [...item.plan.preparation, ...item.plan.ingredients.flatMap((entry) => [entry.name, entry.amount])] : [])]),
  ].join(" ");
  if (RESTRICTED_OUTPUT.test(responseText)) {
    return { ok: false, reason: "unreviewed_health_or_safety_claim" };
  }

  const narrativeText = [
    value.assistantMessage,
    interpretation,
    ...questions,
    ...recommendations.flatMap((item) => [item.title, item.detail]),
    ...(plan?.preparation ?? []),
    ...preparationGuidance.flatMap((item) => [
      item.assistantMessage,
      ...item.questions,
      ...item.recommendations.flatMap((recommendation) => [recommendation.title, recommendation.detail]),
      ...(item.plan?.preparation ?? []),
    ]),
  ].join(" ");
  if (extractMeasuredQuantities(narrativeText).length) {
    return { ok: false, reason: "unverified_quantity_in_response" };
  }
  if (/\\b\\d+\\s*(?:minutes?|mins?|hours?|hrs?|°\\s?[cf]|degrees?\\s*[cf]?)\\b/i.test(narrativeText)) {
    return { ok: false, reason: "unverified_cooking_time_or_temperature" };
  }

  if (value.status === "needs_clarification" && plan !== null) {
    return { ok: false, reason: "clarification_response_has_plan" };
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
